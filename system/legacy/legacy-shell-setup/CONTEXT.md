# Shell setup (~/.bashrc, Parallel's history hook, termux.properties)

What every Termux shell runs at start, Parallel's command history hook, the Termux setting Meridian needs (external apps), and NullCloud's model profile.

- Owner: unknown · product: none · kind: resource
- Status: present · evidence: VERIFIED (device-test) · access: unknown · isolation: unknown
- Evidence basis: The files as copied from the owner's phone by the trace (scan.py --copy, 2026-12-05 18:30): ~/.bashrc starts ~/.parallel/hook.sh and ~/qa_kit_v3/qa_kit.sh.
- Technology: Bash, Termux

## Where it is today

- clean-meridian: system/legacy/legacy-shell-setup/src/.bashrc
- clean-meridian: system/legacy/legacy-shell-setup/src/.parallel/hook.sh
- clean-meridian: system/legacy/legacy-shell-setup/src/.termux/termux.properties
- clean-meridian: system/legacy/legacy-shell-setup/src/.nullcloud-profile.env

A copy of the phone's files is kept in system/legacy/legacy-shell-setup/src (2026-12-05 salvage; nothing runs it, ADR-0001, ADR-0016).

## Inputs

A new Termux shell.
