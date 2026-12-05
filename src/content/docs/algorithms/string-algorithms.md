---
title: String Algorithm Index
description: Every string algorithm covered by the guide, grouped into pattern matching, suffix structures, palindromes and rotations, and string problems, with a short note on why each one matters.
---

Every string algorithm covered by this guide, grouped into four sections: finding a pattern in a text, the suffix structures behind fast substring queries, palindromes and rotations, and the classic string problems that teach a general technique.

## Pattern Matching

Finding one or more patterns inside a text, also known as string searching. Each algorithm avoids some of the work a naive search repeats.

| Algorithm | Why it matters |
| --- | --- |
| [Knuth–Morris–Pratt](/astro-starlight-guide/string-algorithms/knuth-morris-pratt/) | Uses a failure table so it never steps back in the text. O(n + m), and the classic string algorithm in every textbook. |
| [Rabin–Karp](/astro-starlight-guide/string-algorithms/rabin-karp/) | Compares rolling hashes instead of characters. O(n + m) on average, and a good lesson in spurious hits. |
| [Boyer–Moore–Horspool](/astro-starlight-guide/string-algorithms/boyer-moore-horspool/) | Compares from the end of the pattern and skips ahead with a bad-character table. Sublinear on average. |
| [Z-Algorithm](/astro-starlight-guide/string-algorithms/z-algorithm/) | Builds the Z-array of longest prefix matches in O(n + m), with a moving Z-box that reuses earlier work. |
| [Finite Automata Matching](/astro-starlight-guide/string-algorithms/finite-automata-matching/) | Builds a DFA for the pattern and scans the text in O(n). KMP is a compressed form of this automaton. |
| [Aho–Corasick](/astro-starlight-guide/string-algorithms/aho-corasick/) | Finds many patterns in one pass using a trie with failure links. Used in keyword filters and antivirus scanners. |

## Suffix Structures

A three-part series where each structure builds on the one before.

| Algorithm | Why it matters |
| --- | --- |
| [Suffix Array](/astro-starlight-guide/string-algorithms/suffix-array/) | The sorted list of all suffixes of a string, and the basis for fast substring queries. |
| [Kasai's Algorithm (LCP)](/astro-starlight-guide/string-algorithms/kasais-algorithm-lcp/) | Builds the LCP (longest common prefix) array from a suffix array in O(n). |
| [Longest Repeated Substring](/astro-starlight-guide/string-algorithms/longest-repeated-substring/) | The longest substring that occurs at least twice, read straight off the suffix array and the LCP array. |

## Palindromes & Rotations

Linear-time algorithms on palindromes and cyclic strings that are elegant but rarely explained well in Java.

| Algorithm | Why it matters |
| --- | --- |
| [Manacher's Algorithm](/astro-starlight-guide/string-algorithms/manachers-algorithm/) | Finds the longest palindromic substring in O(n), compared with O(n²) for expanding around each centre. |
| [Booth's Algorithm](/astro-starlight-guide/string-algorithms/booths-algorithm/) | Finds the lexicographically smallest rotation in O(n), which puts cyclic strings in a canonical form. |
| [Lyndon Factorization (Duval)](/astro-starlight-guide/string-algorithms/lyndon-factorization-duval/) | Splits a string into a non-increasing sequence of Lyndon words in O(n). |

## String Problems

String problems that are best known for the general technique they teach: sliding windows, dynamic programming, BFS and backtracking.

| Algorithm | Why it matters |
| --- | --- |
| [Longest Substring Without Repeats](/astro-starlight-guide/string-algorithms/longest-substring-without-repeats/) | The standard sliding-window problem, with a hash map of last-seen positions. |
| [Longest Common Substring](/astro-starlight-guide/string-algorithms/longest-common-substring/) | A clear example of a two-dimensional dynamic programming table. |
| [Word Ladder](/astro-starlight-guide/string-algorithms/word-ladder/) | The shortest chain of one-letter changes between two words, using BFS on an implicit graph. |
| [Permutations of a String](/astro-starlight-guide/string-algorithms/permutations-of-a-string/) | Backtracking by swapping and fixing one position at a time. |
| [All Subsequences](/astro-starlight-guide/string-algorithms/all-subsequences/) | Recursion that generates all 2ⁿ subsequences by including or excluding each character. |
| [Letter Combinations of a Phone Number](/astro-starlight-guide/string-algorithms/letter-combinations-of-a-phone-number/) | Backtracking over the letters of a phone keypad, building the combinations one digit at a time. |
