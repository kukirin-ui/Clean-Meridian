# M13. Sign the five unsigned Meridian APKs in Termux
- **Question:** How do I sign the five unsigned Meridian APKs in Termux?
- **Also asked as:** sign five unsigned meridian apks in termux; sign-all.sh password; meridian unsigned apk install error
- **Answer:** Run `sh tools/sign-all.sh` (or `sh tools/sign-all.sh FOLDER_OR_ZIP`) in the repository folder; it finds the artifact itself, signs each APK with APK Signature Scheme v2 (`tools/apksign.py`), and writes the signed APKs to Download/Meridian-<version>. Type the key password when asked. The key stays at `~/meridian-keys/` on the phone; never paste it or its password into a chat or a model.
- **Problem:** The build gives five `meridian-<app>-<version>-unsigned.apk` files and they must be signed with the family key before they can be installed.
- **Symptoms:** A folder or `meridian-unsigned*.zip` with five unsigned APKs; the phone will not install them (card M12).
- **Steps:**
  1. Once: `pkg install python python-cryptography unzip`.
  2. Put the folder or the downloaded `.zip` in `~`, `~/storage/downloads` or the repository folder.
  3. In the repository folder run `sh tools/sign-all.sh` (it finds the artifact itself), or `sh tools/sign-all.sh FOLDER_OR_ZIP`.
  4. Type the key password when asked. The key stays at `~/meridian-keys/` on the phone; never paste it or its password into a chat or a model.
  5. The signed APKs (meridian-<app>-<version>.apk) are written to Download/Meridian-<version>. Install Core first, then the others.
- **Verify:** The script ends with "5 of 5 signed into …", and each APK installs over the old app (card M12).
- **Why it works:** `tools/apksign.py` aligns each APK, signs it with APK Signature Scheme v2 and checks the signature before writing it.
- **How we know:** Checked claim by claim against the Meridian 3.0.00 source at commit e8e01a9 (tools/sign-all.sh; tools/apksign.py) on 2026-11-22. Not run on a phone for this check.
- **Sources:** tools/sign-all.sh and tools/apksign.py in the Meridian repository.
- **Fixed by:** Meridian Family build notes
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
