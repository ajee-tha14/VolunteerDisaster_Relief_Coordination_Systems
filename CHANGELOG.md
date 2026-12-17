# Changelog

All notable changes to the **Volunteer Disaster Relief Coordination System** are documented in this file.

## [1.0.0] - 2026-12-17

### Added
- **Project Foundation & Skills:** Added `AGENTS.md`, project skills in `.agents/skills/` (`disaster-relief-backend`, `disaster-relief-frontend`, `mysql-schema-safety`), `ENVIRONMENT_SETUP.md`, `docs/architecture.md`, `docs/database-design.md`, `docs/api-endpoints.md`, `docs/testing.md`, and `docs/migration-plan.md`.
- **Database (`MySQL 8.0.46`):** Created safe, non-destructive `database/schema.sql` and `database/seed.sql` for `volunteer_disaster` preserving legacy records while adding all 10 normalized tables.
- **Spring Boot 4.0.10 Backend (Java 25 + Maven Wrapper):**
  - Stateless JWT authentication and BCrypt password hashing (`SecurityConfig`, `JwtService`, `AuthController`).
  - Role-based endpoints for `ADMIN`, `VOLUNTEER`, and `RELIEF_COORDINATOR`.
  - User management, volunteer profile & verification, workload-balanced skill matching (`VolunteerService`), disaster & affected-area CRUD, configurable deterministic Priority Scoring (`PriorityScoringService`), task lifecycle workflow (`OPEN -> ASSIGNED -> ACCEPTED -> IN_PROGRESS -> COMPLETED -> VERIFIED`), warehouse resource inventory & transactional allocations, SOS emergency alerts, notifications, operational reports, and pagination (`PageResponse`).
- **React + Vite Frontend (JavaScript + CSS):**
  - Navy blue and emergency orange responsive UI with `PublicLayout`, `DashboardLayout`, `AuthContext`, `ProtectedRoute`, `StatCard`, `StatusBadge`, `SimpleBarChart`, `Modal`, and `PaginationBar`.
  - Complete Public (`Landing`, `About`, `Login`, `Register`), Admin (9 pages), Volunteer (8 pages), and Relief Coordinator (9 pages) views connected to live Spring Boot REST APIs.
- **Testing & Verification:**
  - Backend: 11 JUnit 5 / Mockito / MockMvc integration & unit tests passing across 6 test classes (`AuthIntegrationTest`, `PagedEndpointsIntegrationTest`, `PriorityScoringAndMatchingUnitTest`, `RepositoryTest`, `WorkflowIntegrationTest`, `WorkloadAndStockUnitTest`).
  - Frontend: 12 Vitest + React Testing Library tests passing across 5 test files, plus verified Vite production bundle.
  - Live E2E: Verified Spring Boot `4.0.10` connected to live MySQL `8.0.46` (`JPA_DDL_AUTO=validate`) across registration, login, area priority scoring, volunteer verification, task workflow, resource allocation, SOS alert resolution, notifications, and reports.
