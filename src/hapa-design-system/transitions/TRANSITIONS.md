# Hapa Motion & Transition Library — Agent Documentation

**For**: any model/agent deploying UI or video to the Hapa Design System standard.
**Files**: `hapa-transitions.css` (web), Hyperframes GSAP equivalents in `../hyperframes/`.
**Parent standard**: `../docs/HAPA_DESIGN_SYSTEM.md` §4.

## The Non-Verbal Contract

Motion is a *language*, not decoration. Three channels:

1. **HUE** = identity (what kind of thing). Set via `data-card-type`. Never override per-card.
2. **MOTION** = activity (what it is doing right now). Set via `data-state`.
3. **INTENSITY** = priority (how much it matters). Set via `data-priority` (0–3).

A correct surface lets an operator read "the magenta avatar card is channeling and a gold quest card just triumphed" with zero text.

## State Vocabulary (apply via `data-state` on `.hapa-card`)

| `data-state` | Keyframes used | Loop? | When to apply |
| --- | --- | --- | --- |
| `idle` | `hapa-beam-rotate` slow (10s) | yes | default; record exists, available |
| `active` | beam fast + `hapa-beam-pulse` | yes | record is currently in use / running |
| `selected` | `hapa-glow-pulse` | yes | operator focus (single selection) |
| `dragging` | beam fastest + scale/tilt (transition) | yes | pointer drag in progress |
| `channeling` | `hapa-scan-sweep` overlay | yes | async work in flight (build, render, sync) |
| `cooldown` | conic mask via `--hc-cooldown` (0→1) | no (JS-driven) | rate-limited / timed unavailability |
| `exhausted` / `disabled` | none (static desaturate) | n/a | spent, unavailable, no action possible |
| `blocked` / `error` | `hapa-error-flicker` ×3 then `hapa-glow-pulse` red | partial | requires operator decision |
| `triumphant` | `hapa-triumph-burst` once | no | success moment; revert to `idle` after ≈1s |

## Transition Verbs (apply as classes, one-shot)

| Class | Keyframes | Duration | Meaning |
| --- | --- | --- | --- |
| `.hapa-entering` | `hapa-materialize` (clip wipe up + bloom) | `--hapa-t-scene` (550ms) | element arrives |
| `.hapa-leaving` | `hapa-derez` (scanline dissolve down) | 550ms, `forwards` | element departs — remove node on `animationend` |
| `.hapa-pinging` | `hapa-ping` | 900ms | draw attention without alarm |
| `.hapa-receiving` | `hapa-slot-receive` | 600ms | container acknowledges a drop |

Staggering: wrap children in `.hapa-stagger`, give each child `.hapa-entering` and `style="--hapa-stagger-i: N"`. 70ms interval.

## Timing Rules

- Hover/selection: 150–280ms (`--hapa-t-hover`, `--hapa-t-select`).
- Scene/arrival: 400–700ms (`--hapa-t-scene`).
- Eases: `--hapa-ease-out` for entrances, `--hapa-ease-snap` for celebratory/receive moments. Vary eases across siblings — do not give five cards identical entrances (choreography rule from Hyperframes).
- Never cause layout shift on hover. Transform/opacity/box-shadow/filter only.

## Hard Rules

- **Reduced motion**: every loop must die under `prefers-reduced-motion`. The library handles this; do not add animations outside it without the same guard.
- **Color is never the only signal**: pair every state with the `.hc-state-light` dot plus icon/text at standard+ granularity.
- **Video contexts (Hyperframes)**: no `repeat: -1` — compute finite repeats; no `Math.random()`/`Date.now()`; GSAP equivalents live in `../hyperframes/compositions/` and register paused timelines on `window.__timelines`.
- **JS-driven states**: `cooldown` progress is set via `el.style.setProperty('--hc-cooldown', 0..1)`; `triumphant` and `entering/leaving` should be removed after `animationend`.

## Porting to GSAP (Hyperframes)

| CSS verb | GSAP equivalent |
| --- | --- |
| `hapa-materialize` | `tl.from(el, { clipPath: 'inset(100% 0 0 0)', opacity: 0, filter: 'brightness(2.2)', duration: 0.55, ease: 'power3.out' })` |
| `hapa-derez` | final scene only: `tl.to(el, { clipPath: 'inset(0 0 100% 0)', opacity: 0, filter: 'brightness(2.4)', duration: 0.5, ease: 'power2.in' })` |
| `hapa-beam-rotate` | `tl.to(beam, { rotation: 360, duration: cycle, repeat: Math.ceil(total/cycle) - 1, ease: 'none' })` |
| `hapa-triumph-burst` | `tl.to(el, { boxShadow: '0 0 42px 8px rgba(246,201,109,.55)', scale: 1.03, duration: 0.32, ease: 'back.out(2)', yoyo: true, repeat: 1 })` |
| stat stagger | `tl.from('.hc-stats span', { y: 24, opacity: 0, stagger: 0.07, duration: 0.4, ease: 'power2.out' })` |

Remember the Hyperframes scene contract: entrances only; transitions handle exits; exits allowed on the final scene only.
