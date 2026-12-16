# Volunteer Disaster Relief Coordination System — Agent Guidelines

## Project Identity & Stack
- **Frontend:** React + Vite + JavaScript + CSS (Responsive emergency-management UI)
- **Backend:** Java 25 + Spring Boot 4 (`4.0.10`) + Maven Wrapper (`mvnw.cmd`) + Spring Web + Spring Data JPA + Spring Security + JWT + Bean Validation
- **Database:** MySQL 8.0.46 (`volunteer_disaster`)
- **Roles:** `ADMIN`, `VOLUNTEER`, `RELIEF_COORDINATOR`

## Mandatory Architecture & Coding Standards
1. **Layered Backend:** Strictly follow `Controller -> Service -> Repository -> Database`. Never place business logic or direct repository/SQL queries inside controllers.
2. **DTOs & Validation:** Always use request/response DTOs with Jakarta Bean Validation (`@Valid`) and a centralized `@RestControllerAdvice` exception handler returning consistent JSON responses. Never expose JPA entities or password hashes in API responses.
3. **Security:** Hash passwords with BCrypt (`BCryptPasswordEncoder`). Authenticate statelessly via signed JWT Bearer tokens and enforce role checks (`@PreAuthorize` + SecurityFilterChain).
4. **Real Data Only:** Connect every frontend page and widget to live Spring Boot REST endpoints. Never ship fake buttons, placeholder stats, or hardcoded mock records as live system data.
5. **No Future Scope Without Approval:** Do not implement AI recommendation, AI demand prediction, IoT monitoring, GPS tracking, or predictive allocation without explicit user approval.

## Credentials & Database Safety
- Never hardcode database passwords, JWT secrets, or API keys in source files, tests, or documentation.
- Load secrets exclusively through environment variables (`.env` locally, gitignored; `.env.example` for templates).
- Never drop databases, truncate tables, or alter existing MySQL data without explicit user approval after read-only inspection.

## Skills Preservation & Workflow
- Project-specific skills live in `.agents/skills/*/SKILL.md`. Preserve any user-provided skill files added later without overwriting their instructions.
- Run relevant backend/frontend tests after each module and fix failures before committing.
- Create genuine, incremental Git commits per completed milestone (never empty/artificial commits, never force-push, and never push to GitHub without explicit user approval).
