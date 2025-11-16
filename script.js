// ---------------------------------------------
//  DRILL SETS & CURRENT UNIT
// ---------------------------------------------
// Expecting drills.js to define:
//   window.DRILL_SETS = { unitKey: [ {en, romaji, answers: []}, ... ], ... }
//   window.DEFAULT_UNIT = 'someUnitKey' (optional)

const DRILL_SETS = window.DRILL_SETS || {};
const UNIT_STORAGE_KEY = "voiceDrillUnit";

// Decide which unit to use on load:
// 1. Last chosen unit from localStorage
// 2. DEFAULT_UNIT from drills.js
// 3. First key in DRILL_SETS
let currentUnit =
  localStorage.getItem(UNIT_STORAGE_KEY) ||
  window.DEFAULT_UNIT ||
  Object.keys(DRILL_SETS)[0] ||
  null;

// The active DRILL array (for the currently selected unit)
let DRILLS =
  currentUnit && DRILL_SETS[currentUnit] ? DRILL_SETS[currentUnit] : [];

// ---------------------------------------------
//  HELPERS: DOM + TEXT NORMALISATION
// ---------------------------------------------
const el = (id) => document.getElementById(id);

/**
 * Normalise Japanese text for comparison:
 * - remove punctuation, spaces, full-width variants
 * - remove dashes
 * - lowercase (for romaji cases)
 */
function normJa(s) {
  return s
    .replace(/[！!。．,.、？?「」『』\u3000\s]/g, "")
    .replace(/[ｰ‐―–—\-]/g, "")
    .toLowerCase();
}

function acceptsFor(d) {
  return d.answers.map(normJa);
}

function isCorrect(d, user) {
  return acceptsFor(d).includes(normJa(user));
}

// A lighter normaliser used just to de-dupe speech results
function normLite(s) {
  return (s || "")
    .replace(/[！!。．,.、？?「」『』\u3000\s]/g, "")
    .replace(/[ｰ‐―–—\-]/g, "")
    .toLowerCase();
}

// ---------------------------------------------
//  STATE
// ---------------------------------------------
let order = DRILLS.length ? [...DRILLS.keys()] : []; // index order within DRILLS
let idx = 0; // current position in "order"
let hintIdx = 0; // which accepted answer to show next when cycling hints

// Score / progress
let streak = Number(localStorage.getItem("streak") || 0);
let best = Number(localStorage.getItem("best") || 0);
let correctCount = Number(localStorage.getItem("correctCount") || 0);

// Cache DOM references
const englishPrompt = el("englishPrompt");
const tip = el("tip");
const romaji = el("romaji");
const counter = el("counter");
const total = el("total");
const result = el("result");
const answer = el("answer");
const status = el("status");
const fill = el("fill");
const stEl = el("streak");
const bestEl = el("best");
const okEl = el("correct");
const unitSelect = el("unitSelect");

// ---------------------------------------------
//  SCORE HELPERS
// ---------------------------------------------
function updateScore() {
  if (stEl) stEl.textContent = streak;
  if (bestEl) bestEl.textContent = best;
  if (okEl) okEl.textContent = correctCount;

  localStorage.setItem("streak", streak);
  localStorage.setItem("best", best);
  localStorage.setItem("correctCount", correctCount);
}

// ---------------------------------------------
//  UNIT / DRILL SET SWITCHING
// ---------------------------------------------

/**
 * Rebuild the "order" array when DRILLS changes.
 */
function rebuildOrder() {
  order = DRILLS.length ? [...DRILLS.keys()] : [];
}

/**
 * Change to a new unit key (e.g. 'daily', 'travel').
 */
function changeUnit(newUnit) {
  if (!DRILL_SETS[newUnit]) return; // invalid key, ignore

  currentUnit = newUnit;
  localStorage.setItem(UNIT_STORAGE_KEY, newUnit);

  DRILLS = DRILL_SETS[currentUnit] || [];
  rebuildOrder();
  idx = 0;
  hintIdx = 0;

  if (total) total.textContent = DRILLS.length;
  load(0);
}

/**
 * Populate the unit dropdown from DRILL_SETS.
 * Called once on startup.
 */
function initUnitSelect() {
  if (!unitSelect || !Object.keys(DRILL_SETS).length) return;

  // Clear any existing options
  unitSelect.innerHTML = "";

  Object.keys(DRILL_SETS).forEach((key) => {
    const opt = document.createElement("option");
    opt.value = key;
    // You can prettify labels here if you want
    opt.textContent = key; // e.g. "travel", "daily"
    if (key === currentUnit) opt.selected = true;
    unitSelect.appendChild(opt);
  });

  unitSelect.addEventListener("change", (e) => {
    changeUnit(e.target.value);
  });
}

// ---------------------------------------------
//  LOAD A CARD
// ---------------------------------------------
function load(i0) {
  if (!DRILLS.length || !order.length) {
    // No drills defined for this unit; show a simple fallback
    if (englishPrompt) englishPrompt.textContent = "No drills in this unit yet.";
    if (tip)
      tip.textContent =
        "Add phrases to this unit in drills.js under window.DRILL_SETS.";
    if (romaji) romaji.textContent = "";
    if (counter) counter.textContent = "0";
    if (total) total.textContent = "0";
    if (fill) fill.style.width = "0%";
    if (result) result.innerHTML = "";
    if (answer) answer.value = "";
    if (status) status.textContent = "";
    return;
  }

  idx = (i0 + order.length) % order.length;
  const d = DRILLS[order[idx]];

  if (englishPrompt) englishPrompt.textContent = d.en;
  if (tip)
    tip.textContent = "Tip: Tap below to cycle accepted Japanese answers.";
  if (romaji) romaji.textContent = "Romaji: " + d.romaji;
  if (counter) counter.textContent = idx + 1;
  if (total) total.textContent = DRILLS.length;
  if (fill) fill.style.width = (idx / order.length) * 100 + "%";

  if (result) result.innerHTML = "";
  if (answer) answer.value = "";
  hintIdx = 0;
  if (status) status.textContent = "";

  if (typeof resetSpeechForNewCard === "function") resetSpeechForNewCard();
}

// ---------------------------------------------
//  BUTTON HANDLERS
// ---------------------------------------------

// Safeguard: if DRILLS is empty, just no-op on most handlers
function hasDrills() {
  return DRILLS.length && order.length;
}

const cycleBtn = el("cycleBtn");
if (cycleBtn) {
  cycleBtn.onclick = () => {
    if (!hasDrills()) return;
    const d = DRILLS[order[idx]];
    tip.innerHTML = "Phrase: 「" + d.answers[hintIdx] + "」";
    romaji.textContent = "Romaji: " + d.romaji;
    hintIdx = (hintIdx + 1) % d.answers.length;
  };
}

const insertBtn = el("insertBtn");
if (insertBtn) {
  insertBtn.onclick = () => {
    if (!hasDrills()) return;
    const d = DRILLS[order[idx]];
    const j = hintIdx === 0 ? d.answers.length - 1 : hintIdx - 1;
    answer.value = d.answers[j];
  };
}

const checkBtn = el("checkBtn");
if (checkBtn) {
  checkBtn.onclick = () => {
    if (!hasDrills()) return;
    const d = DRILLS[order[idx]];
    if (isCorrect(d, answer.value)) {
      result.innerHTML = '<div class="ok">✅ Correct!</div>';
      streak += 1;
      correctCount += 1;
      if (streak > best) best = streak;
      updateScore();
      // Stays on the same card — no auto-advance
    } else {
      result.innerHTML =
        '<div class="bad">✗ Not quite. Try: 「' + d.answers[0] + "」</div>";
      streak = 0;
      updateScore();
    }
  };
}

const clearBtn = el("clearBtn");
if (clearBtn) {
  clearBtn.onclick = () => {
    if (answer) answer.value = "";
    if (result) result.innerHTML = "";
  };
}

const prevBtn = el("prevBtn");
if (prevBtn) {
  prevBtn.onclick = () => {
    if (!hasDrills()) return;
    load(idx - 1);
  };
}

function next() {
  if (!hasDrills()) return;
  load(idx + 1);
}

const nextBtn = el("nextBtn");
if (nextBtn) {
  nextBtn.onclick = next;
}

const shuffleBtn = el("shuffleBtn");
if (shuffleBtn) {
  shuffleBtn.onclick = () => {
    if (!hasDrills()) return;
    order = order.sort(() => Math.random() - 0.5);
    load(0);
  };
}

const resetBtn = el("resetBtn");
if (resetBtn) {
  resetBtn.onclick = () => {
    streak = 0;
    best = Math.max(best, 0);
    correctCount = 0;
    updateScore();
  };
}

// ---------------------------------------------
//  SPEECH RECOGNITION (ja-JP)
// ---------------------------------------------
const micBtn = el("micBtn");
let rec,
  recognizing = false,
  userStopped = false;

// Rolling set of recent final segments (de-dupe across restarts)
let recentFinals = [];

function rememberFinal(seg) {
  const n = normLite(seg);
  if (!recentFinals.includes(n)) {
    recentFinals.push(n);
    if (recentFinals.length > 8) recentFinals.shift();
  }
}

function resetSRBuffers() {
  recentFinals = [];
  if (status) status.textContent = "";
}

function startRec() {
  if (!rec || recognizing || userStopped) return;
  try {
    rec.start();
  } catch (e) {
    // sometimes browsers throw if start is called too quickly / too often
  }
}

function stopRec() {
  userStopped = true;
  if (rec && recognizing) rec.stop();
}

// Insert text at current caret, keep caret after inserted text
function insertAtCaret(textarea, text) {
  const start = textarea.selectionStart ?? textarea.value.length;
  const end = textarea.selectionEnd ?? textarea.value.length;
  const before = textarea.value.slice(0, start);
  const after = textarea.value.slice(end);
  textarea.value = before + text + after;
  const newPos = before.length + text.length;
  textarea.setSelectionRange(newPos, newPos);
}

// Called whenever user moves to a new card
function resetSpeechForNewCard() {
  resetSRBuffers();
  if (rec && recognizing) {
    try {
      rec.abort && rec.abort();
    } catch (e) {}
    userStopped = false;
    setTimeout(startRec, 150);
  }
}
window.resetSpeechForNewCard = resetSpeechForNewCard;

// Keep caret position updated while typing/clicking
["keyup", "click", "input", "mouseup"].forEach((evt) => {
  if (!answer) return;
  answer.addEventListener(evt, () => {
    // DOM already tracks selectionStart/End; nothing else needed
  });
});

if (
  typeof window !== "undefined" &&
  ("webkitSpeechRecognition" in window || "SpeechRecognition" in window)
) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  rec = new SR();
  rec.lang = "ja-JP";
  rec.interimResults = true;
  rec.continuous = true;
  rec.maxAlternatives = 1;

  rec.onstart = () => {
    recognizing = true;
    if (micBtn) micBtn.classList.add("rec");
    if (status) status.textContent = "Listening…";
  };

  rec.onend = () => {
    recognizing = false;
    if (micBtn) micBtn.classList.remove("rec");
    // Clear interim display; keep recentFinals for de-dupe across restarts
    if (status) status.textContent = "";
    if (!userStopped) setTimeout(startRec, 150);
  };

  rec.onresult = (e) => {
    if (!answer || !status) return;

    let interimShown = "";

    for (let i = e.resultIndex; i < e.results.length; i++) {
      const seg = (e.results[i][0].transcript || "").trim();
      if (!seg) continue;

      if (e.results[i].isFinal) {
        const nSeg = normLite(seg);
        // De-dupe: if browser replays the same final, skip
        if (!recentFinals.includes(nSeg)) {
          insertAtCaret(answer, seg);
          rememberFinal(seg);
        }
      } else {
        // Show interim in status only so caret/textarea don't jump
        interimShown += seg;
      }
    }

    status.textContent = interimShown ? "… " + interimShown : "";
  };

  rec.onerror = () => {
    // Let onend handle restart
  };

  if (micBtn) {
    micBtn.onclick = () => {
      if (!recognizing) {
        userStopped = false;
        startRec(); // user gesture required
      } else {
        stopRec();
      }
    };
  }

  // Extend Clear button: also reset SR buffers & session
  if (clearBtn) {
    const prevClear = clearBtn.onclick;
    clearBtn.onclick = () => {
      if (typeof prevClear === "function") prevClear(); // original UI clear
      if (answer) answer.value = "";
      if (result) result.innerHTML = "";
      resetSRBuffers();
      if (rec && recognizing) {
        try {
          rec.abort && rec.abort();
        } catch (e) {}
        userStopped = false;
        setTimeout(startRec, 200);
      }
    };
  }
} else if (micBtn) {
  micBtn.textContent = "No Mic";
  micBtn.classList.add("ghost");
  micBtn.title = "Speech recognition not supported in this browser";
}

// ---------------------------------------------
//  INIT
// ---------------------------------------------
updateScore();
initUnitSelect();
rebuildOrder();
load(0);
