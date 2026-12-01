"""Chat's Web search sheet: engine fields, save checks, saved values, English and Croatian.

    python3 tests/webtest.py
    python3 tests/webtest.py hr
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from harness import Session

lang = sys.argv[1] if len(sys.argv) > 1 else "en"

def vis(page, sel):
    return page.evaluate("(s) => { const e = document.querySelector(s); return !!e && e.offsetParent !== null; }", sel)

def toast(page):
    return page.evaluate("() => ((document.querySelector('.x-toast') || {}).textContent) || ''")

s = Session()
page = s.open("chat", wait_ms=2200)
if lang == "hr":
    page.evaluate("window.prefs = Object.assign(window.prefs || {}, { lang: 'hr' })")
start = page.evaluate("""() => {
  const title = (document.querySelector('.x-sheeth b') || {}).textContent || '';
  return /connect termux/i.test(title);
}""")
print("connect sheet on open:", start)

def open_sheet():
    if page.query_selector("#xsclose"):
        page.click("#xsclose")
        page.wait_for_timeout(200)
    page.click("#xplus")
    page.wait_for_timeout(200)
    page.click("[data-xgo=web]")
    page.wait_for_timeout(300)

open_sheet()
wide = page.evaluate("document.documentElement.scrollWidth > innerWidth + 1")
engines = page.evaluate("() => Array.from(document.querySelectorAll('#xengine option')).map(o => o.value)")
print("title:", page.inner_text(".x-sheeth b"), "| engines:", ",".join(engines), "| sideways scroll:", wide)
print("no Google engine:", "google" not in engines and not page.query_selector("#xgkey"))
for eng, sel in (("searx", "#xsearx"), ("custom", "#xcustom")):
    page.select_option("#xengine", eng)
    page.wait_for_timeout(100)
    others = [v for ss, v in (("#xsearx", vis(page, "#xsearx")), ("#xcustom", vis(page, "#xcustom"))) if ss != sel]
    print(eng, "field visible:", vis(page, sel), "others hidden:", not any(others))

page.select_option("#xengine", "custom")
page.fill("#xcustom", "https://custom.example/search")
page.click("#xwebsave")
page.wait_for_timeout(200)
print("custom without {q} stays open:", vis(page, "#xengine"), "| toast:", toast(page))
page.select_option("#xengine", "searx")
page.fill("#xsearx", "sx.example.org")
page.click("#xwebsave")
page.wait_for_timeout(200)
print("searx without http stays open:", vis(page, "#xengine"), "| toast:", toast(page))
page.fill("#xsearx", "https://sx.example.org")
page.click("#xwebsave")
page.wait_for_timeout(300)
print("searx saved, sheet closed:", not vis(page, "#xengine"))
open_sheet()
print("reopened engine:", page.input_value("#xengine"), "address:", page.input_value("#xsearx"))
raw = page.evaluate("""() => {
  const k = Object.keys(localStorage).find(function (key) {
    try { return 'engine' in JSON.parse(localStorage.getItem(key)); } catch (e) { return false; }
  });
  return localStorage.getItem(k);
}""")
stored = {k: v for k, v in json.loads(raw or "{}").items() if k in ("web", "engine", "searxUrl", "googleKey", "googleCx")}
print("stored:", stored)
errs = [e for e in s.errors if e.startswith("chat ")]
s.close()
print("\n".join(errs) or "no errors")
sys.exit(1 if errs or start else 0)
