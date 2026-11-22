# R20. Windows Update / installer error 0x80070422
- **Question:** How do I fix Windows Update error 0x80070422 in services.msc?
- **Also asked as:** Windows Update error 0x80070422 fix; BITS service disabled 0x80070422; installer fails with 0x80070422
- **Answer:** Error 0x80070422 means a service the installer needs is disabled. Start the Windows Update and Background Intelligent Transfer Service (BITS) services, then rerun the installer or Windows Update.
- **Problem:** An installer or Windows Update fails with 0x80070422; Update or BITS service disabled.
- **Symptoms:** Error dialog naming 0x80070422; Update or BITS service disabled.
- **Steps:**
  1. Run `services.msc`.
  2. Set **Windows Update** to Manual (or Automatic), then Start it.
  3. Set **Background Intelligent Transfer Service (BITS)** to Manual, then Start it.
  4. Rerun the installer / Windows Update.
- **Verify:** Services show Running; the installer completes without 0x80070422.
- **Why it works:** 0x80070422 means a service the installer needs is disabled. Update and BITS are the usual pair.
- **How we know:** Not recorded in the card.
- **Sources:** Microsoft Support — Windows Update services; common 0x80070422 guidance.
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2116667775007477823
- **Branch:** 5.6 Termux and Android Linux
