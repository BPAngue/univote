# UniVote: University-wide Student Council Election Management System (UPSCEMS)
A web-based voting system for UP Tacloban students.

## Before Running (Install all dependencies)
```bash 
cd backend
python -m venv venv
venv\Scripts\Activate
pip install django
pip install djangorestframework
pip install django-cors-headers
pip install djangorestframework-simplejwt

cd ..
cd frontend
npm install
```

## Running Both Servers

Run **Django** and **React** in separate terminals:

### 🖥️ Terminal 1 – Backend (Django)
```bash
cd backend

python manage.py runserver

```
Your Django app will be running at:

```
http://127.0.0.1:8000/

```

### 🖥️ Terminal 2 – Frontend (React)
```bash
cd frontend

npm start

```

Your React app will be running at:

```
http://localhost:3000/
```
