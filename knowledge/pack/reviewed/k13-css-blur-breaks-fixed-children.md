# K13. CSS: a fixed panel jumps or goes off screen inside a blurred box
- **Question:** Why does a fixed panel jump or go off screen inside a blurred box?
- **Also asked as:** fixed panel inside backdrop-filter box jumps; position fixed child inside blurred ancestor off screen; glass panel covered by parent blur containing block
- **Answer:** A fixed-position child is being placed relative to the blurred ancestor instead of the screen because `backdrop-filter`, `filter`, or `transform` on an ancestor creates a containing block for fixed descendants. Remove the blur from the ancestor or move the fixed element out of it by appending it to `body`; for a glass look without the side effect, give the ancestor a plain translucent fill.
- **Problem:** An element with `backdrop-filter` (or `filter`, `transform`) becomes the reference box for `position: fixed` children. They are then placed relative to it, not to the screen.
- **Symptoms:** A sheet or menu that should cover the screen appears inside its parent, cut off or off screen.
- **Steps:**
  1. Remove the blur from the ancestor, or move the fixed element out of it (append it to `body`).
  2. For a glass look without the side effect, give the ancestor a plain translucent fill.
- **Verify:** The fixed panel covers the screen at every scroll position.
- **Why it works:** The CSS rules define those properties as creating a containing block for fixed descendants.
- **How we know:** Tested: found and fixed in the build workspace only (automated tests), not yet on a phone; the result seen on a Galaxy S26, Termux, November 2026.
- **Open:** The card says the fix was found and tested only in the build workspace (automated tests), not yet on a phone, though it notes a result seen on a Galaxy S26, Termux, November 2026. The card does not specify which exact command or setting to change, only the structural fix of removing the blur or moving the element to `body`.
- **Tested:** found and fixed in the build workspace only (automated tests), not yet on a phone; the result seen on a Galaxy S26, Termux, November 2026
- **Sources:** CSS specifications: containing block, backdrop-filter
- **Branch:** 8.1 Visual arts and design
