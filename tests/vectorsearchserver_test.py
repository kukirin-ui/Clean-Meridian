import base64, importlib.util, json, tempfile, threading, urllib.request, sys
from pathlib import Path
from http.server import ThreadingHTTPServer

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "knowledge/pack"))
SRC = ROOT / "knowledge/pack/vector-search-server.py"
spec = importlib.util.spec_from_file_location("vector_server", SRC)
vs = importlib.util.module_from_spec(spec); spec.loader.exec_module(vs)

cards = [
    {"id":"card-a","title":"ADB troubleshooting","problem":"Multiple devices","body":"Choose a target device."},
    {"id":"card-b","title":"Wi-Fi troubleshooting","problem":"Connection drops","body":"Check network."}
]
vs.pack.load_cards = lambda: cards
vs.pack.pack_hash = lambda c: "mock-pack"
idx = vs.Index()
with tempfile.TemporaryDirectory() as td:
    idx.index_path = Path(td) / "mock.vec"
    header = {"model":"mock", "dim":3, "n":2, "pack":"mock-pack"}
    rows = [
        "card-a\t0.007874\t" + base64.b64encode(bytes([127,0,0])).decode(),
        "card-b\t0.007874\t" + base64.b64encode(bytes([0,127,0])).decode()
    ]
    idx.index_path.write_text(json.dumps(header)+"\n"+"\n".join(rows)+"\n", encoding="utf-8")
    idx.load(); idx.embed = lambda q: [1.0,0.0,0.0]
    vs.INDEX = idx
    server = ThreadingHTTPServer(("127.0.0.1",0),vs.Handler)
    thread = threading.Thread(target=server.serve_forever,daemon=True); thread.start()
    base = "http://127.0.0.1:"+str(server.server_port)
    try:
        health = json.loads(urllib.request.urlopen(base+"/health",timeout=2).read())
        assert health["index"] and health["count"] == 2 and health["dim"] == 3
        req = urllib.request.Request(base+"/search",data=json.dumps({"query":"device issue","limit":10}).encode(),headers={"Content-Type":"application/json","Origin":"https://appassets.androidplatform.net"})
        out = json.loads(urllib.request.urlopen(req,timeout=2).read())
        assert out["results"][0]["id"] == "card-a", out
        # The API must not expose a broad cross-origin permission.
        assert urllib.request.urlopen(req,timeout=2).headers.get("Access-Control-Allow-Origin") == "https://appassets.androidplatform.net"
        # 3.0.37 the reranker on its own port: down -> the vectors' order, and its start script is run once (woken)
        woke = []
        rr = vs.Reranker(url="http://127.0.0.1:9", folder=Path(td))
        (Path(td) / "start.sh").write_text("true\n")
        real_popen = vs.subprocess.Popen; vs.subprocess.Popen = lambda *a, **k: woke.append(a[0])
        vs.RERANK = rr
        idx.embed = lambda q: [1.0, 0.9, 0.0]   # both cards near: a over b by the vectors
        out = json.loads(urllib.request.urlopen(req, timeout=5).read())
        assert [r["id"] for r in out["results"]] == ["card-a", "card-b"] and "rerank" not in out["results"][0], out
        assert woke and woke[0][1].endswith("start.sh"), woke
        vs.subprocess.Popen = real_popen
        # up -> the reranker's order (it prefers b), with its score; a broken answer -> the vectors' order again
        from http.server import BaseHTTPRequestHandler
        class R(BaseHTTPRequestHandler):
            def do_GET(self): self.send_response(200); self.end_headers(); self.wfile.write(b"{}")
            def do_POST(self):
                body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
                assert len(body["documents"]) == 2 and "Wi-Fi" in body["documents"][1] and body["query"] == "device issue"
                raw = json.dumps({"results": [{"index": 1, "relevance_score": 0.91}, {"index": 0, "relevance_score": 0.12}]}).encode()
                self.send_response(200); self.send_header("Content-Length", str(len(raw))); self.end_headers(); self.wfile.write(raw)
            def log_message(self, *a): pass
        rs = ThreadingHTTPServer(("127.0.0.1", 0), R); rt = threading.Thread(target=rs.serve_forever, daemon=True); rt.start()
        try:
            vs.RERANK = vs.Reranker(url="http://127.0.0.1:%d" % rs.server_port, folder=Path(td))
            out = json.loads(urllib.request.urlopen(req, timeout=5).read())
            assert [r["id"] for r in out["results"]] == ["card-b", "card-a"] and abs(out["results"][0]["rerank"] - 0.91) < 1e-9, out
            assert json.loads(urllib.request.urlopen(base + "/health", timeout=2).read())["rerank"] is True
        finally:
            rs.shutdown(); rs.server_close()
        # idle: past the minutes in ~/.meridian/ports/8089/idle it is stopped; 0 = never
        (Path(td) / "idle").write_text("10")
        killed = []; real_kill = vs.os.kill; vs.os.kill = lambda p, sgn: killed.append((p, sgn))
        z = vs.Reranker(folder=Path(td)); z.ports_pids = lambda: [4242]; z.used = 1000.0
        assert not z.sleep_if_idle(now=1000.0 + 9 * 60) and not killed
        assert z.sleep_if_idle(now=1000.0 + 11 * 60) and killed == [(4242, 15)]
        (Path(td) / "idle").write_text("0"); z.used = 1000.0; killed.clear()
        assert not z.sleep_if_idle(now=1000.0 + 999 * 60) and not killed
        vs.os.kill = real_kill
        print("all vector-search proxy checks passed")
    finally:
        server.shutdown(); server.server_close(); thread.join(timeout=2)
