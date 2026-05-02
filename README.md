# UniVote — University Student Council Election Management System

Web application for managing elections: admins configure cycles and candidates; voters cast ballots; auditors review turnout and results; optional fraud-pattern reports use ballot audit metadata.

---

## Prerequisites

| Layer | Requirement |
|--------|-------------|
| **Backend** | Python **3.11+** (project targets Django 6.x) |
| **Frontend** | **Node.js 18+** and **npm** |

---

## Backend dependencies

Installed via pip from `backend/requirements.txt`:

| Package | Role |
|---------|------|
| **Django** | Web framework, ORM, admin |
| **djangorestframework** | REST API |
| **django-cors-headers** | CORS for the Vite dev origin |
| **djangorestframework-simplejwt** | JWT access/refresh tokens |
| **Pillow** | `ImageField` for candidate profile photos |

Install:

```bash
cd backend
python -m venv venv
```

**Windows (activate venv):**

```bash
venv\Scripts\activate
```

**macOS / Linux:**

```bash
source venv/bin/activate
```

```bash
pip install -r requirements.txt
```

Apply migrations:

```bash
python manage.py migrate
```

Run the API server (default **http://127.0.0.1:8000/**):

```bash
python manage.py runserver
```

API routes are under **`/api/`** (see `SYSTEM_OVERVIEW.md` for detail).

---

## Frontend dependencies

Declared in `frontend/package.json`:

**Runtime**

| Package | Role |
|---------|------|
| **react**, **react-dom** | UI |
| **react-router-dom** | Routing & protected routes |
| **axios** | HTTP client (JWT interceptors in `src/api.jsx`) |
| **recharts** | Admin/auditor charts |

**Development**

| Package | Role |
|---------|------|
| **vite**, **@vitejs/plugin-react** | Dev server & build |
| **eslint** (+ plugins) | Linting |

Install and run the **Vite** dev server (**http://localhost:5173/** — matches `CORS_ALLOWED_ORIGINS` in Django):

```bash
cd frontend
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run preview   # optional: test the production bundle locally
```

The frontend expects the API at **`http://127.0.0.1:8000`** (`frontend/src/api.jsx` → `baseURL`). Change it if your backend host/port differs.

---

## Running the full stack

Use **two terminals**:

1. **Backend:** `cd backend` → activate venv → `python manage.py runserver`
2. **Frontend:** `cd frontend` → `npm run dev`

Open **http://localhost:5173** in the browser and log in.

---

## Optional demo data (empty database only)

If **`api_user` / User table is empty**, you can load curated demo users, elections, ballots, and enrollments:

```bash
cd backend
python manage.py shell
```

```python
from api.seed import run
run()
```

If users already exist, the seed script skips. Demo accounts (passwords are for **local development only**):

| Role | Email | Password |
|------|--------|----------|
| Admin | `admin@test.com` | `admin123` |
| Auditor | `auditor@test.com` | `auditor123` |
| Sample voter | `voter@test.com` | `1234` |
| Sample candidate | `candidate@test.com` | `1234` |

Additional voters/candidates follow patterns such as `demovoter001@test.com`, `councilor01@test.com`, etc., with password **`1234`** where noted in `api/seed.py`.

---

## Further documentation

- **`SYSTEM_OVERVIEW.md`** — Database tables, ballot storage, auditing, enrollment, and API/report behavior.

---

## Project layout (short)

```
univote/
├── backend/           # Django project (`manage.py`, `api/` app, `db.sqlite3`)
├── frontend/          # React + Vite SPA
├── README.md          # This file
└── SYSTEM_OVERVIEW.md # Architecture & data reference
```
