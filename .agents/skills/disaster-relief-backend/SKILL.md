---
name: disaster-relief-backend
description: >-
  Guides Spring Boot 4 and Java 25 backend development for the Volunteer Disaster
  Relief Coordination System. Use when creating or modifying entities, DTOs,
  repositories, services, controllers, security, or backend tests.
---

# Disaster Relief Backend Skill

## Stack & Structure
- Java 25 (`Temurin 25`), Spring Boot `4.0.10`, Maven Wrapper (`./mvnw.cmd`).
- Package root: `com.disasterrelief` with subpackages `config`, `controller`, `service`, `repository`, `entity`, `dto`, `security`, `exception`.

## Implementation Rules
1. **Layered Separation:** Controllers handle HTTP mapping, `@Valid` DTOs, and response wrapping (`ApiResponse<T>`). Services own transactions (`@Transactional`), business rules, priority scoring, workload balancing, and notifications. Repositories extend `JpaRepository`.
2. **Security & Auth:**
   - Passwords must be encoded with `BCryptPasswordEncoder`.
   - JWT tokens carry `sub` (email), `userId`, and `role` (`ADMIN`, `VOLUNTEER`, `RELIEF_COORDINATOR`), signed via `JWT_SECRET` environment variable.
   - Public endpoints are restricted to `/api/auth/**`, `/api/health`, and read-only `/api/public/**`.
3. **Domain Algorithms (Non-AI):**
   - **Disaster Priority Scoring:** Compute `priority_score` deterministically from `population_affected`, `severity_score`, and `urgency_score`, mapping to `CRITICAL`, `HIGH`, `MEDIUM`, or `LOW`.
   - **Volunteer Matching & Workload Balancing:** Filter `VERIFIED` and `AVAILABLE` volunteers matching the task's `required_skill` and sort ascending by active (`ASSIGNED`, `ACCEPTED`, `IN_PROGRESS`) task count.
   - **Resource Allocation:** Validate stock before allocating and decrement `resources.quantity_available` inside a `@Transactional` service method, updating resource status (`AVAILABLE`, `LOW_STOCK`, `DEPLETED`).
4. **Testing:** Write JUnit 5 + Mockito service tests, `@DataJpaTest` / repository tests, and `MockMvc` controller/security integration tests. Run `.\mvnw.cmd test` after every module.
