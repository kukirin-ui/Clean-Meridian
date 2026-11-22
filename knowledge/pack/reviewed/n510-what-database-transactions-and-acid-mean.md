# What database transactions and ACID mean
- **Question:** What do database transactions and ACID mean?
- **Also asked as:** What does ACID stand for in databases?; How do database transactions work?; What is atomicity in a transaction?
- **Answer:** A transaction (`BEGIN; ... COMMIT;`) wraps multiple SQL statements into a single indivisible unit of work. ACID guarantees four properties: Atomicity (all statements succeed or none take effect, using `ROLLBACK`), Consistency (committed transactions preserve all table constraints and foreign keys), Isolation (concurrent transactions cannot read half-finished intermediate states), and Durability (once `COMMIT` returns success, data survives crashes or power loss via write-ahead logging, WAL).
- **Problem:** How SQL transactions group multiple changes safely and what Atomicity, Consistency, Isolation, and Durability (ACID) guarantee.
- **Steps:**
  1. Understand that a transaction (`BEGIN; ... COMMIT;`) wraps multiple SQL statements into a single indivisible unit of work.
  2. Remember ACID defines four guarantees: Atomicity, Consistency, Isolation, and Durability.
  3. Atomicity ensures either all statements in the transaction succeed and commit together, or none take effect if any step fails or `ROLLBACK` runs.
  4. Consistency ensures every committed transaction preserves all table constraints and foreign keys.
  5. Isolation prevents concurrent transactions from reading half-finished intermediate states.
  6. Durability ensures that once `COMMIT` returns success, the data survives crashes or power loss via write-ahead logging (WAL).
  7. For example, transferring €50 between accounts deducts €50 from Account A and adds €50 to Account B inside one transaction; if the second update fails, `ROLLBACK` restores Account A's €50.
  8. Avoid the common mistake of running multi-step money or inventory updates as separate auto-committed statements without `BEGIN` and `COMMIT`.
  9. Check yourself: which ACID property guarantees that if step 2 of a transaction fails, step 1 is undone completely? (Atomicity)
- **Why it works:** A transaction groups multiple statements into one indivisible unit, so a failure in any step can be fully undone by `ROLLBACK`, and `COMMIT` plus WAL ensures the result persists after crashes.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.10 Hardware diagnostics and repair
- **Example:** Transferring €50 between accounts deducts €50 from Account A and adds €50 to Account B inside one transaction; if the second update fails, `ROLLBACK` restores Account A's €50.
- **Common mistakes:** Running multi-step money or inventory updates as separate auto-committed statements without `BEGIN` and `COMMIT`.
- **Check yourself:** Which ACID property guarantees that if step 2 of a transaction fails, step 1 is undone completely? (Atomicity)
- **Sources:** PostgreSQL Documentation, "Tutorial — Transactions", https://www.postgresql.org/docs/current/tutorial-transactions.html, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
