# How to use Termux with a hardware keyboard
- **Question:** How to configure and use special keys (Ctrl, Alt, Esc, function keys) when typing in Termux with a Bluetooth or USB hardware keyboard?
- **Also asked as:** how to make Esc work in Termux instead of Back button; Termux hardware keyboard shortcuts Volume Up E; Termux extra-keys = [] hide on-screen keyboard keys
- **Answer:** External Bluetooth and USB keyboards work immediately in Termux, including standard Ctrl+C, Ctrl+D, and Tab shortcuts. Android intercepts certain keys globally—for example, Esc often acts as Android's Back button instead of sending Escape to Vim or Nano; press Ctrl+[ or Volume Up + E to send Esc, and use Volume Up + Q or add extra-keys = [] in ~/.termux/termux.properties followed by termux-reload-settings to hide the on-screen extra-keys bar. Volume Up + 1 through 0 sends F1 through F10, and Volume Down acts as Ctrl.
- **Problem:** Android intercepts certain keys globally—for example, Esc often acts as Android's Back button instead of sending Escape to Vim or Nano.
- **Symptoms:** Physical Esc acts as Android's Back button instead of sending Escape to Vim or Nano.
- **Steps:**
  1. Press Ctrl+[ or Volume Up + E to send Esc in Termux if Android captures the physical Esc key.
  2. Press Volume Up + Q to hide the on-screen extra-keys bar while typing externally.
  3. Add extra-keys = [] in ~/.termux/termux.properties.
  4. Run termux-reload-settings to apply the extra-keys = [] setting.
  5. Use Volume Up + 1 through 0 to send F1 through F10.
  6. Use Volume Down to act as Ctrl.
- **Verify:** Which key combination sends Esc in Termux if Android captures the physical Esc key? (Ctrl+[ or Volume Up + E)
- **Why it works:** External Bluetooth and USB keyboards work immediately in Termux, including standard Ctrl+C, Ctrl+D, and Tab shortcuts; Android intercepts certain keys globally, so the physical Esc is captured by Android as Back, and the documented Volume Up + E sequence sends Esc instead.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.6 Termux and Android Linux
- **Example:** To exit insert mode in Vim when Android intercepts the physical `Esc` key, press `Ctrl+[` or `Volume Up + E`.
- **Common mistakes:** Pressing physical `Esc` repeatedly and accidentally backing out of the Termux app instead of exiting a terminal editor.
- **Check yourself:** Which key combination sends `Esc` in Termux if Android captures the physical `Esc` key? (`Ctrl+[` or `Volume Up + E`)
- **Sources:** Termux Wiki, "Hardware Keyboard", https://wiki.termux.com/wiki/Hardware_Keyboard, 2026.
- **As of:** 2026-11
- **Source check:** not confirmed: the site blocks automated browsers, so the link could not be opened on 2026-11-15 (not known to be dead)
