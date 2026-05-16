# College ERP Attendance Module

College ERP Attendance Module is a full-stack project built with:
- Frontend: React + Vite
- Backend: FastAPI
- Database: PostgreSQL

## Prerequisites

- Python 3.10 or above
- Node.js 18 or above
- PostgreSQL 14 or above

## Folder Structure

```text
ERP MODULE/
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   ├── crud.py
│   ├── init_db.py
│   ├── seed.sql
│   └── requirements.txt
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   └── src/
└── README.md
```

## Database Configuration

Current database URL in `backend/database.py`:

```python
SQLALCHEMY_DATABASE_URL = "postgresql://postgres:root@localhost/attendance_db"
```

Make sure your PostgreSQL username/password matches this, or update the URL in `backend/database.py`.

## Initial Setup (First Time Only)

### 1) Setup PostgreSQL and Seed Data

From the project root:

```bash
cd backend
python init_db.py
```

What this does:
- Creates `attendance_db` if missing
- Runs `seed.sql`
- Inserts sample records

### 2) Setup Backend (FastAPI)

From the project root:

```bash
cd backend
python -m venv venv
```

Activate virtual environment:

- Windows PowerShell
```powershell
.\venv\Scripts\Activate.ps1
```

- Windows CMD
```bat
venv\Scripts\activate.bat
```

- macOS/Linux
```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3) Setup Frontend (React)

From the project root:

```bash
cd frontend
npm install
```

## Run the Application

You need two terminals open.

### Terminal 1: Start Backend

```bash
cd backend
.\venv\Scripts\Activate.ps1
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Terminal 2: Start Frontend

```bash
cd frontend
npm run dev
```

## How to Access

After both servers are running:

- Frontend app (Local): `http://localhost:5173`
- Frontend app (Public): `https://fiscally-unshipped-scoff.ngrok-free.dev/`
- Backend API (Local): `http://localhost:8000`
- Backend API (Public): `https://fiscally-unshipped-scoff.ngrok-free.dev/` (via Proxy)
- Swagger docs: `https://fiscally-unshipped-scoff.ngrok-free.dev/docs`

## API Endpoints

- `GET /`
- `GET /sessions`
- `GET /attendance/students`
- `GET /attendance/employees`
- `GET /adjustments`
- `GET /audit-logs`

## Troubleshooting

- Backend cannot connect to PostgreSQL:
  - Verify PostgreSQL service is running and credentials in `backend/database.py` are correct.
- Frontend shows API/network error:
  - Confirm backend is running on `http://localhost:8000` and proxy is correctly configured in `vite.config.js`. If using ngrok, ensure the tunnel is active for port 5173.
- `uvicorn` command not found:
  - Activate virtual environment and reinstall dependencies with `pip install -r requirements.txt`.
