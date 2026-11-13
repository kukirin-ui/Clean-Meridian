"""Open a Meridian web app in Chrome at phone size, with tests/bridges.js already in place.

    from harness import Session
    s = Session()
    page = s.open("chat")          # chat, gaming, parallel, nullcloud
    s.close()

Run by itself, it opens all four apps and checks that the intro and the Connect Termux sheet stay closed:

    python3 tests/harness.py
"""
import os
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BRIDGES = Path(__file__).with_name("bridges.js")
APPS = {
    "chat": "out/assets/www/index.html",
    "gaming": "out/assets/www_gaming/index.html",
    "parallel": "out/assets/www_parallel/index.html",
    "nullcloud": "out/assets/www_nullcloud/index.html",
}

FIRST_RUN = """() => {
  const intro = document.getElementById("intro");
  const title = (document.querySelector(".x-sheeth b") || {}).textContent || "";
  const sheet = document.getElementById("sheet");
  const connect = /connect termux/i.test(title) || (!!(sheet && !sheet.hidden) && !!sheet.querySelector(".fcplate"));
  return { introHidden: !intro || !!intro.hidden, connect: connect };
}"""



def chrome_path():
    for cand in (os.environ.get("CHROME_PATH"), os.environ.get("PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH"), "/usr/local/bin/google-chrome"):
        if cand and Path(cand).is_file():
            return cand
    return None


class Session:
    def __init__(self, width=340, height=740):
        self.errors = []
        self.pw = sync_playwright().start()
        opts = {"args": ["--allow-file-access-from-files"]}
        exe = chrome_path()
        if exe:
            opts["executable_path"] = exe
        self.browser = self.pw.chromium.launch(**opts)
        self.width = width
        self.height = height

    def open(self, app, wait_ms=1800):
        if app not in APPS:
            raise KeyError(app)
        page = self.browser.new_page(viewport={"width": self.width, "height": self.height})
        page.on("pageerror", lambda e: self.errors.append(app + " pageerror: " + str(e)))
        page.on("console", lambda m: self.errors.append(app + " console." + m.type + ": " + m.text) if m.type == "error" else None)
        page.add_init_script(path=str(BRIDGES))
        # this checks the first-run UI, not the background: Motion Off, so software rendering here never starves the page
        page.add_init_script("try{var o=JSON.parse(localStorage.getItem('m-prefs')||'{}')||{};if(!o.motion){o.motion='reduce';localStorage.setItem('m-prefs',JSON.stringify(o));}}catch(e){}")
        page.goto((ROOT / APPS[app]).as_uri())
        page.wait_for_timeout(wait_ms)
        return page

    def close(self):
        self.browser.close()
        self.pw.stop()


def main():
    s = Session()
    bad = False
    try:
        for app in APPS:
            page = s.open(app)
            state = page.evaluate(FIRST_RUN)
            wide = page.evaluate("document.documentElement.scrollWidth > innerWidth + 1")
            print(app, "intro hidden:" , state["introHidden"], "| connect sheet:", state["connect"], "| sideways scroll:", wide)
            page.close()   # one app at a time: each page draws its living background
            if not state["introHidden"] or state["connect"] or wide:
                bad = True
    finally:
        errs = list(s.errors)
        s.close()
    if errs:
        print("\n".join(errs))
        bad = True
    else:
        print("no console errors")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
