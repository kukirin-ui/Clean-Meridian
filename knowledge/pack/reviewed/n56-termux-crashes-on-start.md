# Termux crashes on start
- **Question:** Why does Termux crash on start and how do I fix it?
- **Also asked as:** Termux crashes on start; Termux closes immediately; Termux drops to [Process completed (signal 9)]
- **Answer:** Termux closes immediately or shows `[Process completed (signal 9)]` because a broken `~/.bashrc` or `~/.profile` startup script, or Android's phantom process killer on Android 12 or newer, terminates the shell. Force stop Termux, then use Failsafe (or New session) to bypass the broken dotfiles, rename `~/.bashrc` with `mv ~/.bashrc ~/.bashrc.bak`, and if it still crashes on Android 12 or newer, disable child process restrictions in Developer Options (`Disable child process restrictions`) or via ADB with `adb shell settings put global settings_enable_monitor_phantom_procs false`.
- **Problem:** Termux closes immediately upon opening or drops straight to `[Process completed (signal 9)]`.
- **Symptoms:** Termux closes immediately upon opening or drops straight to `[Process completed (signal 9)]`.
- **Steps:**
  1. Open Android Settings, tap Apps, select Termux, tap Force stop, then reopen Termux.
  2. If it still crashes on launch, long-press the Termux launcher icon on your home screen and tap Failsafe (or New session) to bypass broken `~/.bashrc` or `~/.profile` startup scripts.
  3. Inside the failsafe shell, inspect and rename broken shell configs: `mv ~/.bashrc ~/.bashrc.bak`.
  4. If Termux closes with `signal 9` on Android 12 or newer, Android's phantom process killer may be terminating child processes; disable child process restrictions in Developer Options (`Disable child process restrictions`) or via ADB (`adb shell settings put global settings_enable_monitor_phantom_procs false`).
- **Verify:** Opening Termux normally shows a stable `$` prompt without closing.
- **Why it works:** Failsafe mode launches `/system/bin/sh` without loading user dotfiles or broken `$PREFIX` binaries, letting you repair shell configs safely.
- **How we know:** Not recorded in the card.
- **Open:** The card says to clear nothing but warns that clearing Termux's app data in Android Settings before trying Failsafe mode permanently erases all files in `$HOME`. The card's source could not be opened on 2026-11-15, so the link's validity is unconfirmed.
- **Kind:** method
- **Branch:** 5.6 Termux and Android Linux
- **Stop when:** Opening Termux normally shows a stable `$` prompt without closing.
- **Common mistakes:** Clearing Termux's app data in Android Settings before trying Failsafe mode, which permanently erases all files in `$HOME`.
- **Sources:** Termux Wiki, "Recover a broken environment", https://wiki.termux.com/wiki/Recover_a_broken_environment, 2026.
- **As of:** 2026-11
- **Source check:** not confirmed: the site blocks automated browsers, so the link could not be opened on 2026-11-15 (not known to be dead)
