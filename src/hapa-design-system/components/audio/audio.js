/* ============================================================
   HAPA AUDIO SUITE — audio.js
   Dependency-free player + visualizer (Web Audio API).
   Pairs with audio.css. Exposes window.HapaAudio.

   Usage:
     <div class="hapa-audio" data-config="deck" data-viz="wave"
          data-src="path/to/song.mp3" data-title="Song Title"
          data-sub="ARTIST — CONTEXT"></div>
     <script src=".../audio.js"></script>
     <script>HapaAudio.mountAll();</script>

   - Builds its own DOM (meta, viz canvas, transport, seek, volume).
   - One shared AudioContext; each player gets a MediaElementSource
     -> GainNode -> AnalyserNode -> destination.
   - Visualizer modes: wave | bars | radial | peaks.
   - Mounting the same data-src twice shares the decoded peak data.
   - Respects prefers-reduced-motion: viz renders a static frame.
============================================================ */
(function () {
  'use strict';

  const players = [];
  let sharedCtx = null;
  const peakCache = new Map(); // src -> Float32Array of peaks
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Song tag → visual language ----------
     Derived from the Hapa Suno library tag corpus
     (suno_library_metadata.json). Six mood families map free-form
     song tags to ONE identity hue pair; BPM + aggression keywords
     set the energy tier which drives motion speed + glow intensity.
     Documented in components/COMPONENTS.md ("Song Tag Visual Language"). */
  const TAG_FAMILIES = [
    { family: 'battle', accent: 'var(--hapa-neon-magenta)', accent2: 'var(--hapa-neon-red)',
      re: /battle|war[- ]?anthem|anthem|aggressive|guttural|trap\b|808|brass stabs|explosive|big drums|hybrid bass|drill|phonk/ },
    { family: 'glitch', accent: 'var(--hapa-neon-cyan)', accent2: 'var(--hapa-neon-violet)',
      re: /glitch|synth|neon|sidechain|gated snare|four-on-the-floor|dubstep|electro|edm|hyper-modern|vocal chops|electric zaps|bass house/ },
    { family: 'dream', accent: 'var(--hapa-neon-violet)', accent2: 'var(--hapa-neon-blue)',
      re: /ambient|pads?\b|dream|choir|drone|cinematic|atmospher|ethereal|reverb|underwater|soundscape/ },
    { family: 'melancholy', accent: 'var(--hapa-neon-blue)', accent2: 'var(--hapa-neon-violet)',
      re: /melanchol|ballad|somber|minor key|bittersweet|rain|sad|grief|mourn|emo\b|memory/ },
    { family: 'organic', accent: 'var(--hapa-neon-green)', accent2: 'var(--hapa-neon-gold)',
      re: /acoustic|folk|fingerpick|ukulele|kalimba|americana|guitar|taiko|pipa|guqin|banjo|mandolin|campfire|organic/ },
    { family: 'warm', accent: 'var(--hapa-neon-gold)', accent2: 'var(--hapa-neon-rose)',
      re: /lullaby|hope|tender|warm|cozy|gentle|soft |sweet|invitation|comfort|wholesome/ },
  ];
  const ENERGY = {
    low:  { dur: '1.5s', glow: 0.10 },
    mid:  { dur: '0.9s', glow: 0.16 },
    high: { dur: '0.55s', glow: 0.26 },
  };

  function themeFromTags(tagString) {
    const t = String(tagString || '').toLowerCase();
    // Score every family by how many of its trigger tags appear;
    // highest count wins (ties resolved by table order).
    let fam = null;
    let best = 0;
    TAG_FAMILIES.forEach((f) => {
      const n = (t.match(new RegExp(f.re.source, 'g')) || []).length;
      if (n > best) { best = n; fam = f; }
    });
    const bpmMatch = t.match(/(\d{2,3})\s*[-–]?\s*\d{0,3}\s*bpm/);
    const bpm = bpmMatch ? Number(bpmMatch[1]) : null;
    let energy = 'mid';
    if (bpm != null) energy = bpm < 90 ? 'low' : bpm > 130 ? 'high' : 'mid';
    if (/aggressive|battle|war|explosive|drill/.test(t)) energy = 'high';
    if (/lullaby|slow tempo|sparse|intimate|gentle/.test(t) && energy !== 'high') energy = 'low';
    const chips = t.split(/[,;\n]/).map((s) => s.trim()).filter((s) => s && s.length <= 26).slice(0, 4);
    return { family: fam ? fam.family : 'neutral', accent: fam && fam.accent, accent2: fam && fam.accent2, energy, bpm, chips };
  }

  function applyTheme(root) {
    if (!root.dataset.tags) return null;
    const theme = themeFromTags(root.dataset.tags);
    if (theme.accent && !root.style.getPropertyValue('--ha-accent')) {
      root.style.setProperty('--ha-accent', theme.accent);
      root.style.setProperty('--ha-accent-2', theme.accent2);
    }
    root.dataset.mood = theme.family;
    root.dataset.energy = theme.energy;
    root.style.setProperty('--ha-energy-dur', ENERGY[theme.energy].dur);
    return theme;
  }

  function ctx() {
    if (!sharedCtx) sharedCtx = new (window.AudioContext || window.webkitAudioContext)();
    return sharedCtx;
  }

  function fmt(t) {
    if (!isFinite(t)) return '0:00';
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60);
    return m + ':' + String(s).padStart(2, '0');
  }

  function accentOf(el) {
    return getComputedStyle(el).getPropertyValue('--ha-accent').trim() || '#00f3ff';
  }
  function accent2Of(el) {
    return getComputedStyle(el).getPropertyValue('--ha-accent-2').trim() || '#ff00ff';
  }

  /* ---------- DOM construction ---------- */
  function build(root) {
    const title = root.dataset.title || 'Untitled';
    const sub = root.dataset.sub || '';
    const config = root.dataset.config || 'deck';
    root.dataset.state = 'idle';
    root.innerHTML =
      '<div class="ha-meta"><span class="ha-title"></span><span class="ha-sub"></span></div>' +
      (config === 'deck' ? '<canvas class="ha-viz" aria-hidden="true"></canvas>' : '') +
      '<div class="ha-transport">' +
      '<button class="ha-btn ha-btn-play" aria-label="Play">&#9654;</button>' +
      (config === 'mini'
        ? '<span class="ha-title"></span><span class="ha-levels" aria-hidden="true"><span></span><span></span><span></span></span>'
        : '<div class="ha-seek">' +
          '<input type="range" min="0" max="1000" value="0" aria-label="Seek" />' +
          '<div class="ha-times"><span class="ha-elapsed">0:00</span><span class="ha-total">0:00</span></div>' +
          '</div>' +
          '<div class="ha-vol"><span class="ha-vol-icon" aria-hidden="true">&#9836;</span>' +
          '<input type="range" min="0" max="100" value="80" aria-label="Volume" /></div>') +
      '</div>';
    root.querySelector('.ha-title').textContent = title;
    if (config === 'mini') {
      const t2 = root.querySelectorAll('.ha-title')[1];
      if (t2) t2.textContent = title;
    }
    const subEl = root.querySelector('.ha-sub');
    if (subEl) subEl.textContent = sub;
  }

  /* ---------- Peaks decoding (for data-viz="peaks") ---------- */
  function decodePeaks(src, buckets) {
    if (peakCache.has(src)) return Promise.resolve(peakCache.get(src));
    return fetch(src)
      .then((r) => r.arrayBuffer())
      .then((ab) => ctx().decodeAudioData(ab))
      .then((buffer) => {
        const data = buffer.getChannelData(0);
        const out = new Float32Array(buckets);
        const step = Math.floor(data.length / buckets);
        for (let i = 0; i < buckets; i++) {
          let max = 0;
          for (let j = 0; j < step; j += 16) {
            const v = Math.abs(data[i * step + j]);
            if (v > max) max = v;
          }
          out[i] = max;
        }
        peakCache.set(src, out);
        return out;
      });
  }

  /* ---------- Visualizer renderers ---------- */
  function drawWave(c, g, an, buf, color) {
    an.getByteTimeDomainData(buf);
    g.clearRect(0, 0, c.width, c.height);
    g.lineWidth = 2;
    g.strokeStyle = color;
    g.shadowBlur = 12;
    g.shadowColor = color;
    g.beginPath();
    const step = c.width / buf.length;
    for (let i = 0; i < buf.length; i++) {
      const y = (buf[i] / 255) * c.height;
      i === 0 ? g.moveTo(0, y) : g.lineTo(i * step, y);
    }
    g.stroke();
    g.shadowBlur = 0;
  }

  function drawBars(c, g, an, buf, color, color2) {
    an.getByteFrequencyData(buf);
    g.clearRect(0, 0, c.width, c.height);
    const n = 56;
    const bw = c.width / n;
    const grad = g.createLinearGradient(0, c.height, 0, 0);
    grad.addColorStop(0, color);
    grad.addColorStop(1, color2);
    g.fillStyle = grad;
    for (let i = 0; i < n; i++) {
      const v = buf[Math.floor((i / n) * buf.length * 0.7)] / 255;
      const h = Math.max(2, v * c.height * 0.95);
      g.globalAlpha = 0.45 + v * 0.55;
      g.fillRect(i * bw + 1, c.height - h, bw - 2, h);
    }
    g.globalAlpha = 1;
  }

  function drawRadial(c, g, an, buf, color, color2) {
    an.getByteFrequencyData(buf);
    g.clearRect(0, 0, c.width, c.height);
    const cx = c.width / 2;
    const cy = c.height / 2;
    const base = Math.min(cx, cy) * 0.38;
    const n = 72;
    // core glow
    let avg = 0;
    for (let i = 0; i < buf.length; i++) avg += buf[i];
    avg /= buf.length * 255;
    const core = g.createRadialGradient(cx, cy, 0, cx, cy, base);
    core.addColorStop(0, color);
    core.addColorStop(1, 'transparent');
    g.globalAlpha = 0.25 + avg * 0.5;
    g.fillStyle = core;
    g.beginPath();
    g.arc(cx, cy, base, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = 1;
    // spokes
    for (let i = 0; i < n; i++) {
      const v = buf[Math.floor((i / n) * buf.length * 0.7)] / 255;
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      const r1 = base + 4;
      const r2 = base + 4 + v * (Math.min(cx, cy) - base - 8);
      g.strokeStyle = i % 2 ? color2 : color;
      g.globalAlpha = 0.35 + v * 0.65;
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      g.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      g.stroke();
    }
    g.globalAlpha = 1;
  }

  function drawPeaks(c, g, peaks, progress, color, color2) {
    g.clearRect(0, 0, c.width, c.height);
    if (!peaks) return;
    const n = peaks.length;
    const bw = c.width / n;
    const mid = c.height / 2;
    for (let i = 0; i < n; i++) {
      const h = Math.max(1.5, peaks[i] * (c.height * 0.92));
      const played = i / n <= progress;
      g.fillStyle = played ? color : 'rgba(255,255,255,0.14)';
      if (played) {
        g.shadowBlur = 6;
        g.shadowColor = color;
      }
      g.fillRect(i * bw + 0.5, mid - h / 2, Math.max(1, bw - 1), h);
      g.shadowBlur = 0;
    }
    // playhead
    const x = progress * c.width;
    g.strokeStyle = color2;
    g.shadowBlur = 10;
    g.shadowColor = color2;
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, c.height);
    g.stroke();
    g.shadowBlur = 0;
  }

  /* ---------- Player ---------- */
  function mount(root) {
    const src = root.dataset.src;
    if (!src) return null;
    const theme = applyTheme(root);
    build(root);
    if (theme && root.dataset.config !== 'mini') {
      const meta = root.querySelector('.ha-meta');
      if (meta) {
        const row = document.createElement('span');
        row.className = 'ha-tags';
        row.innerHTML =
          '<i class="ha-mood">' + theme.family + (theme.bpm ? ' · ' + theme.bpm + ' bpm' : '') + '</i>' +
          theme.chips.map((c) => '<i>' + c.replace(/</g, '&lt;') + '</i>').join('');
        meta.appendChild(row);
      }
    }

    const config = root.dataset.config || 'deck';
    const vizMode = root.dataset.viz || 'wave';
    const audio = new Audio();
    audio.preload = 'metadata';
    audio.src = src;
    audio.crossOrigin = 'anonymous';

    const playBtn = root.querySelector('.ha-btn-play');
    const seek = root.querySelector('.ha-seek input');
    const elapsed = root.querySelector('.ha-elapsed');
    const total = root.querySelector('.ha-total');
    const vol = root.querySelector('.ha-vol input');
    const canvas = root.querySelector('.ha-viz');

    let analyser = null;
    let gain = null;
    let raf = 0;
    let peaks = null;
    let freqBuf = null;
    let seeking = false;

    function wireGraph() {
      if (analyser) return;
      const ac = ctx();
      const srcNode = ac.createMediaElementSource(audio);
      gain = ac.createGain();
      gain.gain.value = vol ? vol.value / 100 : 0.8;
      analyser = ac.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.8;
      srcNode.connect(gain);
      gain.connect(analyser);
      analyser.connect(ac.destination);
      freqBuf = new Uint8Array(analyser.frequencyBinCount);
    }

    function sizeCanvas() {
      if (!canvas) return;
      const r = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(r.width * devicePixelRatio));
      canvas.height = Math.max(1, Math.floor(r.height * devicePixelRatio));
    }

    function frame() {
      if (!canvas) return;
      const g = canvas.getContext('2d');
      const a1 = accentOf(root);
      const a2 = accent2Of(root);
      if (vizMode === 'peaks') {
        drawPeaks(canvas, g, peaks, audio.duration ? audio.currentTime / audio.duration : 0, a1, a2);
      } else if (analyser) {
        if (vizMode === 'bars') drawBars(canvas, g, analyser, freqBuf, a1, a2);
        else if (vizMode === 'radial') drawRadial(canvas, g, analyser, freqBuf, a1, a2);
        else drawWave(canvas, g, analyser, freqBuf, a1);
      }
      if (!audio.paused && !reducedMotion.matches) raf = requestAnimationFrame(frame);
    }

    function updateUi() {
      const p = audio.duration ? (audio.currentTime / audio.duration) * 1000 : 0;
      if (seek && !seeking) {
        seek.value = String(p);
        seek.parentElement.style.setProperty('--ha-progress', p / 10 + '%');
      }
      if (elapsed) elapsed.textContent = fmt(audio.currentTime);
      if (total) total.textContent = fmt(audio.duration);
    }

    playBtn.addEventListener('click', () => {
      if (audio.paused) {
        // pause all sibling players first (single operator focus)
        players.forEach((pl) => pl !== api && pl.pause());
        wireGraph();
        ctx().resume();
        root.dataset.state = 'loading';
        audio.play().then(() => {
          root.dataset.state = 'playing';
          playBtn.innerHTML = '&#10074;&#10074;';
          playBtn.setAttribute('aria-label', 'Pause');
          if (canvas) {
            sizeCanvas();
            cancelAnimationFrame(raf);
            frame();
          }
        }).catch(() => {
          root.dataset.state = 'error';
          const subEl = root.querySelector('.ha-sub');
          if (subEl) subEl.textContent = 'playback failed — check source';
        });
      } else {
        api.pause();
      }
    });

    audio.addEventListener('timeupdate', updateUi);
    audio.addEventListener('loadedmetadata', updateUi);
    audio.addEventListener('ended', () => api.pause());

    if (seek) {
      seek.addEventListener('input', () => {
        seeking = true;
        seek.parentElement.style.setProperty('--ha-progress', Number(seek.value) / 10 + '%');
      });
      seek.addEventListener('change', () => {
        if (audio.duration) audio.currentTime = (Number(seek.value) / 1000) * audio.duration;
        seeking = false;
      });
    }
    if (vol) {
      vol.addEventListener('input', () => {
        const v = Number(vol.value) / 100;
        if (gain) gain.gain.value = v;
        audio.volume = v;
        vol.parentElement.style.setProperty('--ha-vol-fill', vol.value + '%');
      });
    }

    if (vizMode === 'peaks' && canvas) {
      const redrawPeaks = () => {
        if (!peaks || !canvas.getBoundingClientRect().width) return;
        sizeCanvas();
        drawPeaks(canvas, canvas.getContext('2d'), peaks, audio.duration ? audio.currentTime / audio.duration : 0, accentOf(root), accent2Of(root));
      };
      decodePeaks(src, 240).then((p) => {
        peaks = p;
        redrawPeaks();
      }).catch(() => {});
      if (window.ResizeObserver) new ResizeObserver(redrawPeaks).observe(canvas);
      audio.addEventListener('timeupdate', () => {
        if (audio.paused && peaks) {
          drawPeaks(canvas, canvas.getContext('2d'), peaks, audio.duration ? audio.currentTime / audio.duration : 0, accentOf(root), accent2Of(root));
        }
      });
    }

    const api = {
      root,
      audio,
      pause() {
        audio.pause();
        root.dataset.state = 'idle';
        playBtn.innerHTML = '&#9654;';
        playBtn.setAttribute('aria-label', 'Play');
        cancelAnimationFrame(raf);
      },
    };
    players.push(api);
    return api;
  }

  window.HapaAudio = {
    mount,
    themeFromTags,
    mountAll(scope) {
      (scope || document).querySelectorAll('.hapa-audio[data-src]').forEach((el) => {
        if (!el.dataset.mounted) {
          el.dataset.mounted = '1';
          mount(el);
        }
      });
    },
    pauseAll() {
      players.forEach((p) => p.pause());
    },
    players,
  };
})();
