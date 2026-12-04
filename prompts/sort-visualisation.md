# Prompt: add a step-by-step visualisation to a sort algorithm page

Copy everything below the line, replace the three placeholders, and paste it into Claude Code from the root of this repository.

- `{{ALGORITHM}}`: the display name, as in the page title (for example `Merge Sort`)
- `{{SLUG}}`: the page's file name without `.mdx` (for example `merge-sort`)
- `{{PASCAL}}`: the name in PascalCase, used for files and the global (for example `MergeSort`)

---

Add a step-by-step visualisation of {{ALGORITHM}} to `src/content/docs/sort algorithms/{{SLUG}}.mdx`. Use the Quick Sort visualisation as the reference implementation and keep the look and behaviour identical. Only the algorithm and its explanations change.

## Reference files (read these first)

- `src/scripts/quick-sort-viz.js`: the standalone widget. Copy it as the starting point.
- `src/components/QuickSortVisualizer.astro`: the Astro wrapper.
- `src/content/docs/sort algorithms/quicksort.mdx`: how the section sits on the page.

## Files to create

1. `src/scripts/{{SLUG}}-viz.js`: a copy of `quick-sort-viz.js` adapted to {{ALGORITHM}}.
   - Auto-mount on `[data-{{SLUG}}]`, store the instance on `host.__{{PASCAL}}`, and expose `window.{{PASCAL}}Viz = { mount, autoMount, trace }`.
   - Keep the file standalone (no imports, no build step), so it can also be embedded on the javanibble Jekyll site with a `<div>` and a `<script>` tag. Update the header comment and usage example to match.
2. `src/components/{{PASCAL}}Visualizer.astro`: a copy of the Quick Sort wrapper with the same props (`size`, `preset`, `speed`, `autoplay`, `title`, `code`), rendering `<div class="not-content" data-{{SLUG}} …>` and importing the new script.

Do not change `quick-sort-viz.js` or any other algorithm's widget.

## What to keep exactly as in Quick Sort

**Layout**

- **Header:** the title, the preset buttons **shuffled / reversed / nearly sorted**, a one-line subtitle, the **Show Code / Hide Code** button, the **size** slider (5–40, default 20) and the shuffle button.
- **Stage:** the algorithm name in capitals at the top left and `comparisons N · swaps M` at the top right (rename the counters if they don't fit, see below). Below that, the bars with their values underneath, a monospace status line centred under the bars, and the legend.
- **Control bar:** play/pause, back, forward, the step slider with an `i / total` counter, a speed menu (0.5x, 1x, 2x, 4x) and fullscreen.
- **Code panel:** hidden by default and opened by **Show Code**. It shows the algorithm's pseudo code with line numbers and highlights the line or lines each step runs. Its header shows the live variables.

**Behaviour**

- Bars keep an `id` so they slide to their new position when values move.
- Shadow DOM for style isolation.
- Theme follows Starlight (`data-theme`), Chirpy (`data-mode`) or the OS.
- Keyboard: Space plays or pauses, the arrow keys step, Home and End jump.
- Respects `prefers-reduced-motion`.
- Optional `autoplay` when scrolled into view.
- Fullscreen on the widget.
- `ResizeObserver` re-renders when the width changes.

**Colours (final, do not change)**

| Element | Colour |
| --- | --- |
| Pivot or key element | Orange `#fdae61` |
| Comparing, sliders, buttons, pointer markers, code-line highlight | Blue `#2b83ba` |
| Swapping or moving | Red `#d7191c` |
| Sorted / in final place | Green `#abdda4` |
| Outside the current range | Normal bar colour at 35% opacity |

Use the same values in light and dark mode. The **Show Code** button keeps its highlighted style: a 1.5px blue border, a light blue tint, bold text and a soft blue glow. When pressed it becomes solid blue with white text.

## What to adapt to {{ALGORITHM}}

1. **The trace.** Write `trace(values)` so it follows the pseudo code in the page's "Algorithm (Pseudo Code)" section step by step, not a textbook variant. Record a snapshot for every comparison, swap or move, and every structural step the pseudo code has (a pass, a merge, a gap change, a recursive call).
2. **The highlighted states.** Map the algorithm's roles onto the five states above. For example, Merge Sort has no pivot, so use orange for the element being placed or leave it unused. Drop states the algorithm doesn't have, and keep the legend in sync with the states actually used.
3. **The pointer markers.** Replace L/R with the algorithm's own indices (such as `i`/`j`, `gap` or `lo`/`hi`), or remove them if there are none.
4. **The counters.** Keep `comparisons · swaps` when they make sense. Use the algorithm's natural measures otherwise, for example `comparisons · writes` for Merge Sort, Insertion Sort or Cycle Sort.
5. **The status captions.** Make them short, lowercase and specific, in the same style as Quick Sort: `left: 14 ≥ 11, stop`, `swap 14 and 3`, `sort the left part 0–8`, `sorted · 92 comparisons · 41 swaps`.
6. **The code panel.** Copy the pseudo code exactly from the page's "Algorithm (Pseudo Code)" section into `CODE`, with a key on each line. Every snapshot sets `keys`, and every step except the final one must highlight at least one existing line. Title the panel `{{ALGORITHM}} (pseudo code)` and show the variables that matter for this algorithm in its header.
7. **The subtitle.** Write one sentence describing what the algorithm does.
8. **The presets.** Keep shuffled / reversed / nearly sorted with values 1..n. If the algorithm only works on special input (such as unique values, non-negative integers, a power-of-two length or three distinct values), make the generator produce valid input and mention the limit in the subtitle.

## The page section

Add a `## Visualization` section as the **first** section of the page, before "Performance Characteristics":

```mdx
import {{PASCAL}}Visualizer from '../../../components/{{PASCAL}}Visualizer.astro';

## Visualization

One or two sentences: what the visualisation runs (the values 1 to 20, one step at a time) and the key idea to watch for in this algorithm.

<{{PASCAL}}Visualizer />
```

- Put the import directly under the existing `@astrojs/starlight/components` import.
- Don't add a bullet list explaining the controls.
- Don't add a Java Code section.
- Don't change the other sections of the page.

## Verify before reporting back

1. Run `node --check src/scripts/{{SLUG}}-viz.js`.
2. Load the script in Node with stub `window` and `document` objects. Then run `trace` for every size from 5 to 40, with each preset, about 30 times each, and confirm all of the following:
   - The final array is sorted every time.
   - Every step except the final one highlights at least one key that exists in `CODE`.
   - The step count stays reasonable. Report the maximum. If it goes far over about 1,500 at size 40, say so and suggest a smaller default size.
3. Run `npx astro build` from the project root and confirm it builds without errors.
4. Check `npx astro dev status`, and start the dev server with `astro dev --background` if it isn't running. Then give me the link: `http://localhost:4321/astro-starlight-guide/sort-algorithms/{{SLUG}}/#visualization`.

In your summary, say how the algorithm's roles map to the colours, and name any input limits you added.
