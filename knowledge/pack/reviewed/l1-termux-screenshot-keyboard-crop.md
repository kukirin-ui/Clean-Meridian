# L1. Termux screenshot with the keyboard covering the output
- **Question:** How do I crop a Termux screenshot so the keyboard does not cover the output?
- **Also asked as:** Termux screenshot keyboard covers output; crop Termux screenshot Python; llama-bench table cut off keyboard
- **Answer:** Download the full-size image from X using the URL with format=jpg and name=orig, then crop it in Python with PIL: from PIL import Image; Image.open("in.jpg").crop((0,140,1080,1090)).save("out.jpg", quality=95). For a 1080-wide screenshot the keyboard starts at y≈1095, so the crop removes the keyboard and status bar and leaves the whole table readable.
- **Problem:** Termux benchmark screenshots are unreadable in posts because the on-screen keyboard covers half the image; the llama-bench table is cut off or hidden behind the keyboard.
- **Symptoms:** the llama-bench table is cut off or hidden behind the keyboard
- **Steps:**
  1. Get the full-size image from X: `https://pbs.twimg.com/media/<id>?format=jpg&name=orig`
  2. Crop in Python: `from PIL import Image; Image.open("in.jpg").crop((0,140,1080,1090)).save("out.jpg", quality=95)` (for a 1080-wide screenshot, the keyboard starts at y≈1095).
- **Verify:** the whole table is readable, with no keyboard and no status bar.
- **Why it works:** The full-size image from X contains the complete screenshot; cropping with PIL removes the region where the on-screen keyboard and status bar appear (keyboard starts at y≈1095 for a 1080-wide screenshot), leaving the full table visible.
- **How we know:** Own verified run, 2026-11-04; Fixed by: LinkedIn bot (with Alen); Used: https://www.linkedin.com/feed/update/urn:li:activity:7523731451079499776/
- **Sources:** own verified run, 2026-11-04
- **Fixed by:** LinkedIn bot (with Alen)
- **Used:** https://www.linkedin.com/feed/update/urn:li:activity:7523731451079499776/
- **Branch:** 5.6 Termux and Android Linux
