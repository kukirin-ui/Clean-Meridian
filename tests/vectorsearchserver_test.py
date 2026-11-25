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
        print("all vector-search proxy checks passed")
    finally:
        server.shutdown(); server.server_close(); thread.join(timeout=2)
