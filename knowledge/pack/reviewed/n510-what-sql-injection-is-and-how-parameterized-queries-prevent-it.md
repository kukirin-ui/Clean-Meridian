# What SQL injection is and how parameterized queries prevent it
- **Question:** What is SQL injection and how do parameterized queries prevent it?
- **Also asked as:** how do parameterized queries prevent SQL injection; what is SQL injection in databases; why does prepared statements stop SQL injection
- **Answer:** SQL injection (SQLi) occurs when an application concatenates untrusted user input directly into a SQL command string, letting an attacker break out of data quotes and execute arbitrary SQL—reading passwords, bypassing authentication, or dropping tables. Parameterized queries (prepared statements) prevent it by sending the SQL structure and the user values separately to the database engine: the database compiles the query plan first and treats bound parameters strictly as literal data values, never as executable SQL syntax. In Python `sqlite3`, write `cur.execute("SELECT * FROM users WHERE email = ?", (user_input,))` instead of `f"SELECT * FROM users WHERE email = '{user_input}'"`. A common mistake is trying to block SQL injection by stripping quotes or keywords with regex instead of using parameterized queries.
- **Problem:** What SQL injection is and why parameterized queries (prepared statements) completely prevent it.
- **Steps:**
  1. Understand that SQL injection (SQLi) occurs when an application concatenates untrusted user input directly into a SQL command string, letting an attacker break out of data quotes and execute arbitrary SQL—reading passwords, bypassing authentication, or dropping tables.
  2. Use parameterized queries (prepared statements) using placeholders like `?` or `$1`, which send the SQL structure and the user values separately to the database engine.
  3. Let the database compile the query plan first and treat bound parameters strictly as literal data values, never as executable SQL syntax.
  4. In Python `sqlite3`, write `cur.execute("SELECT * FROM users WHERE email = ?", (user_input,))` instead of `f"SELECT * FROM users WHERE email = '{user_input}'"`.
  5. Avoid trying to block SQL injection by stripping quotes or keywords with regex instead of using parameterized queries.
- **Why it works:** Bound parameters in a prepared statement can never alter the structure of the SQL query because the database compiles the SQL syntax before binding parameters strictly as literal data.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.10 Hardware diagnostics and repair
- **Example:** In Python `sqlite3`, write `cur.execute("SELECT * FROM users WHERE email = ?", (user_input,))` instead of `f"SELECT * FROM users WHERE email = '{user_input}'"`.
- **Common mistakes:** Trying to block SQL injection by stripping quotes or keywords with regex instead of using parameterized queries.
- **Check yourself:** Why can bound parameters in a prepared statement never alter the structure of the SQL query? (The database compiles the SQL syntax before binding parameters strictly as literal data)
- **Sources:** OWASP Cheat Sheet Series, "SQL Injection Prevention Cheat Sheet", https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
