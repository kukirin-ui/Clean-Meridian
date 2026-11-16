import json
import urllib.request

opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
req = urllib.request.Request(
    "http://127.0.0.1:11434/api/generate",
    data=json.dumps({"model": "qwen2.5:0.5b", "prompt": "hi", "stream": False}).encode(),
    headers={"Content-Type": "application/json"},
)
print(json.load(opener.open(req, timeout=5))["response"])
