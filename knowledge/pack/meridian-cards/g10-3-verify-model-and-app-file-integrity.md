# Verify model and app file integrity
- **Question:** How do I verify a downloaded model or app file has not been tampered with?
- **Also asked as:** check model file integrity; verify app download checksum; how to verify SHA256 of model file
- **Answer:** Download the official checksum file published by the author (or compute it yourself) and compare it with `sha256sum model.bin` on your device. For apps, compare the SHA-256 of the APK/obb against the value published on the release page or signed with `apksigner verify`.
- **Problem:** A downloaded model or app file may be corrupted or replaced with a tampered version, so you cannot trust that what you have matches what was published.
- **Steps:**
  1. Get the published checksum from the official release page or author.
  2. Compute the file hash: `sha256sum model.bin` (Termux: `pkg install coreutils` if missing).
  3. Compare the two hex strings; they must match exactly.
  4. For APKs, also run `apksigner verify --print-certs app.apk` (Termux: `pkg install apksigner`) to confirm the signature matches the publisher.
  5. For OBB/data files, verify the package's declared checksum or re-download and diff.
  6. If hashes differ, delete the file and re-download from the official source.
- **Verify:** The printed SHA-256 matches the published value, and `apksigner verify` reports a valid signature for APKs.
- **Why it works:** A cryptographic hash is a fixed-size fingerprint: any change to the file changes the hash, so a mismatch proves tampering or corruption.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** Android App Signing with apksigner (Android developer documentation)
- **Kind:** fix
- **Branch:** 10.3 Safety, security, defence, and resilience
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
