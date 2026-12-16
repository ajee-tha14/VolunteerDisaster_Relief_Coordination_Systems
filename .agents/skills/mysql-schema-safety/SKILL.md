---
name: mysql-schema-safety
description: >-
  Enforces safe MySQL 8.0.46 database inspection, environment-variable
  credentials, and schema management for the volunteer_disaster database.
  Use before running SQL scripts, checking database state, or changing JPA entities.
---

# MySQL Schema Safety Skill

## Safety Rules
1. **Read-Only Inspection First:** Always check existing databases and tables with read-only queries (`SHOW DATABASES`, `SHOW TABLES`, `DESCRIBE`, `SELECT COUNT(*)`) before proposing or applying DDL changes.
2. **Approval Gate:** Never run `DROP`, `TRUNCATE`, `DELETE`, or destructive `ALTER` statements against existing tables without explicit user approval.
3. **No Hardcoded Credentials:** Never commit or log `DB_USERNAME`, `DB_PASSWORD`, or connection strings containing passwords. Always read `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, and `DB_PASSWORD` from environment variables.
4. **Schema Discipline:** Keep all 10 core tables (`users`, `volunteer_profiles`, `disasters`, `affected_areas`, `relief_tasks`, `task_assignments`, `resources`, `resource_allocations`, `sos_alerts`, `notifications`) normalized with primary keys, foreign keys, unique constraints, indexes, and `created_at`/`updated_at` timestamps.
