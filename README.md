# Mini Task Tracker

A full-stack **Task Management** web application supporting full CRUD operations (**Create, Read, Update, Delete**), built with **Spring Boot 3 (Java 17)**, **PostgreSQL**, and **React 18 (TypeScript)**.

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

---

## Technology Stack

### Backend (`backend/`)
- **Java 17** (source/target release `17`)
- **Spring Boot 3.4.5** (Spring Web, Spring Data JPA, Hibernate 6.6, Bean Validation)
- **PostgreSQL** (JDBC driver, `IDENTITY` primary key generation)
- **Lombok** (reduces boilerplate in DTOs, entities, and constructor injection)
- **Maven**
- **JUnit 5, Mockito, MockMvc**
- **JaCoCo 0.8.12** (code coverage reporting & ≥ 80% line coverage check)

### Frontend (`frontend/`)
- **React 18.3** & **TypeScript 5.6**
- **Vite 5.4** (dev server on `http://localhost:3000`)
- **React Router v6** (`/`, `/tasks/new`, `/tasks/edit/:id`)
- **Axios** (centralized API service + response error interceptor)
- **CSS3** (responsive, zero heavy UI library overhead)
- **Vitest & React Testing Library**

---

## Architecture

```text
Browser (React 18 + TypeScript, :3000)
        │  HTTP / JSON via Axios (CORS restricted to explicit origins)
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
PostgreSQL Database (:5432, database: tasktracker)
```

### Folder Structure

```text
Tarkasha Lab/
├── backend/                     # Spring Boot 3 REST API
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
├── frontend/                    # React 18 + TypeScript app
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
├── .gitignore
├── AI_LOG.md
└── README.md
```

---

## PostgreSQL Configuration

1. Ensure PostgreSQL is running on `localhost:5432`.
2. Create the database:
   ```sql
   CREATE DATABASE tasktracker;
   ```
3. Backend database settings in `backend/src/main/resources/application.properties` use **environment variables** (no hardcoded passwords):
   ```properties
   server.port=${SERVER_PORT:8080}
   spring.datasource.url=${DB_URL:jdbc:postgresql://localhost:5432/tasktracker}
   spring.datasource.username=${DB_USERNAME:postgres}
   spring.datasource.password=${DB_PASSWORD}
   app.cors.allowed-origins=${CORS_ALLOWED_ORIGINS:http://localhost:3000}
   ```
   Hibernate automatically creates/updates the `tasks` table with columns: `id`, `title VARCHAR(100) NOT NULL`, `description VARCHAR(1000)`, `status VARCHAR(20) NOT NULL` (`CHECK` constraint for `TODO`, `IN_PROGRESS`, `COMPLETED`), and `due_date DATE`.

---

## Backend Setup & Run

**Prerequisites:** Java 17+, Maven 3.9+, PostgreSQL.

```powershell
cd "D:\Tarkasha Lab\backend"

# Set your PostgreSQL password in the current terminal session
$env:DB_PASSWORD="YOUR_POSTGRES_PASSWORD"

# Optional overrides
# $env:DB_URL="jdbc:postgresql://localhost:5432/tasktracker"
# $env:DB_USERNAME="postgres"
# $env:CORS_ALLOWED_ORIGINS="http://localhost:3000"

# Run the backend on http://localhost:8080
mvn spring-boot:run
```

---

## Frontend Setup & Run

**Prerequisites:** Node.js 18+ (tested with Node 22).

```powershell
cd "D:\Tarkasha Lab\frontend"

# Install dependencies (use npm.cmd on Windows if PowerShell blocks npm.ps1)
npm.cmd install

# Start dev server on http://localhost:3000
npm.cmd run dev

# Build production bundle
npm.cmd run build
```

The frontend connects to `http://localhost:8080/api` by default. You can override this with the `VITE_API_BASE_URL` environment variable.

---

## API Endpoint Documentation

Base URL: `http://localhost:8080/api/tasks`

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
  "title": "Finish documentation",
  "description": "Write README.md and AI_LOG.md",
  "status": "IN_PROGRESS",
  "dueDate": "2026-12-31"
}
```
Validation rules:
- `title` — required, not blank, max **100** characters
- `description` — optional, max **1000** characters
- `status` — optional on create (defaults to `TODO`); allowed: `TODO`, `IN_PROGRESS`, `COMPLETED`
- `dueDate` — optional (`YYYY-MM-DD`)

### Sample Response (`TaskResponseDTO`)
```json
{
  "id": 1,
  "title": "Finish documentation",
  "description": "Write README.md and AI_LOG.md",
  "status": "IN_PROGRESS",
  "dueDate": "2026-12-31"
}
```

### Error Responses

**`400 Bad Request` (Validation failure)**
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

**`404 Not Found` (Missing ID)**
```json
{
  "timestamp": "2026-12-27T15:22:03.6327472",
  "status": 404,
  "error": "Not Found",
  "message": "Task not found with id: 999999"
}
```

---

## Executing Tests

### Backend Tests (JUnit 5 + Mockito + MockMvc + JaCoCo)
```powershell
cd "D:\Tarkasha Lab\backend"
$env:DB_PASSWORD="YOUR_POSTGRES_PASSWORD"
mvn clean verify
```
Runs:
- `TaskControllerTest` (15 tests — REST endpoints, validation, malformed JSON, 404s, CORS preflight)
- `TaskServiceImplTest` (11 tests — Mockito unit tests, no DB required)
- `TaskMapperTest` (5 tests — DTO ↔ Entity mapping & null safety)
- `TasktrackerApplicationTests` (1 test — Spring context startup)
- **JaCoCo check** enforcing ≥ **80% bundle line coverage**

### Frontend Tests (Vitest + React Testing Library)
```powershell
cd "D:\Tarkasha Lab\frontend"
npm.cmd test
```
Runs 5 test suites (28 tests):
- `taskService.test.ts` (14 tests — CRUD methods + Axios error interceptor)
- `Dashboard.test.tsx` (4 tests — loading, counts, empty state, error retry, delete confirm)
- `TaskList.test.tsx` (3 tests — desktop table, empty state, mobile cards)
- `TaskCard.test.tsx` (2 tests — status styling, inline status change, delete confirm)
- `TaskForm.test.tsx` (5 tests — client/server validation, create & edit flows)

---

## JaCoCo Coverage Report Instructions

After running `mvn clean verify` in `backend/`:
- **HTML report:** `backend/target/site/jacoco/index.html`
- **CSV summary:** `backend/target/site/jacoco/jacoco.csv`
- **XML report:** `backend/target/site/jacoco/jacoco.xml`

Open the HTML report in PowerShell:
```powershell
Start-Process "D:\Tarkasha Lab\backend\target\site\jacoco\index.html"
```
Click any package → class → method to inspect green (covered), yellow (partially covered branch), and red (uncovered) lines.
