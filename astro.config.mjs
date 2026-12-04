// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// https://astro.build/config
export default defineConfig({
	site: 'https://andre-mare.github.io',
	base: '/astro-starlight-guide',
	integrations: [
		starlight({
			title: 'My Docs',
			social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/withastro/starlight' }],
			sidebar: [
				{
					label: 'Guides',
					items: [
						// Each item here is one entry in the navigation menu.
						{ label: 'Example Guide', slug: 'guides/example' },
					],
				},
				{
					label: 'Sort Algorithms',
					items: [
						{ label: 'Overview', slug: 'sort-algorithms' },
						{ label: 'Quick Sort', slug: 'sort-algorithms/quicksort' },
						{ label: 'Merge Sort', slug: 'sort-algorithms/merge-sort' },
						{ label: 'Heap Sort', slug: 'sort-algorithms/heap-sort' },
						{ label: 'Insertion Sort', slug: 'sort-algorithms/insertion-sort' },
						{ label: 'Bubble Sort', slug: 'sort-algorithms/bubble-sort' },
						{ label: 'Selection Sort', slug: 'sort-algorithms/selection-sort' },
						{ label: 'TimSort', slug: 'sort-algorithms/timsort' },
						{ label: 'Dual-Pivot QuickSort', slug: 'sort-algorithms/dual-pivot-quicksort' },
						{ label: 'Introsort', slug: 'sort-algorithms/introsort' },
						{ label: 'Counting Sort', slug: 'sort-algorithms/counting-sort' },
						{ label: 'Radix Sort', slug: 'sort-algorithms/radix-sort' },
						{ label: 'Bucket Sort', slug: 'sort-algorithms/bucket-sort' },
						{ label: 'Shell Sort', slug: 'sort-algorithms/shell-sort' },
						{ label: 'Topological Sort', slug: 'sort-algorithms/topological-sort' },
						{ label: 'Dutch National Flag Sort', slug: 'sort-algorithms/dutch-national-flag-sort' },
						{ label: 'Tree Sort', slug: 'sort-algorithms/tree-sort' },
						{ label: 'Priority Queue Sort', slug: 'sort-algorithms/priority-queue-sort' },
						{ label: 'Binary Insertion Sort', slug: 'sort-algorithms/binary-insertion-sort' },
						{ label: 'Cocktail Shaker Sort', slug: 'sort-algorithms/cocktail-shaker-sort' },
						{ label: 'Comb Sort', slug: 'sort-algorithms/comb-sort' },
						{ label: 'Cycle Sort', slug: 'sort-algorithms/cycle-sort' },
						{ label: 'Pigeonhole Sort', slug: 'sort-algorithms/pigeonhole-sort' },
						{ label: 'Bitonic Sort', slug: 'sort-algorithms/bitonic-sort' },
						{ label: 'Odd-Even Sort', slug: 'sort-algorithms/odd-even-sort' },
						{ label: 'Pancake Sort', slug: 'sort-algorithms/pancake-sort' },
						{ label: 'Patience Sort', slug: 'sort-algorithms/patience-sort' },
						{ label: 'Smooth Sort', slug: 'sort-algorithms/smooth-sort' },
						{ label: 'Gnome Sort', slug: 'sort-algorithms/gnome-sort' },
						{ label: 'Tournament Sort', slug: 'sort-algorithms/tournament-sort' },
						{ label: 'Wiggle Sort', slug: 'sort-algorithms/wiggle-sort' },
						{ label: 'Wave Sort', slug: 'sort-algorithms/wave-sort' },
						{ label: 'Spread Sort', slug: 'sort-algorithms/spread-sort' },
						{ label: 'Flash Sort', slug: 'sort-algorithms/flash-sort' },
						{ label: 'Library Sort', slug: 'sort-algorithms/library-sort' },
						{ label: 'Strand Sort', slug: 'sort-algorithms/strand-sort' },
						{ label: 'Adaptive Merge Sort', slug: 'sort-algorithms/adaptive-merge-sort' },
						{ label: 'Exchange Sort', slug: 'sort-algorithms/exchange-sort' },
						{ label: 'Circle Sort', slug: 'sort-algorithms/circle-sort' },
						{ label: 'Bead Sort', slug: 'sort-algorithms/bead-sort' },
						{ label: 'Linked List Sort', slug: 'sort-algorithms/linked-list-sort' },
						{ label: 'Swap Sort', slug: 'sort-algorithms/swap-sort' },
						{ label: 'Dark Sort', slug: 'sort-algorithms/dark-sort' },
						{ label: 'Bogosort', slug: 'sort-algorithms/bogosort' },
						{ label: 'Stooge Sort', slug: 'sort-algorithms/stooge-sort' },
						{ label: 'Slowsort', slug: 'sort-algorithms/slowsort' },
					],
				},
				{
					label: 'Reference',
					items: [{ autogenerate: { directory: 'reference' } }],
				},
			],
		}),
	],
});
