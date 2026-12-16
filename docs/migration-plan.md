# Express to Spring Boot & React Migration Plan

## 1. Existing Repository Inventory
Source inspected (read-only, untouched): `C:\Users\Admin\OneDrive\Documents\volunteerDisasterRelief_coordination_System` (`https://github.com/ajee-tha14/volunteerDisaster.git`, branch `main`, 8 commits).

### Existing Assets Preserved
- `LICENSE` (MIT) -> copied to root `LICENSE`
- `problem_statement.md` -> copied to `docs/problem_statement.md`
- `doc/diagram/` (`Architecture.mmd`, `Architecture.png`, `class_Diagram.mmd`, `class_Diagram.png`, `ER.dbml`, `ER.png.png`) -> copied to `docs/diagrams/`

### Existing Express Backend Modules -> Spring Boot 4 Replacement
| Legacy Express File | Existing Functionality | New Spring Boot Module | Key Improvements |
| :--- | :--- | :--- | :--- |
| `backend/db.js` | Direct `mysql2` connection with hardcoded password | `application.yml` + Spring Data JPA + HikariCP | Credentials via env vars only; connection pooling |
| `backend/userRoutes.js` | Plaintext register/login (`volunteer`, `coordinator`, `affected_person`) | `AuthController` + `AuthService` + `JwtService` + `UserController` | BCrypt hashing, stateless JWT, roles `ADMIN`, `VOLUNTEER`, `RELIEF_COORDINATOR` |
| `backend/profileRoutes.js` | `GET/PUT /api/profiles/:userId` | `VolunteerController` + `VolunteerService` | JWT-scoped profile updates, verification workflow, workload count & skill matching |
| `backend/taskRoutes.js` | `GET /api/tasks`, `POST /api/tasks/assign`, `GET /api/tasks/assigned/:userId` | `ReliefTaskController` + `AssignmentController` + `MatchingService` | Full task lifecycle, workload-balanced volunteer matching, progress tracking |
| `backend/reliefRequestRoutes.js` | `POST /api/relief-requests`, `GET /api/relief-requests/user/:userId` | `ResourceController` + `ResourceAllocationController` | Inventory tracking, low-stock alerts, transactional allocation to affected areas |
| *Missing in Express* | Disasters, Areas, Priority Scoring, SOS, Notifications, Reports | `DisasterController`, `AffectedAreaController`, `SosAlertController`, `NotificationController`, `ReportController` | Full end-to-end disaster relief operations |

### Existing Static Frontend -> React + Vite SPA
- Legacy static HTML pages (`index.html`, `login.html`, `register.html`, `dashboard.html`, `profile.html`, `tasks.html`, `assigned-tasks.html`, `task-history.html`, `resources.html`, `notifications.html`, `reports.html`) and `frontend/js/script.js` are replaced by modular React components, protected role-based routes, shared `AuthContext`, and live REST API services under `frontend/src/`.

## 2. Safety Rules Followed
- The previous repository was never modified or deleted.
- Existing MySQL database `volunteer_disaster` will be inspected in read-only mode before applying `database/schema.sql`.
