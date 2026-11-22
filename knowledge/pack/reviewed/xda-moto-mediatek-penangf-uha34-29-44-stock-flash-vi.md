# Moto MediaTek (penangf, UHA34.29-44) stock flash via the zip's download_*.bat
- **Question:** How do I flash the Moto MediaTek (penangf, UHA34.29-44) stock package using the zip's download_V1.0.1-PN4G.bat?
- **Also asked as:** how to flash Moto MediaTek penangf UHA34.29-44 stock via download_V1.0.1-PN4G.bat; flash Moto PN4G stock package without SP Flash Tool; run download_V1.0.1-PN4G.bat on Moto MediaTek bootloader
- **Answer:** Unzip the stock package and place platform-tools fastboot.exe with its DLLs next to the bat, boot the phone to the bootloader, then run download_V1.0.1-PN4G.bat; it wipes userdata, so back up first. Do not use SP Flash Tool.
- **Problem:** The user needs to flash a Moto MediaTek (penangf, UHA34.29-44) stock package, and the recommended method is the zip's download_*.bat rather than SP Flash Tool; the bat wipes userdata.
- **Steps:**
  1. unzip the stock package, put platform-tools fastboot.exe and its DLLs next to the bat, boot the phone to the bootloader, run download_V1.0.1-PN4G.bat (it wipes userdata). Don't use SP Flash Tool.
- **Verify:** UNFILLED (no official Motorola source documents this bat, and the user hasn't confirmed the result yet.)
- **Why it works:** The card states the stock package is flashed by running the zip's download_*.bat from the bootloader, with fastboot.exe and its DLLs placed next to the bat; it explicitly says not to use SP Flash Tool.
- **How we know:** Not recorded in the card.
- **Open:** The card's Verify field is UNFILLED: no official Motorola source documents this bat and the user has not confirmed the result yet. The card does not state what to do if the bat fails or what bootloader mode the phone must be in beyond 'boot the phone to the bootloader'.
- **Sources:** app-knowledge recipes/inbox/xda_inbox.md
- **Used:** https://xdaforums.com/posts/90804783/
- **Branch:** 5.6 Termux and Android Linux
