# System Architecture & Implementation Plan

## 1. Layered Architecture
- **Presentation Layer (`frontend/`):** React + Vite + CSS SPA served on port `5173`. Communicates via REST/JSON with `Authorization: Bearer <JWT>`.
- **API & Security Layer (`backend/.../controller`, `security`, `exception`):** Spring Boot `4.0.10` (Java 25) REST controllers, stateless JWT filter, `@PreAuthorize` role enforcement (`ADMIN`, `VOLUNTEER`, `RELIEF_COORDINATOR`), Bean Validation (`@Valid`), and `GlobalExceptionHandler`.
- **Business Logic Layer (`backend/.../service`):** Transactional services implementing:
  - **Disaster Priority Scoring:** `priority_score = (severity_score * 4) + (urgency_score * 4) + min(20, population_affected / 500)` mapped to `CRITICAL` (>=75), `HIGH` (>=50), `MEDIUM` (>=25), `LOW` (<25).
  - **Volunteer-Task Matching & Workload Balancing:** Filters verified & available volunteers matching `required_skill` and ranks them by fewest active assignments (`ASSIGNED`, `ACCEPTED`, `IN_PROGRESS`), then higher experience.
  - **Resource Stock & Allocation Tracking:** Atomically reserves inventory and transitions stock status (`AVAILABLE`, `LOW_STOCK`, `DEPLETED`).
  - **Automatic Notifications:** Emits persistent notifications on task assignment, task status changes, resource allocation, and SOS alerts.
- **Persistence Layer (`backend/.../repository`, `entity`):** Spring Data JPA / Hibernate backed by MySQL `8.0.46` (`volunteer_disaster`).

## 2. Database ER Overview
See [ER.dbml](./diagrams/ER.dbml) and [schema.sql](../database/schema.sql) for the normalized 10-table schema:
`users` 1—0..1 `volunteer_profiles`, `disasters` 1—N `affected_areas` 1—N `relief_tasks` 1—N `task_assignments` N—1 `volunteer_profiles`, `affected_areas` 1—N `resource_allocations` N—1 `resources`, `volunteer_profiles` 1—N `sos_alerts`, `users` 1—N `notifications`.

## 3. Frontend Page Architecture
- **Public:** `/` (Landing), `/about` (About & Scope/Limitations), `/login`, `/register`
- **Admin (`/admin/*`):** Dashboard, Users, Volunteers, Disasters, Affected Areas, Tasks, Resources, Reports
- **Volunteer (`/volunteer/*`):** Dashboard, Profile, Available Tasks, Assigned Tasks, Task Progress, SOS Alerts, Notifications
- **Relief Coordinator (`/coordinator/*`):** Dashboard, Affected Areas, Volunteer Assignment, Task Monitoring, Resource Monitoring, Reports

## 4. Module Development & Commit Sequence (50+ Genuine Commits)
1. **Milestone 1 (Commits 1–5):** Repo init, `.gitignore`, `.env.example`, docs, `.agents/skills/`, `AGENTS.md`, SQL schema
2. **Milestone 2 (Commits 6–10):** React + Vite init, CSS design tokens, layouts, AuthContext, Public pages
3. **Milestone 3 (Commits 11–15):** Spring Boot 4 + Maven Wrapper init, `application.yml`, CORS, `ApiResponse`, `GlobalExceptionHandler`, `/api/health`
4. **Milestone 4 (Commits 16–20):** MySQL schema application, JPA entities, enums, repositories, repository tests
5. **Milestone 5 (Commits 21–25):** Spring Security + JWT + BCrypt + AuthController + Auth tests
6. **Milestone 6 (Commits 26–30):** Admin User & Volunteer verification APIs + Admin UI pages
7. **Milestone 7 (Commits 31–35):** Disasters, Affected Areas, Priority Scoring APIs + UI pages
8. **Milestone 8 (Commits 36–40):** Relief Tasks, Assignments, Matching & Workload Balancing + Task UI pages
9. **Milestone 9 (Commits 41–45):** Resources, Allocations, SOS Alerts, Notifications, Reports APIs & UI pages
10. **Milestone 10 (Commits 46–55):** Full E2E verification, Vitest frontend tests, integration tests, responsive polish, README + screenshots, pre-push audit
