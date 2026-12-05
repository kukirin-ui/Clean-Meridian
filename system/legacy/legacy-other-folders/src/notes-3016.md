Meridian Family 3.0.16. Android 11 or newer.

## What's new

- **No more render bleed.** While Aurora's window is open, the glass cards under it stop sampling the page, so no dark rectangles stay on them (Chat › Tweaks › Build showed one on the Auto-tweak card). Core's playbook card is solid; nothing behind it shows through, and its buttons have the family's look.
- **Core's page stays alive.** A new Memory Governor in Core (from the owner's Core Runtime v3.2.2) judges the phone's memory as normal, low or critical, with hysteresis, from Android's own readings, Core's memory and Android's trim signals. While memory is normal, Core's page is kept as important as Core itself, so Android stops ending the hidden page first; when memory gets low or critical Android may take it back. After an end, Core waits a moment before it brings its page back, so it is not ended again at once. The state goes to the whole family on a new port (tlm.mem), and every page lets go of what it can rebuild before Android has to step in; under critical memory the living background holds its last frame.
- **Honest crash reports.** When Android ends a page to free memory, the Flight recorder says so in plain words ("Core had its page ended by Android"), with the phone's free memory and the page's priority at that moment, and "Why did it fail?" explains it with those facts instead of guessing unrelated causes.
- **Playbook Lab.** The engineering playbooks' Sandbox check runs in a window you can watch in Parallel (Tools › Playbook Lab, or from Core's card): what the run needs (Core, Sandbox, Python in Termux), all thirteen playbooks with their state and a running timer, the code that ran, what it printed, the exit code, what Core kept, and a timed log. Run all, run one, or stop; the last run is kept. Only four of the thirteen contain code; the nine review methods are prose and stay SOURCE.
- **Motion levels, redefined.** High: every effect at 60 frames a second. Mid: lighter effects at 60. Low: Mid's picture at 30.

## Install

Install **Meridian Core** first: the other four link through it, and each one also works alone.
Android asks once to allow installing from your browser.

All five are signed with the same certificate:

```
SHA-256 18:58:EA:52:80:F2:7D:41:68:1B:73:DC:32:D7:AF:CD:69:39:21:DE:E2:97:B8:A3:8B:23:98:89:10:95:FA:B7
```

Checksums (also in SHA256SUMS.txt):

```
fc6468b8588231cae3cb6466aeb8f83ee1dd63b1fe8fb261247eb732b0511cc7  meridian-chat.apk
6ec94987c18a02ec744ba5732f3ba7b642fef31d9bd85625ad9cf9b2b4921a34  meridian-core.apk
9449d49501b4409be54f1eaa9f3786fa7ba92f057beedc74d2f0ecf64f0a8bd9  meridian-gaming.apk
1a23737c051e54aadc0b605164c4952bc4b0ca7841423606cf1e8058992d7750  meridian-nullcloud.apk
bcbc4aed4e4171fed3304a450296d5b021fd03cdc9f7045f14875eaf6853180f  meridian-parallel.apk
```

Found a problem? Use Report a problem in any app's Settings, or open an issue here.

