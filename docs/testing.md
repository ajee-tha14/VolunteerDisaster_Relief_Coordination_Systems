# Testing Strategy & Verification Guide

## Backend Testing (`backend/`)
- **Unit & Service Tests:** JUnit 5 + Mockito testing priority scoring, volunteer workload balancing, task transition validation, resource stock updates, and SOS alerts.
- **Repository Tests:** Spring Data JPA tests verifying custom queries, uniqueness constraints, and sorting.
- **Controller & Security Integration Tests:** `MockMvc` tests covering JWT authentication, BCrypt login, `@Valid` DTO validation errors, and role-based access control (`ADMIN`, `VOLUNTEER`, `RELIEF_COORDINATOR`).
- **Command:** `cd backend; .\mvnw.cmd test`

## Frontend Testing (`frontend/`)
- **Component & Form Tests:** Vitest + React Testing Library verifying form validation, auth context, protected role routes, API error handling, and dashboard components.
- **Command:** `cd frontend; npm test`

## End-to-End Verification Checklist
1. Register & login across all 3 roles (`ADMIN`, `VOLUNTEER`, `RELIEF_COORDINATOR`).
2. Verify MySQL persistence in `volunteer_disaster`.
3. Create disaster -> create affected area (auto-priority score) -> create relief task -> match volunteer -> assign task -> accept -> update progress -> complete -> verify.
4. Add resource -> allocate to area -> confirm transactional stock decrement & low-stock alert.
5. Trigger SOS alert -> notify Admin/Coordinator -> acknowledge -> resolve.
6. Verify operational reports & charts reflect real MySQL data.
