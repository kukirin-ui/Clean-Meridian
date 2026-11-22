# What database indexes do and when to use them
- **Question:** What database indexes do and when to use them?
- **Also asked as:** how do database indexes speed up SELECT queries; what is a full table scan and why indexes help; why do indexes slow down INSERT UPDATE DELETE
- **Answer:** A database index (e.g. `CREATE INDEX idx_users_email ON users(email);`) is a sorted lookup structure that maps column values to row locations, so `WHERE email = 'a@b.com'` is found in logarithmic time `O(log N)` instead of a full table scan `O(N)` that reads every row on disk. Indexes speed up `WHERE`, `JOIN`, and `ORDER BY` lookups, but each index consumes extra disk/RAM and slightly slows down `INSERT`, `UPDATE`, and `DELETE` because the database must update both the table and its indexes.
- **Problem:** How a database index speeds up SELECT queries and what write/storage trade-off it introduces.
- **Steps:**
  1. Understand that without an index, finding rows matching `WHERE email = 'a@b.com'` forces a full table scan, reading every row on disk (`O(N)`).
  2. Create a B-tree index with `CREATE INDEX idx_users_email ON users(email);`.
  3. Use the index to locate matching rows in logarithmic time (`O(log N)`).
  4. Remember indexes speed up `WHERE`, `JOIN`, and `ORDER BY` lookups.
  5. Accept the trade-off: each index consumes extra disk/RAM and slightly slows down `INSERT`, `UPDATE`, and `DELETE` because the database must update both the table and its indexes.
  6. Avoid indexing every single column in a write-heavy table.
  7. Avoid wrapping an indexed column in a function (e.g. `WHERE LOWER(email) = ...`) that prevents a standard index from being used.
- **Verify:** Do database indexes make INSERT and UPDATE operations faster or slightly slower? (Slightly slower, because indexes must be updated too)
- **Why it works:** A B-tree index maintains a sorted lookup structure mapping column values to row locations, letting the database locate matching rows in logarithmic time instead of scanning every row, while each index adds storage cost and requires updates on writes.
- **How we know:** Not recorded in the card.
- **Open:** The card does not state a specific index size or write-latency numbers, so the exact storage/write trade-off cannot be quantified from the card. The card warns against wrapping an indexed column in a function (e.g. `WHERE LOWER(email) = ...`) but does not give a workaround such as a functional/expression index.
- **Kind:** reference
- **Branch:** 5.10 Hardware diagnostics and repair
- **Example:** Adding an index on `orders(user_id)` turns a 200 ms scan across 1 million orders into a <1 ms lookup for one user's order history.
- **Common mistakes:** Indexing every single column in a write-heavy table, or wrapping an indexed column in a function (`WHERE LOWER(email) = ...`) that prevents a standard index from being used.
- **Check yourself:** Do database indexes make `INSERT` and `UPDATE` operations faster or slightly slower? (Slightly slower, because indexes must be updated too)
- **Sources:** SQLite Documentation, "Query Planning and Indexes", https://www.sqlite.org/queryplanner.html, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
