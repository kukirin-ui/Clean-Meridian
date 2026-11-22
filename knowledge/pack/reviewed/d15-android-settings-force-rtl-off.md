# D15. Android mirrored Settings: disable Force RTL layout direction
- **Question:** How do I disable Force RTL layout direction in Android Settings to stop the mirrored layout?
- **Also asked as:** Android Settings mirrored, how to fix; Force RTL layout direction on; Settings screen right-to-left after Developer options
- **Answer:** Turn off Force RTL layout direction in Developer options; the mirrored Settings screen (right-aligned layout, back arrow on the right) returns to the expected direction for the selected language.
- **Problem:** An otherwise working Settings screen is mirrored: back arrow on the right and right-aligned layout after Developer options changes.
- **Symptoms:** Back arrow on the right and right-aligned layout after Developer options changes.
- **Steps:**
  1. Open Developer options.
  2. Turn Force RTL layout direction off.
  3. Reopen Settings and check the navigation/layout. This does not diagnose unrelated panel lines or purple overlay boxes.
- **Verify:** Settings returns to the expected direction for the selected language.
- **Why it works:** The developer toggle forces right-to-left layout independently of the normal language layout.
- **How we know:** The asker explicitly said Force RTL was on and switching it off worked; the separate display lines had already disappeared and are not a confirmed fix here.
- **Proof:** The asker explicitly said Force RTL was on and switching it off worked. The separate display lines had already disappeared and are not a confirmed fix here.
- **Sources:**
  - https://xdaforums.com/posts/90780470/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90780470/
- **Branch:** 5.6 Termux and Android Linux
