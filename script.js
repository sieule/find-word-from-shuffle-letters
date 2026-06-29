// 1. Tải và làm phẳng (flatten) dictionary từ JSON
async function loadDictionary() {
    try {
        const response = await fetch('data.json');
        const data = await response.json();
        const allSyllables = new Set();

        // Duyệt linh hoạt qua tất cả các key ("A", "AC",...) và các nhóm dấu ("khác", "huyền",...)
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

// 2. Hàm tạo bộ đếm tần suất ký tự
function getCharFrequency(str) {
    const freq = {};
    const cleanStr = str.normalize('NFC').replace(/[\s\/]/g, '').toLowerCase();
    for (const char of cleanStr) {
        freq[char] = (freq[char] || 0) + 1;
    }
    return freq;
}

// 3. Kiểm tra xem một từ có thể được tạo ra từ bảng tần suất cho trước không
function canFormWord(wordFreq, availableFreq) {
    for (const char in wordFreq) {
        if (!availableFreq[char] || availableFreq[char] < wordFreq[char]) {
            return false;
        }
    }
    return true;
}

// 4. Trừ đi các ký tự đã dùng (phục vụ cho Backtracking)
function subtractFrequency(availableFreq, wordFreq) {
    const newFreq = { ...availableFreq };
    for (const char in wordFreq) {
        newFreq[char] -= wordFreq[char];
        if (newFreq[char] === 0) delete newFreq[char];
    }
    return newFreq;
}

// 5. Hàm sinh hoán vị mảng (để đảo vị trí các từ: "cối đá", "đá cối")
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

// 6. Hàm Main xử lý logic tìm kiếm
async function findWords() {
    const inputRaw = document.getElementById('inputField').value;
    const resultDiv = document.getElementById('result');
    resultDiv.innerHTML = 'Đang xử lý...';

    if (!inputRaw.trim()) {
        resultDiv.innerHTML = 'Vui lòng nhập ký tự.';
        return;
    }

    // Làm sạch chuỗi để đếm số ký tự thực tế mà người dùng nhập vào
    const cleanInput = inputRaw.normalize('NFC').replace(/[\s\/]/g, '');
    const MAX_LETTERS = 15; // Không cho phép nhập quá 15 ký tự để đảm bảo hiệu năng

    if (cleanInput.length > MAX_LETTERS) {
        resultDiv.innerHTML = `⚠️ Hệ thống chỉ hỗ trợ tối đa ${MAX_LETTERS} chữ cái để đảm bảo hiệu năng. Vui lòng giảm bớt ký tự!`;
        return;
    }

    const dictionary = await loadDictionary();
    
    // Xử lý đầu vào
    const inputFreq = getCharFrequency(inputRaw);
    const inputTotalLen = Object.values(inputFreq).reduce((sum, val) => sum + val, 0);

    // BƯỚC 1: Lọc ra các âm tiết (ứng viên) hợp lệ từ dictionary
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

    // BƯỚC 2: Thuật toán Đệ quy Quay lui (Backtracking) tìm tổ hợp từ
    const validCombinations = [];
    
    function backtrack(remainingFreq, currentCombo, remainingLen, startIndex) {
        // Điều kiện dừng: Đã dùng hết số lượng ký tự đầu vào
        if (remainingLen === 0) {
            if (Object.keys(remainingFreq).length === 0) {
                validCombinations.push([...currentCombo]);
            }
            return;
        }

        // Duyệt qua các ứng viên
        for (let i = startIndex; i < validCandidates.length; i++) {
            const candidate = validCandidates[i];
            
            // Cắt tỉa nhánh (Pruning): Bỏ qua nếu từ này dài hơn số ký tự còn lại
            if (candidate.len <= remainingLen && canFormWord(candidate.freq, remainingFreq)) {
                currentCombo.push(candidate.word);
                
                backtrack(
                    subtractFrequency(remainingFreq, candidate.freq),
                    currentCombo,
                    remainingLen - candidate.len,
                    i // Giữ nguyên 'i' để cho phép dùng lại cùng một từ (vd: "ba ba")
                );
                
                currentCombo.pop(); // Hoàn tác (Backtrack)
            }
        }
    }

    // Chạy đệ quy
    backtrack(inputFreq, [], inputTotalLen, 0);

    // BƯỚC 3: Xử lý kết quả đầu ra
    const finalResults = new Set();
    
    validCombinations.forEach(combo => {
        // Sinh ra các hoán vị (ví dụ từ mảng ["cối", "đá"] -> "cối đá", "đá cối")
        const perms = getPermutations(combo);
        perms.forEach(p => finalResults.add(p.join(' ')));
    });

    // --- ĐOẠN ĐƯỢC CẬP NHẬT ĐỂ SẮP XẾP ƯU TIÊN ---
    // Chuyển Set thành Array để tiến hành sắp xếp
    const sortedResults = Array.from(finalResults).sort((a, b) => {
        // Đếm số dấu cách trong chuỗi a và chuỗi b
        const spacesInA = (a.match(/ /g) || []).length;
        const spacesInB = (b.match(/ /g) || []).length;

        // Ưu tiên từ có ít dấu cách hơn (ít tiếng hơn) lên đầu
        if (spacesInA !== spacesInB) {
            return spacesInA - spacesInB;
        }

        // Nếu số tiếng bằng nhau, sắp xếp theo thứ tự chữ cái từ A-Z
        return a.localeCompare(b, 'vi');
    });

    // Hiển thị ra giao diện (dùng mảng đã sắp xếp sortedResults)
    if (sortedResults.length > 0) {
        resultDiv.innerHTML = sortedResults.join('<br>');
    } else {
        resultDiv.innerHTML = 'Không tìm thấy từ nào.';
    }
}

// Lắng nghe sự kiện click
document.getElementById('findButton').addEventListener('click', findWords);