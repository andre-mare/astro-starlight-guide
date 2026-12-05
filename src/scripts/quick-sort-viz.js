/*!
 * Quick Sort Visualizer — embeddable widget. MIT licence.
 *
 * Usage (works inside Markdown that allows raw HTML: Jekyll/kramdown, Astro, Hugo…):
 *
 *   <div data-quick-sort></div>
 *   <script src="/assets/js/quick-sort-viz.js" defer></script>
 *
 * Options (all optional, as data attributes on the div):
 *   data-size="20"                        number of bars, 5–40
 *   data-preset="shuffled|reversed|nearly" starting order (default shuffled)
 *   data-theme="auto|light|dark"          auto follows Chirpy (data-mode), Starlight (data-theme) or the OS
 *   data-speed="1"                        0.5, 1, 2 or 4
 *   data-autoplay="true"                  start playing when scrolled into view
 *   data-title="Quick Sort"               heading shown above the widget
 *   data-code="true"                      show the pseudo code panel from the start
 *
 * Or from script: QuickSortViz.mount(element, { size: 12, preset: 'reversed' }).
 *
 * The trace follows the article's Java code: Hoare-style partition with the middle element as pivot.
 */
(function () {
  'use strict';

  const MIN_SIZE = 5;
  const MAX_SIZE = 40;
  const PRESETS = {
    shuffled: 'shuffled',
    reversed: 'reversed',
    nearly: 'nearly sorted',
  };

  function shuffle(a) {
    for (let k = a.length - 1; k > 0; k--) {
      const r = Math.floor(Math.random() * (k + 1));
      [a[k], a[r]] = [a[r], a[k]];
    }
    return a;
  }

  /** Values 1..n in the order the preset asks for. */
  function generate(preset, n) {
    const a = Array.from({ length: n }, (_, k) => k + 1);
    if (preset === 'reversed') return a.reverse();
    if (preset === 'nearly') {
      const swaps = Math.max(1, Math.round(n / 8));
      for (let s = 0; s < swaps; s++) {
        const k = Math.floor(Math.random() * (n - 1));
        [a[k], a[k + 1]] = [a[k + 1], a[k]];
      }
      return a;
    }
    return shuffle(a);
  }

  // Pseudo code shown in the optional code panel (same as the article). Each line has a key; steps highlight keys.
  const CODE = [
    ['sig', 'quickSort(array, left, right):'],
    ['if', '    if left < right:'],
    ['call', '        split = partition(array, left, right)'],
    ['recL', '        quickSort(array, left, split - 1)'],
    ['recR', '        quickSort(array, split, right)'],
    ['', ''],
    ['psig', 'partition(array, left, right):'],
    ['pivot', '    pivot = array[(left + right) / 2]          // middle element'],
    ['while', '    while left <= right:'],
    ['cmpL', '        while array[left]  < pivot: left  = left + 1'],
    ['cmpR', '        while array[right] > pivot: right = right - 1'],
    ['ifSwap', '        if left <= right:'],
    ['swap', '            swap(array[left], array[right])'],
    ['step', '            left  = left + 1'],
    ['step', '            right = right - 1'],
    ['ret', '    return left                                 // split index'],
  ];

  /** Run Quick Sort once and record every step. Items keep an id so bars can slide. */
  function trace(values) {
    const arr = values.map((v, id) => ({ v, id }));
    const n = arr.length;
    const steps = [];
    const sorted = new Set();
    let comps = 0, swaps = 0;
    const snap = (o) => steps.push(Object.assign({
      arr: arr.slice(), kind: 'idle', keys: [], lo: -1, hi: -1, pivot: null, L: -1, R: -1, a: -1, b: -1,
      sorted: new Set(sorted), comps, swaps,
    }, o));

    snap({ kind: 'start', keys: ['sig'], caption: `sort ${n} values` });

    function doSort(lo, hi) {
      if (lo >= hi) {
        if (lo === hi && !sorted.has(lo)) {
          sorted.add(lo);
          snap({ kind: 'single', keys: ['sig', 'if'], lo, hi, caption: `${arr[lo].v} is a range of one, so it is in place` });
        }
        return;
      }
      const mid = (lo + hi) >>> 1;
      const pv = arr[mid].v;
      let L = lo, R = hi;
      const base = { lo, hi, pivot: pv };
      snap(Object.assign({ kind: 'pivot', keys: ['call', 'psig', 'pivot'], L, R, caption: `partition ${lo}–${hi} · pivot ${pv} (middle)` }, base));

      while (L <= R) {
        for (;;) {
          comps++;
          const x = arr[L].v;
          const moves = x < pv;
          snap(Object.assign({ kind: 'compare', keys: moves ? ['cmpL', 'incL'] : ['cmpL'], L, R, a: L,
            caption: moves ? `left: ${x} < ${pv}, move on` : `left: ${x} ≥ ${pv}, stop` }, base));
          if (!moves) break;
          L++;
        }
        for (;;) {
          comps++;
          const x = arr[R].v;
          const moves = pv < x;
          snap(Object.assign({ kind: 'compare', keys: moves ? ['cmpR', 'decR'] : ['cmpR'], L, R, a: R,
            caption: moves ? `right: ${x} > ${pv}, move on` : `right: ${x} ≤ ${pv}, stop` }, base));
          if (!moves) break;
          R--;
        }
        if (L <= R) {
          if (L !== R) {
            [arr[L], arr[R]] = [arr[R], arr[L]];
            swaps++;
            snap(Object.assign({ kind: 'swap', keys: ['ifSwap', 'swap', 'step'], L, R, a: L, b: R,
              caption: `swap ${arr[R].v} and ${arr[L].v}` }, base));
          } else {
            snap(Object.assign({ kind: 'compare', keys: ['ifSwap', 'swap', 'step'], L, R, a: L,
              caption: `left and right meet at ${arr[L].v}, step past it` }, base));
          }
          L++;
          R--;
        }
      }
      snap(Object.assign({ kind: 'split', keys: ['ret'], L, R, split: L,
        caption: `pointers crossed · split at index ${L}` }, base));

      snap({ kind: 'recurse', keys: ['recL'], lo, hi: L - 1, caption: `sort the left part ${lo}–${L - 1}` });
      doSort(lo, L - 1);
      snap({ kind: 'recurse', keys: ['recR'], lo: L, hi, caption: `sort the right part ${L}–${hi}` });
      doSort(L, hi);
      for (let k = lo; k <= hi; k++) sorted.add(k);
    }

    doSort(0, n - 1);
    for (let k = 0; k < n; k++) sorted.add(k);
    snap({ kind: 'done', keys: [], caption: `sorted · ${comps} comparisons · ${swaps} swaps` });
    return steps;
  }

  // Colours from javanibble.com: accent teal, theme navy and the callout colours.
  const CSS = `
:host{display:block;margin:1.5rem 0}
:host(:fullscreen){background:var(--host-bg,#0c1a21);padding:24px;box-sizing:border-box}
.qs{--bg:#ffffff;--ink:#34343c;--ink2:#757575;--line:#eaeaea;--stage:#f3f7f8;--bar:#b9c6cc;--axis:#d5dee2;
  --teal:#2b83ba;--navy:rgb(25,55,71);--accent:var(--teal);--on-accent:#fff;--pivot:#fdae61;--cmp:var(--teal);--swap:#d7191c;--done:#abdda4;--btn:#ffffff;
  color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:16px;
  font-family:inherit;font-size:15px;line-height:1.5;box-sizing:border-box}
.qs[data-dark]{--bg:#111f26;--ink:#e3e6e8;--ink2:#9aa4a9;--line:#24363f;--stage:#0b171d;--bar:#3e4c53;--axis:#24363f;
  --btn:#16272f}
.qs *{box-sizing:border-box;min-width:0}
:host(:fullscreen) .qs{height:100%;display:flex;flex-direction:column}
:host(:fullscreen) .stage{flex:1;display:flex;flex-direction:column}
:host(:fullscreen) .bars{flex:1;height:auto}
.qs{container-type:inline-size}
.title{font-weight:600;font-size:16px;margin:0}
.pills{display:inline-flex;border:1px solid var(--line);border-radius:8px;padding:2px;gap:2px}
.pills button{white-space:nowrap;border:0;background:transparent;color:var(--ink2);border-radius:6px;padding:2px 9px;font-size:13px;min-height:26px;cursor:pointer;font-family:inherit}
.pills button[aria-checked=true]{background:var(--accent);color:var(--on-accent)}
.sub{margin:4px 0 0;font-size:13px;color:var(--ink2)}
.settings{margin-top:10px;display:flex;flex-wrap:wrap;align-items:center;gap:10px 24px;border:1px solid var(--line);border-radius:10px;padding:10px 12px}
.setting{display:flex;align-items:center;gap:10px;font-size:13px;color:var(--ink2)}
.size{flex:1 1 220px}
.size input{flex:1 1 auto;accent-color:var(--accent);min-height:30px}
.size output{font-variant-numeric:tabular-nums;min-width:2ch;text-align:right;color:var(--ink)}
.label{min-width:2.6em}
.icon{display:inline-flex;align-items:center;justify-content:center;background:var(--btn);color:var(--ink);border:1px solid var(--line);border-radius:8px;width:38px;height:38px;padding:0;cursor:pointer}
.icon:hover{border-color:var(--accent)}
.icon:disabled{opacity:.4;cursor:default}
.icon svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.plain{border:0;background:transparent;width:30px;height:30px}
.stage{margin-top:14px;background:var(--stage);border-radius:10px;padding:16px 18px 14px}
.stagehead{display:flex;justify-content:space-between;gap:10px;font:600 12px/1.4 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:var(--ink2);letter-spacing:.02em}
.stagehead .name{letter-spacing:.12em;font-size:13px}
.bars{position:relative;height:250px;margin-top:10px}
.axis{position:absolute;left:0;right:0;bottom:36px;height:1px;background:var(--axis)}
.bar{position:absolute;left:0;bottom:0;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;
  transition:transform .4s cubic-bezier(.4,.1,.2,1)}
.col{width:100%;border-radius:4px 4px 1px 1px;background:var(--bar);transition:background-color .2s,box-shadow .2s,opacity .2s}
.val{height:22px;margin-top:6px;margin-bottom:8px;font:700 11px/22px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:var(--ink2);font-variant-numeric:tabular-nums;transition:color .2s}
.bars.tight .val{font-size:8.5px}
.bar.out .col{opacity:.35}.bar.out .val{opacity:.5}
.bar.pivot .col{background:var(--pivot);box-shadow:0 0 14px var(--pivot)}.bar.pivot .val{color:var(--pivot)}
.bar.cmp .col{background:var(--cmp);box-shadow:0 0 14px var(--cmp)}.bar.cmp .val{color:var(--cmp)}
.bar.swap .col{background:var(--swap);box-shadow:0 0 14px var(--swap)}.bar.swap .val{color:var(--swap)}
.bar.done .col{background:var(--done)}.bar.done .val{color:var(--ink)}
.ptr{position:absolute;bottom:0;height:12px;font:700 10px/12px ui-monospace,Menlo,monospace;color:var(--teal);text-align:center;transition:left .25s}
.caption{margin:12px 0 0;text-align:center;font:700 15px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;min-height:1.5em}
.legend{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 14px;font-size:12px;color:var(--ink2);margin-top:8px}
.legend i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:5px;vertical-align:-1px}
.transport{margin-top:14px;display:flex;align-items:center;gap:10px;border:1px solid var(--line);border-radius:10px;padding:10px 12px;flex-wrap:wrap}
.steprow{display:contents}
.steprow .label{display:none;font-size:13px;color:var(--ink2)}
.scrub{flex:1 1 160px;accent-color:var(--accent);min-height:30px}
.count{font:13px ui-monospace,Menlo,monospace;color:var(--ink2);white-space:nowrap;font-variant-numeric:tabular-nums}
select{font:inherit;font-size:14px;color:var(--ink);background:var(--btn);border:1px solid var(--line);border-radius:8px;height:38px;padding:0 8px;cursor:pointer}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.codebtn{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 14px;border:1.5px solid var(--accent);border-radius:8px;background:color-mix(in srgb,var(--accent) 14%,var(--btn));color:var(--ink);font:inherit;font-size:13px;font-weight:600;cursor:pointer;box-shadow:0 1px 6px color-mix(in srgb,var(--accent) 30%,transparent);transition:background-color .15s,box-shadow .15s}
.codebtn:hover{background:color-mix(in srgb,var(--accent) 26%,var(--btn));box-shadow:0 2px 10px color-mix(in srgb,var(--accent) 45%,transparent)}
.codebtn svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.codebtn[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}
.code{margin-top:10px;border:1px solid var(--line);border-radius:10px;background:var(--stage);overflow:hidden}
.codehead{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;padding:8px 12px;font-size:13px;color:var(--ink2)}
.code.open .codehead{border-bottom:1px solid var(--line)}
.codetitle{flex:1 1 auto}
.code:not(.open) .vars,.code:not(.open) .lines{display:none}
.vars{font:12.5px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:var(--ink)}
.vars b{color:var(--pivot);font-weight:700}
.lines{padding:8px 0;overflow-x:auto;font:13px/1.65 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
.lines div{white-space:pre;padding:0 12px 0 9px;border-left:3px solid transparent;transition:background-color .15s}
.lines div.on{background:color-mix(in srgb,var(--teal) 18%,transparent);border-left-color:var(--teal);color:var(--ink)}
.lines .ln{display:inline-block;width:2.4em;color:var(--ink2);user-select:none}
:host(:fullscreen) .code{max-height:40vh;overflow:auto}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
@media (prefers-reduced-motion:reduce){.bar,.col,.ptr{transition:none}}
@container (max-width:520px){
  .stage{padding:12px 10px 12px}
  .transport{gap:8px}
  .speed{margin-left:auto}
  .steprow{display:flex;order:9;flex-basis:100%;align-items:center;gap:10px}
  .pills{flex:1 1 auto}
  .pills button{flex:1 1 auto;padding:2px 6px}
  .steprow .label{display:inline}
  .setting{flex-basis:100%}
  .codetitle{display:none}
  .vars{flex-basis:100%}
}
`;

  const ICONS = {
    play: '<path d="M7 4v16l13-8z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor" stroke="none"/>',
    prev: '<path d="M15 18l-6-6 6-6"/>',
    next: '<path d="M9 18l6-6-6-6"/>',
    shuffle: '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
    expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    shrink: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
    code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/>',
  };

  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const k in attrs || {}) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'text') el.textContent = v;
      else if (k === 'html') el.innerHTML = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    kids.forEach((c) => c != null && el.append(c));
    return el;
  }
  const svg = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

  function mount(host, opts) {
    opts = opts || {};
    if (host.__quickSort) return host.__quickSort;
    const shadow = host.attachShadow({ mode: 'open' });
    shadow.append(h('style', null, CSS));
    const root = h('div', { class: 'qs', tabindex: '-1' });
    shadow.append(root);

    let size = Math.min(MAX_SIZE, Math.max(MIN_SIZE, parseInt(opts.size, 10) || 20));
    let preset = PRESETS[opts.preset] ? opts.preset : 'shuffled';
    let values = [], steps = [], i = 0, playing = false, timer = 0;
    let speed = [0.5, 1, 2, 4].includes(+opts.speed) ? +opts.speed : 1;
    const themeOpt = opts.theme || 'auto';
    const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ---------- settings
    const pillBtns = Object.entries(PRESETS).map(([k, label]) =>
      h('button', { type: 'button', role: 'radio', 'aria-checked': String(k === preset), tabindex: k === preset ? '0' : '-1', text: label, onclick: () => { preset = k; load(); } }));
    const pills = h('div', { class: 'pills', role: 'radiogroup', 'aria-label': 'Starting order' }, ...pillBtns);
    pills.addEventListener('keydown', (e) => {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
      e.preventDefault();
      e.stopPropagation();
      const keys = Object.keys(PRESETS);
      const step = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1;
      preset = keys[(keys.indexOf(preset) + step + keys.length) % keys.length];
      load();
      pillBtns[keys.indexOf(preset)].focus();
    });
    const sizeIn = h('input', { type: 'range', min: MIN_SIZE, max: MAX_SIZE, value: size, 'aria-label': 'Number of bars' });
    const sizeOut = h('output', { text: String(size) });
    const shuffleBtn = h('button', { type: 'button', class: 'icon plain', 'aria-label': 'New values', title: 'New values', html: svg('shuffle'), onclick: () => load() });

    // ---------- stage
    const counters = h('span');
    const bars = h('div', { class: 'bars', role: 'img' });
    const caption = h('p', { class: 'caption', 'aria-live': 'polite' });
    const legend = h('div', { class: 'legend' },
      ...[['--pivot', 'pivot'], ['--cmp', 'comparing'], ['--swap', 'swapping'], ['--done', 'sorted']]
        .map(([c, t]) => h('span', null, h('i', { style: `background:var(${c})` }), t)),
      h('span', null, h('i', { style: 'background:var(--bar);opacity:.35' }), 'outside the current range'));

    // ---------- transport
    const iconBtn = (name, label, fn) => h('button', { type: 'button', class: 'icon', 'aria-label': label, title: label, html: svg(name), onclick: fn });
    const playBtn = iconBtn('play', 'Play', () => (playing ? pause() : play()));
    const prevBtn = iconBtn('prev', 'Previous step', () => { pause(); go(i - 1); });
    const nextBtn = iconBtn('next', 'Next step', () => { pause(); go(i + 1); });
    const scrub = h('input', { type: 'range', class: 'scrub', min: 0, value: 0, 'aria-label': 'Step' });
    const count = h('span', { class: 'count' });
    const speedSel = h('select', { class: 'speed', 'aria-label': 'Speed' }, ...[0.5, 1, 2, 4].map((s) => h('option', { value: s, text: `${s}x`, selected: s === speed })));
    const fullBtn = iconBtn('expand', 'Full screen', () => {
      if (document.fullscreenElement === host) document.exitFullscreen();
      else if (host.requestFullscreen) host.requestFullscreen();
    });
    if (!host.requestFullscreen) fullBtn.hidden = true;
    let showCode = !!opts.code;
    const codeBtn = h('button', { type: 'button', class: 'codebtn', 'aria-pressed': String(showCode) });
    const setCodeLabel = () => { codeBtn.innerHTML = `${svg('code')}<span>${showCode ? 'Hide Code' : 'Show Code'}</span>`; };
    setCodeLabel();
    const vars = h('span', { class: 'vars' });
    const lines = h('div', { class: 'lines', role: 'region', 'aria-label': 'Pseudo code' },
      ...CODE.map(([key, line], k) => {
        const d = h('div', null, h('span', { class: 'ln', text: String(k + 1) }), line);
        d.dataset.key = key;
        return d;
      }));
    lines.id = 'qs-lines';
    codeBtn.setAttribute('aria-controls', lines.id);
    codeBtn.setAttribute('aria-expanded', String(showCode));
    const codePanel = h('div', { class: showCode ? 'code open' : 'code' },
      h('div', { class: 'codehead' }, codeBtn, h('span', { class: 'codetitle', text: 'QuickSort (pseudo code)' }), vars), lines);
    codeBtn.addEventListener('click', () => {
      showCode = !showCode;
      codePanel.classList.toggle('open', showCode);
      codeBtn.setAttribute('aria-pressed', String(showCode));
      codeBtn.setAttribute('aria-expanded', String(showCode));
      setCodeLabel();
      // On small screens the opened code can fall below the fold: bring it into view.
      if (showCode && document.fullscreenElement !== host) {
        requestAnimationFrame(() => codePanel.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }));
      }
    });

    root.append(
      h('div', { class: 'head' },
        h('p', { class: 'title', text: opts.title || 'Quick Sort' }),
        h('p', { class: 'sub', text: 'Pick a pivot, move smaller values to its left and larger values to its right, then sort both sides the same way.' })),
      h('div', { class: 'stage' },
        h('div', { class: 'stagehead' }, h('span', { class: 'name', text: (opts.title || 'Quick Sort').toUpperCase() }), counters),
        bars, caption, legend),
      h('div', { class: 'transport' }, playBtn, prevBtn, nextBtn,
        h('div', { class: 'steprow' }, h('span', { class: 'label', 'aria-hidden': 'true', text: 'step' }), scrub, count), speedSel, fullBtn),
      h('div', { class: 'settings', role: 'group', 'aria-label': 'Settings' },
        h('div', { class: 'setting' }, h('span', { class: 'label', text: 'start' }), pills),
        h('label', { class: 'setting size' }, h('span', { class: 'label', text: 'size' }), sizeIn, sizeOut, shuffleBtn)),
      codePanel,
      h('p', { class: 'sr', text: 'Keyboard: Space plays or pauses, arrow keys step, Home and End jump.' }));

    // ---------- theme
    const darkMq = typeof matchMedia !== 'undefined' ? matchMedia('(prefers-color-scheme: dark)') : null;
    function applyTheme() {
      let dark;
      if (themeOpt === 'dark') dark = true;
      else if (themeOpt === 'light') dark = false;
      else {
        const de = document.documentElement;
        const mode = de.getAttribute('data-mode') || de.getAttribute('data-theme') || (de.classList.contains('dark') ? 'dark' : '');
        dark = mode === 'dark' ? true : mode === 'light' ? false : !!(darkMq && darkMq.matches);
      }
      root.toggleAttribute('data-dark', dark);
      host.style.setProperty('--host-bg', dark ? '#111f26' : '#ffffff');
    }
    const themeObs = new MutationObserver(applyTheme);
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode', 'data-theme', 'class'] });
    darkMq && darkMq.addEventListener && darkMq.addEventListener('change', applyTheme);

    // ---------- rendering
    let barEls = new Map(), ptrL, ptrR;
    function buildBars() {
      bars.replaceChildren(h('div', { class: 'axis' }));
      barEls = new Map();
      values.forEach((_, id) => {
        const el = h('div', { class: 'bar' }, h('div', { class: 'col' }), h('span', { class: 'val' }));
        bars.append(el);
        barEls.set(id, el);
      });
      ptrL = h('div', { class: 'ptr', text: 'L' });
      ptrR = h('div', { class: 'ptr', text: 'R' });
      bars.append(ptrL, ptrR);
    }
    function render() {
      const s = steps[i];
      const n = values.length;
      const width = bars.clientWidth || 600;
      const height = bars.clientHeight || 250;
      const slot = width / n;
      const gap = Math.min(8, slot * 0.3);
      bars.classList.toggle('tight', slot < 18);
      const colMax = height - 36 - 6;
      s.arr.forEach((item, pos) => {
        const el = barEls.get(item.id);
        el.style.width = `${slot - gap}px`;
        el.style.transform = `translateX(${pos * slot + gap / 2}px)`;
        el.lastChild.textContent = item.v;
        el.firstChild.style.height = `${Math.max(4, (item.v / n) * colMax)}px`;
        let cls = 'bar';
        if (s.kind === 'done' || s.sorted.has(pos)) cls += ' done';
        else if (pos === s.a || pos === s.b) cls += s.kind === 'swap' ? ' swap' : ' cmp';
        else if (s.pivot != null && item.v === s.pivot && pos >= s.lo && pos <= s.hi) cls += ' pivot';
        else if (s.lo >= 0 && (pos < s.lo || pos > s.hi)) cls += ' out';
        el.className = cls;
      });
      const place = (el, pos) => {
        const show = s.lo >= 0 && pos >= 0 && pos < n && s.kind !== 'single';
        el.hidden = !show;
        if (show) Object.assign(el.style, { left: `${pos * slot}px`, width: `${slot}px` });
      };
      place(ptrL, s.L);
      place(ptrR, s.R);
      if (s.L === s.R && s.L >= 0) ptrR.hidden = true, (ptrL.textContent = 'LR');
      else ptrL.textContent = 'L';
      caption.textContent = s.caption;
      lines.querySelectorAll('div').forEach((d) => d.classList.toggle('on', !!d.dataset.key && s.keys.includes(d.dataset.key)));
      const parts = [];
      if (s.lo >= 0) parts.push(`range ${s.lo}–${s.hi}`);
      if (s.L >= 0) parts.push(`left = ${s.L}`, `right = ${s.R}`);
      vars.innerHTML = parts.join(' · ') + (s.pivot != null ? `${parts.length ? ' · ' : ''}pivot = <b>${s.pivot}</b>` : '');
      counters.textContent = `comparisons ${s.comps} · swaps ${s.swaps}`;
      bars.setAttribute('aria-label', `Array: ${s.arr.map((x) => x.v).join(', ')}`);
      scrub.max = steps.length - 1;
      scrub.value = i;
      count.textContent = `${i} / ${steps.length - 1}`;
      prevBtn.disabled = i === 0;
      nextBtn.disabled = i === steps.length - 1;
    }

    // ---------- behaviour
    function setPlayIcon() {
      playBtn.innerHTML = svg(playing ? 'pause' : 'play');
      playBtn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
      playBtn.title = playing ? 'Pause' : 'Play';
    }
    function go(k) {
      i = Math.max(0, Math.min(steps.length - 1, k));
      render();
      if (i === steps.length - 1) pause();
    }
    function tick() {
      if (!playing) return;
      if (i >= steps.length - 1) return pause();
      go(i + 1);
      timer = setTimeout(tick, 700 / speed);
    }
    function play() {
      if (i >= steps.length - 1) go(0);
      playing = true;
      setPlayIcon();
      clearTimeout(timer);
      timer = setTimeout(tick, reduce ? 0 : 250 / speed);
    }
    function pause() {
      playing = false;
      clearTimeout(timer);
      setPlayIcon();
    }
    function load(arr) {
      pause();
      values = arr ? arr.slice() : generate(preset, size);
      steps = trace(values);
      i = 0;
      pillBtns.forEach((b, k) => {
        const on = Object.keys(PRESETS)[k] === preset;
        b.setAttribute('aria-checked', String(on));
        b.tabIndex = on ? 0 : -1;
      });
      buildBars();
      render();
    }

    sizeIn.addEventListener('input', () => { size = +sizeIn.value; sizeOut.textContent = String(size); load(); });
    speedSel.addEventListener('change', () => { speed = +speedSel.value; });
    scrub.addEventListener('input', () => { pause(); go(+scrub.value); });
    root.addEventListener('keydown', (e) => {
      if (e.target.matches('select, input[type=range]') && e.key !== ' ') return;
      if (e.target.matches('button') && (e.key === ' ' || e.key === 'Enter')) return;
      const k = e.key;
      if (k === ' ') { playing ? pause() : play(); }
      else if (k === 'ArrowRight') { pause(); go(i + 1); }
      else if (k === 'ArrowLeft') { pause(); go(i - 1); }
      else if (k === 'Home') { pause(); go(0); }
      else if (k === 'End') { pause(); go(steps.length - 1); }
      else return;
      e.preventDefault();
    });
    const onFull = () => {
      const full = document.fullscreenElement === host;
      fullBtn.innerHTML = svg(full ? 'shrink' : 'expand');
      fullBtn.setAttribute('aria-label', full ? 'Exit full screen' : 'Full screen');
      fullBtn.title = full ? 'Exit full screen' : 'Full screen';
    };
    document.addEventListener('fullscreenchange', onFull);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => steps.length && render()) : null;
    ro && ro.observe(bars);

    // ---------- init
    applyTheme();
    setPlayIcon();
    load(Array.isArray(opts.array) ? opts.array : null);

    if (opts.autoplay && !reduce && typeof IntersectionObserver !== 'undefined') {
      const io = new IntersectionObserver((es) => {
        if (es.some((e) => e.isIntersecting)) { play(); io.disconnect(); }
      }, { threshold: 0.4 });
      io.observe(host);
    }

    const api = {
      play, pause, go,
      setArray: (arr) => load(arr),
      destroy() {
        pause(); themeObs.disconnect(); ro && ro.disconnect();
        document.removeEventListener('fullscreenchange', onFull);
        shadow.replaceChildren(); delete host.__quickSort;
      },
    };
    host.__quickSort = api;
    return api;
  }

  function autoMount() {
    document.querySelectorAll('[data-quick-sort]').forEach((el) => {
      if (el.__quickSort) return;
      const d = el.dataset;
      mount(el, {
        size: d.size,
        preset: d.preset,
        theme: d.theme,
        speed: d.speed,
        autoplay: d.autoplay === 'true',
        title: d.title,
        code: d.code === 'true',
      });
    });
  }

  window.QuickSortViz = { mount, autoMount, trace };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoMount);
  else autoMount();
  // Chirpy / Turbo-style page swaps: mount widgets that appear later.
  document.addEventListener('turbo:load', autoMount);
})();
