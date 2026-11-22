# How to test HTTP APIs with curl
- **Question:** How do I test HTTP APIs with curl, including GET and POST requests with custom headers and JSON bodies and status codes?
- **Also asked as:** how to send a POST request with curl and JSON; curl GET status code; curl verbose headers
- **Answer:** Use `curl` with `-i` to print the status line and headers, `-s` to hide the progress meter, `-X POST` for a POST request, `-H` for custom headers such as `Authorization: Bearer $TOKEN` and `Content-Type: application/json`, and `-d` for the JSON body. Add `-L` to follow redirects automatically and `-v` to inspect the full TLS handshake and request/response headers while debugging.
- **Problem:** You want to send `GET` or `POST` requests with custom headers and JSON bodies and inspect HTTP status codes from the terminal using `curl`.
- **Steps:**
  1. Inspect response headers and status code on a `GET` request: `curl -i -s "https://api.example.com/v1/status"` (`-i` prints status line and headers; `-s` hides the progress meter).
  2. Send a `POST` request with JSON data and an auth header: `curl -i -X POST "https://api.example.com/v1/items" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"name":"sensor-1"}'`
  3. Follow HTTP redirects automatically when testing web pages or downloads: add `-L`.
  4. Inspect full TLS handshake and request/response headers while debugging: add `-v` (verbose).
- **Verify:** Stop when `curl` prints the expected `2xx` status code and JSON response body.
- **Why it works:** `curl` constructs raw HTTP requests directly from command-line flags without browser caching or CORS restrictions, showing exact status codes and headers.
- **How we know:** Not recorded in the card.
- **Open:** The card does not state which HTTP method is used by default with `curl` when no `-X` flag is given, so a GET is assumed for the status-check example. The card does not say what to do if the expected `2xx` status code is not printed; it only says to stop when it is.
- **Kind:** method
- **Branch:** 5.11 Web, HTTP, and REST APIs
- **Stop when:** `curl` prints the expected `2xx` status code and JSON response body.
- **Common mistakes:** Using `-v` when sharing logs publicly without redacting the `Authorization: Bearer ...` header printed in the verbose trace.
- **Sources:** curl Documentation, `curl(1)` man page, https://curl.se/docs/manpage.html, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
