# How to fix a black screen after login
- **Question:** How do I fix a black screen after logging into Windows 10 or 11?
- **Also asked as:** black screen after login Windows 10; blank screen after sign in mouse cursor; Windows black screen fix driver
- **Answer:** Press `Win + Ctrl + Shift + B` to restart the Windows Display Driver Model (WDDM); if the screen stays black, open Task Manager with `Ctrl + Shift + Esc`, run `explorer.exe` with administrative privileges to restore the desktop shell, then update or roll back the display adapter driver in Device Manager or Settings > Windows Update.
- **Problem:** You sign in to Windows 10 or 11 and see a black screen with a movable mouse cursor instead of the desktop.
- **Symptoms:** Black screen with a movable mouse cursor instead of the desktop after signing in to Windows 10 or 11.
- **Steps:**
  1. Reset the graphics driver shortcut by pressing `Win + Ctrl + Shift + B` and waiting 5 seconds for the screen to flicker or beep.
  2. If the screen stays black, press `Ctrl + Shift + Esc` to open Task Manager (if minimized, click More details).
  3. Click Run new task (or File > Run new task), type `explorer.exe`, check Create this task with administrative privileges, and press Enter.
  4. If the desktop appears, open Settings > Windows Update or Device Manager to update or roll back your display adapter driver.
  5. If Task Manager will not open, hold the power button to shut down, boot into Safe Mode, and roll back the graphics driver there.
- **Verify:** Your desktop icons, wallpaper, and taskbar appear normally.
- **Why it works:** `Win + Ctrl + Shift + B` restarts the Windows Display Driver Model (WDDM), while launching `explorer.exe` manually restores the desktop shell if it failed to start.
- **How we know:** Not recorded in the card.
- **Open:** The card does not say what to do if `explorer.exe` fails to restore the desktop beyond booting into Safe Mode and rolling back the graphics driver there. The card does not mention checking `Win + P` for an external monitor/TV connected via HDMI where Windows extends the desktop onto a switched-off second screen.
- **Kind:** method
- **Branch:** 5.5 Windows configuration and administration
- **Stop when:** Your desktop icons, wallpaper, and taskbar appear normally.
- **Common mistakes:** Leaving an external monitor or TV connected via HDMI where Windows is extending the desktop onto a switched-off second screen (`Win + P` switches display modes).
- **Sources:** Microsoft Support, "Troubleshoot black screen or blank screen errors", https://support.microsoft.com/en-us/windows/troubleshoot-black-screen-or-blank-screen-errors-79bcd941-5c32-5da9-9a99-9ed1a53b0d94, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
