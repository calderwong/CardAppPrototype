/* ================================================================
   Hapa Graphs renderer — dependency-free SVG telemetry.
   Pairs with graphs.css. Docs: components/COMPONENTS.md §Graphs

   Usage:
     <figure class="hapa-graph" data-graph="spark" data-accent="cyan"
             data-values="3,5,2,8,7,9" data-label="OPS/MIN"></figure>
     <script src=".../graphs.js"></script>
     <script>HapaGraphs.renderAll();</script>

   API:
     HapaGraphs.renderAll(root?)        — render every .hapa-graph[data-graph]
     HapaGraphs.render(el)              — (re)render one graph element
     HapaGraphs.update(el, values)      — update values + re-render (live feeds)
================================================================ */
(function (global) {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';

  function svgEl(name, attrs) {
    var el = document.createElementNS(SVG_NS, name);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  }

  function parseValues(el) {
    return (el.dataset.values || '')
      .split(',')
      .map(function (v) { return parseFloat(v.trim()); })
      .filter(function (v) { return !isNaN(v); });
  }

  function clearRendered(el) {
    el.querySelectorAll('[data-gr-rendered]').forEach(function (n) { n.remove(); });
  }

  function addLabel(el, text) {
    if (!text) return;
    var label = document.createElement('figcaption');
    label.className = 'gr-label';
    label.textContent = text;
    label.setAttribute('data-gr-rendered', '');
    el.appendChild(label);
  }

  /* ---- Sparkline ------------------------------------------------ */
  function renderSpark(el, values) {
    var W = 200, H = 48, PAD = 3;
    var max = parseFloat(el.dataset.max) || Math.max.apply(null, values);
    var min = parseFloat(el.dataset.min) || Math.min.apply(null, values);
    var span = (max - min) || 1;
    var pts = values.map(function (v, i) {
      var x = PAD + (i / (values.length - 1 || 1)) * (W - PAD * 2);
      var y = H - PAD - ((v - min) / span) * (H - PAD * 2);
      return [x, y];
    });
    var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');

    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, 'aria-hidden': 'true' });
    svg.setAttribute('data-gr-rendered', '');

    var fill = svgEl('path', {
      class: 'gr-fill',
      d: d + ' L' + pts[pts.length - 1][0].toFixed(1) + ' ' + (H - PAD) + ' L' + PAD + ' ' + (H - PAD) + ' Z'
    });
    var line = svgEl('path', { class: 'gr-line', d: d });
    svg.appendChild(fill);
    svg.appendChild(line);

    var end = pts[pts.length - 1];
    svg.appendChild(svgEl('circle', { class: 'gr-dot-end', cx: end[0], cy: end[1], r: 3 }));
    el.appendChild(svg);

    // draw-in entrance support
    var len = line.getTotalLength ? line.getTotalLength() : 300;
    line.style.strokeDasharray = String(len);
    el.style.setProperty('--gr-len', String(len));

    var valueEl = document.createElement('div');
    valueEl.className = 'gr-value';
    valueEl.setAttribute('data-gr-rendered', '');
    valueEl.textContent = el.dataset.format === 'raw' ? String(values[values.length - 1]) : values[values.length - 1].toLocaleString();
    el.prepend(valueEl);
  }

  /* ---- Bars ------------------------------------------------------ */
  function renderBars(el, values) {
    var W = 200, H = 56, GAP = 3;
    var max = parseFloat(el.dataset.max) || Math.max.apply(null, values) || 1;
    var bw = (W - GAP * (values.length - 1)) / values.length;
    var peak = values.indexOf(Math.max.apply(null, values));

    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, 'aria-hidden': 'true' });
    svg.setAttribute('data-gr-rendered', '');
    values.forEach(function (v, i) {
      var h = Math.max((v / max) * H, 1.5);
      var bar = svgEl('rect', {
        class: 'gr-bar' + (i === peak ? ' gr-peak' : ''),
        x: (i * (bw + GAP)).toFixed(1),
        y: (H - h).toFixed(1),
        width: bw.toFixed(1),
        height: h.toFixed(1)
      });
      bar.style.setProperty('--gr-i', String(i));
      var title = svgEl('title', {});
      title.textContent = String(v);
      bar.appendChild(title);
      svg.appendChild(bar);
    });
    el.appendChild(svg);
  }

  /* ---- Radial gauge ----------------------------------------------- */
  function renderGauge(el, values) {
    var value = values[0] || 0;
    var max = parseFloat(el.dataset.max) || 100;
    var pct = Math.min(value / max, 1);
    var R = 34, C = 2 * Math.PI * R;
    var SIZE = 88;

    // Threshold intents: ≥95% danger, ≥80% warning (unless explicitly set)
    if (!el.hasAttribute('data-intent-locked')) {
      if (pct >= 0.95) el.dataset.intent = 'danger';
      else if (pct >= 0.8) el.dataset.intent = 'warning';
      else el.removeAttribute('data-intent');
    }

    var svg = svgEl('svg', { viewBox: '0 0 ' + SIZE + ' ' + SIZE, width: SIZE, height: SIZE, 'aria-hidden': 'true' });
    svg.setAttribute('data-gr-rendered', '');
    var cx = SIZE / 2, cy = SIZE / 2;
    svg.appendChild(svgEl('circle', { class: 'gr-track', cx: cx, cy: cy, r: R }));
    var arc = svgEl('circle', {
      class: 'gr-arc', cx: cx, cy: cy, r: R,
      transform: 'rotate(-90 ' + cx + ' ' + cy + ')',
      'stroke-dasharray': C.toFixed(1),
      'stroke-dashoffset': (C * (1 - pct)).toFixed(1)
    });
    svg.appendChild(arc);
    var text = svgEl('text', { class: 'gr-center', x: cx, y: cy + 7, 'text-anchor': 'middle' });
    text.textContent = el.dataset.format === 'raw' ? String(value) : Math.round(pct * 100) + '%';
    svg.appendChild(text);
    el.appendChild(svg);
  }

  /* ---- Status heatmap ----------------------------------------------- */
  function renderHeat(el, values) {
    var max = parseFloat(el.dataset.max) || Math.max.apply(null, values) || 1;
    var grid = document.createElement('div');
    grid.className = 'gr-grid';
    grid.setAttribute('data-gr-rendered', '');
    values.forEach(function (v) {
      var cell = document.createElement('span');
      cell.className = 'gr-cell';
      if (v < 0) cell.dataset.state = 'blocked';        // -1 = blocked/error cell
      else if (v === 0) cell.dataset.state = 'dead';    //  0 = inactive
      else cell.style.setProperty('--gr-v', String(Math.min(v / max, 1)));
      cell.title = String(v);
      grid.appendChild(cell);
    });
    el.appendChild(grid);
  }

  var RENDERERS = { spark: renderSpark, bars: renderBars, gauge: renderGauge, heat: renderHeat };

  function render(el) {
    var kind = el.dataset.graph;
    var fn = RENDERERS[kind];
    if (!fn) return;
    clearRendered(el);
    var values = parseValues(el);
    if (!values.length) return;
    fn(el, values);
    addLabel(el, el.dataset.label);
  }

  function renderAll(root) {
    (root || document).querySelectorAll('.hapa-graph[data-graph]').forEach(render);
  }

  function update(el, values) {
    el.dataset.values = values.join(',');
    render(el);
  }

  global.HapaGraphs = { render: render, renderAll: renderAll, update: update };
})(typeof window !== 'undefined' ? window : this);
