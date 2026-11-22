# What conditional probability and base rates are
- **Question:** What does conditional probability P(A | B) mean and why does ignoring base rates cause the base-rate fallacy?
- **Also asked as:** what does P(A | B) mean; base rate fallacy explained; why does a positive test not mean you have the disease
- **Answer:** P(A | B) is the probability that event A occurs given that event B has already happened, computed as P(A and B) / P(B). Ignoring base rates causes the base-rate fallacy because when a condition is very rare, even a 99%-accurate test produces mostly false positives: the huge healthy population overwhelms the tiny true-positive group. Bayes' theorem relates P(A | B) to P(B | A) and the prior base rate P(A).
- **Problem:** What conditional probability P(A | B) means and why ignoring base rates causes the base-rate fallacy.
- **Steps:**
  1. Read the definition: P(A | B) = P(A and B) / P(B).
  2. Apply Bayes' theorem to relate P(A | B) to P(B | A) and the prior base rate P(A).
  3. Use the example: if 1 in 1,000 people has a disease and a test has a 5% false-positive rate, testing 1,000 people yields ~1 true positive and ~50 false positives—so a positive test means only about a 1 / 51 ≈ 2% chance of having the disease.
  4. Avoid the common mistake of confusing P(positive test | disease) with P(disease | positive test) (transposing the conditional).
  5. Check yourself: P(A | B) generally does not equal P(B | A).
- **Why it works:** Probability measures how likely an event is on a scale from 0 (impossible) to 1 (certain). Conditional probability P(A | B) is the probability that event A occurs given that event B has already happened: P(A | B) = P(A and B) / P(B). Bayes' theorem relates P(A | B) to P(B | A) and the prior base rate P(A). When a condition is very rare, even a 99%-accurate test produces mostly false positives because the huge healthy population overwhelms the tiny true-positive group. For example, if 1 in 1,000 people has a disease and a test has a 5% false-positive rate, testing 1,000 people yields ~1 true positive and ~50 false positives—so a positive test means only about a 1 / 51 ≈ 2% chance of having the disease. A common mistake is confusing P(positive test | disease) with P(disease | positive test) (transposing the conditional). P(A | B) generally does not equal P(B | A).
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 1.1 Logic and mathematics
- **Example:** If 1 in 1,000 people has a disease and a test has a 5% false-positive rate, testing 1,000 people yields ~1 true positive and ~50 false positives—so a positive test means only about a `1 / 51 ≈ 2%` chance of having the disease.
- **Common mistakes:** Confusing `P(positive test | disease)` with `P(disease | positive test)` (transposing the conditional).
- **Check yourself:** Does `P(A | B)` generally equal `P(B | A)`? (No)
- **Sources:** OpenStax, "Introductory Statistics 2e", Section 3.1–3.2, https://openstax.org/books/introductory-statistics-2e/pages/3-1-terminology, 2023.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
