# R4. Windows BSOD 0xC0000221 (STATUS_IMAGE_CHECKSUM_MISMATCH)
- **Question:** How do I fix Windows BSOD 0xC0000221 STATUS_IMAGE_CHECKSUM_MISMATCH?
- **Also asked as:** Windows BSOD 0xC0000221 STATUS_IMAGE_CHECKSUM_MISMATCH; status image checksum mismatch fix; 0xc0000221 corrupted system files
- **Answer:** Run `DISM /Online /Cleanup-Image /RestoreHealth`, then `sfc /scannow`, then `chkdsk C: /f /r` (reboot required). If the BSOD returns, test RAM with `mdsched` or MemTest86 and check the SSD's SMART data.
- **Problem:** Windows keeps crashing with 0xC0000221; repeated BSOD mentioning STATUS_IMAGE_CHECKSUM_MISMATCH, often after driver or disk faults.
- **Symptoms:** Repeated BSOD mentioning STATUS_IMAGE_CHECKSUM_MISMATCH; often after driver or disk faults.
- **Steps:**
  1. Open an admin terminal in Windows.
  2. Run `DISM /Online /Cleanup-Image /RestoreHealth`.
  3. Run `sfc /scannow`.
  4. Run `chkdsk C: /f /r` (needs a reboot).
  5. If it keeps coming back, test the RAM (mdsched or MemTest86) and check the SSD's SMART data.
- **Verify:** SFC reports no integrity violations, and the BSOD doesn't return.
- **Why it works:** DISM repairs the component store; SFC then replaces corrupt system files from that store. Recurring corruption after a clean repair usually means bad RAM or a failing drive rewriting bad bits.
- **How we know:** Fixed by: termuxSolutions (X Presence); Used: https://x.com/termuxSolutions/status/2118053170265964691 (reply to https://x.com/AjayYadavwpbs/status/2118028325662900511).
- **Sources:** https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0xc0000221--status-image-checksum-mismatch , https://support.microsoft.com/en-us/windows/experience/backup-recovery/use-the-system-file-checker-tool-to-repair-missing-or-corrupted-system-files
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2118053170265964691 (reply to https://x.com/AjayYadavwpbs/status/2118028325662900511)
- **Branch:** 5.6 Termux and Android Linux
