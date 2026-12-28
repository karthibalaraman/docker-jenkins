# Employee Management System

A small full-stack employee directory built for hands-on Docker and Jenkins CI/CD training.

## Application components

- `frontend/`: static HTML, CSS and JavaScript. It calls the backend using the `/api` path.
- `backend/`: Node.js and Express REST API with MySQL connection pooling.
- `database/init.sql`: creates the database table and inserts sample employees.

## API endpoints

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/health` | Liveness check |
| GET | `/api/health/ready` | Database readiness check |
| GET | `/api/employees` | List employees |
| POST | `/api/employees` | Create employee |
| PUT | `/api/employees/:id` | Update employee |
| DELETE | `/api/employees/:id` | Delete employee |

## Important

This download contains application source code only. Dockerfiles, Nginx configuration, Compose configuration, Jenkinsfile, credentials, and deployment automation will be created step by step during the project tasks. Do not commit real credentials or `.env` files to GitHub.
