# K14. CSS: an animation does nothing on a property marked !important
- **Question:** Why does my CSS animation do nothing on a property marked !important?
- **Also asked as:** CSS animation not working because of !important; animation overridden by important declaration; why does my !important stop my CSS animation
- **Answer:** An `!important` declaration wins over an animation of the same property, so the animation appears running in the inspector but the element does not change. Remove `!important` from the property that the animation changes, or raise the selector's weight if the rule must win over others.
- **Problem:** An `!important` declaration wins over an animation of the same property.
- **Symptoms:** The animation is listed in the inspector as running, but the element does not change.
- **Steps:**
  1. Remove `!important` from the property that the animation changes.
  2. Raise the selector's weight instead if the rule must win over others.
- **Verify:** The property changes while the animation runs.
- **Why it works:** In the cascade, important declarations rank above animations.
- **How we know:** Tested: found and fixed in the build workspace only (automated tests), not yet on a phone.
- **Open:** The card says the fix was tested only in the build workspace (automated tests), not yet on a phone, so phone behaviour is not confirmed.
- **Tested:** found and fixed in the build workspace only (automated tests), not yet on a phone
- **Sources:** CSS Cascading and Inheritance: cascade order
- **Branch:** 8.1 Visual arts and design
