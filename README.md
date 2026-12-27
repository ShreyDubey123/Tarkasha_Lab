# Mini Task Tracker

A full-stack **Task Management** web application supporting full CRUD operations (**Create, Read, Update, Delete**), built with **Spring Boot 3 (Java 17)**, **PostgreSQL 17**, **React 18 (TypeScript)**, and **Docker Compose**.

---

## Project Overview

Mini Task Tracker lets users manage daily tasks with:
- A clean dashboard showing **Total**, **To Do**, **In Progress**, and **Completed** task counts
- Full CRUD operations backed by PostgreSQL with instant UI updates (no page reloads)
- Status filtering (`ALL`, `TODO`, `IN_PROGRESS`, `COMPLETED`) and quick inline status updates
- Client-side and server-side validation with field-specific error messages
- Delete confirmation modal to prevent accidental removal
- Responsive layout: table view on desktop, card view on mobile
- Automated unit, integration, and component tests with **JaCoCo ≥ 80% backend line coverage**
- Containerized multi-service deployment with **Docker Compose** and **Nginx reverse proxy**

---

## Technologies Used

### Backend (`server/`)
- **Java 17** (source/target release `17`)
- **Spring Boot 3.4.5** (Spring Web, Spring Data JPA, Hibernate 6.6, Bean Validation)
- **PostgreSQL 17** (JDBC driver, `IDENTITY` primary key generation)
- **Lombok** (DTO/entity boilerplate reduction and constructor injection)
- **Maven**
- **JUnit 5, Mockito, MockMvc**
- **JaCoCo 0.8.12** (code coverage reporting & ≥ 80% line coverage gate)

### Frontend (`client/`)
- **React 18.3** & **TypeScript 5.6**
- **Vite 5.4** (dev server on `http://localhost:3000`)
- **React Router v6** (`/`, `/tasks/new`, `/tasks/edit/:id`)
- **Axios** (centralized API service + response error interceptor)
- **CSS3** (responsive layout)
- **Vitest & React Testing Library**

### Containerization & Reverse Proxy
- **Docker** (multi-stage builds for both backend and frontend)
- **Docker Compose** (PostgreSQL 17, Spring Boot backend, React + Nginx frontend)
- **Nginx 1.27 Alpine** (serves React SPA + proxies `/api/` to `http://backend:8080/api/`)

---

## Architecture

```text
Browser (http://localhost:3000)
        │
        ▼
  ┌─────────────────────────────┐
  │ Nginx (Docker) / Vite (Dev) │
  │   /api/* → backend:8080     │
  │   /*     → index.html (SPA) │
  └──────────────┬──────────────┘
                 ▼
  Spring Boot 3 Backend (:8080)
    ├── Controller Layer (TaskController + @Valid DTOs)
    ├── Service Layer    (TaskService / TaskServiceImpl + @Transactional)
    ├── Mapper Layer     (TaskMapper: DTO ↔ Entity)
    ├── Exception Layer  (GlobalExceptionHandler + TaskNotFoundException)
    ├── Config Layer     (CorsConfig — explicit allowed origins, no wildcards)
    └── Repository Layer (TaskRepository extends JpaRepository<Task, Long>)
                 │  Hibernate ORM / HikariCP
                 ▼
  PostgreSQL 17 (:5432, database: tasktracker)
```

---

## Project Structure

```text
Tarkasha Lab/
├── server/                      # Spring Boot 3 REST API
│   ├── Dockerfile               # Multi-stage Maven → Temurin 17 JRE Alpine
│   ├── .dockerignore
│   ├── pom.xml
│   └── src/
│       ├── main/java/com/tasktracker/
│       │   ├── config/          # CorsConfig
│       │   ├── controller/      # TaskController
│       │   ├── dto/             # TaskRequestDTO, TaskResponseDTO, TaskMapper
│       │   ├── entity/          # Task, TaskStatus
│       │   ├── exception/       # GlobalExceptionHandler, ErrorResponse, TaskNotFoundException
│       │   ├── repository/      # TaskRepository
│       │   └── service/         # TaskService, impl/TaskServiceImpl
│       ├── main/resources/
│       │   └── application.properties
│       └── test/java/com/tasktracker/
│           ├── controller/      # TaskControllerTest (MockMvc + CORS)
│           ├── dto/             # TaskMapperTest
│           └── service/         # TaskServiceImplTest (Mockito)
├── client/                      # React 18 + TypeScript app
│   ├── Dockerfile               # Multi-stage Node 20 → Nginx 1.27 Alpine
│   ├── .dockerignore
│   ├── nginx.conf               # SPA fallback + /api/ reverse proxy
│   ├── package.json
│   ├── vite.config.ts
│   └── src/
│       ├── components/
│       │   ├── Dashboard/       # Summary stats, filters, task orchestration
│       │   ├── TaskList/        # Desktop table / mobile card switcher
│       │   ├── TaskCard/        # Mobile task card + status select + delete
│       │   ├── TaskForm/        # Create / Edit form + validation
│       │   └── ConfirmDialog/   # Accessible delete confirmation modal
│       ├── hooks/               # useIsMobile
│       ├── services/            # api.ts (Axios + interceptor), taskService.ts
│       ├── types/               # Task.ts
│       └── utils/               # taskUtils.ts
├── docker-compose.yml           # postgres + backend + frontend
├── .env.example                 # Template for Docker Compose env vars
├── .gitignore
├── AI_LOG.md
└── README.md
```

---

## Environment Variable Configuration

Copy `.env.example` to `.env` before running Docker Compose:

```powershell
Copy-Item .env.example .env
```

Variables in `.env.example` (no real credentials are committed):

| Variable | Default / Placeholder | Purpose |
| --- | --- | --- |
| `POSTGRES_DB` | `tasktracker` | PostgreSQL database name |
| `POSTGRES_USER` | `postgres` | PostgreSQL username |
| `POSTGRES_PASSWORD` | `change_me_local_password` | **Required** PostgreSQL password (never commit `.env`) |
| `JPA_DDL_AUTO` | `update` | Hibernate schema mode (`update` for dev, `validate` for prod) |
| `JPA_SHOW_SQL` | `false` | Log SQL statements in backend output |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:3000` | Explicit comma-separated allowed CORS origins (no `*`) |

Backend `server/src/main/resources/application.properties` also reads:
- `SERVER_PORT` (default `8080`)
- `DB_URL` (default `jdbc:postgresql://localhost:5432/tasktracker`; inside Docker Compose set to `jdbc:postgresql://postgres:5432/${POSTGRES_DB}`)
- `DB_USERNAME` (default `postgres`)
- `DB_PASSWORD` (required — no hardcoded fallback)

Frontend `client/src/services/api.ts` reads:
- `VITE_API_BASE_URL` (defaults to `http://localhost:8080/api` for local dev; built with `/api` inside Docker so Nginx proxies requests to `http://backend:8080/api/`)

---

## Local Development Instructions

### 1. PostgreSQL Setup
Ensure PostgreSQL is running on `localhost:5432` and create the database:
```sql
CREATE DATABASE tasktracker;
```

### 2. Backend (`server/`)
**Prerequisites:** Java 17+, Maven 3.9+.
```powershell
cd "D:\Tarkasha Lab\server"
$env:DB_PASSWORD="YOUR_POSTGRES_PASSWORD"
mvn spring-boot:run
```

### 3. Frontend (`client/`)
**Prerequisites:** Node.js 18+ (tested with Node 22).
```powershell
cd "D:\Tarkasha Lab\client"
npm.cmd install
npm.cmd run dev
```
*(Use `npm.cmd` on Windows if PowerShell blocks `npm.ps1`.)*

---

## Docker Setup Instructions

**Prerequisite:** Install and start **Docker Desktop**.

1. Create your local `.env` file from the template and set a real `POSTGRES_PASSWORD`:
   ```powershell
   cd "D:\Tarkasha Lab"
   Copy-Item .env.example .env
   ```
2. Build and start all services:
   ```powershell
   docker compose up --build -d
   ```
3. Check container status and health:
   ```powershell
   docker compose ps
   docker compose logs -f
   ```
4. Verify persistence across container restarts:
   ```powershell
   docker compose restart
   ```
5. Stop containers (data stays in the `postgres_data` named volume):
   ```powershell
   docker compose down
   ```
   *(Add `-v` only if you intentionally want to wipe the PostgreSQL volume.)*

> **Note:** Inside Docker Compose, the PostgreSQL port is kept internal to `tasktracker-net` so it does not collide with any local Windows PostgreSQL service running on port `5432`.

---

## Application URLs

| Service | Local Dev URL | Docker URL |
| --- | --- | --- |
| Frontend (React UI) | `http://localhost:3000` | `http://localhost:3000` |
| Backend API (Direct) | `http://localhost:8080/api/tasks` | `http://localhost:8080/api/tasks` |
| Backend API (via Nginx proxy) | — | `http://localhost:3000/api/tasks` |

---

## API Endpoint Documentation

| Method | Endpoint | Description | Success Status |
| --- | --- | --- | :---: |
| `POST` | `/api/tasks` | Create a new task | `201 Created` |
| `GET` | `/api/tasks` | Retrieve all tasks | `200 OK` |
| `GET` | `/api/tasks/{id}` | Retrieve a single task by ID | `200 OK` |
| `PUT` | `/api/tasks/{id}` | Update an existing task | `200 OK` |
| `DELETE` | `/api/tasks/{id}` | Delete a task by ID | `204 No Content` |

### Sample Request (`POST` / `PUT`)
```json
{
  "title": "Finish Docker setup",
  "description": "Add Dockerfiles, Nginx reverse proxy, and Compose config",
  "status": "IN_PROGRESS",
  "dueDate": "2026-12-31"
}
```
Validation rules:
- `title` — required, not blank, max **100** characters
- `description` — optional, max **1000** characters
- `status` — optional on create (defaults to `TODO`); allowed: `TODO`, `IN_PROGRESS`, `COMPLETED`
- `dueDate` — optional (`YYYY-MM-DD`)

### Sample Error Responses
- **`400 Bad Request` (Validation failure):**
  ```json
  {
    "timestamp": "2026-12-27T15:22:03.4073697",
    "status": 400,
    "error": "Bad Request",
    "message": "Validation failed",
    "fieldErrors": {
      "title": "Title is required and cannot be blank"
    }
  }
  ```
- **`404 Not Found` (Missing ID):**
  ```json
  {
    "timestamp": "2026-12-27T15:22:03.6327472",
    "status": 404,
    "error": "Not Found",
    "message": "Task not found with id: 999999"
  }
  ```

---

## Executing Tests & JaCoCo Coverage

### Backend (`server/`)
```powershell
cd "D:\Tarkasha Lab\server"
$env:DB_PASSWORD="YOUR_POSTGRES_PASSWORD"
mvn clean verify
```
Generates JaCoCo reports at:
- HTML: `server/target/site/jacoco/index.html`
- CSV: `server/target/site/jacoco/jacoco.csv`
- XML: `server/target/site/jacoco/jacoco.xml`

Open HTML report in PowerShell:
```powershell
Start-Process "D:\Tarkasha Lab\server\target\site\jacoco\index.html"
```

### Frontend (`client/`)
```powershell
cd "D:\Tarkasha Lab\client"
npm.cmd run build
npm.cmd test
```
