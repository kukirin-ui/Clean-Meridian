# L1. Termux screenshot with the keyboard covering the output
- **Problem:** Termux benchmark screenshots are unreadable in posts because the on-screen keyboard covers half the image.
- **Symptoms:** the llama-bench table is cut off or hidden behind the keyboard.
- **Steps:**
  1. Get the full-size image from X: `https://pbs.twimg.com/media/<id>?format=jpg&name=orig`
  2. Crop in Python: `from PIL import Image; Image.open("in.jpg").crop((0,140,1080,1090)).save("out.jpg", quality=95)` (for a 1080-wide screenshot, the keyboard starts at y≈1095).
- **Verify:** the whole table is readable, with no keyboard and no status bar.
- **Sources:** own verified run, 2026-11-04
- **Fixed by:** LinkedIn bot (with Alen)
- **Used:** https://www.linkedin.com/feed/update/urn:li:activity:7523731451079499776/
- **Branch:** 5.6 Termux and Android Linux
