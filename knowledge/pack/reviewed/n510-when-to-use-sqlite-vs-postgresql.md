# When to use SQLite vs PostgreSQL
- **Question:** When to use SQLite vs PostgreSQL?
- **Also asked as:** SQLite vs PostgreSQL which to use; when to use SQLite instead of PostgreSQL; SQLite or PostgreSQL for local Android/Termux app
- **Answer:** SQLite is an embedded, serverless SQL engine stored in a single cross-platform file on disk with zero setup, so it is ideal for local apps, CLI tools, mobile apps, small-to-medium websites, and knowledge-base indexes like AiOpen; it handles high read concurrency effortlessly (especially in WAL mode) but serializes writes to one writer at a time. PostgreSQL is a full client-server relational database supporting high concurrent multi-user writes, fine-grained roles, rich data types (JSONB, arrays, full-text search), and network replication across servers. Choose SQLite for an offline Android/Termux tool or single-server app storing data in aiopen.db, and choose PostgreSQL for a multi-region web API with hundreds of concurrent writers.
- **Problem:** How SQLite and PostgreSQL differ in architecture and when to pick each for a project.
- **Steps:**
  1. Read the SQLite Documentation, "Appropriate Uses For SQLite", https://www.sqlite.org/whentouse.html, to confirm SQLite is an embedded, serverless SQL engine stored in a single cross-platform file on disk with zero setup, ideal for local apps, CLI tools, mobile apps, small-to-medium websites, and knowledge-base indexes like AiOpen; it handles high read concurrency effortlessly (especially in WAL mode) but serializes writes to one writer at a time.
  2. Read the PostgreSQL Documentation, "About PostgreSQL", https://www.postgresql.org/about/, to confirm PostgreSQL is a full client-server relational database supporting high concurrent multi-user writes, fine-grained roles, rich data types (JSONB, arrays, full-text search), and network replication across servers.
  3. Choose SQLite for an offline Android/Termux tool or single-server app storing data in aiopen.db, and choose PostgreSQL for a multi-region web API with hundreds of concurrent writers.
- **Verify:** Which database stores the entire database in a single local file without a separate server process? (SQLite)
- **Why it works:** SQLite stores the entire database in a single local file without a separate server process, making it simpler and faster for single-user/local tools, while PostgreSQL's client-server architecture supports high concurrent multi-user writes, fine-grained roles, rich data types (JSONB, arrays, full-text search), and network replication across servers.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.10 Hardware diagnostics and repair
- **Example:** An offline Android/Termux tool or single-server app stores data in `aiopen.db` with SQLite, whereas a multi-region web API with hundreds of concurrent writers runs PostgreSQL.
- **Common mistakes:** Setting up a heavy client-server database for a single-user local tool where SQLite is simpler and faster, or placing an SQLite file on a network filesystem (NFS/SMB) where file locking breaks.
- **Check yourself:** Which database stores the entire database in a single local file without a separate server process? (SQLite)
- **Sources:** SQLite Documentation, "Appropriate Uses For SQLite", https://www.sqlite.org/whentouse.html, 2026; PostgreSQL Documentation, "About PostgreSQL", https://www.postgresql.org/about/, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
