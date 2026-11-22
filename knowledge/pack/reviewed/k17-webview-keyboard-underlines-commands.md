# K17. The keyboard underlines and "corrects" commands in an input
- **Problem:** The keyboard treats the field as normal text, so it composes words, underlines them and offers corrections.
- **Symptoms:** The word being typed is underlined; the keyboard changes a command when a space is pressed.
- **Steps:**
  1. On the field set `inputmode="url"` together with `autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"`.
- **Why it works:** A URL field tells the keyboard not to predict or correct.
- **Verify:** Type a command: no underline, and a space changes nothing.
- **Tested:** set in the Console of Parallel; whether the underline is gone was not confirmed on a phone
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.7 Computer networking
