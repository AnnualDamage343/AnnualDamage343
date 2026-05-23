'use strict';

// ── State ──────────────────────────────────────────────────────────────────
const state = {
  running: false,
  startTime: 0,
  elapsed: 0,       // ms accumulated before last pause
  rafId: null,
  laps: [],         // { exercise, set, reps, split, total }
  currentSet: {},   // { exercise, set, repCount, lapStart }
  setCounters: {},  // exercise → set number
  maxReps: 20,      // reps = full rotation of rep sub-dial
};

// ── DOM refs ───────────────────────────────────────────────────────────────
const btnStart  = document.getElementById('btn-start');
const btnLap    = document.getElementById('btn-lap');
const btnReset  = document.getElementById('btn-reset');
const display   = document.getElementById('display-time');
const logList   = document.getElementById('log-list');
const summary   = document.getElementById('summary');
const summaryContent = document.getElementById('summary-content');
const exerciseSelect = document.getElementById('exercise-select');
const customInput    = document.getElementById('custom-exercise');
const btnNewEx       = document.getElementById('btn-new-exercise');

const secHand = document.getElementById('sec-hand');
const minHand = document.getElementById('min-hand');
const hrHand  = document.getElementById('hr-hand');
const repHand = document.getElementById('rep-hand');

// ── Bezel tick marks ───────────────────────────────────────────────────────
(function buildBezel() {
  const g = document.getElementById('bezel-ticks');
  const cx = 130, cy = 130, r = 124;
  for (let i = 0; i < 60; i++) {
    const angle = (i / 60) * 360 - 90;
    const rad = angle * Math.PI / 180;
    const isMajor = i % 5 === 0;
    const inner = r - (isMajor ? 10 : 5);
    const x1 = cx + Math.cos(rad) * r;
    const y1 = cy + Math.sin(rad) * r;
    const x2 = cx + Math.cos(rad) * inner;
    const y2 = cy + Math.sin(rad) * inner;
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', x1); line.setAttribute('y1', y1);
    line.setAttribute('x2', x2); line.setAttribute('y2', y2);
    line.setAttribute('stroke', isMajor ? '#5a5a7a' : '#3a3a4a');
    line.setAttribute('stroke-width', isMajor ? '2' : '1');
    g.appendChild(line);
    if (isMajor && i > 0) {
      const num = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      num.setAttribute('x', cx + Math.cos(rad) * (r - 16));
      num.setAttribute('y', cy + Math.sin(rad) * (r - 16) + 3);
      num.setAttribute('text-anchor', 'middle');
      num.setAttribute('font-size', '7');
      num.setAttribute('fill', '#5a5a7a');
      num.setAttribute('font-family', 'Segoe UI, sans-serif');
      num.textContent = i;
      g.appendChild(num);
    }
  }
})();

// ── Helpers ────────────────────────────────────────────────────────────────
function formatTime(ms) {
  const totalCs = Math.floor(ms / 10);
  const cs  = totalCs % 100;
  const s   = Math.floor(totalCs / 100) % 60;
  const m   = Math.floor(totalCs / 6000) % 60;
  const h   = Math.floor(totalCs / 360000);
  if (h > 0) return `${pad(h)}:${pad(m)}:${pad(s)}.${pad(cs)}`;
  return `${pad(m)}:${pad(s)}.${pad(cs)}`;
}
const pad = n => String(n).padStart(2, '0');

function rotateHand(el, deg, cx, cy) {
  el.setAttribute('transform', `rotate(${deg},${cx},${cy})`);
}

function updateHands(ms) {
  const totalSec = ms / 1000;
  const secDeg   = (totalSec % 60) / 60 * 360;
  const minDeg   = (totalSec % 3600) / 3600 * 360;
  const hrDeg    = (totalSec % 43200) / 43200 * 360;
  rotateHand(secHand, secDeg, 130, 130);
  rotateHand(minHand, minDeg, 130, 72);
  rotateHand(hrHand,  hrDeg,  80,  130);

  // Rep hand: smooth rotation per rep within current set
  const reps = state.currentSet.repCount || 0;
  const repDeg = (reps % state.maxReps) / state.maxReps * 360;
  rotateHand(repHand, repDeg, 180, 130);
}

function now() { return performance.now(); }
function totalElapsed() { return state.elapsed + (state.running ? now() - state.startTime : 0); }

// ── Render loop ────────────────────────────────────────────────────────────
function tick() {
  const ms = totalElapsed();
  display.textContent = formatTime(ms);
  updateHands(ms);
  state.rafId = requestAnimationFrame(tick);
}

// ── Exercise helpers ───────────────────────────────────────────────────────
function currentExercise() {
  if (exerciseSelect.value === 'Custom') {
    return customInput.value.trim() || 'Custom';
  }
  return exerciseSelect.value;
}

function beginSet(exercise) {
  if (!state.setCounters[exercise]) state.setCounters[exercise] = 0;
  state.setCounters[exercise]++;
  state.currentSet = {
    exercise,
    set: state.setCounters[exercise],
    repCount: 0,
    lapStart: totalElapsed(),
  };
  updateHands(totalElapsed());
}

// ── Button handlers ────────────────────────────────────────────────────────
btnStart.addEventListener('click', () => {
  if (!state.running) {
    // Start / Resume
    state.startTime = now();
    state.running   = true;
    btnStart.textContent = 'Pause';
    btnStart.classList.add('running');
    btnLap.disabled   = false;
    btnReset.disabled = false;

    if (!state.currentSet.exercise) {
      beginSet(currentExercise());
    }
    tick();
  } else {
    // Pause
    state.elapsed += now() - state.startTime;
    state.running  = false;
    cancelAnimationFrame(state.rafId);
    btnStart.textContent = 'Resume';
    btnStart.classList.add('running');
    btnLap.disabled = true;
  }
});

btnLap.addEventListener('click', () => {
  const total = totalElapsed();
  const split = total - state.currentSet.lapStart;
  state.currentSet.repCount++;
  state.currentSet.lapStart = total;

  const entry = {
    exercise: state.currentSet.exercise,
    set:      state.currentSet.set,
    reps:     state.currentSet.repCount,
    split,
    total,
  };
  state.laps.push(entry);
  addLogRow(entry, true);
  updateHands(total);
});

btnReset.addEventListener('click', () => {
  cancelAnimationFrame(state.rafId);
  state.running    = false;
  state.startTime  = 0;
  state.elapsed    = 0;
  state.laps       = [];
  state.currentSet = {};
  state.setCounters= {};

  display.textContent = '00:00.00';
  updateHands(0);
  btnStart.textContent = 'Start';
  btnStart.classList.remove('running');
  btnLap.disabled   = true;
  btnReset.disabled = true;
  logList.innerHTML = '';
  showSummary();
});

btnNewEx.addEventListener('click', () => {
  if (!state.running) return;
  // Record whatever was in the current set (so it shows in log), then start fresh
  if (state.currentSet.exercise && state.currentSet.repCount > 0) {
    // already logged per-rep, just move on
  }
  beginSet(currentExercise());
});

exerciseSelect.addEventListener('change', () => {
  customInput.classList.toggle('hidden', exerciseSelect.value !== 'Custom');
});

// ── Log rows ───────────────────────────────────────────────────────────────
function addLogRow(entry, isLatest) {
  // Remove "latest" highlight from prior row
  const prev = logList.querySelector('.latest');
  if (prev) prev.classList.remove('latest');

  const row = document.createElement('div');
  row.className = 'log-row' + (isLatest ? ' latest' : '');
  row.innerHTML = `
    <span class="exercise-name">${entry.exercise}</span>
    <span>${entry.set}</span>
    <span class="reps-val">${entry.reps}</span>
    <span class="split-val">${formatTime(entry.split)}</span>
    <span>${formatTime(entry.total)}</span>
  `;
  logList.prepend(row);
}

// ── Summary (shown on reset) ───────────────────────────────────────────────
function showSummary() {
  if (state.laps.length === 0) {
    summary.style.display = 'none';
    return;
  }
  const byEx = {};
  for (const lap of state.laps) {
    if (!byEx[lap.exercise]) byEx[lap.exercise] = { sets: new Set(), totalReps: 0, bestSplit: Infinity };
    byEx[lap.exercise].sets.add(lap.set + '-' + lap.exercise);
    byEx[lap.exercise].totalReps++;
    if (lap.split < byEx[lap.exercise].bestSplit) byEx[lap.exercise].bestSplit = lap.split;
  }
  summaryContent.innerHTML = Object.entries(byEx).map(([ex, d]) => `
    <div class="summary-row">
      <span class="summary-exercise">${ex}</span>
      <span class="summary-stats">${d.totalReps} reps &nbsp;|&nbsp; best split ${formatTime(d.bestSplit)}</span>
    </div>
  `).join('');
  summary.style.display = 'block';
}

// Initial hand positions
updateHands(0);
