# What prime numbers and modular arithmetic are
- **Question:** What are prime numbers and modular arithmetic, and why does modern cryptography rely on them?
- **Also asked as:** What is modular arithmetic?; What is a prime number?; Why does cryptography rely on prime numbers and modular arithmetic?
- **Answer:** A prime number is an integer greater than 1 whose only positive divisors are 1 and itself (for example 2, 3, 5, 7, 11, 13; 1 is not prime). Modular arithmetic ('clock arithmetic') wraps integers around a modulus n: a mod n is the remainder when a is divided by n. Modern cryptography relies on it because multiplying two huge primes is computationally fast, whereas factoring their product back into primes—or solving discrete logarithms modulo a prime—is infeasible for classical computers at 2048+ bits. For example, on a 12-hour clock, 5 hours after 10 o'clock is (10 + 5) mod 12 = 15 mod 12 = 3, and 29 mod 6 = 5, since 29 = 4 × 6 + 5.
- **Problem:** What prime numbers and modular arithmetic (a mod n) are and why modern cryptography relies on them.
- **Steps:**
  1. Read the definition: a prime number is an integer greater than 1 whose only positive divisors are 1 and itself (such as 2, 3, 5, 7, 11, 13; note that 1 is not prime).
  2. Recall the Fundamental Theorem of Arithmetic: every integer greater than 1 factors uniquely into primes.
  3. Understand modular arithmetic ('clock arithmetic'): it wraps integers around a modulus n, so a mod n is the remainder when a is divided by n.
  4. Use the example: on a 12-hour clock, 5 hours after 10 o'clock is (10 + 5) mod 12 = 15 mod 12 = 3.
  5. Use the check yourself: 29 mod 6 = 5, since 29 = 4 × 6 + 5.
  6. Remember common mistakes: do not treat 1 as a prime number, and remember that 2 is the only even prime number.
  7. Recall why cryptography relies on this: multiplying two huge primes is computationally fast, whereas factoring their product back into primes—or solving discrete logarithms modulo a prime—is infeasible for classical computers at 2048+ bits.
- **Why it works:** A prime number is an integer greater than 1 whose only positive divisors are 1 and itself, and by the Fundamental Theorem of Arithmetic every integer greater than 1 factors uniquely into primes. Modular arithmetic wraps integers around a modulus n, so a mod n is the remainder when a is divided by n; multiplying two huge primes is fast, but factoring their product back into primes—or solving discrete logarithms modulo a prime—is infeasible for classical computers at 2048+ bits, which is why cryptography relies on it.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 1.1 Logic and mathematics
- **Example:** On a 12-hour clock, 5 hours after 10 o'clock is `(10 + 5) mod 12 = 15 mod 12 = 3`.
- **Common mistakes:** Treating `1` as a prime number, or forgetting that `2` is the only even prime number.
- **Check yourself:** What is `29 mod 6`? (`5`, since `29 = 4 × 6 + 5`)
- **Sources:** Rosen, K. H., "Discrete Mathematics and Its Applications", 8th ed., McGraw-Hill, 2019, Chapter 4.
- **As of:** 2026-11
- **Source check:** no link given; written from the named source, which has not been checked
