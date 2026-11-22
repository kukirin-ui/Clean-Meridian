# How to convert between binary, decimal, and hexadecimal
- **Question:** How do I convert between binary, decimal, and hexadecimal?
- **Also asked as:** binary to decimal converter; decimal to hex conversion; hex to binary
- **Answer:** Use the four rules in the card: binary to decimal by summing each bit times its power of 2 from right to left (1, 2, 4, 8, 16, 32, 64, 128); decimal to binary by repeatedly dividing by 2 and reading remainders bottom to top; binary to hex by grouping bits into nibbles of 4 from right to left and mapping each to 0–9 or A–F; hex to binary by replacing each hex digit with its 4-bit value. Verify by converting back, e.g. 11111111₂ = FF₁₆ = 255₁₀.
- **Problem:** You need to convert numbers between decimal (base 10), binary (base 2), and hexadecimal (base 16) for networking, programming, or memory addresses.
- **Steps:**
  1. Binary to Decimal: Multiply each bit (0 or 1) by its power of 2 from right to left (1, 2, 4, 8, 16, 32, 64, 128) and add the values where the bit is 1.
  2. Decimal to Binary: Repeatedly divide the integer by 2, recording each remainder (0 or 1), and read the remainders from bottom to top.
  3. Binary to Hexadecimal: Split binary bits into groups of 4 from right to left and map each 4-bit nibble to 0–9 or A=10, B=11, C=12, D=13, E=14, F=15.
  4. Hexadecimal to Binary: Replace each hex digit directly with its 4-bit binary equivalent.
- **Verify:** Stop when every digit is converted and verified back (11111111₂ = FF₁₆ = 255₁₀).
- **Why it works:** Because 16 = 2⁴, every single hexadecimal digit represents four binary bits cleanly without fractional remainders.
- **How we know:** Not recorded in the card.
- **Kind:** method
- **Branch:** 1.1 Logic and mathematics
- **Stop when:** Every digit is converted and verified back (`11111111₂ = FF₁₆ = 255₁₀`).
- **Common mistakes:** Grouping binary bits from left to right instead of right to left when converting to hexadecimal.
- **Sources:** Patterson, D. A. and Hennessy, J. L., "Computer Organization and Design", 6th ed., Morgan Kaufmann, 2020, Chapter 2.
- **As of:** 2026-11
- **Source check:** no link given; written from the named source, which has not been checked
