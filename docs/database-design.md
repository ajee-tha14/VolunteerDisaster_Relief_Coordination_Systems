# Database Design (`volunteer_disaster`)

## Existing Schema Inspection Summary
Read-only inspection of `volunteer_disaster` on `MySQL 8.0.46` found 5 legacy tables from the earlier Node/Express prototype:
- `users` (`id INT`, `name`, `email`, `password`, `role`) — 3 existing rows
- `volunteer_profiles` (`id INT`, `user_id INT`, `phone`, `location`, `skills`, `availability`, `experience`) — 3 existing rows
- `relief_tasks` (`id INT`, `title`, `description`, `location`, `time`, `volunteers_needed`) — 3 existing rows
- `task_assignments` (`id INT`, `user_id INT`, `task_id INT`, `status`, `assigned_at`) — 3 existing rows
- `relief_requests` (`id INT`, `user_id INT`, `request_type`, `description`, `location`, `quantity`, `urgency`, `status`, `created_at`) — 0 rows

## Non-Destructive Migration Strategy
- All `INT` primary/foreign key types are preserved so existing rows and constraints remain intact without dropping any table or deleting any record.
- Additive columns (`status`, `created_at`, `updated_at`, `verification_status`, `experience_years`, `area_id`, `created_by`, `required_skill`, `priority`, `due_date`, `volunteer_id`, `assigned_by`, `progress_percent`, `progress_notes`, `accepted_at`, `completed_at`) are added safely via idempotent `INFORMATION_SCHEMA` checks in `database/schema.sql`.
- Six new relational tables are created with `CREATE TABLE IF NOT EXISTS`: `disasters`, `affected_areas`, `resources`, `resource_allocations`, `sos_alerts`, and `notifications`.

## Relationships
- `users` `1 --- 0..1` `volunteer_profiles`
- `disasters` `1 --- N` `affected_areas`
- `affected_areas` `1 --- N` `relief_tasks`
- `relief_tasks` `1 --- N` `task_assignments` `N --- 1` `users` / `volunteer_profiles`
- `affected_areas` `1 --- N` `resource_allocations` `N --- 1` `resources`
- `volunteer_profiles` `1 --- N` `sos_alerts`
- `users` `1 --- N` `notifications`
