import secrets
import time
from datetime import datetime
from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from database import get_connection, hash_password, init_db, verify_password

app = FastAPI(title="TransitMint Cold-Chain API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup_event() -> None:
    init_db()


def log_activity(category: str, action: str, details: str, actor: str = "System") -> None:
    ts = datetime.now().strftime("%Y-%m-%d %H:%M")
    with get_connection() as conn:
        conn.execute(
            """
            INSERT INTO activity_logs (id, category, action, details, actor, timestamp)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (f"act-{secrets.token_hex(6)}", category, action, details, actor, ts),
        )
        conn.commit()


class LoginPayload(BaseModel):
    email: str
    password: str


class RegisterPayload(BaseModel):
    full_name: str = Field(min_length=2, max_length=60)
    email: str
    phone: str
    password: str = Field(min_length=8)


class RefrigeratorPayload(BaseModel):
    name: str = Field(min_length=2)
    location: str = Field(min_length=2)
    current_temp_c: float
    target_temp_c: float
    min_safe_c: float
    max_safe_c: float
    humidity_pct: int = Field(ge=0, le=100)
    door_status: Literal["Closed", "Open"] = "Closed"
    status: Literal["Normal", "Warning", "Critical"] = "Normal"


class TempLogPayload(BaseModel):
    unit_id: str
    unit_name: str
    temperature_c: float
    recorded_date: str
    recorded_time: str
    notes: str = ""
    status: Literal["Normal", "Warning", "Critical"] = "Normal"


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok", "database": "sqlite"}


@app.post("/api/auth/register")
def register(payload: RegisterPayload) -> dict:
    email = payload.email.strip().lower()
    salt, password_hash = hash_password(payload.password)
    user_id = f"usr-{secrets.token_hex(6)}"

    try:
        with get_connection() as conn:
            conn.execute(
                """
                INSERT INTO users (id, full_name, email, phone, role, salt, password_hash)
                VALUES (?, ?, ?, ?, 'user', ?, ?)
                """,
                (user_id, payload.full_name.strip(), email, payload.phone.strip(), salt, password_hash),
            )
            conn.commit()
    except Exception as exc:
        raise HTTPException(status_code=409, detail="Email already registered.") from exc

    log_activity("auth", "User Registered", f"Registered {email}", payload.full_name)
    return {
        "token": f"tm_api_{secrets.token_hex(16)}",
        "user": {
            "id": user_id,
            "fullName": payload.full_name.strip(),
            "firstName": payload.full_name.strip().split(" ")[0],
            "email": email,
            "phone": payload.phone.strip(),
            "role": "user",
        },
    }


@app.post("/api/auth/login")
def login(payload: LoginPayload) -> dict:
    email = payload.email.strip().lower()
    with get_connection() as conn:
        row = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()

    if not row or not verify_password(payload.password, row["salt"], row["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    log_activity("auth", "User Signed In", f"Authenticated {email}", row["full_name"])
    return {
        "token": f"tm_api_{secrets.token_hex(16)}",
        "user": {
            "id": row["id"],
            "fullName": row["full_name"],
            "firstName": row["full_name"].split(" ")[0],
            "email": row["email"],
            "phone": row["phone"],
            "role": row["role"],
        },
    }


@app.get("/api/refrigerators")
def list_refrigerators() -> list[dict]:
    with get_connection() as conn:
        rows = conn.execute("SELECT * FROM refrigerators ORDER BY rowid DESC").fetchall()
    return [dict(r) for r in rows]


@app.post("/api/refrigerators", status_code=201)
def create_refrigerator(payload: RefrigeratorPayload) -> dict:
    unit_id = f"ref-{secrets.token_hex(4)}"
    with get_connection() as conn:
        conn.execute(
            """
            INSERT INTO refrigerators
            (id, name, location, current_temp_c, target_temp_c, min_safe_c, max_safe_c, humidity_pct, door_status, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                unit_id,
                payload.name.strip(),
                payload.location.strip(),
                payload.current_temp_c,
                payload.target_temp_c,
                payload.min_safe_c,
                payload.max_safe_c,
                payload.humidity_pct,
                payload.door_status,
                payload.status,
            ),
        )
        conn.commit()
    log_activity("refrigerator", "Refrigerator Added", f"Added {payload.name}")
    return {"id": unit_id, **payload.model_dump()}


@app.put("/api/refrigerators/{unit_id}")
def update_refrigerator(unit_id: str, payload: RefrigeratorPayload) -> dict:
    with get_connection() as conn:
        cur = conn.execute(
            """
            UPDATE refrigerators
            SET name=?, location=?, current_temp_c=?, target_temp_c=?,
                min_safe_c=?, max_safe_c=?, humidity_pct=?, door_status=?, status=?,
                last_updated=CURRENT_TIMESTAMP
            WHERE id=?
            """,
            (
                payload.name.strip(),
                payload.location.strip(),
                payload.current_temp_c,
                payload.target_temp_c,
                payload.min_safe_c,
                payload.max_safe_c,
                payload.humidity_pct,
                payload.door_status,
                payload.status,
                unit_id,
            ),
        )
        conn.commit()
    if cur.rowcount == 0:
        raise HTTPException(status_code=404, detail="Refrigerator not found.")
    log_activity("refrigerator", "Refrigerator Updated", f"Updated {payload.name}")
    return {"id": unit_id, **payload.model_dump()}


@app.delete("/api/refrigerators/{unit_id}")
def delete_refrigerator(unit_id: str) -> dict[str, bool]:
    with get_connection() as conn:
        cur = conn.execute("DELETE FROM refrigerators WHERE id=?", (unit_id,))
        conn.commit()
    if cur.rowcount == 0:
        raise HTTPException(status_code=404, detail="Refrigerator not found.")
    log_activity("refrigerator", "Refrigerator Deleted", f"Deleted unit {unit_id}")
    return {"deleted": True}


@app.get("/api/logs")
def list_logs() -> list[dict]:
    with get_connection() as conn:
        rows = conn.execute("SELECT * FROM temperature_logs ORDER BY created_at DESC").fetchall()
    return [dict(r) for r in rows]


@app.post("/api/logs", status_code=201)
def create_log(payload: TempLogPayload) -> dict:
    log_id = f"log-{secrets.token_hex(4)}"
    created_at = int(time.time() * 1000)
    with get_connection() as conn:
        conn.execute(
            """
            INSERT INTO temperature_logs
            (id, unit_id, unit_name, temperature_c, recorded_date, recorded_time, notes, status, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                log_id,
                payload.unit_id,
                payload.unit_name,
                payload.temperature_c,
                payload.recorded_date,
                payload.recorded_time,
                payload.notes,
                payload.status,
                created_at,
            ),
        )
        conn.commit()
    log_activity("temperature", "Temperature Logged", f"{payload.unit_name}: {payload.temperature_c}°C")
    return {"id": log_id, "created_at": created_at, **payload.model_dump()}


@app.get("/api/alerts")
def list_alerts() -> list[dict]:
    with get_connection() as conn:
        rows = conn.execute("SELECT * FROM alerts ORDER BY rowid DESC").fetchall()
    return [{**dict(r), "acknowledged": bool(r["acknowledged"])} for r in rows]


@app.post("/api/alerts/{alert_id}/ack")
def acknowledge_alert(alert_id: str) -> dict[str, bool]:
    with get_connection() as conn:
        cur = conn.execute("UPDATE alerts SET acknowledged=1 WHERE id=?", (alert_id,))
        conn.commit()
    if cur.rowcount == 0:
        raise HTTPException(status_code=404, detail="Alert not found.")
    log_activity("alert", "Alert Acknowledged", f"Acknowledged alert {alert_id}")
    return {"acknowledged": True}


@app.get("/api/activities")
def list_activities() -> list[dict]:
    with get_connection() as conn:
        rows = conn.execute("SELECT * FROM activity_logs ORDER BY rowid DESC LIMIT 100").fetchall()
    return [dict(r) for r in rows]
