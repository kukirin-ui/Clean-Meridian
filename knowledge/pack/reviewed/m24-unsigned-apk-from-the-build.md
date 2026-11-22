# M24. An APK taken straight from the GitHub build is refused by Android (unsigned)
- **Problem:** The APKs that GitHub builds are unsigned. Android refuses to install an unsigned APK.
- **Symptoms:** Every APK from the `meridian-unsigned` download is refused by the installer, a fresh install included (for example "package appears to be invalid").
- **Steps:**
  1. Do not install the files from the build directly.
  2. Sign them first with the family key: `sh tools/sign-all.sh --gh` (the key password is typed in Termux and never stored).
  3. Install the signed files from `Download/Meridian-VERSION`.
- **Why it works:** Android installs only APKs that carry a signature; an update must also carry the same signature as the installed app.
- **Verify:** The signed APK installs, and the app keeps its data.
- **Tested:** confirmed on a Galaxy S26, Termux, November 2026
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.6 Termux and Android Linux
