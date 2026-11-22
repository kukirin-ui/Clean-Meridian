# H01. Honor MagicPad 3 (SM8650) — ARB after older official ABL
- **Question:** How do I fix an Honor MagicPad 3 (SM8650) that is bricked after flashing an older signed ABL and is rejecting it in XBL/PBL?
- **Also asked as:** Honor MagicPad 3 SM8650 bricked after older signed ABL anti-rollback; XBL/PBL rejects older ABL MagicPad 3 crash dump loop; ZTE Nubia Z60 Ultra loader rejected Honor MagicPad 3 9008
- **Answer:** The device is bricked because its PBL/XBL enforces signature and version checks and rejects the older signed ABL, so it loops on crash dumps with no boot logo, no fastboot and no recovery. Only a Hihonor-signed SM8650 firehose loader for this exact model is accepted; no public verified Hihonor-signed SM8650 programmer for MagicPad 3 (or listed Magic6 / V3 / GT models) has been confirmed safe, so do not flash random or mismatched loaders or you risk a permanent 9008 lock. Official after-sales is the path that can write a matching signed loader.
- **Problem:** Bricked while testing an older signed ABL. Anti-rollback triggered. XBL/PBL rejects the older ABL. Crash-dumps in a loop. No boot logo, no fastboot, no recovery. EDL 9008 reachable. ZTE Nubia Z60 Ultra loader rejected (wrong signing root).
- **Symptoms:** XBL/PBL rejects the older ABL. Crash-dumps in a loop. No boot logo, no fastboot, no recovery. EDL 9008 reachable. ZTE Nubia Z60 Ultra loader rejected (wrong signing root).
- **Steps:**
  1. ARB on an official ABL with a lower version is expected behavior.
  2. A firehose from another Honor SM8650 device works only if it is signed with the same root and accepted by this PBL.
  3. No public, verified Hihonor-signed SM8650 programmer for MagicPad 3 (or listed Magic6 / V3 / GT models) has been confirmed safe.
  4. Do not flash random or mismatched loaders — risk of permanent 9008 lock.
  5. Official after-sales is the path that can write a matching signed loader.
- **Verify:** Device accepts the signed loader and can be restored by authorized service.
- **Why it works:** Signature + version check is doing its job. Only a properly signed loader for this exact model is safe.
- **How we know:** Not recorded in the card.
- **Open:** No public, verified Hihonor-signed SM8650 programmer for MagicPad 3 (or listed Magic6 / V3 / GT models) has been confirmed safe. Official after-sales is the path that can write a matching signed loader.
- **Sources:** XDA thread (CrazyMoney), termuxSolutions replies 2026-11-12 / 2026-11-13.
- **Fixed by:** Official Honor service (or a verified matching signed loader if one is ever published and vouched for).
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
