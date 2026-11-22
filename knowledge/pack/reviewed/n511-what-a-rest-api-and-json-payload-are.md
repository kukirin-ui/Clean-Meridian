# What a REST API and JSON payload are
- **Question:** What is a REST API and JSON payload?
- **Also asked as:** What is a REST API and JSON payload?; How do REST APIs exchange data?; What is JSON?
- **Answer:** A REST API (Representational State Transfer) exposes application data as noun-based resource URLs (such as `/api/v1/books` and `/api/v1/books/12`) manipulated via standard HTTP methods (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`). Each request is stateless, carrying all context and credentials needed so the server does not rely on stored session memory between calls. Most modern REST APIs encode request and response bodies in JSON (JavaScript Object Notation), a lightweight text format built from key-value objects (`{"id": 12, "active": true}`), ordered arrays (`[1, 2, 3]`), strings, numbers, booleans, and `null`.
- **Problem:** How RESTful web APIs organize endpoints around resources and exchange structured data using JSON.
- **Steps:**
  1. A REST API (Representational State Transfer) exposes application data as noun-based resource URLs (such as `/api/v1/books` and `/api/v1/books/12`) manipulated via standard HTTP methods (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`).
  2. Each request is stateless, carrying all context and credentials needed so the server does not rely on stored session memory between calls.
  3. Most modern REST APIs encode request and response bodies in JSON (JavaScript Object Notation), a lightweight text format built from key-value objects (`{"id": 12, "active": true}`), ordered arrays (`[1, 2, 3]`), strings, numbers, booleans, and `null`.
  4. Example: `GET /api/v1/cards?branch=5.7` returns a JSON array of card objects with HTTP `200 OK`.
  5. Common mistakes: using single quotes or trailing commas in JSON (strict JSON requires double quotes around all keys and strings and forbids trailing commas) or putting verbs in URLs like `/getUsers`.
  6. Check yourself: Does strict JSON syntax allow single-quoted strings or trailing commas after the last item in an object? (No)
- **Why it works:** REST APIs organize endpoints around resources (noun-based URLs) and use standard HTTP methods, with stateless requests carrying all needed context and credentials; JSON is the lightweight text format used to encode request and response bodies using key-value objects, ordered arrays, strings, numbers, booleans, and `null`.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.11 Web, HTTP, and REST APIs
- **Example:** `GET /api/v1/cards?branch=5.7` returns a JSON array of card objects with HTTP `200 OK`.
- **Common mistakes:** Using single quotes or trailing commas in JSON (strict JSON requires double quotes around all keys and strings and forbids trailing commas) or putting verbs in URLs like `/getUsers`.
- **Check yourself:** Does strict JSON syntax allow single-quoted strings or trailing commas after the last item in an object? (No)
- **Sources:** IETF RFC 8259, "The JavaScript Object Notation (JSON) Data Interchange Format", https://www.rfc-editor.org/rfc/rfc8259, 2017; MDN Web Docs, "Working with JSON", https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/JSON, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
