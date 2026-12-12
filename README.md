# Find Word From Shuffle Letters (Vietnamese Anagram Solver)

A lightweight, efficient JavaScript-based web application that solves Vietnamese anagrams. It takes a shuffled set of letters (including Vietnamese tone marks) and reconstructs them into valid Vietnamese words or phrases using an optimized backtracking algorithm.

Data was based on: [https://luom.tv/2015/11/01/danh-sach-am-tiet-tieng-viet-xep-theo-van/](https://luom.tv/2015/11/01/danh-sach-am-tiet-tieng-viet-xep-theo-van/)

## 🚀 Live Demo

[https://sieu.io.vn/github/find-word-from-shuffle-letters/](https://sieu.io.vn/github/find-word-from-shuffle-letters/)

---

## ✨ Features

* **Vietnamese Tone & Character Support:** Accurately handles complex Vietnamese characters and tone marks (e.g., `ố`, `á`, `đ`) using Unicode normalization (NFC).
* **Flexible Input Lengths:** Solves single-syllable words, multi-syllable compound words, or random phrase lengths based on user input.
* **High-Performance Algorithm:** Combines candidate filtering (via character frequency mapping) with backtracking/depth-first search (DFS) to prevent browser freezing, replacing sluggish $O(n!)$ permutation methods.
* **Smart Ranking:** Results are automatically sorted so that phrases with fewer spaces (more cohesive compound words) appear at the top.
* **Modern Dark Interface:** Responsive dark mode layout featuring an independent scrollbar for the result container to ensure optimal fitting across various devices.
* **Multi-language Support (VI/EN/JA):** Fully localized in Vietnamese, English, and Japanese with instant, reload-free switching, persistent user preferences (`localStorage`), and embedded translation dictionaries for maximum performance.

---

## 🛠️ How It Works

1. **Flattening Data:** The application flattens the multi-layered `data.json` structure (categorized by rhymes and tones) into a flat array of syllables.
2. **Frequency Mapping:** It counts the exact occurrence of each character from the user input, stripping dividers like `/`.
3. **Pruning & Filtering:** It filters out dictionary entries that cannot physically be formed by the input letters, drastically narrowing down the search space.
4. **Backtracking Search:** A recursive backtracking algorithm attempts to piece together the remaining letters into valid combinations.
5. **Permutation & Output:** It generates all possible arrangements of the valid words (e.g., matching both `cối đá` and `đá cối`) and displays them to the user.

---

## 📂 File Structure

```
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
git clone https://github.com/sieule/find-word-from-shuffle-letters.git
```
2. Open `index.html` in your browser via a local server (like Live Server in VS Code) to bypass CORS restrictions when fetching data.json.
3. Input your shuffled letters separated by slashes (e.g., ố/i/c/á/đ) and click the search button.

## 🤝 Contributing

Contributions are welcome! Feel free to submit a Pull Request or open an Issue.
1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### 🛠️ For Developers (How to add/edit translations)
To add a new language or modify existing text:
1. Open the `script.js` file.
2. Locate the `DEFAULT_TRANSLATIONS` object.
3. Add a new language key (e.g., `fr` for French) and provide the translations for all keys. 
   *Example:*
   ```javascript
   const DEFAULT_TRANSLATIONS = {
     vi: { /* ... */ },
     en: { /* ... */ },
     ja: { /* ... */ },
     // Add new language here:
     fr: {
       page_title: "...",
       // ... other keys
     }
   };
   ```

## 📝 License

This project is licensed under the terms of the MIT License. You are completely free to use, modify, and distribute it.
