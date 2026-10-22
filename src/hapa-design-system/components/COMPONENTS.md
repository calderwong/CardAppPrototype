# Hapa Component Library — Agent Documentation

**Parent standard**: `../docs/HAPA_DESIGN_SYSTEM.md`. Cards have their own doc: `cards/CARDS.md`.
**Load order in any app**: `tokens/hapa-neon.css` → `transitions/hapa-transitions.css` → component CSS files → `graphs/graphs.js` (if using graphs).
**No build step anywhere.** Plain CSS + data attributes + one optional vanilla JS renderer.

The same three non-verbal channels apply to every component:
- **HUE = meaning** — `data-intent="primary|success|danger|warning|info|ghost"` (controls/panels) or `data-accent` (graphs). Never hand-pick hex values.
- **MOTION = activity** — `data-state="channeling|live|selected|error|disabled"` where supported.
- **INTENSITY = importance** — hot panels glow, resting panels dim.

---

## Controls (`controls/controls.css`)

### Buttons
```html
<button class="hapa-btn" data-intent="primary">Deploy</button>
<button class="hapa-btn" data-intent="danger" data-size="sm">Purge</button>
<button class="hapa-btn" data-intent="ghost">Cancel</button>
<button class="hapa-btn" data-icon-only aria-label="Close">✕</button>
<button class="hapa-btn" data-state="channeling">Rendering…</button>
```
- Corner-cut geometry, neon hover glow, shimmer sweep while `channeling`.
- Icon-only buttons **must** carry `aria-label` (checklist D).
- Sizes: default 38px, `sm` 30px, `lg` 46px — never below 30px.

### Toggle switch
```html
<button class="hapa-toggle" role="switch" aria-checked="true" onclick="this.setAttribute('aria-checked', this.getAttribute('aria-checked')!=='true')">
  <span class="ht-track"><span class="ht-thumb"></span></span>
  <span class="ht-label">Sound</span>
</button>
```
State is `aria-checked` — accessibility and styling share one source of truth. The thumb is the state light.

### Inputs / selects / fields
```html
<div class="hapa-field">
  <label for="q">Node name</label>
  <input id="q" class="hapa-input" placeholder="hapa-…" />
  <span class="hint">lowercase, dashes</span>
</div>
```
Error state: `data-state="error"` on the input + `data-state="error"` on the field (hint goes red). Color is never alone — write the error in the hint.

### Range slider
`<input type="range" class="hapa-range" />` — set fill from JS: `el.style.setProperty('--hr-fill', pct + '%')` on `input` events.

### Segmented control
```html
<div class="hapa-segmented" role="radiogroup" aria-label="View">
  <button role="radio" aria-checked="true">Grid</button>
  <button role="radio" aria-checked="false">Table</button>
</div>
```

### Badges, dots, kbd
- `.hapa-badge` with `data-intent` — labeled status pills.
- `.hapa-dot` with `data-state="live|dead|blocked"` — breathing presence light; pair with text.
- `.hapa-kbd` — keyboard hints (`<span class="hapa-kbd">/</span>`).

---

## Panels (`panels/panels.css`)

### Panel variants
```html
<section class="hapa-panel" data-variant="notch">
  <header class="hapa-panel-head"><h4>Telemetry</h4><span class="spacer"></span></header>
  …
</section>
```
- default — glass operator panel
- `data-variant="notch"` — NeonBlade corner-cut, accent border
- `data-variant="hot"` — focused/primary working surface (glow)
- `data-variant="resting"` — bench energy (dim glass; same rule as sideboard)
- `data-intent="danger|warning|success"` — alert panels
- `data-state="channeling"` — scan sweep across the panel while work is in flight

### Telemetry readout
```html
<div class="hapa-readout" data-intent="success"><b>214</b><span>entries</span></div>
```
Tabular numerals, glow scales with intent.

### Tabs
`.hapa-tabs` with `role="tablist"`/`role="tab"` + `aria-selected` — underline beam slides in via `scaleX`.

### Table
`.hapa-table` — operator density, mono headers, hover wash, `tr[data-state="selected"]` gets the inset accent bar. Numeric cells: `class="num"`.

### Progress
```html
<div class="hapa-progress" data-intent="warning" style="--pg-value: 64%"></div>
<div class="hapa-progress" data-state="channeling"></div>  <!-- indeterminate -->
```
Semantics: gold = working toward, green = complete, red = failing. Always pair with a text count nearby.

### Modal
`<dialog class="hapa-modal">` with `.hm-head` (sticky title + `.hm-close`) and `.hm-body`. Materializes on open; backdrop blurs. Close button needs `aria-label`.

### Toasts
```html
<div class="hapa-toasts" role="status" aria-live="polite"></div>
```
Append `.hapa-toast` nodes (`data-intent`, `.ts-title` + body text). To dismiss: add `.leaving`, remove on `animationend`. Never auto-dismiss `danger` toasts — errors require acknowledgment (truth-safe rule).

### Scrollbars
Add `.hapa-scroll` to scroll containers (or copy the rules to `*` at app root).

---

## Graphs (`graphs/graphs.css` + `graphs/graphs.js`)

```html
<figure class="hapa-graph" data-graph="spark" data-accent="cyan"
        data-values="3,5,2,8,7,9" data-label="ops/min"></figure>
<figure class="hapa-graph" data-graph="bars"  data-accent="violet" data-values="4,7,2,9,5"></figure>
<figure class="hapa-graph" data-graph="gauge" data-accent="green" data-values="68" data-max="100" data-label="budget"></figure>
<figure class="hapa-graph" data-graph="heat"  data-accent="cyan" data-values="0,2,5,9,-1,3,…" data-label="node activity"></figure>
<script src=".../graphs/graphs.js"></script>
<script>HapaGraphs.renderAll();</script>
```

- **spark** — line + soft fill + glowing end dot; add `.hapa-entering` for draw-in.
- **bars** — peak bar glows; staggered rise entrance with `.hapa-entering`.
- **gauge** — radial; auto-flips `data-intent` to warning at ≥80%, danger at ≥95% (lock with `data-intent-locked`). `data-format="raw"` shows the value instead of %.
- **heat** — status grid; value `-1` = blocked (red), `0` = dead, `>0` = intensity ramp.
- Live feeds: `HapaGraphs.update(el, newValues)`; mark the figure `data-state="live"` for the breathing border.
- Accessibility: SVG is `aria-hidden` — always give the figure a `data-label` and keep a text readout nearby.

---

## Audio Suite (`audio/audio.css` + `audio/audio.js`)

Playback + visualization with the Web Audio API. Built for the Hapa music surfaces (see `hapa-song-registry` for the full DAW ancestor).

```html
<div class="hapa-audio" data-config="deck" data-viz="wave"
     data-src="assets/song.mp3" data-title="Song Title" data-sub="SUNO — HAPA LIBRARY"></div>
<script src=".../audio/audio.js"></script>
<script>HapaAudio.mountAll();</script>
```

- **Configurations** (`data-config`): `deck` (viz canvas + transport + seek + volume + meta), `compact` (single row, no canvas), `mini` (inline chip with 3-bar equalizer levels).
- **Visualizer modes** (`data-viz`): `wave` (oscilloscope beam), `bars` (FFT spectrum, dual-hue gradient), `radial` (circular spectrum + reactive glow core), `peaks` (decoded static waveform + playhead sweep — the DAW look).
- The component **builds its own DOM** — give it an empty div with data attributes.
- One shared `AudioContext`; playing one player pauses the others (single operator focus).
- Hue: `--ha-accent` / `--ha-accent-2` (defaults cyan/magenta). The audio signal *is* the motion channel.
- States on the root: `idle | loading | playing | error` (error shows red border + message in `.ha-sub`).
- `HapaAudio.pauseAll()` available; reduced motion stops RAF loops and level dances.

### Song Tag Visual Language

Add `data-tags="…free-form Suno tag string…"` to a player and `HapaAudio` classifies it into one of **six mood families** (derived from the Hapa Suno library corpus, `suno_library_metadata.json`, 6,251 songs):

| Family | Hue pair | Trigger tags (examples from corpus) |
|---|---|---|
| `battle` | magenta → red | battle, war-anthem, aggressive, trap, 808s, brass stabs, explosive, big drums |
| `glitch` | cyan → violet | glitch, synth, neon, sidechain, gated snare, dubstep, vocal chops, electric zaps |
| `dream` | violet → blue | ambient, pads, choir, drone, cinematic, ethereal, reverb, underwater |
| `melancholy` | blue → violet | melancholic, ballad, somber, minor key, bittersweet, rain, memory |
| `organic` | green → gold | acoustic, folk, fingerpicked, ukulele, kalimba, taiko, pipa, guqin, americana |
| `warm` | gold → rose | lullaby, hope, tenderness, cozy, gentle, soft, invitation |

Rules (same three channels as everything else):
- **HUE = mood identity.** First matching family wins; the pair sets `--ha-accent`/`--ha-accent-2` (an explicit inline accent always overrides — the operator outranks the classifier).
- **MOTION = tempo.** BPM parsed from tags (`… 92 BPM …`) sets the energy tier: `low` <90, `mid` 90–130, `high` >130 (aggression keywords force `high`; lullaby/sparse force `low`). The tier drives `--ha-energy-dur` — equalizer/level dance speed.
- **INTENSITY = energy.** `data-energy="high"` players glow hotter while playing; `low` stay dim.
- The deck/compact meta grows a `.ha-tags` chip row: filled `.ha-mood` chip (family + bpm, identity hue) + up to 4 outlined raw-tag excerpts.
- `HapaAudio.themeFromTags(str)` is exported for reuse (e.g. theming a song card before mounting a player).
- Root gains `data-mood` + `data-energy` for downstream CSS hooks.

---

## Timeline (`timeline/timeline.css`)

Vanilla port of the NeonBlade `timeline` component (reference: hapa-neon-character-sheet).

```html
<div class="hapa-timeline" data-variant="glow" data-line="glow" data-dots="circle" data-animate
     style="--tl-accent: var(--hapa-neon-cyan)">
  <div class="tl-item" data-active>
    <span class="tl-dot"><i class="tl-ping"></i></span>
    <div class="tl-body">
      <span class="tl-date">2026-06-09</span>
      <p class="tl-title">Component expansion shipped</p>
      <p class="tl-desc">Audio, timeline, chat, character sheet.</p>
      <span class="tl-chip">v1.1</span>
    </div>
  </div>
</div>
```

- `data-variant`: `default | glow` (card-wrapped items) `| minimal` (10px dots) `| stepped` (left-border blocks, no dots/line).
- `data-line`: `solid | dashed | glow | none` · `data-dots`: `circle | square | diamond` · `data-align`: `left | right`.
- `[data-active]` fills the dot; `[data-anim="pulse"]` breathes; `<i class="tl-ping">` adds the expanding ring (current/live step only).
- `data-animate` = staggered fade-slide entrance (80ms steps, capped at item 9+).

---

## Avatar Talk / Chat (`chat/chat.css`)

```html
<div class="hapa-chat">
  <div class="hc-msg" data-side="them" style="--hc-accent: var(--hapa-neon-magenta)">
    <span class="hc-avatar" data-state="speaking">R</span>
    <div class="hc-stack">
      <span class="hc-name">REAPER</span>
      <div class="hc-bubble">Message text…</div>
      <span class="hc-time">15:42</span>
    </div>
  </div>
  <div class="hc-msg" data-side="me">…</div>
  <div class="hc-msg" data-kind="system"><div class="hc-stack"><div class="hc-bubble">session resumed</div></div></div>
</div>
```

- **Hue rule**: each speaker keeps ONE `--hc-accent` for the whole conversation (hue = identity). `me` defaults cyan; assign other speakers their card-type hue.
- Avatar ring states: `idle | speaking` (glow pulse) `| listening` (border breathe) `| offline` (desaturated). Avatar accepts an `<img>` or initial letter.
- Bubble kinds: default, `data-kind="system"` (centered mono notice, hexagonal), `data-kind="action"` (italic dashed emote).
- Bubble states: `data-state="pending"` (dim) / `data-state="error"` (red).
- Typing: `<div class="hc-bubble hc-typing"><span></span><span></span><span></span></div>`.
- Composer row: `.hc-composer` wraps a `.hapa-input` + `.hapa-btn`.

---

## Character Sheet (`charsheet/charsheet.css`)

RPG dossier surface (reference: hapa-neon-character-sheet app).

```html
<div class="hapa-sheet" style="--cs-accent: var(--hapa-neon-cyan)">
  <div class="cs-hero">
    <div class="cs-portrait"><div class="cs-portrait-fill" style="background-image:url(…)"></div>
      <span class="cs-class-plate">KNOWLEDGE ARCHITECT</span></div>
    <div class="cs-id">
      <span class="cs-kicker">PROFESSIONAL RPG DOSSIER</span>
      <h3 class="cs-name">Name</h3><p class="cs-bio">…</p>
      <div class="cs-chips"><span class="hapa-badge" data-intent="info">T3</span></div>
    </div>
    <aside class="cs-side"><div class="hapa-readout"><b>12</b><span>skills</span></div></aside>
  </div>
  <section class="cs-section">
    <header class="cs-section-head"><h4>Stats</h4></header>
    <div class="cs-meters">
      <div class="cs-meter" style="--cs-val:72%"><span class="cs-meter-label">Intellect</span>
        <span class="cs-meter-num">72</span><span class="cs-meter-track"><i></i></span></div>
    </div>
  </section>
  <section class="cs-section">
    <header class="cs-section-head"><h4>Skill Records</h4></header>
    <div class="cs-records">
      <article class="cs-record" data-tier="gold">
        <div class="cs-record-head"><b>Skill name</b><span class="cs-record-meta">T4 · maxed</span></div>
        <p>Description…</p>
      </article>
    </div>
  </section>
</div>
```

- `--cs-accent` = the character's identity hue, `--cs-accent-2` = secondary bracket hue. The portrait frame uses dual-accent corner brackets (AccentFrame port).
- Stat meters animate width on load; `data-tier="gold"` on a meter/record flips it to gold (maxed/legendary).
- Records: `data-tier="locked"` for greyed-out unrevealed entries.
- Pairs with `panels.css` readouts in `.cs-side` and `controls.css` badges in `.cs-chips`.

---

## Card Details (`carddetails/carddetails.css`)

Full dossier view of one card — the system port of the `CardDetails` modal in `hapa-dev-proto` (rarity plate, portrait + evolution tracker, stat bars, skills, lore quote, lineage, truth analysis, pipeline footer).

```html
<article class="hapa-cd" data-kind="standard">
  <header class="cd-top">
    <span class="cd-rarity" data-tier="epic">★★★★☆ EPIC</span>
    <span class="cd-index">CARD #3 / 12</span>
    <button class="cd-close" aria-label="Close">✕</button>
  </header>
  <div class="cd-body">
    <div class="cd-visual">
      <figure class="cd-portrait"><div class="cd-portrait-fill" style="background-image:url(…)"></div>
        <figcaption class="cd-name-plate"><b>Name</b><span>Entity</span></figcaption></figure>
      <div class="cd-evolution">
        <span class="cd-evo-label">Evolution State</span>
        <span class="cd-evo-status"><i class="cd-light"></i> ILLUSTRATED</span>
        <div class="cd-evo-track"><i data-done></i><i data-done></i><i data-active></i><i></i><i></i></div>
      </div>
    </div>
    <div class="cd-detail">
      <section class="cd-block" data-block="stats"><span class="cd-block-label">Stats</span>
        <div class="cd-stat" style="--cd-val:72%; --stat-hue: var(--hapa-neon-red)">
          <span class="cd-stat-label">Power</span><span class="cd-stat-bar"><i></i></span><span class="cd-stat-num">72</span>
        </div></section>
      <section class="cd-block" data-block="skills"><span class="cd-block-label">Skills</span>
        <div class="cd-skill"><span class="cd-skill-type" data-type="active">Active</span>
          <div><b>Skill name</b><p>Description…</p></div></div></section>
      <section class="cd-block" data-block="lore"><span class="cd-block-label">Lore</span>
        <blockquote class="cd-lore">Flavor text…</blockquote></section>
      <section class="cd-block" data-block="lineage"><span class="cd-block-label">Lineage &amp; Heritage</span>
        <div class="cd-lineage"><div class="cd-lineage-row" style="--lineage-hue: var(--hapa-neon-cyan)">
          <span class="cd-agent">THOR:</span><span class="cd-model">Sorter (model-x)</span><span class="cd-via">via provider</span>
        </div></div></section>
      <section class="cd-block" data-block="truth"><span class="cd-block-label">Truth Analysis</span>
        <div class="cd-truth-grid">
          <div class="cd-truth-col" data-side="facts"><h5>Facts</h5><ul><li>…</li></ul></div>
          <div class="cd-truth-col" data-side="desires"><h5>Desires</h5><ul><li>…</li></ul></div>
        </div></section>
    </div>
  </div>
  <footer class="cd-foot">PIPELINE: <span class="cd-foot-status" data-state="working">GENERATING</span>
    <span class="cd-progress" style="--cd-val:64%"><i></i></span><span class="cd-pct">64%</span></footer>
</article>
```

### Nine kind variants (`data-kind`)

Hue = card identity (type hue tokens). Each kind also re-weights which blocks lead:

| Kind | Hue | Signature element |
|---|---|---|
| `standard` | cyan | canonical hapa card — all blocks |
| `turn` | gold | `.cd-turn-ribbon` initiative banner in `.cd-top`; phase track |
| `lore` | violet | enlarged serif `.cd-lore` on tinted block — story leads |
| `avatar` | magenta | skills + desires forward (character identity) |
| `protocol` | cyan | `.cd-steps` numbered procedure list (decimal-leading-zero) |
| `node` | blue | `.cd-endpoint` dashed address + `.cd-telemetry` readout strip |
| `flow` | green | thickened `.cd-evo-track` — the pipeline IS the card |
| `document` | gold | `.cd-doc-meta` header + ruled `.cd-record-body` paper texture |
| `media` | violet | 16:9 `.cd-portrait` + `.cd-spec-chips` codec/spec chips |

### Form variations (combine freely with any kind)

**Orientation** — `data-orient="horizontal | vertical"`:
- `horizontal` (default) — visual column beside detail column (wide dossier).
- `vertical` — stacked like a tall trading card (max-width 480px); portrait becomes a 16:10 banner sitting beside the evolution tracker.

**Art treatment** — `data-art="panel | clean | full"`:
- `panel` (default) — framed art section with the name plate overlaying the art.
- `clean` — *art-only section*: name plate drops below the art (static strip with accent top border) so the art stays unobstructed.
- `full` — *full art with overlay*: art supplied via `--cd-art` paints the entire dossier background under a dark gradient scrim; blocks/header/footer become blurred glass; name renders at 24px with heavy text shadow; the framed portrait collapses.

**Modal form** — `data-form="modal"`, ideally inside `<dialog class="cd-modal">`:
- Hot accent border + ring + deep shadow, entrance rise animation, blurred backdrop.
- Carries a **Control Panel** block (`.cd-block.cd-controls`) of card actions:

```html
<section class="cd-block cd-controls"><span class="cd-block-label">Control Panel</span>
  <div class="cd-actions">
    <button class="cd-action" data-intent="primary">▶ Play Card</button>
    <button class="cd-action" data-intent="warning">Evolve</button>
    <button class="cd-action" data-intent="danger">Archive</button>
  </div>
  <div class="cd-confirm" hidden>
    <p>This action is destructive. Confirm?</p>
    <button class="cd-action" data-intent="ghost">Cancel</button>
    <button class="cd-action" data-intent="danger">Confirm</button>
  </div>
</section>
```

- `.cd-action` intents: `primary | info | success | warning | danger | ghost` (same hue semantics as `hapa-btn`); `[disabled]` dims; `data-state="channeling"` blinks while the action runs.
- Destructive actions must route through the `.cd-confirm` gold confirm row (the Return-Library pattern from the proto) — never one-click destroy.

Shared semantics:
- `.cd-rarity[data-tier]`: `common | uncommon (green) | rare (blue) | epic (violet) | legendary (gold + text glow)` — same ramp as the proto's Concept→Law mapping.
- Evolution track: `[data-done]` green, `[data-active]` accent + blink, empty = pending. Stat bars accept per-stat `--stat-hue` (power red / wisdom blue / speed green / magic violet convention).
- `.cd-portrait[data-state="pending"]` shows the AWAITING VISUAL pulse instead of art.
- `.cd-foot-status[data-state="working"]` blinks; progress fills `--cd-val`.
- All animation reduced-motion guarded.

---

## Library Manage Layer (`library/library.css` — appended section)

Adds search/filter/manage to the browse surface (§6 of the standard):

- `.hl-search` — command-style search with magnifier glyph + `/` kbd hint (hide on focus).
- `.hl-active-filters` — removable applied-filter chips (`.hl-active-chip` with `<i>✕</i>`, hue via `--chip-accent`) + `.hl-clear-all`.
- `.hl-bulkbar` — gold bulk-actions toolbar that slides in when items are selected; show count in `.hl-bulk-count`, push actions right with `.spacer`.
- Selectable cards: add `data-selectable` to `.hapa-card`s in `.hl-grid`; `data-selected` gets a gold outline + ✓ corner mark.
- `.hl-pager` — corner-cut pagination buttons; `aria-current="page"` glows cyan.
- Selection-to-detail protocol: if selecting a card updates an on-page inspector, the result must be immediately visible. Prefer a resident detail rail or independent scroll lanes; desktop rails must be viewport-locked when document scroll can occur. When the selected card can be far from that rail, add an adjacent selected-record dock/popover/detail band in the same work region. When the inspector stacks below the grid, selection must reveal it and reset the inspector scroll to the new preview. Validate with a screenshot/image preview at the problematic scroll depth before handoff.

---

## Adding new components

Same governance as cards (AGENTS.md rule 3): CSS + this doc + the standard's file map + a Guild app demo + a board card with evidence — in one change.
