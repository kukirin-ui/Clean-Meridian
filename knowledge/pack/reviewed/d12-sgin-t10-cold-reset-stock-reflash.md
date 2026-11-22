# D12. SGIN T10: cold battery reset before retrying the matching stock flash
- **Question:** How do I fix a black SGIN T10 that stays black and USB enumerates repeatedly before retrying the stock reflash?
- **Also asked as:** SGIN T10 stays black after flash, USB won't enumerate; T10 Pro vs T10 board/scatter mismatch reflash; cold battery reset stock reflash T10
- **Answer:** A flashed SGIN T10 that stays black and USB enumerates repeatedly needs a cold battery reset before retrying the stock reflash: disconnect the battery for 10 minutes, reconnect it with USB attached, hold Power + Volume Down for 20 seconds, then retry the stock reflash. First identify the exact T10 versus T10 Pro and board/SoC revision, and only use a package whose scatter platform/project matches the target hardware; do not guess a preloader or format option.
- **Problem:** A flashed SGIN T10 stays black and USB repeatedly enumerates.
- **Symptoms:** A flashed SGIN T10 stays black and USB repeatedly enumerates.
- **Steps:**
  1. Identify the exact T10 versus T10 Pro and board/SoC revision. A similar marketing name is not enough; the scatter platform/project must match the target hardware.
  2. Do not use an archive whose advertised platform disagrees with its scatter as evidence of compatibility.
  3. Disconnect the battery for 10 minutes.
  4. Reconnect the battery with USB attached.
  5. Hold Power + Volume Down for 20 seconds.
  6. Retry the stock reflash.
  7. If the package cannot be matched to the physical board, stop.
- **Verify:** The tablet boots and USB remains stable. Stop if the package cannot be matched to the physical board.
- **Why it works:** The cold power cycle allowed a new connection/reflash attempt. The report does not prove a particular scatter interpretation or universal battery-reset cure.
- **How we know:** The asker explicitly reported a working T10 after that battery-reset/reflash sequence and thanked termuxSolutions. No specific final firmware download is validated here.
- **Open:** The card says the first reflash failed and the second completed, but does not preserve the exact final package/tool options, so the validated final firmware is unknown. The card notes battery disconnection is a repair operation and should be done by a qualified person if opening the tablet is unsafe.
- **Proof:** The asker explicitly reported a working T10 after that battery-reset/reflash sequence and thanked termuxSolutions. No specific final firmware download is validated here.
- **Sources:**
  - https://xdaforums.com/posts/90783750/
  - https://xdaforums.com/posts/90782332/
  - https://xdaforums.com/posts/90782310/
  - https://xdaforums.com/posts/90782250/
  - https://xdaforums.com/posts/90782230/
  - https://xdaforums.com/posts/90782134/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90783750/
  - https://xdaforums.com/posts/90782332/
  - https://xdaforums.com/posts/90782310/
  - https://xdaforums.com/posts/90782250/
  - https://xdaforums.com/posts/90782230/
  - https://xdaforums.com/posts/90782134/
- **Branch:** 5.6 Termux and Android Linux
