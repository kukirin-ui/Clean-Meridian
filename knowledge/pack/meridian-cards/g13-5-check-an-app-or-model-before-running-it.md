# Check an app or model before running it
- **Question:** How do I check whether an AI model or app I installed is safe?
- **Also asked as:** How can I verify an app or model is safe before running it; What checks should I do before running a local AI model or app; How do I know if an app or model is trustworthy
- **Answer:** Read the app's source and permissions before running it, and for models check the model card and weights. In Termux, inspect the script with `pkg`/`cat` and prefer official builds from the documented source.
- **Problem:** Users install apps or local models from untrusted sources and run them without checking what they do, risking data loss, malware, or unexpected behavior.
- **Steps:**
  1. Identify the exact app or model name and version you installed.
  2. Open the official documentation or source page for that app or model.
  3. Review permissions, required files, and network access the app or model requests.
  4. For models, read the model card and verify the weights hash if one is published.
  5. Run the app or model in a sandbox or with restricted storage/network first.
  6. Report anything unexpected to the project maintainers.
- **Verify:** The app or model behaves only as its documentation states, and no unexpected files, accounts, or network calls appear.
- **Why it works:** Source and permission review catches hidden behavior before it runs, and a sandbox limits damage if something is wrong.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** UNFILLED
- **Kind:** fix
- **Branch:** 13.5 Safety and responsibility
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
