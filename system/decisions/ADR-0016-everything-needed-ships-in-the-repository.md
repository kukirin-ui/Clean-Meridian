# ADR-0016: Everything Meridian needs ships in the repository; models are links

- Status: ACCEPTED (the owner, 2026-12-05)
- Date: 2026-12-05

## Context

Parts of the working system live only on the owner's phone (scripts in ~/.meridian, the sandbox, installed copies).
The owner wants to delete the old system, and Meridian has to ship with the apps.

## Options

Keep phone-only scripts; bring every needed script into the repository; ship models too.

## Decision

- Every script, configuration and data file Meridian needs for stable work goes into the repository, so it ships
  with the apps. What is needed is found by the trace (scan.py --trace / --copy), not by keyword.
- Models are not shipped: the app holds a download link for each.

## Consequences

- Easier: a new phone works from the apps alone; the old system can be deleted after the trace and the copy.
- Harder: each script brought in has to be read and given a node before it is placed.

## Revisit when

A needed part cannot be shipped in an app (size, licence), or a model must ship for offline first start.
