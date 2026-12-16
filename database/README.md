# Database Scripts (`database/`)

- `schema.sql`: Safe, non-destructive MySQL 8.0 schema creation and additive migration script for `volunteer_disaster`. Preserves all existing tables and records.
- `seed.sql`: Idempotent demo seed script inserting sample disasters, affected areas, resources, and tasks only if not already present (no hardcoded plaintext passwords for real accounts; uses BCrypt hashes or prompts registration).

## Running Safely with Environment Variables
```powershell
$env:MYSQL_PWD = "<your-local-db-password>"
& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -h 127.0.0.1 -P 3306 -u root < database\schema.sql
Remove-Item Env:MYSQL_PWD
```
