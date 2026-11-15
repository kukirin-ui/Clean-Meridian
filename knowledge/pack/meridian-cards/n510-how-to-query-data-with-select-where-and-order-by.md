# How to query data with SELECT, WHERE, and ORDER BY
- **Kind:** method
- **Branch:** 5.10 Databases and SQL
- **Problem:** You want to retrieve specific columns, filter rows, sort results, and cap row count in SQL.
- **Steps:**
  1. Name the exact columns you need after `SELECT` (avoid `SELECT *` in production code): `SELECT id, title, branch`.
  2. Specify the source table after `FROM`: `FROM cards`.
  3. Filter rows with `WHERE` using `=`, `<>`, `<`, `>`, `IN (...)`, `BETWEEN`, `LIKE`, or `IS NULL`: `WHERE branch = '5.7' AND status = 'published'`.
  4. Sort rows with `ORDER BY created_at DESC` (`ASC` ascending, `DESC` descending).
  5. Cap returned rows with `LIMIT 20`.
- **Why it works:** The SQL engine filters rows via `WHERE` first, projects the requested `SELECT` columns, sorts them via `ORDER BY`, and slices the top `LIMIT` rows.
- **Stop when:** The query returns only the matching columns and rows in the required order.
- **Common mistakes:** Writing `WHERE deleted_at = NULL` instead of `WHERE deleted_at IS NULL`—in SQL three-valued logic, `= NULL` evaluates to `UNKNOWN`, never `TRUE`.
- **Sources:** PostgreSQL Documentation, "Queries — SELECT", https://www.postgresql.org/docs/current/queries-select-lists.html, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
- **Area:** coding
