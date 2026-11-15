# How to test HTTP APIs with curl
- **Kind:** method
- **Branch:** 5.11 Web, HTTP, and REST APIs
- **Problem:** You want to send `GET` or `POST` requests with custom headers and JSON bodies and inspect HTTP status codes from the terminal using `curl`.
- **Steps:**
  1. **Inspect response headers and status code on a `GET` request:** `curl -i -s "https://api.example.com/v1/status"` (`-i` prints status line and headers; `-s` hides the progress meter).
  2. **Send a `POST` request with JSON data and an auth header:**
     `curl -i -X POST "https://api.example.com/v1/items" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"name":"sensor-1"}'`
  3. **Follow HTTP redirects automatically** when testing web pages or downloads: add `-L`.
  4. **Inspect full TLS handshake and request/response headers** while debugging: add `-v` (verbose).
- **Why it works:** `curl` constructs raw HTTP requests directly from command-line flags without browser caching or CORS restrictions, showing exact status codes and headers.
- **Stop when:** `curl` prints the expected `2xx` status code and JSON response body.
- **Common mistakes:** Using `-v` when sharing logs publicly without redacting the `Authorization: Bearer ...` header printed in the verbose trace.
- **Sources:** curl Documentation, `curl(1)` man page, https://curl.se/docs/manpage.html, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
- **Area:** coding
