# Termux job runner (~/.meridian run.sh, cmd.sh, open.sh)

Runs the command a family app hands to Termux (cmd.sh) and keeps its pid and exit code; open.sh and sessions/*.sh are one-off session scripts.

- Owner: unknown · product: none · kind: script
- Status: present · evidence: INFERRED (device-test) · access: unknown · isolation: unknown
- Evidence basis: Files changed today (run.sh and cmd.sh 12:47, open.sh 16:27) and their references (run.sh -> cmd.sh, code, pid; cmd.sh -> models and LoRA files) seen in the owner's phone scan meridian-scan-20261205-170517 (system/os/inventory-to-manifests/src/scan.py); what writes them is not traced.
- Technology: Bash, Termux

## Where it is today

- phone-home: .meridian/run.sh
- phone-home: .meridian/cmd.sh
- phone-home: .meridian/open.sh
- phone-home: .meridian/sessions

Likely the Termux side of the apps' job bridge (MeridianPhone startJob); a guess until traced.

## Inputs

To be defined when the whole structure is agreed.

## Process

To be defined when the whole structure is agreed.

## Outputs

To be defined when the whole structure is agreed.
