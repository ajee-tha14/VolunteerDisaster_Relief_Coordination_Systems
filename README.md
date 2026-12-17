# Volunteer Disaster Relief Coordination System

A full-stack disaster relief coordination platform built with **React + Vite (JavaScript & CSS)**, **Java 25 + Spring Boot 4 (Spring Security, JWT, BCrypt, Spring Data JPA)**, and **MySQL 8.0.46**.

---

## Overview & Problem Statement
During floods, cyclones, earthquakes, and other emergencies, manual volunteer and resource coordination causes critical delays. This platform centralizes disaster tracking, deterministic affected-area prioritization, skill-matched & workload-balanced volunteer assignment, task lifecycle tracking, warehouse resource inventory & allocations, emergency SOS alerts, notifications, and operational reports.

### Objectives
- Provide secure, role-based access for **Admins**, **Volunteers**, and **Relief Coordinators**.
- Rank affected areas deterministically using population affected, severity, urgency, and required support.
- Recommend verified, available volunteers matching required skills while enforcing workload limits.
- Track relief tasks end-to-end (`OPEN -> ASSIGNED -> ACCEPTED -> IN_PROGRESS -> COMPLETED -> VERIFIED`).
- Manage warehouse supplies with low-stock alerts and transactional allocations.
- Enable instant emergency SOS alerts and operational analytics backed by MySQL.

---

## User Roles
| Role | Key Capabilities |
| :--- | :--- |
| **ADMIN** | Manage users & roles, verify volunteers, CRUD disasters, manage affected areas & tasks, manage warehouse resources, acknowledge/resolve SOS alerts, view system reports. |
| **VOLUNTEER** | Register & log in, update skills/location/availability/experience, browse suitable tasks, accept/reject assignments, report task progress, view history, trigger SOS alerts, manage notifications. |
| **RELIEF_COORDINATOR** | Monitor disasters & affected areas, match & assign volunteers with workload balancing, monitor tasks, allocate & deliver resources, respond to SOS alerts, review operational reports. |

---

## Technology Stack
- **Frontend:** React 18, Vite 6, JavaScript (ES2023+), HTML5, CSS3, React Router v6, Axios, Lucide Icons, Vitest + React Testing Library
- **Backend:** Java 25 (`Temurin 25`), Spring Boot `4.0.10`, Spring Web, Spring Security, Spring Data JPA, Hibernate, Jakarta Bean Validation, JJWT `0.12.6`, BCrypt, Maven Wrapper (`mvnw.cmd`)
- **Database:** MySQL `8.0.46` (`volunteer_disaster`)

---

## Folder Structure
```text
VolunteerDisaster_Relief_Coordination_Systems/
├── .agents/skills/             # Project-specific Agent Skills
├── backend/                    # Spring Boot 4.0.10 REST API (Java 25 + Maven Wrapper)
│   ├── mvnw, mvnw.cmd, pom.xml
│   └── src/
│       ├── main/java/com/disasterrelief/
│       │   ├── config/         # CORS configuration
│       │   ├── controller/     # REST endpoints
│       │   ├── dto/            # Request/response DTOs & validation
│       │   ├── entity/         # JPA entities & converters
│       │   ├── enums/          # Role, TaskStatus, PriorityLevel, etc.
│       │   ├── exception/      # GlobalExceptionHandler & custom exceptions
│       │   ├── repository/     # Spring Data JPA repositories
│       │   ├── security/       # JwtService, JwtAuthenticationFilter, SecurityConfig
│       │   └── service/        # Business rules, scoring, matching, workflows
│       └── test/               # Unit, repository, and MockMvc integration tests
├── database/                   # Non-destructive schema.sql & seed.sql
├── docs/                       # Architecture, ER diagrams, API docs, testing, recovery report
├── frontend/                   # React + Vite SPA
│   └── src/
│       ├── components/         # Reusable UI & shared feature modules
│       ├── context/            # AuthContext
│       ├── layouts/            # PublicLayout & DashboardLayout
│       ├── pages/              # Public, Admin, Volunteer, and Coordinator pages
│       ├── services/           # Axios API client & reliefService
│       ├── styles/             # Navy & Emergency Orange theme CSS
│       └── test/               # Vitest component & workflow tests
├── AGENTS.md
├── CHANGELOG.md
├── ENVIRONMENT_SETUP.md
├── .env.example
└── README.md
```

---

## Database Setup (`MySQL 8.0.46`)
1. Ensure MySQL Server 8.0 is running on `127.0.0.1:3306`.
2. Copy `.env.example` to `.env` in the repository root and set your local `DB_PASSWORD` and `JWT_SECRET` (never commit `.env`):
   ```env
   DB_HOST=localhost
   DB_PORT=3306
   DB_NAME=volunteer_disaster
   DB_USERNAME=root
   DB_PASSWORD=<your_mysql_password>
   JWT_SECRET=<random_64_char_secret>
   ```
3. Apply the non-destructive schema and optional sample seed data:
   ```powershell
   $env:MYSQL_PWD = "<your_mysql_password>"
   Get-Content database\schema.sql -Raw | & "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -h 127.0.0.1 -P 3306 -u root
   Get-Content database\seed.sql -Raw | & "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -h 127.0.0.1 -P 3306 -u root
   Remove-Item Env:MYSQL_PWD
   ```

Core tables: `users`, `volunteer_profiles`, `disasters`, `affected_areas`, `relief_tasks`, `task_assignments`, `resources`, `resource_allocations`, `sos_alerts`, `notifications`. See [docs/database-design.md](./docs/database-design.md) and [docs/diagrams/ER.dbml](./docs/diagrams/ER.dbml).

---

## Running Locally

### 1. Backend (Spring Boot 4 + Java 25)
```powershell
cd backend
.\mvnw.cmd spring-boot:run
```
Backend API starts on `http://localhost:8080` and automatically loads `../.env`.

### 2. Frontend (React + Vite)
```powershell
cd frontend
npm install
npm run dev
```
Frontend opens on `http://localhost:5173` and proxies `/api` requests to `http://localhost:8080`.

---

## API Documentation Summary
Full details in [docs/api-endpoints.md](./docs/api-endpoints.md):
- **Public & Auth:** `GET /api/health`, `GET /api/public/overview`, `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- **Admin Users:** `GET/POST /api/admin/users`, `PATCH /api/admin/users/{id}/status`, `PATCH /api/admin/users/{id}/role`
- **Volunteers:** `GET/PUT /api/volunteers/me`, `GET /api/volunteers`, `PATCH /api/volunteers/{id}/verify`, `GET /api/volunteers/match`
- **Disasters & Areas:** `GET/POST/PUT/DELETE /api/disasters`, `GET/POST/PUT/DELETE /api/areas`, `GET /api/areas/paged`
- **Tasks & Assignments:** `GET/POST/PUT/DELETE /api/tasks`, `GET /api/tasks/available`, `GET /api/tasks/paged`, `PATCH /api/tasks/{id}/verify`, `GET /api/assignments`, `GET /api/assignments/my`, `POST /api/assignments/assign`, `POST /api/assignments/accept/{taskId}`, `PATCH /api/assignments/{id}/progress`
- **Resources & Allocations:** `GET/POST/PUT/DELETE /api/resources`, `GET/POST /api/allocations`, `PATCH /api/allocations/{id}/status`
- **SOS, Notifications & Reports:** `GET/POST /api/sos`, `GET /api/sos/my`, `PATCH /api/sos/{id}/status`, `GET /api/notifications`, `GET /api/notifications/unread-count`, `PATCH /api/notifications/{id}/read`, `PATCH /api/notifications/read-all`, `GET /api/reports/summary`

---

## Testing & Verification
- **Backend Tests (JUnit 5 + Mockito + MockMvc + H2):**
  ```powershell
  cd backend
  .\mvnw.cmd test
  ```
- **Frontend Tests (Vitest + React Testing Library) & Build:**
  ```powershell
  cd frontend
  npm test
  npm run build
  ```

---

## Future Scope (Not Implemented)
- AI-based Volunteer Recommendation
- AI-based Demand Prediction
- IoT Disaster Monitoring
- GPS Location Tracking
- Predictive Resource Allocation

## Limitations
The platform is a coordination and resource-tracking system. It does **not** provide direct medical treatment, physical rescue operations, or replace official government emergency response systems.
