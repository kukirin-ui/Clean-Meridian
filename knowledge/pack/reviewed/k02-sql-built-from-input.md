# K02. SQL built by putting a value into the string (SQL injection)
- **Question:** How do I prevent SQL injection when building queries with values in Termux, Android, local AI, phones or PCs?
- **Also asked as:** SQL injection; parameterized query; quote in name breaks page
- **Answer:** A query assembled with `${value}` or `"..." + value` lets whoever supplies the value change the query itself. Pass values as parameters: `db.execute("SELECT * FROM orders WHERE user_id = ?", [userId])`, and never build SQL from request data, also not for ORDER BY or table names: choose those from a fixed list.
- **Problem:** A query assembled with `${value}` or `"..." + value` lets whoever supplies the value change the query itself.
- **Symptoms:** A request with `' OR '1'='1` returns every row; a quote in a name breaks the page.
- **Steps:**
  1. Pass values as parameters: `db.execute("SELECT * FROM orders WHERE user_id = ?", [userId])`.
  2. Never build SQL from request data, also not for ORDER BY or table names: choose those from a fixed list.
- **Verify:** Send `' OR '1'='1` as the value: the result is empty, with no error.
- **Why it works:** With parameters the database receives the query and the values separately, so a value can never become SQL.
- **How we know:** Tested: recognised by the code check in the build workspace only (automated tests), not yet on a phone.
- **Open:** The card says the fix is recognised by the code check in the build workspace only (automated tests), not yet on a phone, so phone-specific testing is not covered.
- **Tested:** recognised by the code check in the build workspace only (automated tests), not yet on a phone
- **Sources:** OWASP: SQL Injection Prevention Cheat Sheet
- **Branch:** 5.2 Statistics, probability, and data science
