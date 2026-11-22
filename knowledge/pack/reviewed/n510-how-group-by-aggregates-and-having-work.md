# How GROUP BY, aggregates, and HAVING work
- **Question:** How do GROUP BY, aggregates, and HAVING work in SQL?
- **Also asked as:** how to filter grouped results with HAVING; aggregate functions forbidden inside WHERE; SELECT non-aggregated column not in GROUP BY error
- **Answer:** Use `GROUP BY` to partition rows into buckets and aggregate functions like `COUNT(*)`, `SUM(col)`, `AVG(col)`, `MIN(col)`, and `MAX(col)` to summarize each group. Filter individual rows before grouping with `WHERE`, and filter aggregated groups after grouping with `HAVING`—for example `SELECT branch, COUNT(*) AS total FROM cards WHERE status = 'live' GROUP BY branch HAVING COUNT(*) >= 10;`. Every non-aggregated column in `SELECT` must appear in `GROUP BY`, and aggregate functions are forbidden inside `WHERE`, so write `HAVING COUNT(*) >= 10` instead of `WHERE COUNT(*) >= 10`.
- **Problem:** How to summarize rows into totals or counts with `GROUP BY` and filter grouped results with `HAVING`.
- **Steps:**
  1. Write aggregate functions—`COUNT(*)`, `SUM(col)`, `AVG(col)`, `MIN(col)`, and `MAX(col)`—to collapse multiple rows into a single summary value.
  2. Use `GROUP BY` to partition rows sharing the same column values into buckets so aggregates compute once per group.
  3. Filter individual rows before grouping with `WHERE`.
  4. Filter aggregated groups after `GROUP BY` computes the totals with `HAVING`.
  5. Ensure every non-aggregated column in `SELECT` appears in `GROUP BY`.
  6. Use the example: `SELECT branch, COUNT(*) AS total FROM cards WHERE status = 'live' GROUP BY branch HAVING COUNT(*) >= 10;` to count live cards per branch and keep only branches with 10 or more.
  7. Avoid writing `WHERE COUNT(*) >= 10`; aggregate functions are forbidden inside `WHERE` and must go in `HAVING`.
- **Verify:** Which SQL clause filters groups *after* aggregate functions like `COUNT()` or `SUM()` have been calculated? (`HAVING`)
- **Why it works:** Aggregate functions collapse multiple rows into a single summary value, `GROUP BY` partitions rows sharing the same column values into buckets so aggregates compute once per group, `WHERE` filters individual rows before grouping, and `HAVING` filters aggregated groups after `GROUP BY` computes the totals.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.10 Hardware diagnostics and repair
- **Example:** `SELECT branch, COUNT(*) AS total FROM cards WHERE status = 'live' GROUP BY branch HAVING COUNT(*) >= 10;` counts live cards per branch and keeps only branches with 10 or more.
- **Common mistakes:** Writing `WHERE COUNT(*) >= 10`—aggregate functions are forbidden inside `WHERE` and must go in `HAVING`.
- **Check yourself:** Which SQL clause filters groups *after* aggregate functions like `COUNT()` or `SUM()` have been calculated? (`HAVING`)
- **Sources:** PostgreSQL Documentation, "Grouping Sets, ROLLUP, and CUBE / GROUP BY and HAVING", https://www.postgresql.org/docs/current/queries-table-expressions.html#QUERIES-GROUP, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
