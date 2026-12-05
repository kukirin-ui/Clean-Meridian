# Signing

The family key stays on the phone; CI only builds unsigned.

- Owner: shared · product: none · kind: rule
- Status: present · evidence: REPORTED (owner-report) · access: unknown · isolation: unknown
- Evidence basis: The owner signs each green run on the phone with tools/sign-all.sh --gh <run>; the family key stays on the phone and is never in the repository.
- Technology: Bash, Python, Termux

## Where it is today

- clean-meridian: tools/sign-all.sh
- clean-meridian: tools/apksign.py

## Inputs

To be defined when the whole structure is agreed.

## Process

To be defined when the whole structure is agreed.

## Outputs

To be defined when the whole structure is agreed.
