# K14. CSS: an animation does nothing on a property marked !important
- **Problem:** An `!important` declaration wins over an animation of the same property.
- **Symptoms:** The animation is listed in the inspector as running, but the element does not change.
- **Steps:**
  1. Remove `!important` from the property that the animation changes.
  2. Raise the selector's weight instead if the rule must win over others.
- **Why it works:** In the cascade, important declarations rank above animations.
- **Verify:** The property changes while the animation runs.
- **Tested:** found and fixed in the build workspace only (automated tests), not yet on a phone
- **Sources:** CSS Cascading and Inheritance: cascade order
- **Branch:** 8.1 Visual arts and design
