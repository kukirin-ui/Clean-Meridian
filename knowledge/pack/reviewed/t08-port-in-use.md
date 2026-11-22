# T08. Server will not start: address already in use (port busy)
- **Problem:** llama-server, a Python or Node server cannot bind its port.
- **Symptoms:** `couldn't bind HTTP server socket`, `bind() failed`, `Address already in use`, `EADDRINUSE`.
- **Steps:**
  1. See what holds the port: `ss -ltnp 2>/dev/null | grep :8080` (Termux: no root, you see your own processes).
  2. Stop the old one: `pkill -f llama-server` (or the server name), or start the new one on another port (`--port 8081`).
  3. Note: Meridian Chat's llama-server uses 8080 and NullCloud's 8081; run one model server at a time on small phones.
- **Why it works:** only one process can listen on a TCP port at a time.
- **Verify:** `ss -ltn | grep :8080` is empty before start and shows the new server after.
- **Sources:** iproute2 ss(8); Parallel auto-fix rule (busy port).
- **Fixed by:** Meridian Family 2.4.3 (from Parallel's fix rules)
- **Used:** UNFILLED
- **Branch:** 5.7 Computer networking
