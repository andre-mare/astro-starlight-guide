/*!
 * Smooth Sort Visualizer — embeddable widget. MIT licence.
 *
 * Usage (works inside Markdown that allows raw HTML: Jekyll/kramdown, Astro, Hugo…):
 *
 *   <div data-smooth-sort></div>
 *   <script src="/assets/js/smooth-sort-viz.js" defer></script>
 *
 * Options (all optional, as data attributes on the div):
 *   data-size="20"                        number of bars, 5–40
 *   data-preset="shuffled|reversed|nearly" starting order (default shuffled)
 *   data-theme="auto|light|dark"          auto follows Chirpy (data-mode), Starlight (data-theme) or the OS
 *   data-speed="1"                        0.5, 1, 2 or 4
 *   data-autoplay="true"                  start playing when scrolled into view
 *   data-title="Smooth Sort"           heading shown above the widget
 *   data-code="true"                      show the pseudo code panel from the start
 *
 * Or from script: SmoothSortViz.mount(element, { size: 12, preset: 'reversed' }).
 *
 * The trace follows the pseudo code on the article's page, step by step.
 */
(function () {
  'use strict';

  // ---------- algorithm: settings, pseudo code and trace
  const SPEC = {
    subtitle: 'Grow a forest of Leonardo heaps from left to right, then shrink it from right to left, leaving the largest value each time.',
    counters: ['comparisons', 'writes'],
    legend: [['--pivot', 'value being moved'], ['--cmp', 'comparing'], ['--swap', 'written'], ['--done', 'sorted']],
    range: 'outside the heap',
    aux: [{ type: 'forest', label: 'forest of Leonardo heaps (each node sits above its bar)', place: 'above', LP: [1, 1, 3, 5, 9, 15, 25, 41, 67, 109] }],
  };


  /** Run Smooth Sort once and record every step. It follows the Java code: p and pshift describe the forest. */
  function trace(values) {
    const r = recorder(values);
    const a = r.arr;
    const n = a.length;
    const LP = [1, 1, 3, 5, 9, 15, 25, 41, 67, 109];
    const tz = (x) => { let c = 0; while (x && !(x & 1)) { x >>>= 1; c++; } return c; };
    let H = 0;
    const heapEnd = () => H;
    const write = (pos, v, why, keys, extra) => {
      a[pos] = r.item(v);
      r.c[1]++;
      r.snap(Object.assign({ keys, lo: 0, hi: heapEnd(), swp: [pos], caption: why }, extra || {}));
    };
    function sift(pshift, head, keys) {
      const val = a[head].v;
      const start = head;
      while (pshift > 1) {
        const rt = head - 1;
        const lf = head - 1 - LP[pshift - 2];
        r.c[0] += 2;
        const stop = val >= a[lf].v && val >= a[rt].v;
        r.snap({ keys: [...keys, 'siftdef'], lo: 0, hi: heapEnd(), key: [head], cmp: [lf, rt], ptrs: [['root', head]], vars: `val = <b>${val}</b> · order = ${pshift}`,
          caption: stop ? `sift: ${val} ≥ children ${a[lf].v} and ${a[rt].v}, stop` : `sift: a child is larger than ${val}` });
        if (stop) break;
        r.c[0]++;
        if (a[lf].v >= a[rt].v) { write(head, a[lf].v, `sift: move child ${a[lf].v} up`, [...keys, 'siftdef']); head = lf; pshift -= 1; }
        else { write(head, a[rt].v, `sift: move child ${a[rt].v} up`, [...keys, 'siftdef']); head = rt; pshift -= 2; }
      }
      if (head !== start) write(head, val, `sift: put ${val} at ${head}`, [...keys, 'siftdef']);
    }
    function trinkle(p, pshift, head, trusty, keys) {
      const val = a[head].v;
      const start = head;
      while (p !== 1) {
        const step = head - LP[pshift];
        r.c[0]++;
        if (a[step].v <= val) {
          r.snap({ keys: [...keys, 'trdef'], lo: 0, hi: heapEnd(), key: [head], cmp: [step], vars: `val = <b>${val}</b>`, caption: `trinkle: root to the left, ${a[step].v}, is not larger: stop` });
          break;
        }
        if (!trusty && pshift > 1) {
          const rt = head - 1, lf = head - 1 - LP[pshift - 2];
          r.c[0] += 2;
          if (a[rt].v >= a[step].v || a[lf].v >= a[step].v) {
            r.snap({ keys: [...keys, 'trdef'], lo: 0, hi: heapEnd(), key: [head], cmp: [step, lf, rt], vars: `val = <b>${val}</b>`, caption: `trinkle: a child is at least ${a[step].v}: stop` });
            break;
          }
        }
        r.snap({ keys: [...keys, 'trdef'], lo: 0, hi: heapEnd(), key: [head], cmp: [step], vars: `val = <b>${val}</b>`, caption: `trinkle: root to the left, ${a[step].v}, is larger` });
        write(head, a[step].v, `trinkle: move ${a[step].v} right to ${head}`, [...keys, 'trdef']);
        head = step;
        const t = tz(p & ~1);
        p >>>= t;
        pshift += t;
        trusty = false;
      }
      if (!trusty) {
        if (head !== start) write(head, val, `trinkle: put ${val} at ${head}`, [...keys, 'trdef2']);
        sift(pshift, head, [...keys, 'trdef2']);
      }
    }

    let head = 0, p = 1, pshift = 1, fr = 0;
    H = n - 1;
    // Trees of the forest, right to left: bit i of p is a tree of order pshift + i; the rightmost root is fr.
    const forest = () => {
      const out = [];
      if (fr < 0) return out;
      let q = p, o = pshift, root = fr;
      for (;;) {
        out.push([root, o]);
        q &= ~1;
        if (!q) break;
        const t = tz(q);
        q >>>= t;
        root -= LP[o];
        o += t;
      }
      return out;
    };
    const snap0 = r.snap;
    r.snap = (o) => { r.aux[0] = { trees: forest() }; snap0(o); };
    r.snap({ keys: ['sig', 'init'], vars: 'head = 0', caption: `sort ${n} values · a tree of one value: ${a[0].v}` });
    while (head < n - 1) {
      const v = `head = ${head} · p = ${p.toString(2)} · pshift = ${pshift}`;
      if ((p & 3) === 3) {
        r.snap({ keys: ['grow', 'cons', 'merge'], key: [head], ptrs: [['head', head]], vars: v, caption: `the two rightmost trees have consecutive orders: merge them with ${a[head + 1].v}` });
        sift(pshift, head, ['merge']);
        p >>>= 2;
        pshift += 2;
      } else {
        r.snap({ keys: ['grow', 'cons', 'else'], key: [head], ptrs: [['head', head]], vars: v, caption: `${a[head + 1].v} starts a new tree` });
        if (LP[pshift - 1] >= n - 1 - head) trinkle(p, pshift, head, false, ['trinkle']);
        else sift(pshift, head, ['sift']);
        if (pshift === 1) { p <<= 1; pshift = 0; } else { p <<= pshift - 1; pshift = 1; }
        r.snap({ keys: ['add'], ptrs: [['head', head + 1]], vars: `head = ${head + 1}`, caption: `add ${a[head + 1].v} as a new tree` });
      }
      p |= 1;
      head++;
      fr = head;
    }
    trinkle(p, pshift, head, false, ['last']);
    while (pshift !== 1 || p !== 1) {
      r.sorted.add(head);
      H = head - 1;
      const v = `head = ${head} · p = ${p.toString(2)} · pshift = ${pshift}`;
      if (pshift <= 1) {
        const t = tz(p & ~1);
        p >>>= t;
        pshift += t;
        fr = head - 1;
        r.snap({ keys: ['shrink', 'drop'], lo: 0, hi: H, ptrs: [['head', head]], vars: v, caption: `${a[head].v} is the largest: leave it at ${head}` });
      } else {
        p <<= 2;
        p ^= 7;
        pshift -= 2;
        fr = head - 1;
        r.snap({ keys: ['shrink', 'split'], lo: 0, hi: H, ptrs: [['head', head]], vars: v, caption: `${a[head].v} is the largest: split its tree in two` });
        trinkle(p >>> 1, pshift + 1, head - LP[pshift] - 1, true, ['split']);
        trinkle(p, pshift, head - 1, true, ['split']);
      }
      head--;
    }
    r.finish(`sorted · ${r.c[0]} comparisons · ${r.c[1]} writes`);
    return r.steps;
  }

  // Starting orders offered in the settings; a spec can bring its own (and its own generate()).
  const PRESETS = SPEC.presets || {
    shuffled: 'shuffled',
    reversed: 'reversed',
    nearly: 'nearly sorted',
  };
  const DEF_PRESET = Object.keys(PRESETS)[0];

  const MIN_SIZE = (SPEC.size && SPEC.size.min) || 5;
  const MAX_SIZE = (SPEC.size && SPEC.size.max) || 40;
  const DEF_SIZE = (SPEC.size && SPEC.size.def) || 20;

  // Pseudo code shown in the code panel (same as the article). Each line has a key; steps highlight keys.
  const CODE = [
    ["sig", "sort(array):"],
    ["init", "    forest = one tree of order 1 holding array[0]"],
    ["grow", "    for head = 0 to n - 2:                      // phase 1: grow"],
    ["cons", "        if the two rightmost trees have consecutive orders:"],
    ["merge", "            sift(tree at head); merge them, plus array[head + 1], into one tree"],
    ["else", "        else:"],
    ["trinkle", "            if this tree won't be merged again: trinkle(tree at head)"],
    ["sift", "            else: sift(tree at head)"],
    ["add", "            add array[head + 1] as a new tree of size 1"],
    ["last", "    trinkle(tree at n - 1)"],
    ["shrink", "    for head = n - 1 down to 1:                 // phase 2: shrink"],
    ["drop", "        if the rightmost tree has size 1: drop it"],
    ["split", "        else: split it into its two subtrees; trinkle both new roots"],
    ["", ""],
    ["siftdef", "sift(tree):      move the root down, swapping with the larger child, until it is not smaller than both"],
    ["trdef", "trinkle(tree):   while the root to the left is larger than this root (and its children), swap roots and continue left;"],
    ["trdef2", "                 then sift the tree where the value ends up"],
  ];

  function shuffle(a) {
    for (let k = a.length - 1; k > 0; k--) {
      const r = Math.floor(Math.random() * (k + 1));
      [a[k], a[r]] = [a[r], a[k]];
    }
    return a;
  }

  /** Values in the order the preset asks for. By default 1..n. */
  function generate(preset, n) {
    if (SPEC.generate) return SPEC.generate(preset, n);
    const a = SPEC.base ? SPEC.base(n) : Array.from({ length: n }, (_, k) => k + 1);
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

  // Extra views shown with the bars: 'bars', 'cells', 'groups', 'heap', 'bst', 'forest', 'beads', 'list' or 'graph'.
  const PANELS = (SPEC.aux || []).map((p) => (typeof p === 'string' ? { type: 'bars', label: p } : p));

  /** Copy a step's view data: arrays and plain objects are copied, items ({ v, id }) are shared. */
  function clone(d) {
    if (Array.isArray(d)) return d.map(clone);
    if (d && typeof d === 'object' && !('id' in d)) { const o = {}; for (const k in d) o[k] = clone(d[k]); return o; }
    return d;
  }

  /**
   * Step recorder shared by the trace. Items keep an id so bars slide when values move;
   * a write creates an item with a new id, so the old bar disappears and the new one appears in place.
   */
  function recorder(values) {
    const r = {
      arr: values.map((v, id) => ({ v, id })),
      aux: PANELS.length ? PANELS.map(() => []) : null,
      sorted: new Set(),
      c: [0, 0],
      nid: values.length,
      steps: [],
    };
    r.item = (v) => ({ v, id: r.nid++ });
    r.snap = (o) => {
      r.steps.push(Object.assign({
        arr: r.arr.slice(), aux: r.aux ? clone(r.aux) : null, kind: 'step', keys: [],
        lo: -1, hi: -1, out: [], key: [], cmp: [], swp: [], ah: [],
        ptrs: [], sorted: new Set(r.sorted), done: false, c: r.c.slice(), vars: '', caption: '',
      }, o));
    };
    r.finish = (caption) => {
      r.arr.forEach((_, k) => r.sorted.add(k));
      r.snap({ kind: 'done', done: true, keys: [], caption });
    };
    return r;
  }

  // Styles for the shadow root. State colours: pivot orange, comparing blue, swapping red, sorted green.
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
  const CSS_EXTRA = `
.auxwrap{margin-top:10px;border-top:1px dashed var(--axis);padding-top:6px}
.auxlabel{font:600 11px/1.4 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:var(--ink2);letter-spacing:.08em;text-transform:uppercase}
.bars.aux{height:130px;margin-top:4px}
.slot{position:absolute;bottom:36px;height:3px;border-radius:2px;background:var(--axis)}
.stagehead{flex-wrap:wrap}
.auxwrap.above{margin-top:8px;border-top:0;padding-top:0}
.pv{position:relative;margin-top:6px}
.pv.heap,.pv.bst,.pv.forest{height:var(--th,190px)}
.pv.beads{height:auto;min-height:40px}
.pv.graph svg{display:block}
.ge{fill:none;stroke:var(--axis);stroke-width:1.6}
.ge.path{stroke:var(--pivot);stroke-width:2.6}.ge.cmp{stroke:var(--cmp);stroke-width:3}
.ge.back{stroke:var(--swap);stroke-width:3;stroke-dasharray:6 3}.ge.used{stroke:var(--done);stroke-width:2}
.mk{fill:var(--axis)}.mk.path{fill:var(--pivot)}.mk.cmp{fill:var(--cmp)}.mk.back{fill:var(--swap)}.mk.used{fill:var(--done)}
.gn circle{fill:var(--btn);stroke:var(--bar);stroke-width:1.5;transition:fill .2s,stroke .2s}
.gn text{fill:var(--ink);font-weight:700;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
.gn.pivot circle{fill:var(--pivot);stroke:var(--pivot)}.gn.done circle{fill:var(--done);stroke:var(--done)}
.gn.cmp circle{fill:var(--cmp);stroke:var(--cmp)}.gn.swap circle{fill:var(--swap);stroke:var(--swap)}
.gn.pivot text,.gn.done text{fill:#1d1d1d}.gn.cmp text,.gn.swap text{fill:#fff}
.gn.cur circle{stroke:var(--ink);stroke-width:3}
.edges{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.edges line{stroke:var(--axis);stroke-width:1.5}
.edges line.faint{stroke-dasharray:3 3;opacity:.6}
.node{position:absolute;left:0;top:0;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--btn);border:1.5px solid var(--bar);color:var(--ink);
  font-weight:700;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-variant-numeric:tabular-nums;
  transition:transform .4s cubic-bezier(.4,.1,.2,1),background-color .2s,border-color .2s,opacity .2s,box-shadow .2s}
.node.cmp{background:var(--cmp);border-color:var(--cmp);color:#fff;box-shadow:0 0 10px var(--cmp)}
.node.swap{background:var(--swap);border-color:var(--swap);color:#fff;box-shadow:0 0 10px var(--swap)}
.node.pivot{background:var(--pivot);border-color:var(--pivot);color:#1d1d1d;box-shadow:0 0 10px var(--pivot)}
.node.done{background:var(--done);border-color:var(--done);color:#1d1d1d}
.node.out,.node.gone{opacity:.35}
.cells{display:flex;flex-wrap:wrap;gap:4px;justify-content:center}
.cell{width:var(--cw,40px);display:flex;flex-direction:column;align-items:center;border:1px solid var(--line);border-radius:6px;background:var(--btn);padding:2px 0 3px;
  font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-variant-numeric:tabular-nums;transition:background-color .2s,border-color .2s}
.ci{font-size:9px;color:var(--ink2);line-height:1.3}
.cv{font-size:12px;font-weight:700;line-height:1.4;min-height:1.4em}
.cell.empty{background:transparent;border-style:dashed;border-color:var(--axis)}
.cell.cmp{border-color:var(--cmp);box-shadow:0 0 8px var(--cmp)}
.cell.swap{background:var(--swap);border-color:var(--swap);color:#fff}.cell.swap .ci{color:#fff}
.cell.pivot{background:var(--pivot);border-color:var(--pivot);color:#1d1d1d}.cell.pivot .ci{color:#1d1d1d}
.cell.done{background:var(--done);border-color:var(--done);color:#1d1d1d}.cell.done .ci{color:#1d1d1d}
.cell.out{opacity:.35}
.groups{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:flex-end}
.grp{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:46px;max-width:150px;flex:0 1 auto}
.chips{display:flex;flex-wrap:wrap-reverse;justify-content:center;align-content:flex-start;gap:2px;min-height:26px;width:100%;padding:3px;
  border:1.5px solid var(--axis);border-top:0;border-radius:0 0 7px 7px}
.groups.stack .chips{flex-direction:column-reverse;flex-wrap:nowrap;align-items:center}
.grp.pivot .chips{border-color:var(--pivot)}.grp.cmp .chips{border-color:var(--cmp)}
.chip{min-width:24px;padding:0 4px;height:18px;border-radius:4px;background:var(--bar);color:var(--ink);text-align:center;
  font:700 11px/18px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-variant-numeric:tabular-nums}
.chip.cmp{background:var(--cmp);color:#fff}.chip.swap{background:var(--swap);color:#fff}.chip.pivot{background:var(--pivot);color:#1d1d1d}.chip.done{background:var(--done);color:#1d1d1d}
.glabel{font:10px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:var(--ink2);white-space:nowrap}
.pv.beads svg{display:block;margin:0 auto}
.bead{fill:var(--bar)}.bead.cmp{fill:var(--cmp)}.bead.swap{fill:var(--swap)}.bead.pivot{fill:var(--pivot)}.bead.done{fill:var(--done)}
.hole{fill:var(--axis)}
.rowhl{fill:color-mix(in srgb,var(--cmp) 22%,transparent)}
.pv.list{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;row-gap:6px;font:700 11px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
.lnode{min-width:24px;text-align:center;padding:2px 5px;border:1.5px solid var(--bar);border-radius:5px;background:var(--btn);transition:background-color .2s}
.lnode.cmp{border-color:var(--cmp);background:var(--cmp);color:#fff}.lnode.swap{border-color:var(--swap);background:var(--swap);color:#fff}
.lnode.pivot{border-color:var(--pivot);background:var(--pivot);color:#1d1d1d}.lnode.done{border-color:var(--done);background:var(--done);color:#1d1d1d}
.arrow{color:var(--ink2);padding:0 2px;font-weight:400}
.lend{color:var(--ink2);font-weight:400;font-size:10px}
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
    if (host.__SmoothSort) return host.__SmoothSort;
    const shadow = host.attachShadow({ mode: 'open' });
    shadow.append(h('style', null, CSS + CSS_EXTRA));
    const root = h('div', { class: 'qs', tabindex: '-1' });
    shadow.append(root);

    let size = Math.min(MAX_SIZE, Math.max(MIN_SIZE, parseInt(opts.size, 10) || DEF_SIZE));
    let preset = PRESETS[opts.preset] ? opts.preset : DEF_PRESET;
    let values = [], steps = [], i = 0, playing = false, timer = 0, maxV = 1, auxMax = [];
    let speed = [0.5, 1, 2, 4].includes(+opts.speed) ? +opts.speed : 1;
    const themeOpt = opts.theme || 'auto';
    const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const title = opts.title || 'Smooth Sort';

    // ---------- settings
    const pillBtns = Object.entries(PRESETS).map(([k, label]) =>
      h('button', { type: 'button', role: 'radio', 'aria-checked': String(k === preset), tabindex: k === preset ? '0' : '-1', text: label, onclick: () => { preset = k; load(); } }));
    const pills = h('div', { class: 'pills', role: 'radiogroup', 'aria-label': SPEC.presetAria || 'Starting order' }, ...pillBtns);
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
    const sizeIn = h('input', { type: 'range', min: MIN_SIZE, max: MAX_SIZE, value: size, 'aria-label': SPEC.sizeLabel || 'Number of bars' });
    const sizeOut = h('output', { text: String(size) });
    const shuffleBtn = h('button', { type: 'button', class: 'icon plain', 'aria-label': SPEC.newLabel || 'New values', title: SPEC.newLabel || 'New values', html: svg('shuffle'), onclick: () => load() });

    // ---------- stage
    const counters = h('span');
    const bars = h('div', { class: 'bars', role: 'img' });
    if (SPEC.bars === false) bars.hidden = true; // e.g. graphs: the panels are the whole picture
    const panelBoxes = PANELS.map((p) => h('div', { class: p.type === 'bars' ? 'bars aux' : `pv ${p.type}`, 'aria-hidden': 'true' }));
    const panelWraps = PANELS.map((p, k) => h('div', { class: `auxwrap${p.place === 'above' ? ' above' : ''}` }, h('span', { class: 'auxlabel', text: p.label }), panelBoxes[k]));
    const caption = h('p', { class: 'caption', 'aria-live': 'polite' });
    const legend = h('div', { class: 'legend' },
      ...SPEC.legend.map(([c, t]) => h('span', null, h('i', { style: `background:var(${c})` }), t)),
      SPEC.range ? h('span', null, h('i', { style: 'background:var(--bar);opacity:.35' }), SPEC.range === true ? 'outside the current range' : SPEC.range) : null);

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
      h('div', { class: 'codehead' }, codeBtn, h('span', { class: 'codetitle', text: 'Smooth Sort (pseudo code)' }), vars), lines);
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
        h('p', { class: 'title', text: title }),
        h('p', { class: 'sub', text: SPEC.subtitle })),
      h('div', { class: 'stage' },
        h('div', { class: 'stagehead' }, h('span', { class: 'name', text: title.toUpperCase() }), counters),
        ...panelWraps.filter((_, k) => PANELS[k].place === 'above'),
        bars,
        ...panelWraps.filter((_, k) => PANELS[k].place !== 'above'),
        caption, legend),
      h('div', { class: 'transport' }, playBtn, prevBtn, nextBtn,
        h('div', { class: 'steprow' }, h('span', { class: 'label', 'aria-hidden': 'true', text: 'step' }), scrub, count), speedSel, fullBtn),
      h('div', { class: 'settings', role: 'group', 'aria-label': 'Settings' },
        h('div', { class: 'setting' }, h('span', { class: 'label', text: SPEC.presetLabel || 'start' }), pills),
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
    /** One row of bars: elements are created per item id on first use and hidden when the id is absent. */
    function makeRow(container) {
      const row = { container, els: new Map(), ptrs: [], slots: [] };
      row.reset = () => {
        container.replaceChildren(h('div', { class: 'axis' }));
        row.els = new Map(); row.ptrs = []; row.slots = [];
      };
      row.draw = (items, opt) => {
        const n = Math.max(1, items.length);
        const width = container.clientWidth || 600;
        const height = container.clientHeight || 250;
        const slot = width / n;
        const gap = Math.min(8, slot * 0.3);
        container.classList.toggle('tight', slot < 18);
        const colMax = height - 36 - 6;
        const seen = new Set();
        items.forEach((item, pos) => {
          if (!item) return;
          seen.add(item.id);
          let el = row.els.get(item.id);
          const fresh = !el;
          if (fresh) {
            el = h('div', { class: 'bar' }, h('div', { class: 'col' }), h('span', { class: 'val' }));
            el.style.transition = 'none';
            container.append(el);
            row.els.set(item.id, el);
          }
          el.style.display = '';
          el.style.width = `${slot - gap}px`;
          el.style.transform = `translateX(${pos * slot + gap / 2}px)`;
          el.lastChild.textContent = item.v;
          el.firstChild.style.height = `${Math.max(4, (item.v / opt.max) * colMax)}px`;
          el.className = `bar${opt.cls(pos) || ''}`;
          if (fresh) requestAnimationFrame(() => { el.style.transition = ''; });
        });
        row.els.forEach((el, id) => { if (!seen.has(id)) el.style.display = 'none'; });
        // Empty slots (gaps, holes) show a short mark on the axis.
        const holes = [];
        items.forEach((item, pos) => { if (!item && opt.holes) holes.push(pos); });
        while (row.slots.length < holes.length) { const d = h('div', { class: 'slot' }); container.append(d); row.slots.push(d); }
        row.slots.forEach((d, k) => {
          d.hidden = k >= holes.length;
          if (k < holes.length) Object.assign(d.style, { left: `${holes[k] * slot + gap / 2}px`, width: `${slot - gap}px` });
        });
        // Pointer markers: labels that share a position are joined.
        const at = new Map();
        (opt.ptrs || []).forEach(([label, pos]) => {
          if (pos == null || pos < 0 || pos >= items.length) return;
          at.set(pos, at.has(pos) ? `${at.get(pos)},${label}` : String(label));
        });
        const list = [...at.entries()];
        while (row.ptrs.length < list.length) { const d = h('div', { class: 'ptr' }); container.append(d); row.ptrs.push(d); }
        row.ptrs.forEach((d, k) => {
          d.hidden = k >= list.length;
          if (k < list.length) {
            d.textContent = list[k][1];
            Object.assign(d.style, { left: `${list[k][0] * slot}px`, width: `${slot}px` });
          }
        });
      };
      return row;
    }
    const mainRow = makeRow(bars);

    const hlCls = (hl, key) => {
      if (hl.done && hl.done.includes(key)) return ' done';
      if (hl.swp && hl.swp.includes(key)) return ' swap';
      if (hl.cmp && hl.cmp.includes(key)) return ' cmp';
      if (hl.key && hl.key.includes(key)) return ' pivot';
      if (hl.out && hl.out.includes(key)) return ' out';
      return '';
    };
    const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

    /** Round nodes joined by edges; nodes are keyed so they glide to their new place. */
    function makeTree(box) {
      const NS = 'http://www.w3.org/2000/svg';
      const lines = document.createElementNS(NS, 'svg');
      lines.setAttribute('class', 'edges');
      let els = new Map();
      const t = {
        reset() { box.replaceChildren(lines); lines.innerHTML = ''; els = new Map(); },
        draw(nodes, edges, d) {
          const seen = new Set();
          nodes.forEach((nd) => {
            seen.add(nd.key);
            let el = els.get(nd.key);
            const fresh = !el;
            if (fresh) { el = h('div', { class: 'node' }); el.style.transition = 'none'; box.append(el); els.set(nd.key, el); }
            el.style.display = '';
            el.textContent = d >= 14 ? nd.v : '';
            el.title = String(nd.v);
            el.className = `node${nd.cls || ''}`;
            Object.assign(el.style, { width: `${d}px`, height: `${d}px`, fontSize: `${Math.max(8, Math.round(d * 0.42))}px`, transform: `translate(${nd.x - d / 2}px, ${nd.y - d / 2}px)` });
            if (fresh) requestAnimationFrame(() => { el.style.transition = ''; });
          });
          els.forEach((el, key) => { if (!seen.has(key)) el.style.display = 'none'; });
          lines.innerHTML = edges.map(([x1, y1, x2, y2, faint]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"${faint ? ' class="faint"' : ''}/>`).join('');
        },
      };
      t.reset();
      return t;
    }
    const levelsY = (levels, d, H) => {
      const top = d / 2 + 4;
      const step = levels > 1 ? Math.min(56, (H - d - 8) / (levels - 1)) : 0;
      return (lv) => top + lv * step;
    };

    function makePanel(p, box) {
      if (p.type === 'bars') {
        const row = makeRow(box);
        return { reset: row.reset, draw: (s, k) => { const hl = s.ah[k] || {}; row.draw((s.aux && s.aux[k]) || [], { max: auxMax[k], holes: true, ptrs: hl.ptrs, cls: (pos) => hlCls(hl, pos) }); } };
      }
      if (p.type === 'cells') {
        return {
          reset() { box.replaceChildren(); },
          draw(s, k) {
            const d = (s.aux && s.aux[k]) || [];
            const items = Array.isArray(d) ? d : d.items || [];
            const labels = Array.isArray(d) ? null : d.labels;
            const hl = s.ah[k] || {};
            const w = box.clientWidth || 600;
            const cw = Math.max(20, Math.min(46, Math.floor(w / Math.max(1, items.length)) - 4));
            box.style.setProperty('--cw', `${cw}px`);
            if (!items.length) { box.innerHTML = '<span class="ci">not created yet</span>'; return; }
            box.innerHTML = items.map((it, pos) => `<div class="cell${it ? '' : ' empty'}${hlCls(hl, pos)}"><span class="ci">${esc(labels ? labels[pos] : pos)}</span><span class="cv">${it ? esc(it.v) : ''}</span></div>`).join('');
          },
        };
      }
      if (p.type === 'groups') {
        return {
          reset() { box.replaceChildren(); },
          draw(s, k) {
            const groups = (s.aux && s.aux[k]) || [];
            const hl = s.ah[k] || {};
            box.classList.toggle('stack', !!p.stack);
            box.innerHTML = groups.map((g, gi) => `<div class="grp${hlCls(hl, `g${gi}`)}"><div class="chips">${(g.items || []).map((it) => `<span class="chip${hlCls(hl, it.id)}">${esc(it.v)}</span>`).join('')}</div><span class="glabel">${esc(g.label)}</span></div>`).join('');
          },
        };
      }
      if (p.type === 'beads') {
        return {
          reset() { box.replaceChildren(); },
          draw(s, k) {
            const d = (s.aux && s.aux[k]) || {};
            const counts = d.counts || [], rows = d.rows || 0;
            const hl = s.ah[k] || {};
            if (!rows || !counts.length) { box.innerHTML = ''; return; }
            const W = box.clientWidth || 600;
            const c = Math.max(4, Math.min(W / counts.length, 260 / rows, 18));
            const rr = Math.max(1.5, c * 0.36);
            const ox = (W - c * counts.length) / 2;
            let out = '';
            for (let row = 0; row < rows; row++) {
              const y = (row + 0.5) * c;
              if (row === d.row) out += `<rect class="rowhl" x="${ox}" y="${row * c}" width="${c * counts.length}" height="${c}" rx="3"/>`;
              counts.forEach((cnt, j) => {
                const bead = rows - 1 - row < cnt;
                const cls = bead ? `bead${hlCls(hl, j)}` : 'hole';
                out += `<circle class="${cls}" cx="${ox + (j + 0.5) * c}" cy="${y}" r="${bead ? rr : 1.2}"/>`;
              });
            }
            box.innerHTML = `<svg width="${W}" height="${c * rows}" aria-hidden="true">${out}</svg>`;
          },
        };
      }
      if (p.type === 'graph') {
        // data: { labels, pos: [[column, row, rows in column]], edges: [[u, v]], state: [0 new | 1 open | 2 done], ek: [edge class], cur }
        return {
          reset() { box.replaceChildren(); },
          draw(s, k) {
            const d = (s.aux && s.aux[k]) || {};
            const hl = s.ah[k] || {};
            const labels = d.labels || [], pos = d.pos || [], E = d.edges || [];
            if (!labels.length) { box.innerHTML = ''; return; }
            const W = box.clientWidth || 600;
            const cols = 1 + Math.max(...pos.map((q) => q[0]));
            const rows = Math.max(...pos.map((q) => q[2]));
            const dx = W / cols;
            const nd = Math.max(18, Math.min(34, dx * 0.42));
            const rowH = Math.max(nd + 16, Math.min(70, 300 / rows));
            const H = rowH * rows;
            const xy = pos.map(([c, j, cnt]) => [(c + 0.5) * dx, (j + 0.5 + (rows - cnt) / 2) * rowH]);
            const rad = nd / 2;
            const cut = (x, y, tx, ty, by) => { const l = Math.hypot(tx - x, ty - y) || 1; return [x + ((tx - x) * by) / l, y + ((ty - y) * by) / l]; };
            const ends = new Set(['', 'path', 'cmp', 'back', 'used']);
            let out = '<defs>' + [...ends].map((c) => `<marker id="ah-${c || 'n'}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path class="mk ${c}" d="M0,0L10,5L0,10z"/></marker>`).join('') + '</defs>';
            E.forEach(([u, v], ei) => {
              const [x1, y1] = xy[u], [x2, y2] = xy[v];
              const c = (d.ek && d.ek[ei]) || '';
              const span = pos[v][0] - pos[u][0];
              // Edges that skip a column or point back bend, so they don't run through other vertices.
              let cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
              if (span !== 1) {
                const l = Math.hypot(x2 - x1, y2 - y1) || 1, bend = Math.min(46, l * 0.22) * (span < 1 ? -1 : 1);
                cx += (-(y2 - y1) / l) * bend; cy += ((x2 - x1) / l) * bend;
              }
              const [sx, sy] = cut(x1, y1, cx, cy, rad);
              const [ex, ey] = cut(x2, y2, cx, cy, rad + 2);
              out += `<path class="ge ${c}" marker-end="url(#ah-${ends.has(c) && c ? c : 'n'})" d="M${sx},${sy} Q${cx},${cy} ${ex},${ey}"/>`;
            });
            labels.forEach((lab, v) => {
              const st = d.state ? d.state[v] : 0;
              const cls = hlCls(hl, v) || (st === 1 ? ' pivot' : st === 2 ? ' done' : '');
              const [x, y] = xy[v];
              out += `<g class="gn${cls}${d.cur === v ? ' cur' : ''}"><circle cx="${x}" cy="${y}" r="${rad}"/><text x="${x}" y="${y}" dy=".35em" text-anchor="middle" font-size="${Math.round(nd * 0.44)}">${esc(lab)}</text></g>`;
            });
            box.innerHTML = `<svg width="${W}" height="${H}" aria-hidden="true">${out}</svg>`;
          },
        };
      }
      if (p.type === 'list') {
        return {
          reset() { box.replaceChildren(); },
          draw(s) {
            box.innerHTML = '<span class="lend">head</span><span class="arrow">→</span>' + s.arr.map((it, pos) => `<span class="lnode${mainCls(s)(pos)}">${it ? esc(it.v) : ''}</span><span class="arrow">→</span>`).join('') + '<span class="lend">null</span>';
          },
        };
      }
      // Trees: 'heap' (array as a binary heap), 'bst' (explicit left/right links), 'forest' (Leonardo trees).
      const tree = makeTree(box);
      return {
        reset: tree.reset,
        draw(s, k) {
          const W = box.clientWidth || 600, H = box.clientHeight || 200;
          const d = (s.aux && s.aux[k]) || {};
          const nodes = [], edges = [];
          if (p.type === 'heap') {
            const fromMain = p.src === 'main';
            const items = fromMain ? s.arr : (Array.isArray(d) ? d : d.items || []);
            const size = !Array.isArray(d) && d.size != null ? d.size : items.length;
            const count = Math.max(1, fromMain ? items.length : (p.slots ? d.slots || items.length : items.length));
            const levels = Math.floor(Math.log2(count)) + 1;
            const nd = Math.max(10, Math.min(30, W / 2 ** (levels - 1) - 4));
            const Y = levelsY(levels, nd, H);
            const at = (i) => { const lv = Math.floor(Math.log2(i + 1)); return [((i + 1 - 2 ** lv) + 0.5) * W / 2 ** lv, Y(lv)]; };
            const hl = s.ah[k] || {};
            const cls = fromMain ? mainCls(s) : (pos) => hlCls(hl, pos);
            for (let i = 1; i < count; i++) {
              const [x1, y1] = at((i - 1) >> 1), [x2, y2] = at(i);
              edges.push([x1, y1, x2, y2, i >= size || !items[i] || !items[(i - 1) >> 1]]);
            }
            for (let i = 0; i < count; i++) {
              const it = items[i];
              if (!it) continue;
              const [x, y] = at(i);
              nodes.push({ key: p.keyBy === 'index' ? `i${i}` : it.id, v: it.v, x, y, cls: cls(i) + (i >= size ? ' gone' : '') });
            }
            tree.draw(nodes, edges, nd);
          } else if (p.type === 'bst') {
            const { root = -1, left = [], right = [] } = d;
            const order = [], depth = new Map();
            const walk = (pos, dep) => { if (pos < 0) return; walk(left[pos], dep + 1); depth.set(pos, dep); order.push(pos); walk(right[pos], dep + 1); };
            walk(root, 0);
            const levels = Math.max(1, ...[...depth.values()].map((x) => x + 1));
            const nd = Math.max(10, Math.min(28, W / Math.max(1, order.length) - 2));
            const Y = levelsY(levels, nd, H);
            const xy = new Map(order.map((pos, r) => [pos, [(r + 0.5) * W / order.length, Y(depth.get(pos))]]));
            const cls = mainCls(s), src = d.items || s.arr; // items: the tree's own values once the array is overwritten
            order.forEach((pos) => {
              [left[pos], right[pos]].forEach((c) => { if (c >= 0 && xy.has(c)) edges.push([...xy.get(pos), ...xy.get(c), false]); });
              nodes.push({ key: src[pos].id, v: src[pos].v, x: xy.get(pos)[0], y: xy.get(pos)[1], cls: cls(pos) });
            });
            tree.draw(nodes, edges, nd);
          } else if (p.type === 'forest') {
            const n = s.arr.length, slot = W / n;
            const LP = p.LP;
            const list = [];
            const add = (pos, order, dep, parent) => {
              list.push([pos, dep, parent]);
              if (order >= 2) { add(pos - 1 - LP[order - 2], order - 1, dep + 1, pos); add(pos - 1, order - 2, dep + 1, pos); }
            };
            (d.trees || []).forEach(([root, order]) => add(root, order, 0, -1));
            const levels = Math.max(1, ...list.map((x) => x[1] + 1));
            const nd = Math.max(10, Math.min(26, slot - 2));
            const Y = levelsY(levels, nd, H);
            const cls = mainCls(s);
            const xOf = (pos) => (pos + 0.5) * slot;
            list.forEach(([pos, dep, parent]) => {
              if (parent >= 0) { const pd = list.find((x) => x[0] === parent)[1]; edges.push([xOf(parent), Y(pd), xOf(pos), Y(dep), false]); }
              nodes.push({ key: s.arr[pos].id, v: s.arr[pos].v, x: xOf(pos), y: Y(dep), cls: cls(pos) });
            });
            tree.draw(nodes, edges, nd);
          }
        },
      };
    }
    const panels = PANELS.map((p, k) => makePanel(p, panelBoxes[k]));
    /** Classes for a position in the main array; views of the main array use the same colours as its bars. */
    function mainCls(s) {
      return (pos) => {
        if (s.done || s.sorted.has(pos)) return ' done';
        if (s.swp.includes(pos)) return ' swap';
        if (s.cmp.includes(pos)) return ' cmp';
        if (s.key.includes(pos)) return ' pivot';
        if (s.out.includes(pos) || (s.lo >= 0 && (pos < s.lo || pos > s.hi))) return ' out';
        return '';
      };
    }

    function render() {
      const s = steps[i];
      mainRow.draw(s.arr, {
        max: maxV,
        holes: true,
        ptrs: s.ptrs,
        cls: mainCls(s),
      });
      panels.forEach((panel, k) => panel.draw(s, k));
      caption.textContent = s.caption;
      lines.querySelectorAll('div').forEach((d) => d.classList.toggle('on', !!d.dataset.key && s.keys.includes(d.dataset.key)));
      vars.innerHTML = s.vars;
      counters.textContent = SPEC.counters.map((name, k) => `${name} ${s.c[k]}`).join(' · ');
      bars.setAttribute('aria-label', `Array: ${s.arr.map((x) => (x ? x.v : '_')).join(', ')}`);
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
      maxV = 1;
      auxMax = PANELS.map(() => 1);
      steps.forEach((s) => {
        s.arr.forEach((x) => { if (x && x.v > maxV) maxV = x.v; });
        (s.aux || []).forEach((row, k) => { if (PANELS[k].type === 'bars') row.forEach((x) => { if (x && x.v > auxMax[k]) auxMax[k] = x.v; }); });
      });
      // Rows of input values share the main scale; rows of counts ('own') use their own.
      auxMax = auxMax.map((m, k) => ((SPEC.auxScale || [])[k] === 'own' ? m : Math.max(m, maxV)));
      pillBtns.forEach((b, k) => {
        const on = Object.keys(PRESETS)[k] === preset;
        b.setAttribute('aria-checked', String(on));
        b.tabIndex = on ? 0 : -1;
      });
      mainRow.reset();
      panels.forEach((panel) => panel.reset());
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
    ro && panelBoxes.forEach((b) => ro.observe(b));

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
        shadow.replaceChildren(); delete host.__SmoothSort;
      },
    };
    host.__SmoothSort = api;
    return api;
  }

  function autoMount() {
    document.querySelectorAll('[data-smooth-sort]').forEach((el) => {
      if (el.__SmoothSort) return;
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

  window.SmoothSortViz = { mount, autoMount, trace };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoMount);
  else autoMount();
  // Chirpy / Turbo-style page swaps: mount widgets that appear later.
  document.addEventListener('turbo:load', autoMount);
})();
