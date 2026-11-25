#!/usr/bin/env python3
"""Local semantic-search HTTP bridge: keeps int8 vectors in memory and proxies query embeddings."""
import argparse, base64, json, math, urllib.request, urllib.error
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import build_vectors as pack
import os

PORT = 8086
repo_env = os.environ.get("MERIDIAN_REPO", "").strip()
if not repo_env:
    config = Path.home() / ".meridian" / "embedding-repo-path"
    try: repo_env = config.read_text(encoding="utf-8").strip()
    except OSError: repo_env = ""
REPO = Path(repo_env).resolve() if repo_env else Path.cwd().resolve()
if (REPO / "knowledge/pack/build_vectors.py").exists(): pack.ROOT = REPO / "knowledge/pack"
EMBED_URL = "http://127.0.0.1:8085"

class Index:
    def __init__(self):
        self.cards = pack.load_cards()
        self.pack_hash = pack.pack_hash(self.cards)
        self.index_path = Path.home() / ".meridian" / ("cards-" + self.pack_hash + ".vec")
        self.ids, self.rows, self.scales, self.dim = [], [], [], 0
        self.load()
    def load(self):
        if not self.index_path.is_file(): return
        lines = self.index_path.read_text(encoding="utf-8").splitlines()
        if not lines: return
        h = json.loads(lines[0])
        if h.get("pack") != self.pack_hash or h.get("n") != len(self.cards) or not h.get("dim") or len(lines) != len(self.cards) + 1:
            raise ValueError("vector index header does not match the current knowledge pack")
        known = {c["id"] for c in self.cards}; ids=[]; rows=[]; scales=[]
        for line in lines[1:]:
            fields = line.split("\t")
            if len(fields) != 3 or fields[0] not in known or fields[0] in ids: raise ValueError("invalid vector index row")
            scale = float(fields[1]); row = base64.b64decode(fields[2], validate=True)
            if not math.isfinite(scale) or scale <= 0 or len(row) != h["dim"]: raise ValueError("invalid vector row shape")
            ids.append(fields[0]); rows.append(row); scales.append(scale)
        if len(ids) != len(known): raise ValueError("vector index is incomplete")
        self.ids, self.rows, self.scales, self.dim = ids, rows, scales, h["dim"]
    def embed(self, query):
        payload = json.dumps({"model": "Qwen3-Embedding-0.6B-Q8_0.gguf", "input": ["Instruct: Given a question, retrieve the library card that answers it\nQuery: " + query]}).encode()
        req = urllib.request.Request(EMBED_URL + "/v1/embeddings", data=payload, headers={"Content-Type":"application/json"})
        with urllib.request.urlopen(req, timeout=1.35) as res: obj = json.loads(res.read())
        vec = obj["data"][0]["embedding"]
        if len(vec) != self.dim or any(not math.isfinite(float(x)) for x in vec): raise ValueError("query embedding invalid")
        return vec
    def search(self, query, limit=10):
        if not self.rows: return []
        vec = self.embed(query); norm = math.sqrt(sum(float(x)*float(x) for x in vec))
        if not norm: return []
        scores=[]
        for card_id, row, scale in zip(self.ids, self.rows, self.scales):
            dot=sum(float(vec[i])*((row[i] if row[i] < 128 else row[i]-256)*scale) for i in range(self.dim))
            cosine=dot/norm
            if math.isfinite(cosine) and cosine >= 0.55: scores.append({"id": card_id, "cosine": min(1.0, cosine)})
        scores.sort(key=lambda x:x["cosine"], reverse=True)
        return scores[:max(1,min(10,int(limit)))]

INDEX = None
class Handler(BaseHTTPRequestHandler):
    def send_json(self, code, data):
        raw=json.dumps(data, separators=(",", ":")).encode(); self.send_response(code)
        self.send_header("Content-Type","application/json"); self.send_header("Content-Length",str(len(raw)))
        self.send_header("Access-Control-Allow-Origin","https://appassets.androidplatform.net")
        self.send_header("Vary","Origin"); self.send_header("Access-Control-Allow-Headers","Content-Type")
        self.send_header("Access-Control-Allow-Methods","GET,POST,OPTIONS"); self.end_headers(); self.wfile.write(raw)
    def do_OPTIONS(self):
        self.send_response(204); self.send_header("Access-Control-Allow-Origin", "https://appassets.androidplatform.net"); self.send_header("Vary", "Origin"); self.send_header("Access-Control-Allow-Headers", "Content-Type"); self.send_header("Access-Control-Allow-Methods", "GET,POST,OPTIONS"); self.end_headers()
    def do_GET(self):
        if self.path != "/health": return self.send_json(404,{"error":"not found"})
        embed_ok=False
        try:
            with urllib.request.urlopen(EMBED_URL+"/health",timeout=0.4): embed_ok=True
        except Exception: pass
        self.send_json(200,{"ready": bool(INDEX and INDEX.rows and embed_ok), "index": bool(INDEX and INDEX.rows), "embedding":embed_ok, "dim":INDEX.dim if INDEX else 0, "count":len(INDEX.ids) if INDEX else 0, "pack":INDEX.pack_hash if INDEX else ""})
    def do_POST(self):
        if self.path != "/search": return self.send_json(404,{"error":"not found"})
        if not INDEX or not INDEX.rows: return self.send_json(503,{"error":"index not loaded"})
        try:
            length=int(self.headers.get("Content-Length","0"))
            if length < 1 or length > 8192: return self.send_json(400,{"error":"bad request size"})
            body=json.loads(self.rfile.read(length)); query=str(body.get("query",""))[:2000]
            if not query.strip(): return self.send_json(400,{"error":"empty query"})
            self.send_json(200,{"results":INDEX.search(query, body.get("limit",10))})
        except urllib.error.URLError as e: self.send_json(503,{"error":"embedding service unavailable", "detail":str(e)[:160]})
        except Exception as e: self.send_json(500,{"error":"search failed", "detail":str(e)[:160]})
    def log_message(self, fmt, *args): pass

def main():
    global INDEX
    ap=argparse.ArgumentParser(); ap.add_argument("--port",type=int,default=PORT); args=ap.parse_args()
    try: INDEX=Index()
    except Exception as e: print("INDEX_ERROR",str(e),flush=True); INDEX=None
    server=ThreadingHTTPServer(("127.0.0.1",args.port),Handler); server.serve_forever()
if __name__=="__main__": main()
