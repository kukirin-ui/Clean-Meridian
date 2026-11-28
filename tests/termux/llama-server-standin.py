#!/usr/bin/env python3
# stand-in for llama-server --embedding: /health and /v1/embeddings (small vectors), so the setup's search steps can run
import sys, json, http.server, hashlib
if "--help" in sys.argv: print("--embedding --pooling -ub --no-warmup -np"); sys.exit(0)
port = int(sys.argv[sys.argv.index("--port") + 1])
class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def _j(self, o): b = json.dumps(o).encode(); self.send_response(200); self.send_header("Content-Type", "application/json"); self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_GET(self): self._j({"status": "ok"})
    def do_POST(self):
        n = int(self.headers.get("Content-Length", 0)); req = json.loads(self.rfile.read(n)); inp = req["input"]; inp = inp if isinstance(inp, list) else [inp]
        self._j({"data": [{"index": i, "embedding": [((hashlib.sha256((t + str(k)).encode()).digest()[0]) - 128) / 128 for k in range(16)]} for i, t in enumerate(inp)], "model": req.get("model")})
http.server.ThreadingHTTPServer(("127.0.0.1", port), H).serve_forever()
