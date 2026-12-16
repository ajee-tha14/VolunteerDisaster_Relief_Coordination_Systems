# REST API Specification

All responses use a consistent JSON envelope:
```json
{
  "success": true,
  "message": "...",
  "data": {},
  "timestamp": "2026-12-16T06:00:00Z"
}
```

## Public & Auth
- `GET /api/health` — Service & database health check
- `GET /api/public/overview` — Aggregated non-sensitive counts for Landing/About pages
- `POST /api/auth/register` — Register user (`ADMIN`, `VOLUNTEER`, `RELIEF_COORDINATOR`)
- `POST /api/auth/login` — Authenticate and return JWT + user profile
- `GET /api/auth/me` — Get current authenticated user

## Admin & Users (`ADMIN`)
- `GET /api/admin/users` — List/filter users by role or status
- `PATCH /api/admin/users/{id}/status` — Activate/deactivate user
- `PATCH /api/admin/users/{id}/role` — Update user role
- `GET /api/admin/activity` — Recent operational activity feed

## Volunteers (`ADMIN`, `RELIEF_COORDINATOR`, `VOLUNTEER`)
- `GET /api/volunteers/me` — Get own volunteer profile (`VOLUNTEER`)
- `PUT /api/volunteers/me` — Update skills, location, availability, phone, experience (`VOLUNTEER`)
- `GET /api/volunteers` — List volunteers with active task counts (`ADMIN`, `RELIEF_COORDINATOR`)
- `PATCH /api/volunteers/{id}/verify` — Verify or reject volunteer (`ADMIN`)
- `GET /api/volunteers/match` — Workload-balanced volunteer recommendations by skill (`ADMIN`, `RELIEF_COORDINATOR`)

## Disasters & Affected Areas
- `GET /api/disasters` — List disasters (`Authenticated`)
- `POST /api/disasters` / `PUT /api/disasters/{id}` / `DELETE /api/disasters/{id}` (`ADMIN`)
- `GET /api/areas` — List affected areas sorted by priority score (`Authenticated`)
- `POST /api/areas` / `PUT /api/areas/{id}` / `DELETE /api/areas/{id}` (`ADMIN`; coordinator can update severity/support via `PATCH /api/areas/{id}`)

## Relief Tasks & Assignments
- `GET /api/tasks` — List/filter tasks (`Authenticated`)
- `GET /api/tasks/available` — Open/suitable tasks for volunteers (`VOLUNTEER`)
- `POST /api/tasks` / `PUT /api/tasks/{id}` / `DELETE /api/tasks/{id}` (`ADMIN`, `RELIEF_COORDINATOR` for create/update; `ADMIN` for delete)
- `POST /api/assignments/assign` — Coordinator/Admin assigns volunteer (`ADMIN`, `RELIEF_COORDINATOR`)
- `POST /api/assignments/accept/{taskId}` — Volunteer self-accepts available task (`VOLUNTEER`)
- `GET /api/assignments/my` — Volunteer's assigned tasks (`VOLUNTEER`)
- `GET /api/assignments` — All assignments for monitoring (`ADMIN`, `RELIEF_COORDINATOR`)
- `PATCH /api/assignments/{id}/progress` — Update progress % / status (`VOLUNTEER`, `RELIEF_COORDINATOR`, `ADMIN`)

## Resources & Allocations
- `GET /api/resources` — List inventory & low-stock flags (`Authenticated`)
- `POST /api/resources` / `PUT /api/resources/{id}` / `DELETE /api/resources/{id}` (`ADMIN`)
- `GET /api/allocations` — List resource allocations (`ADMIN`, `RELIEF_COORDINATOR`)
- `POST /api/allocations` — Request/allocate resource to affected area (`ADMIN`, `RELIEF_COORDINATOR`)
- `PATCH /api/allocations/{id}/status` — Mark `ALLOCATED`, `DELIVERED`, or `CANCELLED` (`ADMIN`, `RELIEF_COORDINATOR`)

## SOS Alerts, Notifications & Reports
- `POST /api/sos` — Trigger SOS alert (`VOLUNTEER`)
- `GET /api/sos` — List all SOS alerts (`ADMIN`, `RELIEF_COORDINATOR`) or own (`GET /api/sos/my` for `VOLUNTEER`)
- `PATCH /api/sos/{id}/status` — Acknowledge or resolve SOS (`ADMIN`, `RELIEF_COORDINATOR`)
- `GET /api/notifications` — Get current user's notifications (`Authenticated`)
- `PATCH /api/notifications/{id}/read` / `PATCH /api/notifications/read-all` (`Authenticated`)
- `GET /api/reports/summary` — Operational KPIs, task breakdown, area priority breakdown, volunteer workload & resource summary (`ADMIN`, `RELIEF_COORDINATOR`)
