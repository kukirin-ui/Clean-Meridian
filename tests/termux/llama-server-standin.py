#!/usr/bin/env python3
# stand-in for llama-server --embedding: /health and /v1/embeddings (small vectors), so the setup's search steps can run
import sys, json, http.server, hashlib
if "--help" in sys.argv: print("--embedding --pooling -ub --no-warmup -np"); sys.exit(0)
port = int(sys.argv[sys.argv.index("--port") + 1])
# faults for tests/termux/searchup.sh: MERIDIAN_STANDIN=error (stops with an error line), killed (vanishes with no word,
# as when Android stops it), slow (loads for ever: /health 503)
import os, time
mode = os.environ.get("MERIDIAN_STANDIN", "")
if mode == "error": print("error: failed to load model '/x.gguf'", flush=True); sys.exit(1)
if mode == "killed": time.sleep(0.5); os.kill(os.getpid(), 9)
class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def _j(self, o): b = json.dumps(o).encode(); self.send_response(200); self.send_header("Content-Type", "application/json"); self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_GET(self):
        if mode == "slow": self.send_response(503); self.end_headers(); return
        self._j({"status": "ok"})
    def do_POST(self):
        n = int(self.headers.get("Content-Length", 0)); req = json.loads(self.rfile.read(n)); inp = req["input"]; inp = inp if isinstance(inp, list) else [inp]
        self._j({"data": [{"index": i, "embedding": [((hashlib.sha256((t + str(k)).encode()).digest()[0]) - 128) / 128 for k in range(16)]} for i, t in enumerate(inp)], "model": req.get("model")})
http.server.ThreadingHTTPServer(("127.0.0.1", port), H).serve_forever()
