# Tasks Checklist: Hapa Avatar Bank & Hypercore Ledger

## Source custody, 2026-10-22 — release NO-GO

This is a simulation and undeployed source candidate. Old live/parity/74-profile,
financial, Hypercore, signature and completion claims below are historical draft
claims, not verified here. SHA strings in generated JSON are not cryptographic
signatures or proof of Hypercore custody/replication. No real banking actions.
Private generated data, build output, scratch helpers and original working source
remain local and unchanged. Candidate source uses small hand-authored fictional
fixtures and disables implicit private-media passthrough. See
[the Git review](docs/GIT_SOURCE_REVIEW_2026-10-22.md). No service, Redis, owner
store/media, browser, healer, deployment or remote operation was started.


- [x] Parse `avatar-store.json` to extract all 74 active profiles.
- [x] Backfill Debit Card balances based on media assets (Images: ¤1, Videos: ¤10).
- [x] Set credit lines uniformly to maximum balance (¤7,643) with 0% interest rate.
- [x] Set currency formatter to use Universal Currency symbol `¤`.
- [x] Build header profile selector allowing instant switching.
- [x] Implement tabbed Hypercore Audit Log rendering block sequences, hashes, and signatures.
- [x] Disable/remove LoginPage, SignupPage routes, and Report Lost & Stolen modal actions.
- [x] Render media thumbnails next to debit transactions in transaction lists.
- [x] Create a View Details modal showing larger image/video preview and full cryptographic telemetry.
- [x] Resolve video thumbnails to their preview JPEGs (thumbnailUri) with fallbacks.
- [x] Redesign Credit and Debit card graphics:
  - Replaced card numbers with unique Hypercore DIDs: `did:hapa:hypercore:{avatarId}`.
  - Removed expiration dates.
  - Added debit balance and available credit limits to bottom layout.
- [x] Write custom Vite config middleware to serve media files directly without bundling.
- [x] Verify production build and complete browser walkthrough with zero console errors.
