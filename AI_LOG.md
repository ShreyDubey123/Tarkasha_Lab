# AI Interaction Log — Mini Task Tracker

This file documents actual AI-assisted development sessions for the **Mini Task Tracker** project, recorded truthfully from the conversation history.

- **Tool:** Google Antigravity (Gemini)
- **Date:** 2026-12-27
- **Repository:** `https://github.com/ShreyDubey123/Tarkasha_Lab.git`

---

## Entry 1 — Architecture & Project Plan
- **Tool:** Google Antigravity (Gemini)
- **Date:** 2026-12-27
- **Prompt Summary:** Requested a step-by-step plan for a full-stack Mini Task Tracker (Java 17, Spring Boot 3, PostgreSQL, React 18, TypeScript, testing, Docker, CI/CD, docs) without generating code immediately. Asked for architecture, folder structure, DB design, API contracts, and simple interview-friendly explanations.
- **AI Output:** Presented the layered Spring Boot + React architecture, monorepo folder layout, `tasks` table schema, REST endpoint contracts, testing/JaCoCo strategy, and a 6-step development plan. Flagged the `INPOGRESS` typo (suggesting `IN_PROGRESS`), noted Java 21 / Node 22 / Git / missing Docker in the local environment, and waited for confirmation.
- **Modifications Made:** None (planning only).
- **Verification Performed:** Checked local tool versions (`java -version`, `mvn -version`, `node -v`, `npm -v`, `docker --version`, `git --version`) and confirmed workspace directories were empty.

---

## Entry 2 — Backend Project Initialization & PostgreSQL Setup
- **Tool:** Google Antigravity (Gemini)
- **Date:** 2026-12-27
- **Prompt Summary:** Confirmed `IN_PROGRESS` status enum and plural `/api/tasks` endpoints. Asked to create the Spring Boot 3 / Java 17 Maven project (`com.tasktracker:tasktracker`) with Web, JPA, PostgreSQL, Validation, Lombok, and Starter dependencies, 6 empty package folders, environment-based `application.properties`, and startup verification without implementing CRUD yet.
- **AI Output:** Created `pom.xml`, `TasktrackerApplication.java`, `application.properties`, `TasktrackerApplicationTests.java`, and the 6 package folders; explained each dependency and showed PowerShell commands to run the app.
- **Modifications Made:** Created initial backend project skeleton in `server/` (later renamed to `backend/`). User then updated local PostgreSQL setup and created the `tasktracker` database.
- **Verification Performed:**
  - `mvn clean package -DskipTests` → `BUILD SUCCESS` (13.9s).
  - First startup check reached local `postgresql-x64-17` and honestly failed with `FATAL: password authentication failed for user "postgres"`.
  - After user configured PostgreSQL and created the `tasktracker` DB, re-ran `mvn package -DskipTests` and launched the JAR → `Started TasktrackerApplication in 6.392 seconds` (PostgreSQL 17.5).

---

## Entry 3 — Entity & Repository Layer
- **Tool:** Google Antigravity (Gemini)
- **Date:** 2026-12-27
- **Prompt Summary:** Requested `entity/TaskStatus.java`, `entity/Task.java`, and `repository/TaskRepository.java` with proper JPA constraints, no unnecessary custom queries, clean Lombok usage, annotation explanations, and Hibernate table verification.
- **AI Output:** Created all three files using `@Table(name = "tasks")` (correcting `"taks"`), `@Enumerated(EnumType.STRING)`, `@GeneratedValue(strategy = GenerationType.IDENTITY)`, explicit `@Getter`/`@Setter`/`@Builder` (avoiding `@Data` on JPA entities), and `@PrePersist` default status safeguard.
- **Modifications Made:** Added `TaskStatus.java`, `Task.java`, and `TaskRepository.java`.
- **Verification Performed:** Ran `mvn clean test` → verified Hibernate executed `create table tasks (...)` with `CHECK (status in ('TODO','IN_PROGRESS','COMPLETED'))` and `TasktrackerApplicationTests` passed (`Tests run: 1, Failures: 0, Errors: 0`, `BUILD SUCCESS`).

---

## Entry 4 — DTOs, Mapper, Service Layer & Unit Tests
- **Tool:** Google Antigravity (Gemini)
- **Date:** 2026-12-27
- **Prompt Summary:** Requested `TaskRequestDTO`, `TaskResponseDTO`, `TaskMapper`, `TaskService`, `TaskServiceImpl` (constructor injection, default `TODO`, `@Transactional`, meaningful exception), followed by constraint alignment (`description` max `1000`, `title` column length `100`) and 11 JUnit 5 + Mockito tests in `TaskServiceImplTest.java` without connecting to PostgreSQL.
- **AI Output:** Created DTOs, mapper, `TaskNotFoundException`, `TaskService`, `TaskServiceImpl`, updated validation/column lengths, and wrote 11 unit tests using `@ExtendWith(MockitoExtension.class)` and `@Spy TaskMapper`.
- **Modifications Made:** Created 6 main source files and `TaskServiceImplTest.java`; updated `TaskRequestDTO.java` (`description` max `1000`) and `Task.java` (`title` length `100`).
- **Verification Performed:** Ran `mvn clean test` → Hibernate auto-altered `tasks.title` to `varchar(100)`; **12 tests run, 0 failures, 0 errors** (`TaskServiceImplTest`: 11, `TasktrackerApplicationTests`: 1), `BUILD SUCCESS`.

---

## Entry 5 — Controller, Global Exception Handler & MockMvc Tests
- **Tool:** Google Antigravity (Gemini)
- **Date:** 2026-12-27
- **Prompt Summary:** Requested `TaskController` (`/api/tasks`, 5 CRUD endpoints), `GlobalExceptionHandler` (`@RestControllerAdvice` for `404`, `400` validation, `400` malformed JSON/enum), and `TaskControllerTest` using JUnit 5, Mockito, and MockMvc.
- **AI Output:** Created `TaskController.java`, `ErrorResponse.java`, `GlobalExceptionHandler.java`, and `TaskControllerTest.java` (`@WebMvcTest` with `@MockitoBean`).
- **Modifications Made:** Added the 4 files above.
- **Verification Performed:** Ran `mvn clean test` → **20 tests run, 0 failures, 0 errors** (`TaskControllerTest`: 8, `TaskServiceImplTest`: 11, `TasktrackerApplicationTests`: 1), `BUILD SUCCESS`.

---

## Entry 6 — JaCoCo Coverage & Live Backend CRUD Verification
- **Tool:** Google Antigravity (Gemini)
- **Date:** 2026-12-27
- **Prompt Summary:** Requested JaCoCo configuration targeting ≥ 80% line coverage without excluding important classes, meaningful tests for uncovered branches, and later live HTTP verification of all 5 CRUD endpoints plus PostgreSQL persistence and security audit.
- **AI Output:** Added `jacoco-maven-plugin:0.8.12` to `pom.xml`, created `TaskMapperTest.java` (5 tests), added 5 HTTP edge-case tests to `TaskControllerTest.java`, ran live CRUD tests across JVM restarts, and flagged a hardcoded default password in `application.properties` and missing root `.gitignore`.
- **Modifications Made:** Updated `pom.xml` and `TaskControllerTest.java`; created `TaskMapperTest.java`.
- **Verification Performed:**
  - `mvn clean verify` → **30 tests run, 0 failures, 0 errors**; JaCoCo **91.30% line coverage** (84/92 lines), `All coverage checks have been met.`.
  - Live HTTP verification on port `8080`: `POST` (`201`), `GET` all (`200`), `GET /{id}` (`200`), restart persistence check #1 (`200`), `PUT` (`200`), restart persistence check #2 (`200`), blank title (`400`), nonexistent ID (`404`), `DELETE` (`204`), confirm delete (`404`).

---

## Entry 7 — Security Cleanup & Root `.gitignore`
- **Tool:** Google Antigravity (Gemini)
- **Date:** 2026-12-27
- **Prompt Summary:** Requested removing the hardcoded fallback password from `application.properties` (`spring.datasource.password=${DB_PASSWORD}`), creating root `.gitignore`, and verifying build + JaCoCo.
- **AI Output:** Updated `application.properties` without exposing credentials, created `.gitignore`, detected and removed a duplicate manual constructor in `TaskController.java` that conflicted with `@RequiredArgsConstructor`, and ran verification.
- **Modifications Made:** Modified `application.properties` and `TaskController.java`; created root `.gitignore`.
- **Verification Performed:** Confirmed `application.properties` contains literal `${DB_PASSWORD}` in both `src` and `target`; ran `mvn clean verify` → **30 tests passed**, JaCoCo **91.30% line coverage**, `BUILD SUCCESS`.

---

## Entry 8 — Frontend React 18 App, Tests & CORS Integration
- **Tool:** Google Antigravity (Gemini)
- **Date:** 2026-12-27
- **Prompt Summary:** Requested step-by-step frontend development in React 18 + TypeScript + Axios + React Router + React Testing Library (`http://localhost:3000`), followed by Spring Boot CORS configuration (no wildcards), full-stack startup, and verification.
- **AI Output:** Initialized Vite + React 18 + TypeScript project; created `Task.ts`, `api.ts` (Axios + error interceptor), `taskService.ts`, `Dashboard`, `TaskList`, `TaskCard`, `TaskForm`, `ConfirmDialog`, `useIsMobile`, `taskUtils`, and 28 Vitest/RTL tests. Fixed a slow `userEvent.type` on a 1001-char test input by switching to `fireEvent.change`. Added `CorsConfig.java` (`app.cors.allowed-origins=${CORS_ALLOWED_ORIGINS:http://localhost:3000}`) and 2 CORS preflight tests.
- **Modifications Made:** Created frontend source/test files in `client/` (later renamed to `frontend/`); added `CorsConfig.java`, appended CORS property to `application.properties`, and added 2 CORS tests to `TaskControllerTest.java`.
- **Verification Performed:**
  - Backend `mvn clean verify` → **32 tests passed**, JaCoCo **92.38% line coverage** (97/105 lines), `BUILD SUCCESS`.
  - Frontend `npm.cmd run build` → passed (`3.48s`); `npm.cmd test` → **5 test files, 28 tests passed**.
  - Live HTTP CORS checks: `Origin: http://localhost:3000` allowed (`200 OK`); `Origin: https://untrusted.example` rejected (`403 Forbidden`); live frontend responded `200 OK` on `http://localhost:3000`.
  - **Not completed / blocked:** Automated Chrome browser E2E test could not attach because Chrome remote debugging was not enabled (`DevToolsActivePort` not found).

---

## Entry 9 — Documentation, `.gitignore`, Secret Audit & Folder Rename Attempt
- **Tool:** Google Antigravity (Gemini)
- **Date:** 2026-12-27
- **Prompt Summary:** Requested inspecting the project, renaming `server/` → `backend/` and `client/` → `frontend/`, creating root `.gitignore`, auditing config files for secrets, creating `README.md` and `AI_LOG.md`, checking Git status without pushing, and verifying build/tests.
- **AI Output:** Verified no `.git` repository exists yet and `application.properties` contains only `spring.datasource.password=${DB_PASSWORD}`. Created/updated `.gitignore`, `README.md`, and `AI_LOG.md`. Attempted renaming both folders, which Windows blocked due to active process/workspace locks (`javaw.exe` PID `21756`, `node.exe` PID `8060`, `esbuild.exe` PID `22932`, and `agy.exe` PID `17672`).
- **Modifications Made:** Updated root `.gitignore`; created `README.md` and `AI_LOG.md`. No source/test files were moved or deleted.
- **Verification Performed:** Confirmed `server/src` still has 19 files and `client/src` still has 25 files. Post-rename `mvn clean verify`, `npm.cmd run build`, and `npm.cmd test` were not re-run yet because the rename is pending closure of those locking processes.

---

## Entry 10 — Initial GitHub Push & Docker Setup
- **Tool:** Google Antigravity (Gemini)
- **Date:** 2026-12-27
- **Prompt Summary:** Requested keeping `server/` and `client/` as named, auditing the project, initializing Git on `main` and pushing to `https://github.com/ShreyDubey123/Tarkasha_Lab.git`, creating Dockerfiles, `nginx.conf`, `docker-compose.yml`, and `.env.example`, testing Docker if installed, updating `README.md` / `AI_LOG.md`, and pushing Docker + docs changes.
- **AI Output:**
  - Phase 1: Fixed `.gitignore` to cover `server/` and `client/` (plus `.factorypath`), deduplicated a repeated CORS block in `application.properties`, confirmed no secrets/credentials, and re-verified both backend and frontend builds/tests.
  - Phase 2: Initialized Git on `main`, confirmed remote was empty, unstaged `server/.factorypath`, committed 55 files as `61e5bb7`, and pushed `main` to GitHub.
  - Phase 3: Created `server/Dockerfile`, `server/.dockerignore`, `client/Dockerfile`, `client/.dockerignore`, `client/nginx.conf`, `docker-compose.yml` (PostgreSQL 17, backend, frontend, named volume, healthchecks, internal network, no hardcoded passwords), and `.env.example`.
  - Phase 4: Checked for Docker CLI and Docker Desktop install paths — confirmed Docker is **not installed** on this machine, so image builds and container runtime tests could not be executed locally.
  - Phase 5: Updated `README.md` to reference `server/`/`client/` and full Docker Compose instructions, and appended this entry to `AI_LOG.md`.
- **Modifications Made:** Updated `.gitignore`, `server/src/main/resources/application.properties`, `README.md`, `AI_LOG.md`; created `server/Dockerfile`, `server/.dockerignore`, `client/Dockerfile`, `client/.dockerignore`, `client/nginx.conf`, `docker-compose.yml`, `.env.example`.
- **Verification Performed:**
  - Backend `mvn clean verify` → **32 tests passed, 0 failures, 0 errors**, JaCoCo `All coverage checks have been met.` (`BUILD SUCCESS`).
  - Frontend `npm.cmd run build` → passed (`2.07s`); `npm.cmd test` → **5 test files, 28 tests passed**.
  - Git push verified (`origin/main` updated with commit `61e5bb7`; Docker + docs commit follows immediately).
  - **Not completed / blocked:** `docker compose up --build -d` and live containerized CRUD/persistence checks require installing Docker Desktop locally.
