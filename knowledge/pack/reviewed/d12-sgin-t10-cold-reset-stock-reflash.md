# D12. SGIN T10: cold battery reset before retrying the matching stock flash
- **Status: confirmed-by-asker**
- **Problem:** A flashed SGIN T10 stays black and USB repeatedly enumerates.
- **Symptoms:** A package previously used for a T10 Pro was being considered for a non-Pro T10; platform/scatter identity was unclear.
- **Steps:**
  1. Identify the exact T10 versus T10 Pro and board/SoC revision. A similar marketing name is not enough; the scatter platform/project must match the target hardware.
  2. Do not use an archive whose advertised platform disagrees with its scatter as evidence of compatibility.
  3. The asker's successful sequence was: disconnect the battery for 10 minutes, reconnect it with USB attached, hold Power + Volume Down for 20 seconds, then retry the stock reflash. Battery disconnection is a repair operation: have a qualified person do it if opening the tablet is unsafe for you.
  4. The first reflash failed; the second completed and the tablet worked. The exact final package/tool options were not preserved in the supplied post, so obtain the board-matched instructions before flashing; do not guess a preloader or format option.
- **Why it works:** The cold power cycle allowed a new connection/reflash attempt. The report does not prove a particular scatter interpretation or universal battery-reset cure.
- **Verify:** The tablet boots and USB remains stable. Stop if the package cannot be matched to the physical board.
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
