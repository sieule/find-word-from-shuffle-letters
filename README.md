# Find Word From Shuffle Letters (Vietnamese Anagram Solver)

A lightweight, efficient JavaScript-based web application that solves Vietnamese anagrams. It takes a shuffled set of letters (including Vietnamese tone marks) and reconstructs them into valid Vietnamese words or phrases using an optimized backtracking algorithm.

Data was based on: [https://luom.tv/2015/11/01/danh-sach-am-tiet-tieng-viet-xep-theo-van/](https://luom.tv/2015/11/01/danh-sach-am-tiet-tieng-viet-xep-theo-van/)

## 🚀 Live Demo
[https://xn--msiu-goa8b.vn/github/findwordfromshuffleletters01/](https://xn--msiu-goa8b.vn/github/findwordfromshuffleletters01/)
---

## ✨ Features

* **Vietnamese Tone & Character Support:** Accurately handles complex Vietnamese characters and tone marks (e.g., `ố`, `á`, `đ`) using Unicode normalization (NFC).
* **Flexible Input Lengths:** Solves single-syllable words, multi-syllable compound words, or random phrase lengths based on user input.
* **High-Performance Algorithm:** Combines candidate filtering (via character frequency mapping) with backtracking/depth-first search (DFS) to prevent browser freezing, replacing sluggish $O(n!)$ permutation methods.
* **Smart Ranking:** Results are automatically sorted so that phrases with fewer spaces (more cohesive compound words) appear at the top.
* **Modern Dark Interface:** Responsive dark mode layout featuring an independent scrollbar for the result container to ensure optimal fitting across various devices.

---

## 🛠️ How It Works

1. **Flattening Data:** The application flattens the multi-layered `data.json` structure (categorized by rhymes and tones) into a flat array of syllables.
2. **Frequency Mapping:** It counts the exact occurrence of each character from the user input, stripping dividers like `/`.
3. **Pruning & Filtering:** It filters out dictionary entries that cannot physically be formed by the input letters, drastically narrowing down the search space.
4. **Backtracking Search:** A recursive backtracking algorithm attempts to piece together the remaining letters into valid combinations.
5. **Permutation & Output:** It generates all possible arrangements of the valid words (e.g., matching both `cối đá` and `đá cối`) and displays them to the user.

---

## 📂 File Structure

```text
findwordfromshuffleletters01/
├── index.html        # The user interface
├── style.css         # Modern dark mode styles and scrollbar layout
├── script.js         # Core logic and optimization algorithm
├── data.json         # Vietnamese syllable dictionary grouped by rhymes/tones
└── README.md         # Project documentation
```

## ⚙️ Installation & Usage

1. Clone this repository to your local machine:
```bash
git clone [https://github.com/lemasieu.github.io/findwordfromshuffleletters01.git](https://github.com/lemasieu.github.io/findwordfromshuffleletters01.git)
```
2. Open `index.html` in your browser via a local server (like Live Server in VS Code) to bypass CORS restrictions when fetching data.json.
3. Input your shuffled letters separated by slashes (e.g., ố/i/c/á/đ) and click the search button.

## 📝 License

This project is licensed under the terms of the MIT License. You are completely free to use, modify, and distribute it.
Created by Gemini with my idea.
