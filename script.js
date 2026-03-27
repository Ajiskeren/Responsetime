// ---------- STATE ----------
let state = "idle";
let startTime = null;
let timeoutId = null;
let currentReactionTime = null;
let scoreSaved = false;

const testArea = document.getElementById("testArea");
const resultPanel = document.getElementById("resultPanel");
const reactionTimeSpan = document.getElementById("reactionTimeMs");
const rankDisplaySpan = document.getElementById("rankDisplay");
const saveScoreBtn = document.getElementById("saveScoreBtn");
const playerNameInput = document.getElementById("playerName");
const resetBtn = document.getElementById("resetBtn");
const leaderboardDiv = document.getElementById("leaderboardTable");

// ---------- KASTA (TIER) ----------
function getRankAndStyle(ms) {
    if (ms < 5) {
        return { name: "👑 DEWA", bgColor: "#111", textColor: "#fff", border: "1px solid gold", glow: false };
    }
    if (ms < 10) {
        return { name: "🔥 SUPERSONIC", bgColor: "#ff3300", textColor: "#fff", glow: true };
    }
    if (ms < 50) {
        return { name: "⚡ JAGO BANGET", bgColor: "#ff6644", textColor: "#fff", glow: false };
    }
    if (ms < 100) {
        return { name: "🎯 JAGO", bgColor: "#ff8844", textColor: "#111", glow: false };
    }
    if (ms < 300) {
        return { name: "📱 LUMAYAN", bgColor: "#ffaa66", textColor: "#111", glow: false };
    }
    if (ms < 500) {
        return { name: "🧑 NORMAL PEOPLE", bgColor: "#ccaa77", textColor: "#111", glow: false };
    }
    if (ms < 1000) {
        return { name: "🐢 LAMBAT", bgColor: "#aa8866", textColor: "#111", glow: false };
    }
    return { name: "😴 TIDUR AJA", bgColor: "#888888", textColor: "#111", glow: false };
}

function updateRankDisplay(ms) {
    const style = getRankAndStyle(ms);
    rankDisplaySpan.innerText = style.name;
    rankDisplaySpan.style.backgroundColor = style.bgColor;
    rankDisplaySpan.style.color = style.textColor;
    rankDisplaySpan.style.border = style.border ? style.border : "none";
    rankDisplaySpan.style.boxShadow = style.glow ? "0 0 12px #ff3300" : "none";
}

// ---------- LEADERBOARD (localStorage) ----------
let leaderboard = [];

function loadLeaderboard() {
    const stored = localStorage.getItem("reaction_leaderboard");
    if (stored) {
        try {
            leaderboard = JSON.parse(stored);
        } catch(e) { leaderboard = []; }
    } else {
        leaderboard = [];
    }
    leaderboard.sort((a,b) => a.time - b.time);
    if (leaderboard.length > 10) leaderboard = leaderboard.slice(0,10);
    renderLeaderboard();
}

function saveLeaderboardToLocal() {
    localStorage.setItem("reaction_leaderboard", JSON.stringify(leaderboard));
}

function addScoreToLeaderboard(name, timeMs) {
    leaderboard.push({ name: name.trim(), time: timeMs });
    leaderboard.sort((a,b) => a.time - b.time);
    if (leaderboard.length > 10) leaderboard = leaderboard.slice(0,10);
    saveLeaderboardToLocal();
    renderLeaderboard();
}

function renderLeaderboard() {
    if (!leaderboard.length) {
        leaderboardDiv.innerHTML = '<div class="empty-msg">✨ Belum ada skor. Selesaikan tes dan simpan!</div>';
        return;
    }

    let html = ` <thead>
                    <th class="rank">#</th>
                    <th>NAMA</th>
                    <th>WAKTU (ms)</th>
                    <th>KASTA</th>
                 </thead>
                 <tbody>`;
    leaderboard.forEach((entry, idx) => {
        const style = getRankAndStyle(entry.time);
        html += ` <tr>
                    <td class="rank">${idx+1}</td>
                    <td>${escapeHtml(entry.name)}</td>
                    <td>${entry.time}</td>
                    <td><span style="background:${style.bgColor}; color:${style.textColor}; border-radius:20px; padding:2px 8px; display:inline-block; font-weight:bold; ${style.border ? 'border:'+style.border+';' : ''}">${style.name}</span></td>
                  </tr>`;
    });
    html += `</tbody>`;
    leaderboardDiv.innerHTML = `<table>${html}</table>`;
}

function escapeHtml(str) {
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

// ---------- RESET ----------
function fullReset() {
    if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
    }
    state = "idle";
    startTime = null;
    currentReactionTime = null;
    scoreSaved = false;

    testArea.style.backgroundColor = "#2a2a3a";
    testArea.innerHTML = `<div class="instruction">🎯 KLIK AREA INI</div>
                          <div class="info-text">untuk memulai tes refleks</div>`;
    testArea.style.cursor = "pointer";
    resultPanel.style.display = "none";
    playerNameInput.value = "";
    saveScoreBtn.disabled = false;
    playerNameInput.disabled = false;
    saveScoreBtn.innerText = "💾 SIMPAN KE LEADERBOARD";
}

// Mulai tes
function startTest() {
    if (state !== "idle") return;
    
    testArea.style.backgroundColor = "#3a3a55";
    testArea.innerHTML = `<div class="instruction">⏳ TUNGGU ...</div>
                          <div class="info-text">akan berubah hijau, klik secepatnya!</div>`;
    state = "waiting";
    
    const delay = Math.random() * 3000 + 1000; // 1-4 detik
    timeoutId = setTimeout(() => {
        if (state === "waiting") {
            state = "ready";
            startTime = performance.now();
            testArea.style.backgroundColor = "#2ecc71";
            testArea.innerHTML = `<div class="instruction">🟢 KLIK SEKARANG!</div>
                                  <div class="info-text">cepat klik area ini</div>`;
            timeoutId = null;
        }
    }, delay);
}

// Handle klik
function onTestAreaClick() {
    if (state === "idle") {
        startTest();
    } 
    else if (state === "waiting") {
        if (timeoutId) clearTimeout(timeoutId);
        testArea.style.backgroundColor = "#e67e22";
        testArea.innerHTML = `<div class="instruction">⚠️ TERLALU CEPAT!</div>
                              <div class="info-text">tunggu sampai area berubah hijau. Tekan RESET untuk ulang</div>`;
        state = "early";
        testArea.style.cursor = "default";
        resultPanel.style.display = "none";
        currentReactionTime = null;
    }
    else if (state === "ready") {
        const reactionTime = performance.now() - startTime;
        currentReactionTime = Math.round(reactionTime);
        
        reactionTimeSpan.innerText = currentReactionTime + " ms";
        updateRankDisplay(currentReactionTime);
        resultPanel.style.display = "block";
        
        testArea.style.backgroundColor = "#2c3e66";
        testArea.innerHTML = `<div class="instruction">✅ TES SELESAI</div>
                              <div class="info-text">waktu: ${currentReactionTime} ms</div>`;
        testArea.style.cursor = "default";
        state = "finished";
        scoreSaved = false;
        
        saveScoreBtn.disabled = false;
        playerNameInput.disabled = false;
        playerNameInput.value = "";
        saveScoreBtn.innerText = "💾 SIMPAN KE LEADERBOARD";
    }
}

// Simpan skor dengan validasi nama
function saveCurrentScore() {
    if (state !== "finished") {
        alert("Tidak ada skor yang valid untuk disimpan. Lakukan tes terlebih dahulu.");
        return;
    }
    if (scoreSaved) {
        alert("Skor ini sudah disimpan ke leaderboard!");
        return;
    }
    let name = playerNameInput.value.trim();
    if (name === "") {
        alert("❌ Nama tidak boleh kosong! Masukkan nama kamu sebelum menyimpan.");
        return;
    }
    if (name.length > 20) name = name.slice(0,20);
    
    addScoreToLeaderboard(name, currentReactionTime);
    scoreSaved = true;
    saveScoreBtn.disabled = true;
    playerNameInput.disabled = true;
    
    saveScoreBtn.innerText = "✓ TERSIMPAN";
    setTimeout(() => {
        if (saveScoreBtn.innerText === "✓ TERSIMPAN") {
            saveScoreBtn.innerText = "💾 SIMPAN KE LEADERBOARD";
        }
    }, 1500);
}

// Event listeners
testArea.addEventListener("click", onTestAreaClick);
saveScoreBtn.addEventListener("click", saveCurrentScore);
resetBtn.addEventListener("click", () => {
    fullReset();
    if (timeoutId) clearTimeout(timeoutId);
    state = "idle";
    testArea.style.backgroundColor = "#2a2a3a";
    testArea.style.cursor = "pointer";
    testArea.innerHTML = `<div class="instruction">🎯 KLIK AREA INI</div>
                          <div class="info-text">untuk memulai tes refleks</div>`;
    resultPanel.style.display = "none";
    scoreSaved = false;
    playerNameInput.disabled = false;
    saveScoreBtn.disabled = false;
    playerNameInput.value = "";
    currentReactionTime = null;
});

loadLeaderboard();