(() => {
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const PALETTE = ['red', 'blue', 'green', 'orange', 'yellow', 'white'];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const low = s => String(s).toLowerCase();
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const PARTNER_ROUNDS = 10;
const PARTNER_ROUND_SECONDS = 20;
const SOLO_BONUS_SECONDS = 2;
const MUSIC_VOL = 0.4;           // background music loudness (0 to 1)
const STORE_KEY = 'classrush.v1';

const settings = { sound: true, music: true, time: 60 };
const sel = { chapter: CHAPTERS[0].id, sub: CHAPTERS[0].subtopics[0].id };
let G = null, timerId = null;

/* ---------------- saved choices ---------------- */
function loadPrefs() {
  try {
    const o = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
    if (!o) return;
    if (typeof o.sound === 'boolean') settings.sound = o.sound;
    if (typeof o.music === 'boolean') settings.music = o.music;
    if ([40, 60, 90].includes(o.time)) settings.time = o.time;
    const ch = CHAPTERS.find(c => c.id === o.chapter);
    if (ch) {
      sel.chapter = ch.id;
      sel.sub = (o.sub === 'all' || ch.subtopics.some(s => s.id === o.sub)) ? o.sub : ch.subtopics[0].id;
    }
  } catch (e) { /* storage not available */ }
}
function savePrefs() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify({ ...settings, chapter: sel.chapter, sub: sel.sub })); } catch (e) { /* ignore */ }
}

const chapter = () => CHAPTERS.find(c => c.id === sel.chapter) || CHAPTERS[0];
function activeSubs() {
  const ch = chapter();
  if (sel.sub === 'all') return ch.subtopics;
  return [ch.subtopics.find(s => s.id === sel.sub) || ch.subtopics[0]];
}
const selLabel = () => sel.sub === 'all' ? 'All topics mixed' : activeSubs()[0].name;

/* ---------------- audio: sound effects ---------------- */
let AC = null, comp = null, sfxBus = null, musicBus = null, noiseBuf = null;

function getAC() {
  if (!AC) {
    try {
      const C = window.AudioContext || window.webkitAudioContext;
      AC = new C();
      comp = AC.createDynamicsCompressor();
      comp.connect(AC.destination);
      sfxBus = AC.createGain(); sfxBus.connect(comp);
      musicBus = AC.createGain(); musicBus.gain.value = 0; musicBus.connect(comp);
      noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { AC = null; }
  }
  if (AC && AC.state === 'suspended') AC.resume();
  return AC;
}

function beep(freq, dur = 0.1, type = 'sine', vol = 0.15) {
  if (!settings.sound || !getAC()) return;
  try {
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.value = freq; g.gain.value = vol;
    o.connect(g); g.connect(sfxBus);
    o.start(); o.stop(AC.currentTime + dur);
  } catch (e) { /* ignore */ }
}
const sfx = {
  good: () => beep(660, 0.08),
  bad: () => beep(150, 0.25, 'sawtooth', 0.12),
  win: () => { beep(523, 0.1); setTimeout(() => beep(659, 0.1), 100); setTimeout(() => beep(784, 0.18), 200); }
};

/* ---------------- audio: background music ----------------
   A small synthesized loop (no audio files): four-on-the-floor kick,
   off-beat hats, claps, a bouncing bass and a bright arpeggio over
   C – Am – F – G. Change BPM below to make it faster or slower. */
const BPM = 136;
const STEP = 60 / BPM / 4;                       // one 16th note
const CHORDS = [
  { bass: 48, arp: [72, 76, 79, 84] },           // C
  { bass: 45, arp: [69, 72, 76, 81] },           // Am
  { bass: 41, arp: [69, 72, 77, 81] },           // F
  { bass: 43, arp: [67, 71, 74, 79] }            // G
];
const ARP = [0, 1, 2, 3, 2, 1, 2, 3, 0, 1, 2, 3, 2, 1, 3, 2];
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

let musicTimer = null, nextT = 0, stepI = 0;

function tone(freq, t, dur, type, vol, dest) {
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest);
  o.start(t); o.stop(t + dur + 0.02);
}
function noiseHit(t, dur, vol, ftype, freq) {
  const s = AC.createBufferSource(); s.buffer = noiseBuf;
  const f = AC.createBiquadFilter(); f.type = ftype; f.frequency.value = freq;
  const g = AC.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(musicBus);
  s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
}
function kick(t) {
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(150, t);
  o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
  g.gain.setValueAtTime(0.9, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
  o.connect(g); g.connect(musicBus);
  o.start(t); o.stop(t + 0.22);
}
function playStep(i, t) {
  const bar = Math.floor(i / 16) % 4, s = i % 16, ch = CHORDS[bar];
  if (s % 4 === 0) kick(t);
  if (s === 4 || s === 12) noiseHit(t, 0.12, 0.22, 'bandpass', 1600);
  if (s % 2 === 0) noiseHit(t, 0.04, s % 4 === 2 ? 0.10 : 0.04, 'highpass', 7000);
  if (s % 2 === 0) {                                   // bouncing bass: root, octave, root, octave…
    const m = ch.bass + ((s / 2) % 2 ? 12 : 0);
    tone(mtof(m), t, STEP * 1.8, 'triangle', 0.35, musicBus);
  }
  const lift = bar === 3 ? 12 : 0;                     // last bar of the loop jumps up an octave
  tone(mtof(ch.arp[ARP[s]] + lift), t, STEP * 0.9, 'square', 0.05, musicBus);
}
function pump() {
  if (!AC) return;
  if (nextT < AC.currentTime - 0.3) nextT = AC.currentTime + 0.05;   // woke up late: resync
  while (nextT < AC.currentTime + 0.15) {
    playStep(stepI, nextT);
    nextT += STEP;
    stepI = (stepI + 1) % 64;
  }
}
function startMusic() {
  if (!settings.music || musicTimer || !getAC()) return;
  const now = AC.currentTime;
  nextT = now + 0.08; stepI = 0;
  musicBus.gain.cancelScheduledValues(now);
  musicBus.gain.setValueAtTime(0.0001, now);
  musicBus.gain.linearRampToValueAtTime(MUSIC_VOL, now + 0.6);
  musicTimer = setInterval(pump, 25);
}
function stopMusic() {
  if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
  if (AC && musicBus) {
    const now = AC.currentTime;
    musicBus.gain.cancelScheduledValues(now);
    musicBus.gain.setValueAtTime(musicBus.gain.value, now);
    musicBus.gain.linearRampToValueAtTime(0, now + 0.25);
  }
}
document.addEventListener('visibilitychange', () => {
  if (!AC) return;
  if (document.hidden) AC.suspend(); else if (musicTimer || settings.sound) AC.resume();
});

/* ---------------- screens + menu ---------------- */
function show(name) {
  $$('.screen').forEach(s => s.classList.toggle('active', s.id === name));
}

function subButton(id, name, blurb, extraClass) {
  const b = document.createElement('button');
  b.className = 'sub-btn' + (extraClass ? ' ' + extraClass : '') + (sel.sub === id ? ' on' : '');
  b.innerHTML = esc(name) + (blurb ? '<small>' + esc(blurb) + '</small>' : '');
  b.addEventListener('click', () => { sel.sub = id; savePrefs(); renderMenu(); });
  return b;
}
function renderMenu() {
  $('#gameTitle span').textContent = GAME_TITLE;
  document.title = GAME_TITLE;

  const cr = $('#chapterRow'); cr.innerHTML = '';
  CHAPTERS.forEach(c => {
    const b = document.createElement('button');
    b.className = 'chip' + (c.id === sel.chapter ? ' on' : '');
    b.textContent = c.title;
    b.addEventListener('click', () => {
      if (sel.chapter !== c.id) { sel.chapter = c.id; sel.sub = c.subtopics[0].id; }
      savePrefs(); renderMenu();
    });
    cr.appendChild(b);
  });

  const sg = $('#subGrid'); sg.innerHTML = '';
  const ch = chapter();
  ch.subtopics.forEach(s => sg.appendChild(subButton(s.id, s.name, s.blurb)));
  if (ch.subtopics.length > 1) sg.appendChild(subButton('all', 'All topics mixed', 'a bit of everything', 'mix'));

  $('#optMusic').textContent = 'Music: ' + (settings.music ? 'ON' : 'OFF');
  $('#optSound').textContent = 'Sound effects: ' + (settings.sound ? 'ON' : 'OFF');
  $$('[data-time]').forEach(b => b.classList.toggle('on', +b.dataset.time === settings.time));
}
$('#optMusic').addEventListener('click', () => { settings.music = !settings.music; savePrefs(); renderMenu(); });
$('#optSound').addEventListener('click', () => { settings.sound = !settings.sound; savePrefs(); renderMenu(); });
$$('[data-time]').forEach(b => b.addEventListener('click', () => { settings.time = +b.dataset.time; savePrefs(); renderMenu(); }));
$$('[data-mode]').forEach(b => b.addEventListener('click', () => startGame(b.dataset.mode)));
$('#quit').addEventListener('click', toMenu);
$('#musicBtn').addEventListener('click', () => {
  settings.music = !settings.music; savePrefs();
  $('#musicBtn').classList.toggle('off', !settings.music);
  if (settings.music) startMusic(); else stopMusic();
});

function toMenu() {
  stopTimer();
  stopMusic();
  if (G) G.ended = true;
  hideBanner();
  renderMenu();
  show('menu');
}

/* ---------------- round generation ---------------- */
function factRound(sub, f, key) {
  const seen = new Set([low(f.a)]);
  const block = new Set((f.alsoTrue || []).map(low));
  const tiles = [{ text: f.a, correct: true }];
  const add = w => {
    const k = low(w);
    if (seen.has(k) || block.has(k) || tiles.length >= 9) return;
    seen.add(k); tiles.push({ text: w, correct: false });
  };
  (f.wrong || []).forEach(add);
  shuffle(sub.terms || []).forEach(add);
  return { key, sub, clue: f.q, answerText: f.a, targets: [f.a], tiles };
}
function catRound(sub, c, key) {
  const t = Math.min(c.items.length, Math.random() < 0.5 ? 3 : 4);
  const targets = shuffle(c.items).slice(0, t);
  const own = new Set(c.items.map(low));
  const others = [...new Set(sub.categories.filter(x => x !== c).flatMap(x => x.items))].filter(i => !own.has(low(i)));
  const distract = shuffle(others).slice(0, 9 - t);
  return {
    key, sub, clue: c.clue, answerText: targets.join(', '), targets,
    tiles: targets.map(x => ({ text: x, correct: true })).concat(distract.map(x => ({ text: x, correct: false })))
  };
}
function makeRound() {
  let round = null;
  const last = G.recent[G.recent.length - 1];
  for (let tries = 0; tries < 30 && !round; tries++) {
    const sub = pick(G.subs), strict = tries < 25;
    if (sub.facts && sub.facts.length && Math.random() < 0.3) {
      // questions: don't repeat any of the last few
      const f = pick(sub.facts), key = 'f:' + sub.id + ':' + f.q;
      if (strict && G.recent.includes(key)) continue;
      round = factRound(sub, f, key);
    } else {
      // sort rounds: only avoid the same clue twice in a row (a pair has just 2 clues)
      const c = pick(sub.categories), key = 'c:' + sub.id + ':' + c.name;
      if (strict && key === last) continue;
      round = catRound(sub, c, key);
    }
  }
  G.recent.push(round.key);
  if (G.recent.length > 4) G.recent.shift();
  return round;
}

/* ---------------- game flow ---------------- */
function startGame(mode) {
  stopTimer();
  getAC();                                   // must happen inside the tap so iPad allows sound
  const players = mode === 'solo' ? 1 : 2;
  G = {
    mode, players, subs: activeSubs(), label: selLabel(), mixed: sel.sub === 'all',
    scores: [0, 0], round: 0, cleared: 0, review: [], reviewKeys: new Set(), recent: [], cur: null,
    found: [0, 0], lockedUntil: [0, 0], layout: [[], []], els: [[], []],
    busy: false, ended: false, mistake: false, deadline: 0
  };
  document.body.classList.toggle('solo', mode === 'solo');
  $('#zone0 .pname').textContent = mode === 'solo' ? 'Score' : 'Player 1';
  $('#musicBtn').classList.toggle('off', !settings.music);
  show('game');
  if (mode === 'solo') G.deadline = Date.now() + settings.time * 1000;
  startMusic();
  nextRound();
  timerId = setInterval(tick, 100);
}
function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }

function nextRound() {
  if (!G || G.ended) return;
  if (G.mode === 'partner' && G.round >= PARTNER_ROUNDS) return endGame();
  G.round++;
  G.busy = false; G.mistake = false;
  G.found = [0, 0]; G.lockedUntil = [0, 0];
  G.cur = makeRound();
  if (G.mode === 'partner') G.deadline = Date.now() + PARTNER_ROUND_SECONDS * 1000;
  hideBanner();
  renderRound();
  updateHud();
}

function renderRound() {
  const r = G.cur;
  const cols = shuffle(PALETTE).concat(shuffle(PALETTE));
  for (let p = 0; p < G.players; p++) {
    const z = $('#zone' + p);
    z.classList.remove('locked');
    $('.clue-text', z).textContent = r.clue;
    const tag = $('.clue-tag', z);
    tag.textContent = r.sub.name;
    tag.classList.toggle('show', G.mixed);
    const grid = $('.grid', z);
    grid.innerHTML = '';
    G.els[p] = [];
    G.layout[p] = shuffle(r.tiles);
    G.layout[p].forEach((t, i) => {
      const b = document.createElement('button');
      b.className = 'tile c-' + cols[i];
      b.textContent = t.text;
      b.addEventListener('pointerdown', e => { e.preventDefault(); onTap(p, i); });
      grid.appendChild(b);
      G.els[p].push(b);
    });
  }
}

function updateHud() {
  $('#zone0 .pscore').textContent = G.mode === 'solo' ? G.scores[0] : '⭐ ' + G.scores[0];
  $('#zone1 .pscore').textContent = '⭐ ' + G.scores[1];
  if (G.mode === 'partner') $('#info').textContent = 'Round ' + G.round + ' / ' + PARTNER_ROUNDS;
}

function tick() {
  if (!G || G.ended) return;
  const left = Math.max(0, (G.deadline - Date.now()) / 1000);
  if (G.mode === 'solo') {
    $('#info').textContent = '⏱ ' + Math.ceil(left) + 's   ·   Cleared: ' + G.cleared;
    $('#bar').style.transform = 'scaleX(' + Math.min(1, left / settings.time) + ')';
    if (left <= 0) endGame();
  } else if (!G.busy) {
    $('#bar').style.transform = 'scaleX(' + Math.min(1, left / PARTNER_ROUND_SECONDS) + ')';
    if (left <= 0) roundDone(null);
  }
}

function onTap(p, idx) {
  if (!G || G.ended || G.busy) return;
  if (G.lockedUntil[p] > Date.now()) return;
  const el = G.els[p][idx], t = G.layout[p][idx];
  if (!el || el.classList.contains('found')) return;

  if (t.correct) {
    el.classList.add('found');
    G.found[p]++;
    sfx.good();
    if (G.mode === 'solo') { G.scores[0] += 10; updateHud(); }
    if (G.found[p] >= G.cur.targets.length) roundDone(p);
  } else {
    sfx.bad();
    el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
    if (!G.mistake) {
      G.mistake = true;
      const k = G.cur.clue + '|' + G.cur.answerText;
      if (!G.reviewKeys.has(k)) { G.reviewKeys.add(k); G.review.push({ clue: G.cur.clue, answer: G.cur.answerText }); }
    }
    const lockMs = G.mode === 'solo' ? 500 : 1500;
    G.lockedUntil[p] = Date.now() + lockMs;
    const z = $('#zone' + p);
    z.classList.add('locked');
    setTimeout(() => z.classList.remove('locked'), lockMs);
    if (G.mode === 'solo') { G.scores[0] = Math.max(0, G.scores[0] - 5); updateHud(); }
  }
}

function roundDone(winner) {
  if (!G || G.ended || G.busy) return;
  G.busy = true;
  if (G.mode === 'solo') {
    G.scores[0] += 20; G.cleared++;
    G.deadline += SOLO_BONUS_SECONDS * 1000;
    updateHud(); sfx.win();
    setTimeout(nextRound, 450);
    return;
  }
  if (winner === null) {
    sfx.bad();
    for (let p = 0; p < 2; p++) G.els[p].forEach((b, i) => { if (G.layout[p][i].correct) b.classList.add('reveal'); });
    showBanner("Time's up!", 'Answer: ' + G.cur.answerText);
  } else {
    G.scores[winner]++;
    sfx.win();
    showBanner('Player ' + (winner + 1) + ' wins the round!', 'Answer: ' + G.cur.answerText);
  }
  updateHud();
  setTimeout(nextRound, 2400);
}

/* ---------------- banner ---------------- */
function showBanner(msg, sub) {
  $$('#banner .bmsg').forEach(e => e.textContent = msg);
  $$('#banner .bsub').forEach(e => e.textContent = sub || '');
  $('#banner').classList.add('show');
}
function hideBanner() { $('#banner').classList.remove('show'); }

/* ---------------- results ---------------- */
function endGame() {
  if (!G || G.ended) return;
  G.ended = true;
  stopTimer();
  stopMusic();
  hideBanner();

  let head;
  if (G.mode === 'solo') {
    head = '<h1><span>Time!</span></h1><p class="sub">Score: <b>' + G.scores[0] + '</b> &nbsp;·&nbsp; Rounds cleared: <b>' + G.cleared + '</b></p>';
  } else {
    const [a, b] = G.scores;
    const msg = a === b ? "It's a tie!" : 'Player ' + (a > b ? 1 : 2) + ' wins!';
    head = '<h1><span>' + msg + '</span></h1><p class="sub">Player 1: <b>' + a + '</b> &nbsp;·&nbsp; Player 2: <b>' + b + '</b></p>';
  }
  const review = G.review.length
    ? '<div class="review"><h3>Review these:</h3><ul>' +
      G.review.map(r => '<li>' + esc(r.clue) + ' → <b>' + esc(r.answer) + '</b></li>').join('') + '</ul></div>'
    : '<div class="review"><h3>No mistakes. Great job! 🎉</h3></div>';

  $('#results').innerHTML = '<div class="menuInner">' + head +
    '<p class="sub">' + esc(G.label) + '</p>' + review +
    '<button class="big again" id="again">Play again</button>' +
    '<button class="big ghost" id="home">Change topic</button></div>';
  show('results');
  sfx.win();
  const mode = G.mode;
  $('#again').addEventListener('click', () => startGame(mode));
  $('#home').addEventListener('click', toMenu);
}

/* ---------------- content check (warnings show in the browser console) ---------------- */
function checkContent() {
  CHAPTERS.forEach(ch => ch.subtopics.forEach(s => {
    const tag = ch.title + ' / ' + s.name + ': ';
    if (!s.categories || s.categories.length < 2) console.warn(tag + 'needs at least 2 categories');
    (s.categories || []).forEach(c => { if (c.items.length < 6) console.warn(tag + 'category "' + c.name + '" has fewer than 6 items'); });
    if ((s.terms || []).length < 9) console.warn(tag + 'needs 9+ terms to fill fact boards');
    (s.facts || []).forEach(f => { if (!f.q || !f.a) console.warn(tag + 'a fact is missing q or a'); });
  }));
}

/* ---------------- init ---------------- */
checkContent();
loadPrefs();
renderMenu();
})();
