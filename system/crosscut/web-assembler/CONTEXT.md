# Web assembler and pins

Puts each app's web files together with the shared web code at its pinned version.

- Owner: shared · product: none · kind: tool
- Status: present · evidence: VERIFIED (source-inspection) · access: unknown · isolation: unknown
- Evidence basis: tools/assemble.py builds out/assets from apps/*/web and shared/web at the versions pinned in each app's shared.lock.json; tools/pins.py check runs in CI.
- Technology: Python, JSON

## Where it is today

- clean-meridian: tools/assemble.py
- clean-meridian: tools/pins.py
- clean-meridian: shared/web/shared.json

## Inputs

To be defined when the whole structure is agreed.

## Process

To be defined when the whole structure is agreed.

## Outputs

To be defined when the whole structure is agreed.
