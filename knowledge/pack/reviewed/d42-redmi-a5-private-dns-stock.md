# D42. Stock Redmi A5: set Private DNS without waiting for a custom ROM
- **Question:** How do I set Private DNS on a stock Redmi A5 without a custom ROM?
- **Also asked as:** set Private DNS on stock Redmi A5; configure Private DNS without custom ROM; Redmi A5 Private DNS dns.adguard.com
- **Answer:** On a stock Redmi A5, open Settings > Network > Private DNS (the OEM label may differ), choose the provider hostname option, and enter `dns.adguard.com`. This configures a filtering DNS resolver without root or bootloader changes; note that a third-party DNS provider can see DNS requests, so it is not complete tracking prevention.
- **Problem:** A stock Redmi A5 owner wants a practical privacy measure without custom ROM support; root/ROM changes are unnecessary for configuring a filtering resolver.
- **Steps:**
  1. Open Android Settings > Network > Private DNS (the exact OEM label can differ).
  2. Choose provider hostname and enter `dns.adguard.com` as in the source answer.
  3. Test normal DNS resolution and the apps you rely on. A third-party DNS provider can see DNS requests; this is not complete tracking prevention.
  4. Keep critical Google/system dependencies if apps require them; package removal is the separate D05 recipe.
- **Verify:** Private DNS connects and ordinary apps still resolve names. If connectivity fails, restore the previous DNS setting.
- **Why it works:** A filtering DNS resolver can block matching domains without root or bootloader changes.
- **How we know:** Not recorded in the card.
- **Open:** The card's source only reports that the answer was thanked, not that Private DNS actually connected or that apps still resolved names, so the verify step is untested.
- **Proposed category:** 06-mobile-everyday; Architect review required before promotion.
- **Proof:** Thanked only; no resolver connection or app compatibility result was reported.
- **Sources:**
  - https://xdaforums.com/posts/90777300/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90777300/
- **Branch:** 6.6 Geography, demography, and urban studies
