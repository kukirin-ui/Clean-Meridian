# What relational tables, primary keys, and foreign keys are
- **Question:** What are relational tables, primary keys, and foreign keys?
- **Answer:** A relational database stores structured data in tables made of columns (typed attributes such as `INTEGER`, `TEXT`, `TIMESTAMP`) and rows (individual records). A primary key (PK) is a column or column pair that uniquely identifies every row, cannot be `NULL`, and cannot be duplicated. A foreign key (FK) is a column in one table that references the primary key of another table, enforcing referential integrity so rows cannot point to a non-existent value.
- **Problem:** How relational databases organize data into tables and link rows safely using primary keys and foreign keys.
- **Steps:**
  1. A relational database stores structured data in tables made of columns (typed attributes such as `INTEGER`, `TEXT`, `TIMESTAMP`) and rows (individual records).
  2. A primary key (PK) is a column or column pair that uniquely identifies every row in a table and cannot be `NULL` or duplicated.
  3. A foreign key (FK) is a column in one table that references the primary key of another table, enforcing referential integrity so rows cannot point to a non-existent value.
- **Why it works:** A primary key uniquely identifies every row and cannot be NULL or duplicated, while a foreign key references another table's primary key, enforcing referential integrity so orders cannot point to a non-existent customer ID.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.10 Hardware diagnostics and repair
- **Example:** `users(user_id PK, email)` links to `orders(order_id PK, user_id FK, total)` so every order belongs to a valid `user_id`.
- **Common mistakes:** Storing comma-separated lists of IDs inside a single text column instead of using a foreign key or junction table.
- **Check yourself:** Can a primary key column contain `NULL` or duplicate values? (No)
- **Sources:** PostgreSQL Documentation, "Constraints — Primary Keys and Foreign Keys", https://www.postgresql.org/docs/current/ddl-constraints.html, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
