# K13. CSS: a fixed panel jumps or goes off screen inside a blurred box
- **Problem:** An element with `backdrop-filter` (or `filter`, `transform`) becomes the reference box for `position: fixed` children. They are then placed relative to it, not to the screen.
- **Symptoms:** A sheet or menu that should cover the screen appears inside its parent, cut off or off screen.
- **Steps:**
  1. Remove the blur from the ancestor, or move the fixed element out of it (append it to `body`).
  2. For a glass look without the side effect, give the ancestor a plain translucent fill.
- **Why it works:** The CSS rules define those properties as creating a containing block for fixed descendants.
- **Verify:** The fixed panel covers the screen at every scroll position.
- **Tested:** found and fixed in the build workspace only (automated tests), not yet on a phone; the result seen on a Galaxy S26, Termux, November 2026
- **Sources:** CSS specifications: containing block, backdrop-filter
- **Branch:** 8.1 Visual arts and design
