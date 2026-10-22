# Hapa Card Component — Agent Documentation

**File**: `hapa-card.css`. Requires `tokens/hapa-neon.css` + `transitions/hapa-transitions.css` loaded first.
**Parent standard**: `../../docs/HAPA_DESIGN_SYSTEM.md` §5.
**No build step**: plain CSS + data attributes. Works in any Hapa surface (static site, Electron, React, Hyperframes).

## Markup Contract

```html
<article class="hapa-card"
         data-card-type="protocol"   <!-- protocol|skill|avatar|node|media|resource|quest|danger|lore -->
         data-granularity="standard" <!-- chip|mini|standard|detail|hero -->
         data-state="idle"           <!-- idle|active|selected|dragging|channeling|cooldown|exhausted|disabled|blocked|error|triumphant -->
         data-priority="2">          <!-- 0 (loudest glow) … 3 (quietest) -->
  <div class="hc-art"><!-- img/video/sigil glyph; never bake text into art --></div>
  <header class="hc-title">Continuous Sharpening</header>
  <div class="hc-typeline">PROTOCOL • SECOND BRAIN</div>
  <div class="hc-stats"><span>v1.2</span><span>12 uses</span></div>
  <footer class="hc-provenance">src: wiki/Operations/… • owner: Overwatch • 2026-06-09</footer>
  <span class="hc-state-light" aria-hidden="true"></span>
</article>
```

## Rules

1. **Type drives color.** Never set accent colors per card; change `data-card-type`. If you need a new type, add it to the tokens + this doc + the standard (§3.3) in one change.
2. **State drives motion.** Update `data-state` from app logic. One state at a time. `triumphant` and `entering/leaving` are transient — revert/remove after `animationend`.
3. **Priority drives glow.** Map P0–P3 (Kanban priorities) directly to `data-priority`.
4. **Granularity drives anatomy.** Hidden sections per granularity are handled by CSS — render the full markup and let the stylesheet trim it, so a card can be promoted (chip → standard → detail) by changing one attribute.
5. **Accessibility**: `hc-state-light` is `aria-hidden`; expose state as text via `aria-label` or visible label at standard+. All interactive cards need `role="button"`/`tabindex="0"` or be real buttons/links.
6. **Provenance is mandatory at detail+** (truth-safe rule): source link, record owner, updated timestamp.

## States Cheat-Sheet

| You want to say… | Set |
| --- | --- |
| "this card exists" | `data-state="idle"` |
| "this is running / equipped / in play" | `active` |
| "operator has it focused" | `selected` |
| "being moved" | `dragging` (set in dragstart, clear in dragend) |
| "working on something async" | `channeling` |
| "wait N seconds" | `cooldown` + `--hc-cooldown: 0..1` via JS |
| "spent / cannot use" | `exhausted` |
| "broken, needs human" | `blocked` |
| "it just succeeded" | `triumphant` (transient) |

## JS Helpers (vanilla, optional)

```js
// Cooldown driver
function startCooldown(card, seconds) {
  card.dataset.state = 'cooldown';
  const t0 = performance.now();
  (function tick(now) {
    const p = Math.min((now - t0) / (seconds * 1000), 1);
    card.style.setProperty('--hc-cooldown', String(1 - p));
    if (p < 1) requestAnimationFrame(tick);
    else card.dataset.state = 'idle';
  })(t0);
}

// Transient triumph
function triumph(card) {
  card.dataset.state = 'triumphant';
  card.addEventListener('animationend', () => { card.dataset.state = 'idle'; }, { once: true });
}
```

## React Adapter

In React surfaces, spread the same attributes: `<article className="hapa-card" data-card-type={type} data-state={state} …>`. Do not wrap in styled-components that re-declare accents.

## Versioning

Component changes require: update this doc + `docs/HAPA_DESIGN_SYSTEM.md` + a card on the Design Guild board (`hapa-app-hapa-design-system`) with before/after evidence.
