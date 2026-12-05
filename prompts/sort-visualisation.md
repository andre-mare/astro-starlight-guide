# Prompt: add a step-by-step visualisation to a sort algorithm page

Copy everything below the line, replace the three placeholders, and paste it into Claude Code from the root of this repository.

- `{{ALGORITHM}}`: the display name, as in the page title (for example `Merge Sort`)
- `{{SLUG}}`: the page's file name without `.mdx` (for example `merge-sort`)
- `{{PASCAL}}`: the name in PascalCase, used for files and the global (for example `MergeSort`)

---

Add a step-by-step visualisation of {{ALGORITHM}} to `src/content/docs/sort algorithms/{{SLUG}}.mdx`. Use the Quick Sort visualisation as the reference implementation and keep its look, layout and behaviour identical. Only the algorithm, its trace and its explanations change.

## Reference files (read these first)

- `src/scripts/quick-sort-viz.js`: the standalone widget. Copy it as the starting point; don't write it from scratch.
- `src/components/QuickSortVisualizer.astro`: the Astro wrapper.
- `src/content/docs/sort algorithms/quicksort.mdx`: how the widget sits on the page.
- `src/content/docs/sort algorithms/{{SLUG}}.mdx`: the pseudo code in its "Source Code" section is what the trace must follow.
- If bars alone can't show how {{ALGORITHM}} works, also read "Structure views" below and the existing widget closest to it, for example `src/scripts/heap-sort-viz.js` for a tree or `src/scripts/counting-sort-viz.js` for count boxes. Those widgets share one structure (a `SPEC` object, a `recorder` and a panel system), so copy the closest one instead of `quick-sort-viz.js`.

Do not change `quick-sort-viz.js`, `QuickSortVisualizer.astro` or any other algorithm's widget.

## Files to create

### 1. `src/scripts/{{SLUG}}-viz.js`

A copy of `quick-sort-viz.js` adapted to {{ALGORITHM}}.

- **Standalone:** one IIFE with `'use strict'`, no imports, no build step, no dependencies. It must also work on the javanibble Jekyll site with just a `<div data-{{SLUG}}></div>` and a `<script>` tag.
- **Header comment:** update the title, the usage example (`<div data-{{SLUG}}></div>` and `<script src="/assets/js/{{SLUG}}-viz.js" defer></script>`), the list of data attributes, the `{{PASCAL}}Viz.mount(...)` example, and the line saying which code the trace follows.
- **Names to rename:**

  | Quick Sort | {{ALGORITHM}} |
  | --- | --- |
  | `[data-quick-sort]` | `[data-{{SLUG}}]` |
  | `host.__quickSort` (in `mount`, `destroy` and `autoMount`) | `host.__{{PASCAL}}` |
  | `window.QuickSortViz` | `window.{{PASCAL}}Viz` |
  | default title `'Quick Sort'` (twice in `mount`) | `'{{ALGORITHM}}'` |
  | code panel title `'QuickSort (pseudo code)'` | `'{{ALGORITHM}} (pseudo code)'` |
  | `lines.id = 'qs-lines'` | keep (it lives in the shadow root, so it can't clash) |

- **Public API, unchanged in shape:** `window.{{PASCAL}}Viz = { mount, autoMount, trace }`. `mount(host, opts)` returns `{ play, pause, go, setArray, destroy }` and is idempotent (a second call returns the existing instance). `autoMount()` runs on `DOMContentLoaded` (or at once if the document is already loaded) and on `turbo:load`.
- **Options:** `size`, `preset`, `theme` (`auto | light | dark`), `speed`, `autoplay`, `title`, `code`, and `array` (script only, to start from given values). `autoMount` reads them from `data-size`, `data-preset`, `data-theme`, `data-speed`, `data-autoplay`, `data-title` and `data-code`.

### 2. `src/components/{{PASCAL}}Visualizer.astro`

A copy of `QuickSortVisualizer.astro` with the same props and defaults (`size = 20`, `preset = 'shuffled'`, `speed = 1`, `autoplay = false`, `title = '{{ALGORITHM}}'`, `code = false`). It renders `<div class="not-content" data-{{SLUG}} data-size=… data-preset=… data-speed=… data-autoplay=… data-title=… data-code=…></div>` and imports `../scripts/{{SLUG}}-viz.js` in a `<script>` block. Update the comment at the top.

## How the widget is built (keep this structure)

The file has these parts, in this order:

1. **Constants:** `MIN_SIZE = 5`, `MAX_SIZE = 40`, and `PRESETS = { shuffled: 'shuffled', reversed: 'reversed', nearly: 'nearly sorted' }`.
2. **`shuffle(a)` and `generate(preset, n)`:** values 1..n. `reversed` is n..1. `nearly` is sorted with `max(1, round(n / 8))` random neighbour swaps. `shuffled` is a Fisher–Yates shuffle.
3. **`CODE`:** an array of `[key, line]` pairs, one per pseudo code line, copied exactly (indentation included) from the page's Pseudo Code tab. Blank lines are `['', '']`. Several lines may share a key when they always run together.
4. **`trace(values)`:** runs the algorithm once and returns the list of steps (see below).
5. **`CSS`:** one template string injected into the shadow root (see "Styles").
6. **`ICONS`, `h()` and `svg()`:** the inline SVG icons and the small element helper. Keep as is.
7. **`mount(host, opts)`:** attaches an open shadow root, builds the DOM, and wires up theme, rendering and behaviour.
8. **`autoMount()`** and the global export.

### The trace and the snapshot format

Each item in the array is `{ v, id }`. The `id` is the item's starting index and never changes, so a bar can slide to its new position when the value moves. `snap(o)` pushes a snapshot with these defaults, overridden by `o`:

| Field | Meaning |
| --- | --- |
| `arr` | a copy of the array of `{ v, id }` items at this step |
| `kind` | the step type: `start`, `compare`, `swap`, `done` and the algorithm's own kinds (Quick Sort also has `pivot`, `split`, `recurse` and `single`) |
| `keys` | the `CODE` keys to highlight on this step |
| `lo`, `hi` | the current range; bars outside it are dimmed. `-1` means no range |
| `pivot` | the value shown in orange, or `null` |
| `L`, `R` | the positions of the two pointer markers, or `-1` to hide them |
| `a`, `b` | the positions being compared (blue) or swapped/moved (red) |
| `sorted` | a copy of the `Set` of positions in their final place (green) |
| `comps`, `swaps` | the running counters |
| `caption` | the status line |

Rules:

- Follow the pseudo code on the page step by step, not a textbook variant. Record a snapshot for every comparison, every swap or write, and every structural step the pseudo code has, such as a pass, a merge, a gap change or a recursive call.
- The first snapshot is `kind: 'start'`, highlights the signature line and has the caption `sort N values`.
- The last snapshot is `kind: 'done'`, has `keys: []`, marks every position sorted, and has the caption `sorted · N comparisons · M swaps` (with the algorithm's own counter names).
- Every other snapshot highlights at least one key that exists in `CODE`. Don't use keys that aren't in `CODE`.
- Add positions to `sorted` as soon as the algorithm guarantees they're final, so the green grows during the run, not only at the end.
- Add or rename fields when the algorithm needs them (for example `gap`, `i`, `j` or a merge buffer), and render them in `render()`.

### Rendering

`render()` draws `steps[i]`:

- Bar width is `slot - gap`, where `slot = width / n` and `gap = min(8, slot * 0.3)`. Bars move with `transform: translateX(...)`. Column height is `max(4, v / n * colMax)`, where `colMax = height - 36 - 6`, so it assumes the values are 1..n. Scale against the largest value if the algorithm needs other values.
- Toggle the class `tight` on `.bars` when `slot < 18`, so values under narrow bars use a smaller font.
- Pick each bar's state class in this priority order: `done` (final step or in `sorted`), then `swap` or `cmp` (at `a` or `b`), then `pivot`, then `out` (outside `lo..hi`).
- Place the pointer markers under their bars and hide them when they're `-1`. When both point at the same bar, show one marker with both labels (`LR` in Quick Sort).
- Update the status line, the highlighted code lines, the variables in the code header, the counters, the `aria-label` of the bars (`Array: 3, 1, 2, …`), the step slider, the `i / total` counter, and the disabled state of back and forward.

## Layout (keep exactly as in Quick Sort)

The DOM inside the shadow root, from top to bottom:

```
.qs (container, tabindex -1)
├── .head                 title (.title) and one-line subtitle (.sub). Nothing else.
├── .stage
│   ├── .stagehead        NAME IN CAPITALS (left) · counters (right)
│   ├── .bars             .axis, one .bar (.col + .val) per item, pointer markers (.ptr)
│   ├── .caption          monospace status line, aria-live="polite"
│   └── .legend           one swatch per state used, plus "outside the current range"
├── .transport            play/pause, back, forward,
│                         .steprow ("step" label, step slider .scrub, "i / total" .count),
│                         speed menu (.speed: 0.5x, 1x, 2x, 4x), fullscreen
├── .settings             role="group", aria-label="Settings"
│   ├── .setting          "start" label + .pills radio group: shuffled / reversed / nearly sorted
│   └── label.setting.size "size" label + range 5–40 + <output> + shuffle (new values) button
├── .code                 code panel, closed by default (class "open" when shown)
│   ├── .codehead         Show Code / Hide Code button, .codetitle "{{ALGORITHM}} (pseudo code)", .vars
│   └── .lines            numbered pseudo code, role="region"
└── .sr                   screen-reader note: "Keyboard: Space plays or pauses, arrow keys step, Home and End jump."
```

Why this order: the header only names the widget, so nothing at the top looks like tabs. All the settings sit together below the play bar. The Show Code button is the top of the code panel, so the code opens directly below the button the reader tapped.

### Code panel

- The panel is always shown as a bar. Only `.lines` and `.vars` are hidden while it's closed (`.code:not(.open) .vars, .code:not(.open) .lines { display: none }`). The header gets a bottom border only when it's open.
- The button has `aria-pressed`, `aria-expanded` and `aria-controls` pointing at the lines. Its label is the code icon plus **Show Code** or **Hide Code**.
- When it opens outside fullscreen, scroll it into view on the next frame: `codePanel.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' })`. On a phone, this is what keeps the code from opening off screen.
- `.lines` scrolls sideways when a line is too long. In fullscreen the panel is capped at `40vh` and scrolls.
- `.vars` shows the live variables that matter for the algorithm (Quick Sort: `range lo–hi · left = L · right = R · pivot = X`, with the pivot in bold orange).

### Settings row

- The presets are a real radio group: `role="radiogroup"` with `aria-label="Starting order"`, and each button has `role="radio"` and `aria-checked`. Use a roving `tabindex` (0 on the selected button, -1 on the others). The arrow keys move the choice, reload, and keep focus on the new choice. That handler calls `stopPropagation()`, so the arrows don't also step the animation.
- Changing the preset, the size or pressing shuffle calls `load()`, which pauses, generates new values, re-runs `trace`, and rebuilds the bars.

## Styles

**Colours (final, do not change)**

| Element | Colour | Variable |
| --- | --- | --- |
| Pivot or key element | Orange `#fdae61` | `--pivot` |
| Comparing, sliders, buttons, pointer markers, code-line highlight | Blue `#2b83ba` | `--teal`, `--accent`, `--cmp` |
| Swapping or moving | Red `#d7191c` | `--swap` |
| Sorted / in final place | Green `#abdda4` | `--done` |
| Outside the current range | Normal bar colour at 35% opacity | `--bar` |

Use the same state colours in light and dark mode. Only the neutral variables (`--bg`, `--ink`, `--ink2`, `--line`, `--stage`, `--bar`, `--axis`, `--btn`) switch in dark mode, through `.qs[data-dark]`.

**Show Code button:** a 1.5px blue border, a light blue tint (`color-mix` of 14% accent), bold 13px text and a soft blue glow. When pressed it becomes solid blue with white text.

**Narrow widths:** `.qs` is a size container (`container-type: inline-size`), and one `@container (max-width: 520px)` block switches the layout based on the widget's own width, not the window's:

```css
@container (max-width:520px){
  .stage{padding:12px 10px 12px}
  .transport{gap:8px}
  .speed{margin-left:auto}
  .steprow{display:flex;order:9;flex-basis:100%;align-items:center;gap:10px}
  .steprow .label{display:inline}
  .pills{flex:1 1 auto}
  .pills button{flex:1 1 auto;padding:2px 6px}
  .setting{flex-basis:100%}
  .codetitle{display:none}
  .vars{flex-basis:100%}
}
```

The result on a phone:

- Play, back, forward, speed and fullscreen sit on one row.
- The step slider sits on its own row with its **step** label and counter, and **size** sits on its own row below it, so the two sliders line up and have the same width.
- On wide screens `.steprow` is `display: contents`, its label is hidden, and the step slider stretches inside the play bar as before. The pill buttons never wrap (`white-space: nowrap`).

## Behaviour (keep exactly as in Quick Sort)

- Shadow DOM for style isolation. Every element gets `box-sizing: border-box; min-width: 0`.
- **Theme:** follows `data-mode` (Chirpy), `data-theme` (Starlight), a `dark` class, or else the OS. A `MutationObserver` on `<html>` and a `prefers-color-scheme` listener keep it in sync. `data-theme="light|dark"` on the div forces a theme.
- **Keyboard:** on the widget, Space plays or pauses, ←/→ step, Home and End jump to the first and last step. The handler ignores the keys when a select or range input has focus (except Space), and ignores Space and Enter on buttons so they press the button instead.
- **Playback:** one step every `700 / speed` ms, starting after `250 / speed` ms. Pressing play on the last step restarts from 0. Back, forward and the step slider pause playback.
- **Reduced motion:** with `prefers-reduced-motion`, no transitions on the bars or pointers, playback starts at once, and scrolling is instant.
- **Autoplay:** when `autoplay` is set and reduced motion is off, an `IntersectionObserver` (threshold 0.4) starts playback once the widget scrolls into view.
- **Fullscreen:** on the host element. The stage grows to fill the screen, and the button switches between expand and shrink icons and labels. Hide the button when the Fullscreen API isn't there.
- **Resize:** a `ResizeObserver` on `.bars` re-renders when the width changes.
- **Cleanup:** `destroy()` pauses, disconnects the observers, removes the fullscreen listener, empties the shadow root and deletes `host.__{{PASCAL}}`.

## Structure views (when bars are not enough)

Bars are enough when the algorithm only compares and moves values inside the array, as in Quick Sort, Merge Sort or Insertion Sort. When the algorithm's idea lives in another structure, show that structure as well, kept in step with the bars:

| The algorithm works on | View | Existing examples |
| --- | --- | --- |
| The array read as a binary heap | `heap` with `src: 'main'`, above the bars | Heap Sort |
| A separate heap or priority queue | `heap` with its own items, above the bars | Priority Queue Sort |
| A tournament bracket | `heap` with `keyBy: 'index'`, above the bars | Tournament Sort |
| A binary search tree | `bst`, above the bars | Tree Sort |
| Several trees over the array | `forest`, above the bars | Smooth Sort |
| Count, digit or class arrays, a result array | `cells` below the bars | Counting, Radix, Flash, Dark, Pigeonhole Sort |
| Buckets or piles | `groups` below the bars | Bucket, Spread, Patience Sort |
| A bead frame | `beads`, above the bars | Bead Sort |
| Linked nodes | `list`, above the bars | Linked List Sort |
| A graph, with no values to size | `graph`, and hide the bars | Topological Sort |
| A temporary copy or a second array of values | `bars` (a second, smaller bar row) below the bars | Merge Sort, TimSort, Adaptive Merge Sort, Library Sort, Strand Sort |

Rules for every view:

- Pick the view the reader would draw on paper to explain the algorithm.
- Put a view of the main array (heap, tree, forest, linked list) **above** the bars. Put helper arrays and containers **below** them.
- Use the same five state colours in the view as on the bars. A node or box for main position `p` must have the same colour as bar `p`.
- Keep the view's final contents on the last step. Don't empty a panel after copying its values back, or the last step reads "not created yet".
- If the main array is overwritten while a view still reads from it (Tree Sort copying the list back), store the view's own items first (`data.items`), so the view keeps its own values.
- Don't copy another site's diagrams. Use them only to decide which structure to show.

### The shared structure

The widgets built this way have these parts in place of Quick Sort's constants and `trace`:

```js
const SPEC = {
  subtitle: 'One sentence about what the algorithm does.',
  counters: ['comparisons', 'swaps'],          // names of r.c[0] and r.c[1]
  legend: [['--pivot', 'current value'], ['--cmp', 'comparing'], ['--swap', 'written'], ['--done', 'sorted']],
  range: false,                                // true, or a label: adds the "outside the current range" swatch
  size: { min: 5, max: 40, def: 20 },
  base: (n) => [...],                          // optional: the values before the preset orders them (default 1..n)
  aux: [ /* panels, see below */ ],
  auxScale: ['own'],                           // optional: a 'bars' panel scaled to its own maximum
  // Optional, for input that isn't a list of numbers (see "Graphs"):
  bars: false, presets: { key: 'label', … }, generate: (preset, n) => values,
  presetLabel: 'start', presetAria: 'Starting order', sizeLabel: 'Number of bars', newLabel: 'New values',
};
const CODE = [[key, line], …];                 // as in Quick Sort
function trace(values) { const r = recorder(values); …; r.finish('sorted · …'); return r.steps; }
```

`recorder(values)` gives:

- `r.arr`: the main array of `{ v, id }` items. To write a value, create a new item with `r.item(v)`. A new id makes the bar appear in place instead of sliding. A `null` leaves a hole with a slot mark.
- `r.aux[k]`: the data of panel `k`.
- `r.sorted`: the set of final positions.
- `r.c`: the two counters.
- `r.snap(o)` records a step and `r.finish(caption)` records the final one.

Every `snap` copies `arr` and deep-copies `aux` (items with an `id` are shared, so they keep their identity). A step has these fields:

| Field | Meaning |
| --- | --- |
| `keys` | the `CODE` keys to highlight |
| `key`, `cmp`, `swp` | main positions in orange, blue and red |
| `out` | main positions dimmed |
| `lo`, `hi` | the current range; positions outside it are dimmed. `-1` means none |
| `ptrs` | pointer markers under the bars: `[['i', 3], ['j', 7]]` |
| `ah` | one highlight object per panel: `{ key, cmp, swp, done, out, ptrs }` |
| `vars` | the variables shown in the code header (HTML) |
| `caption` | the status line |

A state is chosen in this order: `done`, then `swap`, then `cmp`, then `pivot` (`key`), then `out`.

### Panel types

A panel is `{ type, label, place: 'above' }` (leave out `place` for below). A plain string is a `bars` panel with that label.

| Type | Data in `r.aux[k]` | Highlights in `ah[k]` by | Options |
| --- | --- | --- | --- |
| `bars` | an array of items (or `null` holes) | position | `auxScale` |
| `cells` | an array of items, or `{ items, labels }` to label the boxes (for example the value each count stands for). An empty array shows "not created yet" | position | |
| `groups` | `[{ label, items }]` | item id, or `'g' + index` for a whole container | `stack: true` stacks the chips like a pile |
| `heap` | `src: 'main'`: `{ size }` (nodes past `size` are faded). Otherwise an array of items, or `{ items, size }` | main positions with `src: 'main'`, otherwise index | `keyBy: 'index'` when the same value moves between nodes (brackets) |
| `bst` | `{ root, left, right, items? }`, links as main positions (`-1` for none) | as the bars | |
| `forest` | `{ trees: [[rootPosition, order], …] }` | as the bars | `LP`: the Leonardo numbers |
| `beads` | `{ counts, rows, row }`: beads per pole, frame height, the highlighted row from the top (`-1` for none) | pole | |
| `list` | nothing: it draws the main array as `head → … → null` | as the bars | |
| `graph` | see below | vertex index | |

Trees are drawn as round nodes keyed by item id (or index), so a node glides to its new place, with lines for edges (dashed for empty heap slots). Nodes hide their numbers when they're smaller than 14px.

### Graphs

A graph algorithm has no values to sort, so:

- Set `bars: false` and give the spec its own `presets` (Topological Sort: few edges, many edges, with a cycle), labels (`presetLabel: 'graph'`, `sizeLabel: 'Number of vertices'`, `newLabel: 'New graph'`) and `generate(preset, n)`. `generate` returns the vertex indexes with the graph attached as `values.graph`. `trace` must still work without it (from `setArray`), by making a graph itself.
- Lay the vertices out in columns, so every edge in a DAG points to the right. Sort each column by the average row of its parents to cut crossings. Letter the vertices in random order, so the loop order A, B, C … isn't the answer.
- The `graph` data is `{ labels, pos: [[column, row, rows in that column]], edges: [[u, v]], state: [0 | 1 | 2], ek: [edge class], cur }`. State 0 is plain, 1 orange and 2 green. Edge classes are `''`, `path` (orange, on the current path), `cmp` (blue, being checked), `back` (red dashed, closes a cycle) and `used` (green, already followed). `cur` gets a ring. Edges that skip a column or point backwards are drawn curved.
- Add `cells` panels for the loop order, the call stack or queue, and the result list.
- A run that finds a cycle ends on that edge with a `done` step whose caption says so.

### The Astro wrapper

The `preset` prop lists the spec's own preset keys, and its default is the first one. The `size` default is `SPEC.size.def`.

## What to adapt to {{ALGORITHM}}

1. **The trace.** Follow the pseudo code as described above.
2. **The highlighted states.** Map the algorithm's roles onto the five states above. For example, Merge Sort has no pivot, so use orange for the element being placed or leave it unused. Drop states the algorithm doesn't have, and keep the legend in sync with the states actually used.
3. **The pointer markers.** Replace L/R with the algorithm's own indices (such as `i`/`j`, `gap` or `lo`/`hi`), or remove them if there are none.
4. **The counters.** Keep `comparisons · swaps` when they make sense. Use the algorithm's natural measures otherwise, for example `comparisons · writes` for Merge Sort, Insertion Sort or Cycle Sort. Use the same names in the stage header, the final caption and the code header.
5. **The status captions.** Make them short, lowercase and specific, in the same style as Quick Sort: `left: 14 ≥ 11, stop`, `swap 14 and 3`, `sort the left part 0–8`, `sorted · 92 comparisons · 41 swaps`.
6. **The code panel.** Copy the pseudo code exactly from the page's "Source Code" section into `CODE`. Title the panel `{{ALGORITHM}} (pseudo code)` and show the variables that matter for this algorithm in `.vars`.
7. **The subtitle.** Write one sentence describing what the algorithm does.
8. **The presets.** Keep shuffled / reversed / nearly sorted with values 1..n. If the algorithm only works on special input (such as unique values, non-negative integers, a power-of-two length or three distinct values), make `generate` produce valid input, clamp or round the size slider to valid sizes, and mention the limit in the subtitle.
9. **The view.** Decide whether bars are enough or a structure view is needed (see "Structure views"). Limit the size where the view gets crowded, for example 31 for trees and 16 for a bracket.

## The page section

The visualiser gets its own section, `## Visualisation`, between the introduction and "The Mechanics". So the page reads: the introduction (shown as "Overview"), then Visualisation, then The Mechanics as the third heading, then Performance Characteristics. The section holds one sentence and the widget:

```mdx
import {{PASCAL}}Visualizer from '../../../components/{{PASCAL}}Visualizer.astro';

…the introduction…

## Visualisation

Each bar is one value: press play or step through to watch …

<{{PASCAL}}Visualizer />

## The Mechanics

The {{ALGORITHM}} algorithm can be defined as follows:

- …
```

- Put the import directly under the existing `@astrojs/starlight/components` import.
- The sentence says what the reader will see and how to use it. Start with what the picture is ("Each bar is one value", "The tree above the bars shows the same array as a max-heap"). Follow with "press play or step through to watch …" and the algorithm's own steps, naming the colours from the widget's legend in brackets, for example "compared (blue) and swapped (red)". It is one sentence, with no `<` or `{` (MDX would read them as code).
- The Mechanics explains how the algorithm works, in bullets. It doesn't mention the widget.
- Don't add a bullet list explaining the controls.
- Don't change the other sections of the page.

## Verify before reporting back

1. Run `node --check src/scripts/{{SLUG}}-viz.js`.
2. Load the script in Node with stub objects: `window = {}` and `document = { readyState: 'complete', querySelectorAll: () => [], addEventListener() {} }`. Run `trace` for every size from 5 to 40, with each preset, about 30 times each, and confirm all of the following:
   - The final array is sorted every time. For a graph, check the result instead: without a cycle, the list holds every vertex once and every edge points forward in it. With a cycle, the last caption reports it.
   - Every step except the final one highlights at least one key, and every key used exists in `CODE`.
   - The step count stays reasonable. Report the maximum. If it goes far over about 1,500 at size 40, say so and suggest a smaller default size.
3. Run `npx astro build` from the project root and confirm it builds without errors.
4. Check `npx astro dev status`, and start the dev server with `astro dev --background` if it isn't running.
5. Check the layout in headless Chrome (`/Applications/Google Chrome.app/Contents/MacOS/Google Chrome --headless=new --remote-debugging-port=…`, driven with Node's built-in `WebSocket` over the DevTools protocol). Keep screenshots and scripts in the scratchpad, not the repository. At 375×812 (mobile) in light and dark mode, and at 1280×900, confirm:
   - The header holds only the title and subtitle.
   - On mobile, play, back, forward, speed and fullscreen fit on one row, and the step and size sliders start at the same x position and have about the same width.
   - The pill buttons don't wrap, and the values under the bars don't run together.
   - Clicking **Show Code** opens the code directly below the button, and on mobile the code lines are inside the viewport after the click.
   - With a structure view: take screenshots mid-run and on the last step. The view matches the bars (same values, same colours for the same positions), nothing overlaps, and the last step still shows the finished structure.
6. Give me the link: `http://localhost:4321/astro-starlight-guide/sort-algorithms/{{SLUG}}/#visualisation`.

In your summary, say how the algorithm's roles map to the colours, and name any input limits you added.
