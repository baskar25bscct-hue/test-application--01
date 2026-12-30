import hashlib
import os
import secrets
import sqlite3
from contextlib import contextmanager
from pathlib import Path
from typing import Iterator

DB_PATH = Path(os.getenv("TRANSITMINT_DB_PATH", Path(__file__).parent / "transitmint.db"))


@contextmanager
def get_connection() -> Iterator[sqlite3.Connection]:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def hash_password(password: str, salt: str | None = None) -> tuple[str, str]:
    actual_salt = salt or secrets.token_hex(12)
    digest = hashlib.scrypt(
        password.encode("utf-8"),
        salt=actual_salt.encode("utf-8"),
        n=16384,
        r=8,
        p=1,
    ).hex()
    return actual_salt, digest


def verify_password(password: str, salt: str, expected_hash: str) -> bool:
    _, computed = hash_password(password, salt)
    return secrets.compare_digest(computed, expected_hash)


def init_db() -> None:
    with get_connection() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                full_name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                phone TEXT NOT NULL,
                role TEXT NOT NULL DEFAULT 'user',
                salt TEXT NOT NULL,
                password_hash TEXT NOT NULL,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS refrigerators (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                location TEXT NOT NULL,
                current_temp_c REAL NOT NULL,
                target_temp_c REAL NOT NULL,
                min_safe_c REAL NOT NULL,
                max_safe_c REAL NOT NULL,
                humidity_pct INTEGER NOT NULL,
                door_status TEXT NOT NULL DEFAULT 'Closed',
                status TEXT NOT NULL DEFAULT 'Normal',
                last_updated TEXT DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS temperature_logs (
                id TEXT PRIMARY KEY,
                unit_id TEXT NOT NULL,
                unit_name TEXT NOT NULL,
                temperature_c REAL NOT NULL,
                recorded_date TEXT NOT NULL,
                recorded_time TEXT NOT NULL,
                notes TEXT NOT NULL,
                status TEXT NOT NULL,
                created_at INTEGER NOT NULL,
                FOREIGN KEY (unit_id) REFERENCES refrigerators(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS alerts (
                id TEXT PRIMARY KEY,
                unit_id TEXT NOT NULL,
                unit_name TEXT NOT NULL,
                severity TEXT NOT NULL,
                message TEXT NOT NULL,
                time_ago TEXT NOT NULL,
                acknowledged INTEGER NOT NULL DEFAULT 0,
                FOREIGN KEY (unit_id) REFERENCES refrigerators(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS activity_logs (
                id TEXT PRIMARY KEY,
                category TEXT NOT NULL,
                action TEXT NOT NULL,
                details TEXT NOT NULL,
                actor TEXT NOT NULL,
                timestamp TEXT NOT NULL
            );
            """
        )

        # Seed demo admin & regular user if empty
        user_count = conn.execute("SELECT COUNT(*) FROM users").fetchone()[0]
        if user_count == 0:
            admin_salt, admin_hash = hash_password("Mint@2026")
            user_salt, user_hash = hash_password("User@2026")
            conn.executemany(
                """
                INSERT INTO users (id, full_name, email, phone, role, salt, password_hash)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                [
                    ("usr-admin-01", "Aarav Nair", "aarav@transitmint.app", "+919876543210", "admin", admin_salt, admin_hash),
                    ("usr-staff-02", "Priya Menon", "priya@transitmint.app", "+919876501234", "user", user_salt, user_hash),
                ],
            )

        # Seed sample refrigerators if empty
        unit_count = conn.execute("SELECT COUNT(*) FROM refrigerators").fetchone()[0]
        if unit_count == 0:
            conn.executemany(
                """
                INSERT INTO refrigerators
                (id, name, location, current_temp_c, target_temp_c, min_safe_c, max_safe_c, humidity_pct, door_status, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                [
                    ("ref-1", "Main Cold Room A1", "Warehouse • Floor 1", 3.4, 3.0, 1.0, 5.0, 62, "Closed", "Normal"),
                    ("ref-2", "Vaccine Chiller V2", "Lab Wing • Bay 3", 7.2, 4.0, 2.0, 6.0, 58, "Open", "Critical"),
                    ("ref-3", "Dairy Display Unit D4", "Retail Floor • Aisle 2", 5.6, 3.5, 2.0, 5.0, 67, "Closed", "Warning"),
                    ("ref-4", "Deep Freezer F1", "Storage • Zone B", -18.6, -18.0, -22.0, -15.0, 41, "Closed", "Normal"),
                ],
            )

        conn.commit()
