"""Meridian backgrounds, static. Run: python3 tests/themetest.py
Every app shows its one Meridian picture, img/bg/<app>.js, byte-for-byte the v2.5.1 picture; no second background theme
(no copper art, no -original copies, no copper logos, no m-art-theme switch) is left in the apps or the engine."""
import hashlib, pathlib, re
R = pathlib.Path(__file__).resolve().parents[1]
A = R / "out/assets"
WEB = {"core": "hub", "chat": "www", "gaming": "www_gaming", "parallel": "www_parallel", "nullcloud": "www_nullcloud"}
# sha256 of the data line of each v2.5.1 img/bg/<app>.js (commit 20f158f, tree f0beece9)
V251 = {"core": "1fc06b134f71faaffaad1a6336a4b3b4cedb5d35b0542a5c0019d7ff6cda67fe", "chat": "afd5a3632b6c4263ea2ad2ff9149d48e34508c82d79927638b3fb74019961e0f",
        "gaming": "728977f9f7699965d2edb05e291bae7259efc64cf083dd4f7ae3181688bdeaae", "parallel": "3e6bc8987acf3ff1f847c9869930209786c884f3fd04f455ed2d96084eacdc19",
        "nullcloud": "950240eea82b57e56def2638f6125ccb9287edf9cefdd560309b4942840cbc81"}
ART = re.compile(r"m-art-theme|data-mfx-art|setArt|api\.art|-original\.js|-copper\.webp")
n = 0
for app, d in WEB.items():
    bg = sorted(p.name for p in (A / d / "img/bg").iterdir())
    assert bg == [app + ".js"], app + ": one picture only, found " + ", ".join(bg)
    data = (A / d / "img/bg" / (app + ".js")).read_text().split("\n", 1)[1]
    assert hashlib.sha256(data.encode()).hexdigest() == V251[app], app + ": the picture must be the unchanged v2.5.1 Meridian picture"
    assert not list((A / d / "img").glob("*copper*")), app + ": copper logos are gone"
    for f in [A / d / "index.html"] + ([A / d / "hub.js", A / d / "mfx-gl.js"] if app == "core" else [A / d / "chat.js"] if app == "chat" else []):
        m = ART.search(f.read_text())
        assert not m, "%s: background theme switch left in %s (%s)" % (app, f.name, m and m.group(0))
    print("ok   %s: one Meridian picture (v2.5.1), no second theme" % app); n += 1
assert not ART.search((R / "shared/web/mfx-gl.js").read_text()), "shared/web/mfx-gl.js: background theme switch left"
assert "MfxArt" not in (R / "shared/web/meridian-fx.js").read_text(), "shared/web/meridian-fx.js: the Background theme row is gone"
print("ok   engine: one picture per app, no theme switch"); n += 1
print("%d passed" % n)
