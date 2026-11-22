# How to use Python virtual environments (venv)
- **Question:** How do I create and use a Python virtual environment (venv) for a project?
- **Also asked as:** how to create a python virtual environment; how to install pip packages in a venv; venv not working on Termux
- **Answer:** Create an isolated environment with `python3 -m venv .venv`, activate it with `source .venv/bin/activate` (or `.\.venv\Scripts\Activate.ps1` on Windows PowerShell), then install packages with `python -m pip install requests`. Save exact versions with `python -m pip freeze > requirements.txt` and leave with `deactivate`.
- **Problem:** You want to install third-party Python packages with `pip` for a project without breaking system Python or conflicting with other projects.
- **Steps:**
  1. Navigate to your project folder and create an isolated virtual environment: `python3 -m venv .venv`.
  2. Activate the environment on Linux, macOS, or Termux: `source .venv/bin/activate` (on Windows PowerShell: `.\.venv\Scripts\Activate.ps1`).
  3. Confirm your shell prompt shows `(.venv)` and install packages inside it: `python -m pip install requests`.
  4. Save exact dependency versions for reproducibility: `python -m pip freeze > requirements.txt`.
  5. Leave the environment anytime by running `deactivate`.
- **Verify:** `which python` (or `Get-Command python` on Windows) points inside `.venv/`.
- **Why it works:** `venv` creates a self-contained directory with its own `site-packages` folder and Python symlinks, keeping project dependencies isolated from the OS Python installation.
- **How we know:** Not recorded in the card.
- **Kind:** method
- **Branch:** 5.3 Full-stack application engineering
- **Stop when:** `which python` (or `Get-Command python` on Windows) points inside `.venv/`.
- **Common mistakes:** Committing the `.venv/` folder to Git instead of adding `.venv/` to `.gitignore` and committing only `requirements.txt`.
- **Sources:** Python Packaging Authority (PyPA), "Installing Packages using pip and virtual environments", https://packaging.python.org/en/latest/guides/installing-using-pip-and-virtual-environments/, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
