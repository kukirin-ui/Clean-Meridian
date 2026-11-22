# What mean, median, and standard deviation measure
- **Question:** What do mean, median, and standard deviation measure, and when do outliers distort the mean?
- **Also asked as:** what does mean median and standard deviation measure; why is median better than mean for outliers; what is standard deviation in statistics
- **Answer:** The mean is the sum of all values divided by the count n; the median is the exact middle value when the data is sorted (or the average of the two middle values when n is even); standard deviation (s or σ) measures the typical distance of data points from the mean in the same units as the data. Extreme outliers pull the mean toward them while leaving the median almost unchanged, so the median better represents skewed data like household income or network latency spikes.
- **Problem:** How mean, median, and standard deviation summarize a dataset and when extreme outliers distort the mean.
- **Steps:**
  1. The mean (arithmetic average) is the sum of all values divided by the count `n`.
  2. The median is the exact middle value once the data is sorted from smallest to largest (or the average of the two middle values when `n` is even).
  3. Standard deviation (`s` or `σ`) measures the typical distance of data points from the mean in the same units as the data: a small standard deviation means values cluster tightly around the average.
  4. Because extreme outliers pull the mean toward them while leaving the median almost unchanged, the median better represents skewed data like household income or network latency spikes.
- **Why it works:** The mean is computed as the sum of all values divided by the count n, so an extreme value changes the sum and thus the mean; the median depends only on the sorted order and the middle position, so a single extreme value leaves it almost unchanged; standard deviation measures the typical distance of data points from the mean in the same units as the data, so a small standard deviation means values cluster tightly around the average.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 1.1 Logic and mathematics
- **Example:** For `[10, 12, 13, 15, 100]`, the median is `13`, whereas the outlier `100` pulls the mean up to `30`.
- **Common mistakes:** Reporting only the mean for skewed distributions without checking the median or spread.
- **Check yourself:** Which average is more resistant to a single extreme outlier: mean or median? (Median)
- **Sources:** OpenStax, "Introductory Statistics 2e", Section 2.5–2.7, https://openstax.org/books/introductory-statistics-2e/pages/2-5-measures-of-the-center-of-the-data, 2023.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
