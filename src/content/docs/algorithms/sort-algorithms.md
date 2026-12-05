---
title: Sort Algorithm Index
description: Every sorting algorithm covered by the guide, grouped into five tiers, from the essentials every developer should know to the ones that exist only as jokes.
---

Every sorting algorithm covered by this guide, grouped into five tiers, from the essentials every developer should know to the ones that exist only as jokes.

## Tier 1: The Essentials

The sorts taught in every computer science course and asked about in every interview.

| Algorithm | Why it matters |
| --- | --- |
| [Quick Sort](/astro-starlight-guide/sort-algorithms/quicksort/) | The standard divide-and-conquer sort, and the basis of most library sorts. |
| [Merge Sort](/astro-starlight-guide/sort-algorithms/merge-sort/) | A stable O(n log n) sort that shows recursion and divide-and-conquer clearly. Variants: recursive, no extra space, concurrent. |
| [Heap Sort](/astro-starlight-guide/sort-algorithms/heap-sort/) | An in-place O(n log n) sort that also teaches the heap data structure. |
| [Insertion Sort](/astro-starlight-guide/sort-algorithms/insertion-sort/) | The best choice for small or nearly sorted inputs, and used inside hybrid sorts. |
| [Bubble Sort](/astro-starlight-guide/sort-algorithms/bubble-sort/) | The classic first sorting algorithm. Variant: recursive. |
| [Selection Sort](/astro-starlight-guide/sort-algorithms/selection-sort/) | The other basic O(n²) sort. Variant: recursive. |

## Tier 2: Important in Practice or Theory

The sorts behind standard libraries, the linear-time sorts that avoid comparisons, and one graph algorithm that every build system relies on.

| Algorithm | Why it matters |
| --- | --- |
| [TimSort](/astro-starlight-guide/sort-algorithms/timsort/) | The sort behind Java's Arrays.sort(Object[]) and Python's built-in sort. |
| [Dual-Pivot QuickSort](/astro-starlight-guide/sort-algorithms/dual-pivot-quicksort/) | The sort behind Java's Arrays.sort() for primitive types. |
| [Introsort](/astro-starlight-guide/sort-algorithms/introsort/) | Introspective sort, the algorithm behind C++ std::sort. |
| [Counting Sort](/astro-starlight-guide/sort-algorithms/counting-sort/) | The main non-comparison sort, with linear time. |
| [Radix Sort](/astro-starlight-guide/sort-algorithms/radix-sort/) | Digit-by-digit sorting built on counting sort. |
| [Bucket Sort](/astro-starlight-guide/sort-algorithms/bucket-sort/) | Distribution sorting for uniformly spread data. |
| [Shell Sort](/astro-starlight-guide/sort-algorithms/shell-sort/) | A historically important improvement on insertion sort, using gap sequences. |
| [Topological Sort](/astro-starlight-guide/sort-algorithms/topological-sort/) | A graph algorithm rather than an array sort, but essential for dependency resolution and build systems. |

## Tier 3: Well Known, More Specialised

Variations on the basic sorts, sorts built on other data structures, and sorts designed for parallel hardware.

| Algorithm | Why it matters |
| --- | --- |
| [Dutch National Flag Sort](/astro-starlight-guide/sort-algorithms/dutch-national-flag-sort/) | Dijkstra's 3-way partition, and a common interview problem. |
| [Tree Sort](/astro-starlight-guide/sort-algorithms/tree-sort/) | Sorting by inserting into a binary search tree. |
| [Priority Queue Sort](/astro-starlight-guide/sort-algorithms/priority-queue-sort/) | Heap sort written with Java's PriorityQueue. |
| [Binary Insertion Sort](/astro-starlight-guide/sort-algorithms/binary-insertion-sort/) | Insertion sort that uses binary search to find each position. |
| [Cocktail Shaker Sort](/astro-starlight-guide/sort-algorithms/cocktail-shaker-sort/) | Bubble sort that passes in both directions. |
| [Comb Sort](/astro-starlight-guide/sort-algorithms/comb-sort/) | Bubble sort with shrinking gaps. |
| [Cycle Sort](/astro-starlight-guide/sort-algorithms/cycle-sort/) | Makes the minimum possible number of writes. |
| [Pigeonhole Sort](/astro-starlight-guide/sort-algorithms/pigeonhole-sort/) | Similar to counting sort, for small key ranges. |
| [Bitonic Sort](/astro-starlight-guide/sort-algorithms/bitonic-sort/) | A parallel sorting network used on GPUs and in hardware. |
| [Odd-Even Sort](/astro-starlight-guide/sort-algorithms/odd-even-sort/) | Brick sort, a parallel-friendly sort. |
| [Pancake Sort](/astro-starlight-guide/sort-algorithms/pancake-sort/) | A famous puzzle, and the subject of Bill Gates' only research paper. |
| [Patience Sort](/astro-starlight-guide/sort-algorithms/patience-sort/) | Important for its link to the longest increasing subsequence problem. |
| [Smooth Sort](/astro-starlight-guide/sort-algorithms/smooth-sort/) | Dijkstra's adaptive variant of heap sort. |
| [Gnome Sort](/astro-starlight-guide/sort-algorithms/gnome-sort/) | A simple teaching variant of insertion sort. |
| [Tournament Sort](/astro-starlight-guide/sort-algorithms/tournament-sort/) | Sorting with a winner tree, used in external sorting. |
| [Wiggle Sort](/astro-starlight-guide/sort-algorithms/wiggle-sort/) | An interview problem that produces alternating high and low values rather than a true sorted order. |
| [Wave Sort](/astro-starlight-guide/sort-algorithms/wave-sort/) | An interview problem that produces alternating high and low values rather than a true sorted order. |

## Tier 4: Niche or Rarely Taught

Hybrids, curiosities and exercises that are worth knowing about but rarely used.

| Algorithm | Why it matters |
| --- | --- |
| [Spread Sort](/astro-starlight-guide/sort-algorithms/spread-sort/) | A hybrid radix sort used in Boost.Sort. |
| [Flash Sort](/astro-starlight-guide/sort-algorithms/flash-sort/) | Distribution sorting by classifying elements into buckets. |
| [Library Sort](/astro-starlight-guide/sort-algorithms/library-sort/) | Gapped insertion sort. |
| [Strand Sort](/astro-starlight-guide/sort-algorithms/strand-sort/) | Pulls out sorted sublists and merges them. |
| [Adaptive Merge Sort](/astro-starlight-guide/sort-algorithms/adaptive-merge-sort/) | Merge sort that adapts to existing runs in the data. |
| [Exchange Sort](/astro-starlight-guide/sort-algorithms/exchange-sort/) | A simple compare-and-swap sort, often confused with bubble sort. |
| [Circle Sort](/astro-starlight-guide/sort-algorithms/circle-sort/) | Recursively swaps elements in a circle pattern. |
| [Bead Sort](/astro-starlight-guide/sort-algorithms/bead-sort/) | Gravity sort, interesting as a physical model. |
| [Linked List Sort](/astro-starlight-guide/sort-algorithms/linked-list-sort/) | Applies sorting techniques to a linked list; more an exercise than a separate algorithm. |
| [Swap Sort](/astro-starlight-guide/sort-algorithms/swap-sort/) | Places each element by counting smaller values, and only works on unique values. |
| [Dark Sort](/astro-starlight-guide/sort-algorithms/dark-sort/) | The version in TheAlgorithms/Java is essentially counting sort under another name. |

## Tier 5: Jokes and What Not to Do

Sorts that exist to make a point, usually about how not to sort.

| Algorithm | Why it matters |
| --- | --- |
| [Bogosort](/astro-starlight-guide/sort-algorithms/bogosort/) | Shuffles until the array is sorted. The best-known joke sort. |
| [Stooge Sort](/astro-starlight-guide/sort-algorithms/stooge-sort/) | A famously inefficient recursive sort. |
| [Slowsort](/astro-starlight-guide/sort-algorithms/slowsort/) | Built on purpose to be as slow as possible ("multiply and surrender"). |
