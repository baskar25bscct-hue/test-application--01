# TransitMint FastAPI + SQLite Backend

## Run Locally (Windows PowerShell)

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

- Interactive Swagger Docs: `http://localhost:8000/docs`
- Health Check: `http://localhost:8000/health`

## Mobile App Base URL
- **Android Emulator:** `http://10.0.2.2:8000`
- **Physical Android Phone (same Wi-Fi):** `http://<YOUR_PC_LAN_IP>:8000`
- **Expo Web / iOS Simulator:** `http://localhost:8000`
