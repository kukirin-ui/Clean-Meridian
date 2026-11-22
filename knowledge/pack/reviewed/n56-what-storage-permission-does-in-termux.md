# What storage permission does in Termux
- **Question:** What storage permission does in Termux?
- **Also asked as:** what storage permission does in termux; termux-setup-storage permission; why can't termux access Downloads DCIM
- **Answer:** Android isolates Termux in its private sandbox (`/data/data/com.termux/files/home`), so without storage permission Termux can only read/write inside that home directory and cannot access shared folders like Downloads, Documents, or DCIM. Run `termux-setup-storage` to request Android's file access permission; it creates a `~/storage/` folder containing symbolic links to shared storage directories, so `ls ~/storage/downloads` lists files downloaded in Chrome.
- **Problem:** What Android's storage permission allows Termux to access and why Termux is isolated from phone folders by default.
- **Steps:**
  1. Run `termux-setup-storage` to request Android's file access permission.
  2. After granting permission, run `ls ~/storage/downloads` to list files downloaded in Chrome.
- **Verify:** Where does Termux create symbolic links to Downloads and DCIM after storage permission is granted? (`~/storage/`)
- **Why it works:** Android isolates every app inside its own private sandbox directory (`/data/data/com.termux/files/home`); without explicit storage permission, Termux commands can read and write only inside that private home directory and cannot access shared user folders such as Downloads, Documents, or DCIM (camera photos). Running `termux-setup-storage` requests Android's file access permission and creates a `~/storage/` folder containing symbolic links to shared storage directories. Even with storage permission granted, Android blocks direct script execution (`noexec`) on shared storage and restricts access to other apps' private `Android/data/` folders on Android 11 and newer.
- **How we know:** Not recorded in the card.
- **Open:** The card notes the Termux Wiki source could not be opened on 2026-11-15 (site blocks automated browsers), so the link's current validity is unconfirmed. The card says Android blocks direct script execution (`noexec`) on shared storage and restricts access to other apps' private `Android/data/` folders on Android 11 and newer, but gives no command to verify this on a device.
- **Kind:** reference
- **Branch:** 5.6 Termux and Android Linux
- **Example:** After granting permission via `termux-setup-storage`, running `ls ~/storage/downloads` lists files downloaded in Chrome.
- **Common mistakes:** Assuming Termux has automatic access to `/sdcard/Download` without running `termux-setup-storage` first.
- **Check yourself:** Where does Termux create symbolic links to Downloads and DCIM after storage permission is granted? (`~/storage/`)
- **Sources:** Termux Wiki, "Internal and external storage", https://wiki.termux.com/wiki/Internal_and_external_storage, 2026.
- **As of:** 2026-11
- **Source check:** not confirmed: the site blocks automated browsers, so the link could not be opened on 2026-11-15 (not known to be dead)
