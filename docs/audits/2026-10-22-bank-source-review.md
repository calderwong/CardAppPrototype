# Hapa Design Audit — Bank prototype source (2026-10-22)

Codex; HAPA_DESIGN_SYSTEM.md v1.3. Static source/markup checks only. No browser,
screenshot, populated interface, actual-media read, visual/accessibility or
installed-service acceptance. Original working UI stays byte-identical.

| Surface | A | B | C | D | E | Total | Grade |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Pending original prototype | 2 | 1 | 1 | 1 | 0 | 5 | C |
| Undeployed candidate | 2 | 1 | 1 | 1 | 1 | 6 | C |

Token imports and19 exact canonical design copies establish source provenance.
Card/component grammar is partial; layout, keyboard and selection-to-detail
visibility require actual UI evidence. Reference src/index.css:1-12 and
src/components/AvatarSelect.jsx:59-156. Motion remains partial across surfaces;
candidate loader honors reduced motion but does not certify every animation.

P0 truth-safety: original HapaLoader.jsx:4-18 fabricated keypair, Ed25519,
replication and verified Merkle logs; TransactionList.jsx:495 claimed verified
payload for generated JSON; CardTransactionListWidget.jsx:47-50 asserted atomic
synchronization. Candidate removes those claims, adds a persistent simulation
notice (including embedded and loading surfaces), and labels record fields
unverified.12 static-markup cases pass; actual visual/deployed readback still open.

P0 privacy: original vite.config.js:18-36 joined decoded media paths to a private
owner root with no containment/auth boundary. Two generated-canary traversals
reproduced the defect; candidate disables implicit passthrough. No actual private
canary/store/media read or service deployment. Design Guild findings
bank-source-telemetry-20261022 and bank-source-media-20261022 stay open.

Release NO-GO persists for authentication/session/CORS, data provenance/cache
freshness, source metrics and ledger/financial claims. Shape/hash strings are not
signatures, durable Card cores or replicated ledger evidence. Full design,
responsive/accessibility/detail-visibility and real workflow acceptance remain
unverified. No task movement, browser workaround or product completion claimed.
