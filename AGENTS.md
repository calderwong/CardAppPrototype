# Working on CardAppPrototype

Read the [project guide](README.md) and inspect the files in this checkout before making changes. The [Hapa front door](https://github.com/calderwong/hapa) describes shared conventions.

## Scope

This checkout is the public React and Vite demonstration. Trace a card from `src/data/` through `src/pages/` and `src/components/`. Keep the application usable without a bank connection.

## Verification

Run `npm ci`, then `npm run lint` and `npm run build`. In `npm run dev`, open a credit card, switch between mobile and desktop views, and verify transaction filters and payment simulations. A build alone does not exercise those flows.

## Data and ownership

Use fictional payment instruments only. Do not collect account details or publish a Pages deployment as part of checking a change. Preserve unrelated edits. Keep credentials, private records and generated working data out of Git. Report what you checked, what changed and any steps you could not verify.
