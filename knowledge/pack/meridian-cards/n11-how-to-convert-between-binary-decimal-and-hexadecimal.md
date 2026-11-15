# How to convert between binary, decimal, and hexadecimal
- **Kind:** method
- **Branch:** 1.1 Mathematics and logic
- **Problem:** You need to convert numbers between decimal (base 10), binary (base 2), and hexadecimal (base 16) for networking, programming, or memory addresses.
- **Steps:**
  1. **Binary to Decimal:** Multiply each bit (`0` or `1`) by its power of 2 from right to left (`1, 2, 4, 8, 16, 32, 64, 128`) and add the values where the bit is `1`.
  2. **Decimal to Binary:** Repeatedly divide the integer by 2, recording each remainder (`0` or `1`), and read the remainders from bottom to top.
  3. **Binary to Hexadecimal:** Split binary bits into groups of 4 from right to left and map each 4-bit nibble to `0–9` or `A=10, B=11, C=12, D=13, E=14, F=15`.
  4. **Hexadecimal to Binary:** Replace each hex digit directly with its 4-bit binary equivalent.
- **Why it works:** Because `16 = 2⁴`, every single hexadecimal digit represents four binary bits cleanly without fractional remainders.
- **Stop when:** Every digit is converted and verified back (`11111111₂ = FF₁₆ = 255₁₀`).
- **Common mistakes:** Grouping binary bits from left to right instead of right to left when converting to hexadecimal.
- **Sources:** Patterson, D. A. and Hennessy, J. L., "Computer Organization and Design", 6th ed., Morgan Kaufmann, 2020, Chapter 2.
- **As of:** 2026-11
- **Source check:** written from the named sources; the links have not been opened and confirmed yet
- **Area:** reference
