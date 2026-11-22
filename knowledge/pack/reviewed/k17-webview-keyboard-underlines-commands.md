# K17. The keyboard underlines and "corrects" commands in an input
- **Question:** How do I stop the keyboard from underlining and correcting commands in an input field?
- **Also asked as:** keyboard underlines and corrects commands in input; input field autocorrect underline command; set inputmode url autocomplete off autocorrect off spellcheck false
- **Answer:** Set the field to `inputmode="url"` together with `autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"`. A URL field tells the keyboard not to predict or correct, so the command is no longer underlined or changed when a space is pressed.
- **Problem:** The keyboard treats the field as normal text, so it composes words, underlines them and offers corrections. The word being typed is underlined; the keyboard changes a command when a space is pressed.
- **Symptoms:** The word being typed is underlined; the keyboard changes a command when a space is pressed.
- **Steps:**
  1. On the field set `inputmode="url"` together with `autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"`.
  2. Type a command: no underline, and a space changes nothing.
- **Verify:** Type a command: no underline, and a space changes nothing.
- **Why it works:** A URL field tells the keyboard not to predict or correct.
- **How we know:** Tested in the Console of Parallel; whether the underline is gone was not confirmed on a phone.
- **Open:** The card says the underline was not confirmed on a phone; only Parallel's Console was tested.
- **Tested:** set in the Console of Parallel; whether the underline is gone was not confirmed on a phone
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.7 Computer networking
