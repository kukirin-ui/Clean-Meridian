# D42. Stock Redmi A5: set Private DNS without waiting for a custom ROM
- **Status: unverified, liked/thanked only**
- **Proposed category:** 06-mobile-everyday; Architect review required before promotion.
- **Problem:** A stock Redmi A5 owner wants a practical privacy measure without custom ROM support.
- **Symptoms:** Root/ROM changes are unnecessary for configuring a filtering resolver.
- **Steps:**
  1. Open Android Settings > Network > Private DNS (the exact OEM label can differ).
  2. Choose provider hostname and enter `dns.adguard.com` as in the source answer.
  3. Test normal DNS resolution and the apps you rely on. A third-party DNS provider can see DNS requests; this is not complete tracking prevention.
  4. Keep critical Google/system dependencies if apps require them; package removal is the separate D05 recipe.
- **Why it works:** A filtering DNS resolver can block matching domains without root or bootloader changes.
- **Verify:** Private DNS connects and ordinary apps still resolve names. If connectivity fails, restore the previous DNS setting.
- **Proof:** Thanked only; no resolver connection or app compatibility result was reported.
- **Sources:**
  - https://xdaforums.com/posts/90777300/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90777300/
- **Branch:** 6.6 Geography, demography, and urban studies
