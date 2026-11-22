# What INNER JOIN vs LEFT JOIN does
- **Question:** What does INNER JOIN vs LEFT JOIN do when combining rows across two SQL tables?
- **Also asked as:** difference between inner join and left join; left join turns into inner join; join keeps all rows from left table
- **Answer:** INNER JOIN returns only rows that have a matching row in both tables, so unmatched rows on either side are excluded. LEFT JOIN (LEFT OUTER JOIN) returns all rows from the left table, paired with matching rows from the right table, and fills the right table's columns with NULL when the left row has no match. Filtering a right-table column in the WHERE clause after a LEFT JOIN (such as WHERE o.status = 'paid') eliminates NULL rows and silently turns the LEFT JOIN into an INNER JOIN.
- **Problem:** How `INNER JOIN` and `LEFT JOIN` combine rows across two SQL tables when some rows have no match.
- **Steps:**
  1. Understand that SQL joins combine rows from two tables where a join condition (`ON a.id = b.a_id`) holds true.
  2. Use `INNER JOIN` to return only rows that have a matching row in both tables; unmatched rows on either side are excluded.
  3. Use `LEFT JOIN` (or `LEFT OUTER JOIN`) to return all rows from the left table, paired with matching rows from the right table, and fill the right table's columns with `NULL` whenever the left row has no match.
  4. Avoid filtering a right-table column in the `WHERE` clause after a `LEFT JOIN` (such as `WHERE o.status = 'paid'`), which eliminates `NULL` rows and silently turns the `LEFT JOIN` into an `INNER JOIN`.
  5. Verify with `SELECT u.name, COUNT(o.id) FROM users u LEFT JOIN orders o ON u.id = o.user_id GROUP BY u.id;`, which includes users with `0` orders, whereas `INNER JOIN` would hide them.
- **Verify:** Which join keeps every row from the left table even when there is no matching row in the right table? (LEFT JOIN)
- **Why it works:** SQL joins combine rows from two tables where a join condition (`ON a.id = b.a_id`) holds true. INNER JOIN returns only rows that have a matching row in both tables; LEFT JOIN returns all rows from the left table, paired with matching rows from the right table, and fills the right table's columns with NULL whenever the left row has no match.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.10 Hardware diagnostics and repair
- **Example:** `SELECT u.name, COUNT(o.id) FROM users u LEFT JOIN orders o ON u.id = o.user_id GROUP BY u.id;` includes users with `0` orders, whereas `INNER JOIN` would hide them.
- **Common mistakes:** Filtering a right-table column in the `WHERE` clause after a `LEFT JOIN` (such as `WHERE o.status = 'paid'`), which eliminates `NULL` rows and silently turns the `LEFT JOIN` into an `INNER JOIN`.
- **Check yourself:** Which join keeps every row from the left table even when there is no matching row in the right table? (`LEFT JOIN`)
- **Sources:** PostgreSQL Documentation, "Joined Tables", https://www.postgresql.org/docs/current/queries-table-expressions.html#QUERIES-JOIN, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
