# Device Management Dashboard

## Project Overview

This project is a compact full stack sample project. It simulates a simple device management dashboard with a browser-based H5 frontend and a Python FastAPI backend.

The goal is to show clear frontend-backend interaction without introducing complex frameworks or infrastructure. The code is intentionally readable, stable, and easy to explain in a technical discussion or developer review.

## Purpose

This project was built as a compact full stack sample project that demonstrates:

- Build a responsive H5 page with plain HTML, CSS, and JavaScript
- Call REST APIs with `fetch()`
- Render server data into dashboard cards, a device table, and a task list
- Handle loading states, API status, filtering, searching, and basic form validation
- Keep the backend simple by using FastAPI with in-memory sample data

## Tech Stack

- Frontend: HTML5, CSS3, JavaScript
- Backend: Python, FastAPI, Uvicorn
- Data storage: In-memory sample data only

## Project Structure

```text
backend/
  main.py              FastAPI app and in-memory sample data
  requirements.txt     Python dependencies
frontend/
  index.html           Dashboard page
  style.css            Page styles
  app.js               Frontend logic and API calls
.gitignore             Local development ignore rules
README.md              Project documentation
```

## Architecture Flow

```text
Browser -> H5 frontend -> fetch() -> FastAPI backend -> JSON response
```

## How to Run the Backend

1. Create a virtual environment:

```bash
python3 -m venv .venv
```

2. Activate the virtual environment:

```bash
source .venv/bin/activate
```

3. Install dependencies:

```bash
pip install -r backend/requirements.txt
```

4. Start the FastAPI server:

```bash
uvicorn backend.main:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

FastAPI Swagger docs:

```text
http://127.0.0.1:8000/docs
```

## How to Run the Frontend

From the project root, start a simple static server:

```bash
python3 -m http.server 5500
```

Then open:

```text
http://127.0.0.1:5500/frontend/
```

The frontend is configured to call the backend at:

```text
http://127.0.0.1:8000/api
```

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/health` | Check whether the backend API is available |
| GET | `/api/devices` | Return the sample device list |
| GET | `/api/tasks` | Return the current task list |
| POST | `/api/tasks` | Create a new task |
| PUT | `/api/tasks/{task_id}/complete` | Mark a task as completed |
| DELETE | `/api/tasks/{task_id}` | Delete a task |

### Example Request for `POST /api/tasks`

```json
{
  "deviceName": "Temp Sensor A1",
  "description": "Check battery level"
}
```

## Features

- Dashboard title and device summary cards
- Device table with id, name, type, status, location, and last seen time
- Status filter: All, Online, Offline, Error
- Search by device name, type, or location
- Backend API connection indicator
- Task list display
- Add task, complete task, and delete task
- Loading and error state handling
- Friendly inline form validation for task creation

## Screenshots

### Dashboard Overview
![Dashboard Overview](screenshots/dashboard-overview.png)

### Task Management
![Task Management](screenshots/task-management.png)

### API Documentation
![API Documentation](screenshots/api-docs.png)

## Technical Explanation

This project is a lightweight device management dashboard designed to demonstrate core H5 frontend skills and Python backend API development.

On the frontend side, it uses plain HTML, CSS, and JavaScript to render dashboard data, support searching and filtering, and manage user actions through `fetch()` calls. This helps show a strong understanding of browser fundamentals without depending on React or Vue.

On the backend side, FastAPI provides a clean REST API layer for devices and tasks. The current version uses in-memory data so the project stays simple and reliable for local demos. It focuses on API design, request handling, and JSON responses rather than database setup.

This makes the project useful for explaining:

- How frontend and backend communicate
- How dashboard data is rendered dynamically
- How CRUD-style task operations work
- How to keep a demo project simple, testable, and easy to extend

## Next Improvements

- Add database persistence with MySQL or PostgreSQL
- Add authentication and role-based access control
- Build a Java Spring Boot backend version of the same APIs
- Deploy the frontend and backend to a cloud environment

## Notes

- This version does not use a database
- This version does not include login or authentication
- This version does not use React, Vue, or Docker
- Restarting the backend resets the in-memory task data
- The local run addresses remain `http://127.0.0.1:8000` for the backend and `http://127.0.0.1:5500/frontend/` for the frontend
