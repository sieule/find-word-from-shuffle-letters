/* =========================================================
 * find-word-from-shuffle-letters - i18n (vi/en/ja)
 * Từ điển mặc định được nhúng trực tiếp (không cần lang.json)
 * ========================================================= */

const MAX_LETTERS = 15;

/* ---------- TỪ ĐIỂN MẶC ĐỊNH (thay cho lang.json) ---------- */
const DEFAULT_TRANSLATIONS = {
  vi: {
    page_title: "Tìm từ",
    heading: "Tìm từ từ thứ tự đã trộn",
    lang_label: "Ngôn ngữ",
    button_home: "Về trang chủ",
    placeholder_input: "Nhập các chữ cái của từ, ví dụ: ã/ê/M/S/u/i",
    button_find: "Tìm từ",
    result_placeholder: "Kết quả sẽ hiển thị tại đây...",
    status_processing: "Đang xử lý...",
    error_empty: "Vui lòng nhập ký tự.",
    error_too_long: "⚠️ Hệ thống chỉ hỗ trợ tối đa {n} chữ cái để đảm bảo hiệu năng. Vui lòng giảm bớt ký tự!",
    error_no_result: "Không tìm thấy từ nào."
  },
  en: {
    page_title: "Word Finder",
    heading: "Find Words from Shuffled Letters",
    lang_label: "Language",
    button_home: "Back to Home",
    placeholder_input: "Enter letters, e.g. ã/ê/M/S/u/i",
    button_find: "Find Words",
    result_placeholder: "Results will appear here...",
    status_processing: "Processing...",
    error_empty: "Please enter some letters.",
    error_too_long: "⚠️ The system supports up to {n} letters to ensure performance. Please reduce the number of characters!",
    error_no_result: "No words found."
  },
  ja: {
    page_title: "単語検索",
    heading: "シャッフルされた文字から単語を探す",
    lang_label: "言語",
    button_home: "ホームに戻る",
    placeholder_input: "文字を入力してください。例: ã/ê/M/S/u/i",
    button_find: "単語を探す",
    result_placeholder: "結果がここに表示されます...",
    status_processing: "処理中...",
    error_empty: "文字を入力してください。",
    error_too_long: "⚠️ パフォーマンスのため、最大{n}文字までサポートしています。文字を減らしてください！",
    error_no_result: "単語が見つかりませんでした。"
  }
};

/* ---------- STATE ---------- */
let translations = {};
let currentLang = localStorage.getItem('lang') || 'vi';

/* Trạng thái hiển thị kết quả */
let resultState = 'initial'; // 'initial'|'processing'|'empty'|'tooLong'|'noResult'|'results'
let resultData  = null;      // mảng từ khi state = 'results'

/* ====================== i18n ====================== */

function t(key, params = {}) {
    if (!translations[currentLang]) return key;
    let str = translations[currentLang][key];
    if (str == null) return key;
    return str.replace(/\{(\w+)\}/g, (_, k) => (params[k] != null ? params[k] : `{${k}}`));
}

function loadLang() {
    translations = JSON.parse(JSON.stringify(DEFAULT_TRANSLATIONS));
    if (!translations[currentLang]) currentLang = 'vi';
}

/* Render khung kết quả dựa trên state + ngôn ngữ hiện tại */
function renderResult() {
    const el = document.getElementById('result');
    if (!el) return;

    // Gắn data-state để CSS phân biệt trạng thái
    el.dataset.state = resultState;

    switch (resultState) {
        case 'initial':
            el.textContent = t('result_placeholder');
            break;
        case 'processing':
            el.textContent = t('status_processing');
            break;
        case 'empty':
            el.textContent = t('error_empty');
            break;
        case 'tooLong':
            el.textContent = t('error_too_long', { n: MAX_LETTERS });
            break;
        case 'noResult':
            el.textContent = t('error_no_result');
            break;
        case 'results': {
            el.innerHTML = '';
            const frag = document.createDocumentFragment();
            (resultData || []).forEach(w => {
                const div = document.createElement('div');
                div.className = 'result-item';
                div.textContent = w;
                frag.appendChild(div);
            });
            el.appendChild(frag);
            break;
        }
    }
}

function applyLanguage(lang) {
    if (!translations[lang]) lang = 'vi';
    currentLang = lang;
    localStorage.setItem('lang', lang);
    document.documentElement.lang = lang;

    document.title = t('page_title');

    document.querySelectorAll('[data-i18n]').forEach(el => {
        el.textContent = t(el.getAttribute('data-i18n'));
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
    });

    const sel = document.getElementById('langSelect');
    if (sel) sel.value = lang;

    renderResult();
}

/* ====================== LOGIC GỐC ====================== */

async function loadDictionary() {
    try {
        const response = await fetch('data.json');
        const data = await response.json();
        const allSyllables = new Set();
        for (const rhymeKey in data) {
            const toneGroups = data[rhymeKey];
            for (const toneKey in toneGroups) {
                if (Array.isArray(toneGroups[toneKey])) {
                    toneGroups[toneKey].forEach(word => {
                        allSyllables.add(word.toLowerCase().trim());
                    });
                }
            }
        }
        return Array.from(allSyllables);
    } catch (error) {
        console.error("Lỗi khi tải data.json:", error);
        return [];
    }
}

function getCharFrequency(str) {
    const freq = {};
    const cleanStr = str.normalize('NFC').replace(/[\s\/]/g, '').toLowerCase();
    for (const char of cleanStr) {
        freq[char] = (freq[char] || 0) + 1;
    }
    return freq;
}

function canFormWord(wordFreq, availableFreq) {
    for (const char in wordFreq) {
        if (!availableFreq[char] || availableFreq[char] < wordFreq[char]) return false;
    }
    return true;
}

function subtractFrequency(availableFreq, wordFreq) {
    const newFreq = { ...availableFreq };
    for (const char in wordFreq) {
        newFreq[char] -= wordFreq[char];
        if (newFreq[char] === 0) delete newFreq[char];
    }
    return newFreq;
}

function getPermutations(arr) {
    if (arr.length <= 1) return [arr];
    const perms = [];
    for (let i = 0; i < arr.length; i++) {
        const rest = [...arr.slice(0, i), ...arr.slice(i + 1)];
        for (const p of getPermutations(rest)) {
            perms.push([arr[i], ...p]);
        }
    }
    return perms;
}

async function findWords() {
    const inputRaw = document.getElementById('inputField').value;

    if (!inputRaw.trim()) {
        resultState = 'empty';
        renderResult();
        return;
    }

    const cleanInput = inputRaw.normalize('NFC').replace(/[\s\/]/g, '');
    if (cleanInput.length > MAX_LETTERS) {
        resultState = 'tooLong';
        renderResult();
        return;
    }

    resultState = 'processing';
    renderResult();

    const dictionary = await loadDictionary();

    const inputFreq = getCharFrequency(inputRaw);
    const inputTotalLen = Object.values(inputFreq).reduce((sum, val) => sum + val, 0);

    // BƯỚC 1: Lọc ứng viên
    const validCandidates = [];
    for (const word of dictionary) {
        const wordFreq = getCharFrequency(word);
        if (canFormWord(wordFreq, inputFreq)) {
            validCandidates.push({
                word: word,
                freq: wordFreq,
                len: word.normalize('NFC').length
            });
        }
    }

    // BƯỚC 2: Backtracking
    const validCombinations = [];
    function backtrack(remainingFreq, currentCombo, remainingLen, startIndex) {
        if (remainingLen === 0) {
            if (Object.keys(remainingFreq).length === 0) {
                validCombinations.push([...currentCombo]);
            }
            return;
        }
        for (let i = startIndex; i < validCandidates.length; i++) {
            const candidate = validCandidates[i];
            if (candidate.len <= remainingLen && canFormWord(candidate.freq, remainingFreq)) {
                currentCombo.push(candidate.word);
                backtrack(
                    subtractFrequency(remainingFreq, candidate.freq),
                    currentCombo,
                    remainingLen - candidate.len,
                    i
                );
                currentCombo.pop();
            }
        }
    }
    backtrack(inputFreq, [], inputTotalLen, 0);

    // BƯỚC 3: Sinh hoán vị + sắp xếp ưu tiên
    const finalResults = new Set();
    validCombinations.forEach(combo => {
        const perms = getPermutations(combo);
        perms.forEach(p => finalResults.add(p.join(' ')));
    });

    const sortedResults = Array.from(finalResults).sort((a, b) => {
        const spacesInA = (a.match(/ /g) || []).length;
        const spacesInB = (b.match(/ /g) || []).length;
        if (spacesInA !== spacesInB) return spacesInA - spacesInB;
        return a.localeCompare(b, 'vi');
    });

    if (sortedResults.length > 0) {
        resultState = 'results';
        resultData = sortedResults;
    } else {
        resultState = 'noResult';
        resultData = null;
    }
    renderResult();
}

/* ====================== KHỞI TẠO ====================== */

function init() {
    loadLang(); // đồng bộ, không cần await

    document.getElementById('findButton').addEventListener('click', findWords);
    document.getElementById('langSelect')
        .addEventListener('change', e => applyLanguage(e.target.value));

    // Enter trong ô input cũng tìm
    document.getElementById('inputField').addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); findWords(); }
    });

    applyLanguage(currentLang);
}

init();