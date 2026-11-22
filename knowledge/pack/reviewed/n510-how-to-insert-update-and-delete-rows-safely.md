# How to INSERT, UPDATE, and DELETE rows safely
- **Question:** How do I safely INSERT, UPDATE, and DELETE rows in SQLite without affecting every row?
- **Also asked as:** how to safely update or delete rows in SQLite; UPDATE without WHERE deletes all rows; test WHERE clause before DELETE
- **Answer:** Test your WHERE filter with SELECT first to confirm the exact row count, then run UPDATE or DELETE with the same WHERE clause. For example: SELECT * FROM users WHERE id = 42; then UPDATE users SET role = 'admin' WHERE id = 42; or DELETE FROM users WHERE id = 42;. Never run UPDATE or DELETE without a WHERE clause, as it updates or deletes every row.
- **Problem:** You want to add, modify, or remove rows in a SQL table without accidentally overwriting or deleting every row.
- **Steps:**
  1. Insert a new row naming explicit columns: `INSERT INTO users (email, role) VALUES ('alen@example.com', 'editor');`.
  2. Before running `UPDATE` or `DELETE`, test your `WHERE` filter with `SELECT` first: `SELECT * FROM users WHERE id = 42;`.
  3. Modify matching rows: `UPDATE users SET role = 'admin' WHERE id = 42;`.
  4. Remove matching rows: `DELETE FROM users WHERE id = 42;`.
- **Verify:** The affected row count matches your `SELECT` check.
- **Why it works:** Testing the `WHERE` predicate with `SELECT` confirms the exact row count before mutating data on disk.
- **How we know:** Not recorded in the card.
- **Kind:** method
- **Branch:** 5.10 Hardware diagnostics and repair
- **Stop when:** The affected row count matches your `SELECT` check.
- **Common mistakes:** Running `UPDATE users SET role = 'admin';` or `DELETE FROM users;` while forgetting the `WHERE` clause, which updates or deletes **every row** in the table.
- **Sources:** SQLite Documentation, "UPDATE" and "DELETE", https://www.sqlite.org/lang_update.html, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
