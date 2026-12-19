/* 練耳路線 2.0.0 — one path, real recordings. Progress key: ear-trainer-path-v1 */
(function () {
'use strict';
const KEY = 'ear-trainer-path-v1';
const OLD_KEYS = ['soundcheck-v1','soundcheck-course-v1','soundcheck-sunny-v2','soundcheck-workspace-v1','soundcheck-learning-v1','soundcheck-moss-v1','soundcheck-fx-presets-v1','soundcheck-loop-v1','et-theme'];
const SR = 44100, CLIP = 5.0;

const SRC = {
  'full-mix': '樂隊 full mix',
  'female-spoken': '女聲講嘢',
  'male-spoken': '男聲講嘢',
  'drum-kit': '鼓組',
  'bass': '電貝斯',
  'acoustic-guitar': '木結他',
  'piano': '鋼琴',
  'snare': '小鼓',
  'overhead': 'overhead 鈸',
  'sibilant-voice': '女聲齒音'
};
const STEREO = ['drum-kit', 'full-mix', 'acoustic-guitar'];

const STAGES = [
  { n: 0, title: '聽 A/B', desc: '分辨兩段聲有冇分別', rule: '最近 10 題啱 9 題或以上', win: 10, need: 9 },
  { n: 1, title: '高低同多少', desc: '邊個亮啲、邊個低頻多啲', rule: '最近 20 題啱 17 題或以上（85%）', win: 20, need: 17 },
  { n: 2, title: 'Octave 頻率', desc: '大 boost 喺邊個 octave', rule: '最近 10 題啱 8 題或以上（80%）', win: 10, need: 8 },
  { n: 3, title: 'Boost 定 Cut、低中高', desc: '判斷方向同頻段', rule: '最近 10 題啱 8 題或以上（80%）', win: 10, need: 8 },
  { n: 4, title: '人聲問題', desc: 'mud、boxy、nasal、harsh、齒音', rule: '最近 10 題啱 8 題或以上（80%）', win: 10, need: 8 },
  { n: 5, title: '1/3 octave、細量、Q', desc: '頻率細到 1/3 octave，±3 至 ±6 dB，闊 Q／窄 Q', rule: '最近 12 題有 9 題或以上（75%）頻率喺 1/3 octave 內而且方向啱', win: 12, need: 9 },
  { n: 6, title: '自己修正 EQ', desc: '聽到問題，自己調 EQ 修正', rule: '最近 8 題有 6 題或以上（75%）修正頻率喺 1/3 octave 內，而且修正量誤差唔超過 3 dB', win: 8, need: 6 },
  { n: 7, title: '壓縮', desc: '壓縮輕定重、attack 快定慢', rule: '最近 10 題啱 8 題或以上（80%）', win: 10, need: 8 },
  { n: 8, title: 'Gain 同頭房', desc: '邊個削頂、要減 gain', rule: '最近 10 題啱 8 題或以上（80%）', win: 10, need: 8 },
  { n: 9, title: '空間', desc: '梳狀濾波、極性、reverb、delay、左右', rule: '最近 12 題啱 9 題或以上（75%）', win: 12, need: 9 },
  { n: 10, title: '現場綜合', desc: 'feedback ringing 頻率、soundcheck 問題', rule: '最近 10 題啱 8 題或以上（80%）；feedback 題頻率要啱', win: 10, need: 8 }
];

// ---------- state ----------
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.v === 1) return s; } catch (e) {}
  return { v: 1, stages: {}, passed: [], current: null };
}
let state = load();
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
function hist(n) { const k = String(n); if (!state.stages[k]) state.stages[k] = { h: [] }; return state.stages[k]; }
function unlocked(n) { return n === 0 || state.passed.includes(n - 1); }
function firstOpen() { for (let i = 0; i < STAGES.length; i++) if (!state.passed.includes(i)) return i; return STAGES.length - 1; }
function checkPass(n) {
  const st = STAGES[n], h = hist(n).h;
  if (state.passed.includes(n) || h.length < st.win) return false;
  const recent = h.slice(-st.win);
  if (recent.filter(Boolean).length >= st.need) { state.passed.push(n); state.passed.sort((a, b) => a - b); return true; }
  return false;
}
function recentText(n) {
  const st = STAGES[n], h = hist(n).h, r = h.slice(-st.win);
  if (!r.length) return '未開始';
  return '最近 ' + r.length + ' 題啱 ' + r.filter(Boolean).length + ' 題';
}

// ---------- audio ----------
let ctx = null;
const buffers = {};
function ac() { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; }
async function getBuf(id) {
  if (buffers[id]) return buffers[id];
  const r = await fetch('samples/' + id + '.mp3');
  if (!r.ok) throw new Error('load ' + id);
  const ab = await r.arrayBuffer();
  buffers[id] = await ac().decodeAudioData(ab);
  return buffers[id];
}
function clipOf(buf, offset) {
  const len = Math.floor(CLIP * SR);
  const out = new AudioBuffer({ numberOfChannels: 2, length: len, sampleRate: SR });
  const srcLen = buf.length;
  const start = Math.floor((offset || 0) * buf.sampleRate) % srcLen;
  for (let c = 0; c < 2; c++) {
    const src = buf.getChannelData(Math.min(c, buf.numberOfChannels - 1));
    const dst = out.getChannelData(c);
    for (let i = 0; i < len; i++) dst[i] = src[(start + i) % srcLen];
    const f = Math.floor(0.02 * SR);
    for (let i = 0; i < f; i++) { dst[i] *= i / f; dst[len - 1 - i] *= i / f; }
  }
  return out;
}
function rms(b) { let s = 0, n = 0; for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) { s += d[i] * d[i]; n++; } } return Math.sqrt(s / n); }
function peak(b) { let p = 0; for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) p = Math.max(p, Math.abs(d[i])); } return p; }
function gainBuf(b, g) { for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] *= g; } return b; }
function matchLevel(b, refRms) {
  gainBuf(b, refRms / (rms(b) || 1e-9));
  const p = peak(b); if (p > 0.95) gainBuf(b, 0.95 / p);
  return b;
}
function copyBuf(b) { const o = new AudioBuffer({ numberOfChannels: b.numberOfChannels, length: b.length, sampleRate: b.sampleRate }); for (let c = 0; c < b.numberOfChannels; c++) o.copyToChannel(b.getChannelData(c), c); return o; }

// fx: list of ops applied in OfflineAudioContext
async function render(clip, ops) {
  const tail = ops.some(o => o.t === 'reverb' || o.t === 'delay') ? Math.floor(1.2 * SR) : 0;
  const oc = new OfflineAudioContext(2, clip.length + tail, SR);
  const src = oc.createBufferSource(); src.buffer = clip;
  let node = src;
  for (const o of ops) {
    if (o.t === 'peak' || o.t === 'lowshelf' || o.t === 'highshelf' || o.t === 'notch' || o.t === 'lowpass' || o.t === 'highpass') {
      const f = oc.createBiquadFilter(); f.type = o.t; f.frequency.value = o.f;
      if (o.g != null) f.gain.value = o.g; if (o.q != null) f.Q.value = o.q;
      node.connect(f); node = f;
    } else if (o.t === 'comp') {
      const c = oc.createDynamicsCompressor();
      c.threshold.value = o.threshold; c.ratio.value = o.ratio; c.attack.value = o.attack; c.release.value = o.release; c.knee.value = o.knee == null ? 6 : o.knee;
      node.connect(c); node = c;
    } else if (o.t === 'gain') {
      const g = oc.createGain(); g.gain.value = o.g; node.connect(g); node = g;
    } else if (o.t === 'comb') {
      const sum = oc.createGain(); node.connect(sum);
      const d = oc.createDelay(0.1); d.delayTime.value = o.ms / 1000;
      const dg = oc.createGain(); dg.gain.value = o.polarity || 0.9;
      node.connect(d); d.connect(dg); dg.connect(sum); node = sum;
    } else if (o.t === 'delay') {
      const sum = oc.createGain(); node.connect(sum);
      const d = oc.createDelay(1.0); d.delayTime.value = o.ms / 1000;
      const dg = oc.createGain(); dg.gain.value = o.level;
      const fb = oc.createGain(); fb.gain.value = o.fb || 0.25;
      node.connect(d); d.connect(dg); dg.connect(sum); d.connect(fb); fb.connect(d); node = sum;
    } else if (o.t === 'reverb') {
      const sum = oc.createGain(); node.connect(sum);
      const cv = oc.createConvolver(); cv.buffer = irBuf(oc, o.decay);
      const w = oc.createGain(); w.gain.value = o.wet;
      node.connect(cv); cv.connect(w); w.connect(sum); node = sum;
    } else if (o.t === 'pan') {
      const p = oc.createStereoPanner(); p.pan.value = o.pan; node.connect(p); node = p;
    } else if (o.t === 'ring') {
      const sum = oc.createGain(); node.connect(sum);
      const osc = oc.createOscillator(); osc.type = 'sine'; osc.frequency.value = o.f;
      const g = oc.createGain(); const lvl = rms(clip) * (o.level || 0.5);
      g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(lvl, 0.8); g.gain.setValueAtTime(lvl, CLIP - 0.3); g.gain.linearRampToValueAtTime(0, CLIP);
      osc.connect(g); g.connect(sum); osc.start(0); osc.stop(CLIP); node = sum;
    }
  }
  node.connect(oc.destination); src.start(0);
  return await oc.startRendering();
}
let irCache = {};
function irBuf(oc, decay) {
  const key = decay; if (irCache[key]) return irCache[key];
  const len = Math.floor(decay * SR); const b = oc.createBuffer(2, len, SR);
  let seed = 12345; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x3fffffff - 1; };
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = rnd() * Math.pow(1 - i / len, 2.5); }
  irCache[key] = b; return b;
}
function clipHard(b, driveDb, ceil) {
  const g = Math.pow(10, driveDb / 20); const o = copyBuf(b);
  for (let c = 0; c < 2; c++) { const d = o.getChannelData(c); for (let i = 0; i < d.length; i++) { let v = d[i] * g; if (v > ceil) v = ceil; else if (v < -ceil) v = -ceil; d[i] = v; } }
  return o;
}
let playing = null;
function stopPlay() { if (playing) { try { playing.src.stop(); } catch (e) {} playing = null; } document.querySelectorAll('.playing').forEach(e => e.classList.remove('playing')); }
function playBuf(b, btn) {
  stopPlay(); const c = ac(); const s = c.createBufferSource(); s.buffer = b; const g = c.createGain(); g.gain.value = 0.9; s.connect(g); g.connect(c.destination);
  s.onended = () => { if (playing && playing.src === s) { playing = null; if (btn) btn.classList.remove('playing'); } };
  s.start(); playing = { src: s }; if (btn) btn.classList.add('playing');
}
function playSine(f, btn) {
  stopPlay(); const c = ac(); const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f; const g = c.createGain();
  g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(0.15, c.currentTime + 0.03); g.gain.setValueAtTime(0.15, c.currentTime + 1.4); g.gain.linearRampToValueAtTime(0, c.currentTime + 1.5);
  o.connect(g); g.connect(c.destination); o.onended = () => { if (playing && playing.src === o) { playing = null; if (btn) btn.classList.remove('playing'); } };
  o.start(); o.stop(c.currentTime + 1.55); playing = { src: o }; if (btn) btn.classList.add('playing');
}

// ---------- question helpers ----------
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fmtF = f => f >= 1000 ? (f / 1000).toFixed(f % 1000 ? 1 : 0).replace('.0', '') + ' kHz' : f + ' Hz';
const OCT = [125, 250, 500, 1000, 2000, 4000, 8000];
const THIRD = [100, 125, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3150, 4000, 5000, 6300, 8000];
const withinThird = (a, b) => Math.abs(Math.log2(a / b)) <= 1 / 6 + 1e-9;
const Q_OCT = 1.41, Q_THIRD = 4.32;

async function base(srcId) { const buf = await getBuf(srcId); const off = Math.random() * Math.max(0.1, buf.duration - CLIP - 0.2); const clip = clipOf(buf, off); return { clip, ref: rms(clip) }; }
async function variant(b, ops, match) { const out = await render(b.clip, ops); if (match !== false) matchLevel(out, b.ref); return out; }

// Each generator returns { src, testTone, prompt, plays:[{label, buf|sine}], answers:[{id,label}], correct, explain(ans), judge(ans)->bool, kind }
const GEN = {};

GEN[0] = async () => {
  const src = pick(['full-mix', 'female-spoken']); const b = await base(src);
  const A = await variant(b, []);
  const same = Math.random() < 0.5;
  let B = A, what = '';
  if (!same) {
    const kind = pick(['bright', 'bass', 'mid']);
    if (kind === 'bright') { B = await variant(b, [{ t: 'highshelf', f: 3000, g: 7 }]); what = 'B 高頻加咗'; }
    else if (kind === 'bass') { B = await variant(b, [{ t: 'lowshelf', f: 150, g: 7 }]); what = 'B 低頻加咗'; }
    else { const f = pick([500, 1000, 2000]); B = await variant(b, [{ t: 'peak', f, g: 8, q: Q_OCT }]); what = 'B 喺 ' + fmtF(f) + ' 附近加咗'; }
  }
  return { src, prompt: 'A 同 B 有冇分別？', plays: [{ label: '▶ 播 A', buf: A }, { label: '▶ 播 B', buf: B }],
    answers: [{ id: 'same', label: '一樣' }, { id: 'diff', label: '唔一樣' }], correct: same ? 'same' : 'diff',
    explain: () => same ? '兩段係同一個版本。' : '兩段唔一樣：' + what + '。' };
};

GEN[1] = async () => {
  const bright = Math.random() < 0.5;
  const src = bright ? pick(['drum-kit', 'full-mix', 'overhead']) : pick(['drum-kit', 'full-mix']); const b = await base(src);
  const amt = 7;
  const plain = await variant(b, []);
  const changed = bright ? await variant(b, [{ t: 'highshelf', f: 2500, g: amt }]) : await variant(b, [{ t: 'lowshelf', f: 160, g: amt }]);
  const changedIsA = Math.random() < 0.5;
  const A = changedIsA ? changed : plain, B = changedIsA ? plain : changed;
  const ans = changedIsA ? 'A' : 'B';
  return { src, prompt: bright ? '邊個亮啲（高頻多啲）？' : '邊個低頻多啲？', plays: [{ label: '▶ 播 A', buf: A }, { label: '▶ 播 B', buf: B }],
    answers: [{ id: 'A', label: 'A' }, { id: 'B', label: 'B' }], correct: ans,
    explain: () => ans + ' 係' + (bright ? '高頻加咗 ' : '低頻加咗 ') + amt + ' dB 嗰個。' };
};

GEN[2] = async () => {
  const f = pick(OCT);
  const src = f >= 4000 ? pick(['overhead', 'drum-kit']) : pick(['female-spoken', 'male-spoken', 'drum-kit', 'full-mix']);
  const b = await base(src);
  const X = await variant(b, [{ t: 'peak', f, g: 12, q: Q_OCT }]);
  const O = await variant(b, []);
  return { src, prompt: 'Boost 喺邊個 octave？', plays: [{ label: '▶ 播原聲', buf: O }, { label: '▶ 播處理後', buf: X }],
    answers: OCT.map(v => ({ id: String(v), label: fmtF(v) })), correct: String(f), cols: 2,
    explain: () => 'Boost 喺 ' + fmtF(f) + '，+12 dB，闊度大約一個 octave。' };
};

const REGION = { low: [125, 250], mid: [500, 1000, 2000], high: [4000, 8000] };
const REGION_NAME = { low: '低頻', mid: '中頻', high: '高頻' };
GEN[3] = async () => {
  const region = pick(['low', 'mid', 'high']); const f = pick(REGION[region]); const boost = Math.random() < 0.5;
  const src = region === 'high' ? pick(['overhead', 'drum-kit']) : pick(['female-spoken', 'male-spoken', 'drum-kit', 'full-mix', 'piano']);
  const b = await base(src);
  const X = await variant(b, [{ t: 'peak', f, g: boost ? 10 : -10, q: Q_OCT }]); const O = await variant(b, []);
  const correct = (boost ? 'boost' : 'cut') + '-' + region;
  const answers = [];
  for (const d of ['boost', 'cut']) for (const r of ['low', 'mid', 'high']) answers.push({ id: d + '-' + r, label: (d === 'boost' ? 'Boost' : 'Cut') + ' · ' + REGION_NAME[r] });
  return { src, prompt: '呢段係 boost 定 cut？喺低、中定高頻？', plays: [{ label: '▶ 播原聲', buf: O }, { label: '▶ 播處理後', buf: X }],
    answers, correct, explain: () => (boost ? 'Boost +10 dB' : 'Cut −10 dB') + ' 喺 ' + fmtF(f) + '（' + REGION_NAME[region] + '）。' };
};

const VOCAL = [
  { id: 'mud', label: 'Mud 混濁', f: 250, q: 1.0, g: 9, note: '250 Hz 附近加咗，聽落混濁' },
  { id: 'boxy', label: 'Boxy 箱聲', f: 500, q: 1.6, g: 10, note: '500 Hz 附近加咗，有箱聲' },
  { id: 'nasal', label: 'Nasal 鼻音', f: 1000, q: 2.0, g: 10, note: '1 kHz 附近加咗，有鼻音' },
  { id: 'harsh', label: 'Harsh 刺耳', f: 3150, q: 1.6, g: 9, note: '3 kHz 附近加咗，聽落刺耳' },
  { id: 'sib', label: '齒音 Sibilance', f: 7000, q: 1.4, g: 10, note: '7 kHz 附近加咗，齒音突出' }
];
GEN[4] = async () => {
  const p = pick(VOCAL);
  const src = p.id === 'sib' ? 'female-spoken' : pick(['female-spoken', 'male-spoken']);
  const b = await base(src);
  const X = await variant(b, [{ t: 'peak', f: p.f, g: p.g, q: p.q }]); const O = await variant(b, []);
  return { src, prompt: '呢段人聲有咩問題？', plays: [{ label: '▶ 播原聲', buf: O }, { label: '▶ 播有問題', buf: X }],
    answers: VOCAL.map(v => ({ id: v.id, label: v.label })), correct: p.id, cols: 1,
    explain: () => p.label + '：' + p.note + '。' };
};

GEN[5] = async () => {
  const f = pick(THIRD); const boost = Math.random() < 0.5; const amt = pick([3, 4, 5, 6]); const narrow = Math.random() < 0.5;
  const src = f >= 4000 ? pick(['overhead', 'drum-kit']) : pick(['female-spoken', 'drum-kit', 'full-mix', 'acoustic-guitar', 'piano', 'bass']);
  const b = await base(src);
  const X = await variant(b, [{ t: 'peak', f, g: boost ? amt : -amt, q: narrow ? 6 : 0.9 }]); const O = await variant(b, []);
  return { src, kind: 'freq-dir', prompt: '揀頻率同方向（boost／cut）', plays: [{ label: '▶ 播原聲', buf: O }, { label: '▶ 播處理後', buf: X }],
    freqs: THIRD, correctFreq: f, correctDir: boost ? 'boost' : 'cut',
    q: narrow ? 'narrow' : 'wide',
    explain: () => (boost ? 'Boost +' : 'Cut −') + amt + ' dB 喺 ' + fmtF(f) + '，' + (narrow ? '窄 Q' : '闊 Q') + '。' };
};

GEN[6] = async () => {
  const f = pick([160, 250, 400, 630, 1000, 1600, 2500, 4000]); const boost = Math.random() < 0.5; const amt = pick([6, 8, 9]);
  const src = f >= 4000 ? pick(['overhead', 'drum-kit']) : pick(['female-spoken', 'male-spoken', 'full-mix']);
  const b = await base(src);
  const P = await variant(b, [{ t: 'peak', f, g: boost ? amt : -amt, q: 1.2 }]); const O = await variant(b, []);
  return { src, kind: 'correct', prompt: '聽下有咩問題，然後自己調 EQ 修正，令佢接近原聲', plays: [{ label: '▶ 播有問題', buf: P }, { label: '▶ 播原聲（參考）', buf: O }],
    problem: P, clipBase: b, pf: f, pg: boost ? amt : -amt,
    explain: () => '問題係 ' + fmtF(f) + ' ' + (boost ? '+' : '−') + amt + ' dB，所以要喺 ' + fmtF(f) + ' ' + (boost ? 'cut ' : 'boost ') + amt + ' dB。' };
};

GEN[7] = async () => {
  const src = pick(['drum-kit', 'bass', 'snare', 'female-spoken']); const b = await base(src);
  const mode = pick(['amount', 'attack']);
  if (mode === 'amount') {
    const heavyIsA = Math.random() < 0.5;
    const light = await variant(b, [{ t: 'comp', threshold: -16, ratio: 2, attack: 0.01, release: 0.15 }]);
    const heavy = await variant(b, [{ t: 'comp', threshold: -36, ratio: 12, attack: 0.003, release: 0.1 }]);
    return { src, prompt: '邊個壓縮重啲？', plays: [{ label: '▶ 播 A', buf: heavyIsA ? heavy : light }, { label: '▶ 播 B', buf: heavyIsA ? light : heavy }],
      answers: [{ id: 'A', label: 'A' }, { id: 'B', label: 'B' }], correct: heavyIsA ? 'A' : 'B',
      explain: () => (heavyIsA ? 'A' : 'B') + ' 壓縮重啲（ratio 12:1），另一個係輕壓縮（2:1）。響度已經配對。' };
  }
  const fastIsA = Math.random() < 0.5;
  const fast = await variant(b, [{ t: 'comp', threshold: -32, ratio: 8, attack: 0.001, release: 0.12, knee: 0 }]);
  const slow = await variant(b, [{ t: 'comp', threshold: -32, ratio: 8, attack: 0.12, release: 0.12, knee: 0 }]);
  return { src, prompt: '邊個 attack 快啲（起音被壓扁）？', plays: [{ label: '▶ 播 A', buf: fastIsA ? fast : slow }, { label: '▶ 播 B', buf: fastIsA ? slow : fast }],
    answers: [{ id: 'A', label: 'A' }, { id: 'B', label: 'B' }], correct: fastIsA ? 'A' : 'B',
    explain: () => (fastIsA ? 'A' : 'B') + ' attack 快（1 ms），另一個 attack 慢（120 ms），起音保留得多啲。響度已經配對。' };
};

GEN[8] = async () => {
  const src = pick(['full-mix', 'drum-kit', 'female-spoken']); const b = await base(src);
  const clean = await variant(b, []);
  let clipped = clipHard(b.clip, 14, 0.25); matchLevel(clipped, b.ref);
  const clipIsA = Math.random() < 0.5;
  return { src, prompt: '邊個削頂（冇頭房），要減 gain？', plays: [{ label: '▶ 播 A', buf: clipIsA ? clipped : clean }, { label: '▶ 播 B', buf: clipIsA ? clean : clipped }],
    answers: [{ id: 'A', label: 'A' }, { id: 'B', label: 'B' }], correct: clipIsA ? 'A' : 'B',
    explain: () => (clipIsA ? 'A' : 'B') + ' 推高咗之後削頂，要減 gain。響度已經配對，所以要聽失真，唔係聽邊個大聲。' };
};

GEN[9] = async () => {
  const mode = pick(['comb', 'polarity', 'reverb', 'delay', 'pan']);
  if (mode === 'pan') {
    const src = pick(STEREO); const b = await base(src);
    const left = Math.random() < 0.5;
    const X = await variant(b, [{ t: 'pan', pan: left ? -0.8 : 0.8 }], false);
    return { src, stereo: true, prompt: '段聲偏左邊定右邊？', plays: [{ label: '▶ 播', buf: X }],
      answers: [{ id: 'L', label: '左邊' }, { id: 'R', label: '右邊' }], correct: left ? 'L' : 'R',
      explain: () => '段聲 pan 咗去' + (left ? '左' : '右') + '邊。用耳機或者立體聲喇叭先聽得清楚。' };
  }
  if (mode === 'polarity') {
    const src = pick(STEREO); const buf = await getBuf(src); const clip = clipOf(buf, Math.random() * Math.max(0.1, buf.duration - CLIP - 0.2));
    const inv = Math.random() < 0.5;
    const X = copyBuf(clip);
    if (inv) { const d = X.getChannelData(1); for (let i = 0; i < d.length; i++) d[i] = -d[i]; }
    // fold to mono so polarity inversion becomes cancellation
    const m = new AudioBuffer({ numberOfChannels: 2, length: X.length, sampleRate: SR });
    for (let i = 0; i < X.length; i++) { const v = (X.getChannelData(0)[i] + X.getChannelData(1)[i]) / 2; m.getChannelData(0)[i] = v; m.getChannelData(1)[i] = v; }
    return { src, stereo: true, prompt: '左右溝埋之後，有冇一邊極性反轉？', plays: [{ label: '▶ 播（mono 溝埋）', buf: m }],
      answers: [{ id: 'normal', label: '正常' }, { id: 'inv', label: '極性反轉' }], correct: inv ? 'inv' : 'normal',
      explain: () => inv ? '右聲道極性反轉，溝埋之後中間嘅聲會抵消，聽落薄、空。' : '兩邊極性正常，溝埋冇抵消。' };
  }
  if (mode === 'comb') {
    const src = pick(['acoustic-guitar', 'full-mix', 'female-spoken']); const b = await base(src);
    const combIsA = Math.random() < 0.5; const ms = pick([1, 2, 4]);
    const O = await variant(b, []); const C = await variant(b, [{ t: 'comb', ms }]);
    return { src, prompt: '邊個有梳狀濾波（comb）？', plays: [{ label: '▶ 播 A', buf: combIsA ? C : O }, { label: '▶ 播 B', buf: combIsA ? O : C }],
      answers: [{ id: 'A', label: 'A' }, { id: 'B', label: 'B' }], correct: combIsA ? 'A' : 'B',
      explain: () => (combIsA ? 'A' : 'B') + ' 加咗 ' + ms + ' ms 延遲再溝返，形成梳狀濾波，有空洞、金屬感。' };
  }
  if (mode === 'reverb') {
    const src = pick(['female-spoken', 'male-spoken', 'snare', 'acoustic-guitar']); const b = await base(src);
    const moreIsA = Math.random() < 0.5;
    const less = await variant(b, [{ t: 'reverb', decay: 1.6, wet: 0.12 }]); const more = await variant(b, [{ t: 'reverb', decay: 1.6, wet: 0.6 }]);
    return { src, prompt: '邊個 reverb 多啲？', plays: [{ label: '▶ 播 A', buf: moreIsA ? more : less }, { label: '▶ 播 B', buf: moreIsA ? less : more }],
      answers: [{ id: 'A', label: 'A' }, { id: 'B', label: 'B' }], correct: moreIsA ? 'A' : 'B',
      explain: () => (moreIsA ? 'A' : 'B') + ' reverb 多啲。用嘅係 dry 錄音做人聲參考，冇用 male-sung。' };
  }
  const src = pick(['snare', 'acoustic-guitar', 'female-spoken', 'piano']); const b = await base(src);
  const dIsA = Math.random() < 0.5; const ms = pick([120, 180, 250]);
  const O = await variant(b, []); const D = await variant(b, [{ t: 'delay', ms, level: 0.45, fb: 0.3 }]);
  return { src, prompt: '邊個有 delay（回音）？', plays: [{ label: '▶ 播 A', buf: dIsA ? D : O }, { label: '▶ 播 B', buf: dIsA ? O : D }],
    answers: [{ id: 'A', label: 'A' }, { id: 'B', label: 'B' }], correct: dIsA ? 'A' : 'B',
    explain: () => (dIsA ? 'A' : 'B') + ' 有 ' + ms + ' ms delay。' };
};

const FB = [315, 500, 800, 1250, 2000, 3150, 5000];
const SC = [
  { id: 'mud', ops: [{ t: 'peak', f: 250, g: 9, q: 1 }], label: 'Mud：250 Hz 附近太多', fix: 'cut250', fixLabel: '喺 250 Hz 附近 cut' },
  { id: 'harsh', ops: [{ t: 'peak', f: 3150, g: 9, q: 1.4 }], label: 'Harsh：3 kHz 附近太刺', fix: 'cut3k', fixLabel: '喺 3 kHz 附近 cut' },
  { id: 'clip', clip: true, label: '削頂失真', fix: 'gain', fixLabel: '減 gain' },
  { id: 'reverb', ops: [{ t: 'reverb', decay: 2.0, wet: 0.7 }], label: 'Reverb 太多', fix: 'reverb', fixLabel: '減少 reverb send' },
  { id: 'boom', ops: [{ t: 'lowshelf', f: 120, g: 9 }], label: '低頻太多、矇', fix: 'hpf', fixLabel: '低頻 cut／開高通' }
];
const FIXES = [
  { id: 'cut250', label: '喺 250 Hz 附近 cut' }, { id: 'cut3k', label: '喺 3 kHz 附近 cut' }, { id: 'gain', label: '減 gain' },
  { id: 'reverb', label: '減少 reverb send' }, { id: 'hpf', label: '低頻 cut／開高通' }
];
GEN[10] = async () => {
  if (Math.random() < 0.5) {
    const f = pick(FB); const src = pick(['full-mix', 'female-spoken']); const b = await base(src);
    const X = await variant(b, [{ t: 'ring', f, level: 0.45 }], false);
    return { src, testTone: true, kind: 'feedback', prompt: 'Feedback ringing 喺邊個頻率？', plays: [{ label: '▶ 播', buf: X }],
      answers: FB.map(v => ({ id: String(v), label: fmtF(v) })), correct: String(f), freq: f,
      explain: () => 'Ringing 喺 ' + fmtF(f) + '。現場做法係用窄 notch 喺呢個頻率 cut，唔好 cut 其他地方。' };
  }
  const p = pick(SC); const src = pick(['full-mix', 'female-spoken']); const b = await base(src);
  let X; if (p.clip) { X = clipHard(b.clip, 14, 0.25); matchLevel(X, b.ref); } else X = await variant(b, p.ops);
  return { src, prompt: 'Soundcheck：呢段有咩問題，應該點處理？', plays: [{ label: '▶ 播', buf: X }],
    answers: FIXES, correct: p.fix, cols: 1,
    explain: () => p.label + '，應該' + p.fixLabel + '。' };
};

// ---------- UI ----------
const app = document.getElementById('app');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let view = 'home', curStage = null, q = null, answered = false, qIndex = 0, justPassed = null;

function home() {
  stopPlay(); view = 'home';
  const cur = firstOpen(); const allDone = state.passed.length === STAGES.length;
  const st = STAGES[cur];
  const next = cur < STAGES.length - 1 ? STAGES[cur + 1] : null;
  const dots = STAGES.map(s => '<span class="dot ' + (state.passed.includes(s.n) ? 'done' : s.n === cur && !allDone ? 'cur' : '') + '"></span>').join('');
  const list = STAGES.map(s => {
    const done = state.passed.includes(s.n), open = unlocked(s.n);
    return '<li class="' + (open ? '' : 'locked') + '"><span class="n">' + s.n + '</span>' +
      (open ? '<button class="link" data-go="' + s.n + '">' + esc(s.title) + '</button>' : '<span>' + esc(s.title) + '</span>') +
      '<span class="st">' + (done ? '✓ 過咗' : open ? (s.n === cur ? '而家' : '已開') : '未開') + '</span></li>';
  }).join('');
  app.innerHTML =
    '<h1>練耳路線</h1><p class="sub">音響工程師聽力訓練 · 一關一關咁上</p>' +
    '<section class="card" id="todayCard">' +
      '<p class="kicker">今日練習</p>' +
      '<div class="stage-no">第 ' + cur + ' 關／共 11 關' + (allDone ? ' · 全部過咗' : '') + '</div>' +
      '<h2 id="curStage">' + esc(st.title) + '</h2>' +
      '<p class="sub" style="margin:0">' + esc(st.desc) + '</p>' +
      '<p class="rule">過關標準：' + esc(st.rule) + '<br>' + esc(recentText(cur)) + '</p>' +
      '<div class="dots" aria-hidden="true">' + dots + '</div>' +
      '<button class="primary" id="todayBtn">今日練習</button>' +
      '<p class="next" id="nextStage">' + (next ? '下一關：第 ' + next.n + ' 關 · ' + esc(next.title) : '呢個係最後一關，過咗之後可以返嚟任何一關重溫。') + '</p>' +
    '</section>' +
    '<details id="pathList"><summary>睇成條路線（11 關）</summary><ol class="path">' + list + '</ol></details>' +
    '<details id="more"><summary>其他</summary><div class="small-links">' +
      '<a href="legacy.html" id="legacyLink">舊版工具同課程</a>' +
      '<a href="samples/LICENCES.md" id="licLink">錄音來源同授權</a>' +
      '<button type="button" id="resetBtn">重設路線進度</button>' +
    '</div><p class="rule">舊版進度唔會被改動。路線進度另外儲存。</p></details>';
  document.getElementById('todayBtn').onclick = () => startStage(cur);
  app.querySelectorAll('[data-go]').forEach(b => b.onclick = () => startStage(+b.dataset.go));
  document.getElementById('resetBtn').onclick = () => { if (confirm('只會重設練耳路線進度，舊版進度唔會郁。確定？')) { state = { v: 1, stages: {}, passed: [], current: null }; save(); home(); } };
}

async function startStage(n) {
  if (!unlocked(n)) return;
  curStage = n; qIndex = 0; justPassed = null; view = 'exercise';
  await nextQuestion();
}

function srcLine(qq) {
  let s = '素材：' + esc(SRC[qq.src] || qq.src) + '（真人錄音）';
  if (qq.testTone) s += ' ＋ <span class="tag">測試音</span> sine 模擬 feedback';
  if (qq.stereo) s += ' · 立體聲檔';
  return s;
}

async function nextQuestion() {
  stopPlay(); answered = false; qIndex++;
  app.innerHTML = '<div class="topbar"><button id="backBtn">‹ 路線</button><span class="q-count">準備緊…</span></div>';
  document.getElementById('backBtn').onclick = home;
  try { q = await GEN[curStage](); } catch (e) { app.innerHTML += '<p class="feedback bad">載入錄音失敗：' + esc(e.message) + '</p>'; return; }
  q.stage = curStage;
  renderQuestion();
}

function header() {
  const st = STAGES[curStage];
  return '<div class="topbar"><button id="backBtn">‹ 路線</button><span class="q-count">第 ' + curStage + ' 關 · ' + esc(st.title) + ' · 第 ' + qIndex + ' 題</span></div>';
}

function renderQuestion() {
  const st = STAGES[curStage];
  let body = '<p class="prompt" id="prompt">' + esc(q.prompt) + '</p>';
  body += '<div class="plays ' + (q.plays.length === 1 ? 'one' : '') + '">' + q.plays.map((p, i) => '<button data-play="' + i + '">' + esc(p.label) + '</button>').join('') + '</div>';
  if (q.kind === 'freq-dir') {
    body += '<div class="ctl"><label><span>頻率</span><span id="fVal">' + fmtF(q.freqs[9]) + '</span></label><input type="range" id="fSlider" min="0" max="' + (q.freqs.length - 1) + '" step="1" value="9"></div>' +
      '<div class="seg" id="dirSeg"><button data-dir="boost">Boost 加</button><button data-dir="cut">Cut 減</button></div>' +
      '<p class="rule" style="margin-top:12px">闊定窄？（唔計分）</p>' +
      '<div class="seg" id="qSeg"><button data-q="wide">闊 Q</button><button data-q="narrow">窄 Q</button></div>' +
      '<button class="primary" id="submitBtn" disabled>提交答案</button>';
  } else if (q.kind === 'correct') {
    body += '<div class="ctl"><label><span>修正頻率</span><span id="cFVal">' + fmtF(THIRD[9]) + '</span></label><input type="range" id="cF" min="0" max="' + (THIRD.length - 1) + '" step="1" value="9"></div>' +
      '<div class="ctl"><label><span>修正量</span><span id="cGVal">0 dB</span></label><input type="range" id="cG" min="-12" max="12" step="1" value="0"></div>' +
      '<div class="plays one"><button id="hearFix">▶ 播我修正後</button></div>' +
      '<button class="primary" id="submitBtn">提交修正</button>';
  } else {
    body += '<div class="answers ' + (q.cols === 1 ? 'col1' : '') + '" id="answers">' + q.answers.map(a => '<button data-ans="' + esc(a.id) + '">' + esc(a.label) + '</button>').join('') + '</div>';
  }
  body += '<div id="fb"></div>';
  body += '<p class="src" id="srcLine">' + srcLine(q) + '</p>';
  body += '<p class="rule">過關標準：' + esc(st.rule) + ' · ' + esc(recentText(curStage)) + (state.passed.includes(curStage) ? ' · ✓ 已過關' : '') + '</p>';
  app.innerHTML = header() + '<section class="card" id="qCard" data-stage="' + curStage + '" data-source="' + esc(q.src) + '" data-test-tone="' + (q.testTone ? '1' : '0') + '">' + body + '</section>';
  document.getElementById('backBtn').onclick = home;
  app.querySelectorAll('[data-play]').forEach(b => b.onclick = () => { const p = q.plays[+b.dataset.play]; if (p.sine) playSine(p.sine, b); else playBuf(p.buf, b); });
  if (q.kind === 'freq-dir') {
    const sl = document.getElementById('fSlider'); let dir = null;
    sl.oninput = () => { document.getElementById('fVal').textContent = fmtF(q.freqs[+sl.value]); };
    app.querySelectorAll('[data-dir]').forEach(b => b.onclick = () => { dir = b.dataset.dir; app.querySelectorAll('[data-dir]').forEach(x => x.classList.toggle('on', x === b)); document.getElementById('submitBtn').disabled = false; });
    let qw = null;
    app.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { qw = b.dataset.q; app.querySelectorAll('[data-q]').forEach(x => x.classList.toggle('on', x === b)); });
    document.getElementById('submitBtn').onclick = () => { if (dir) finish({ f: q.freqs[+sl.value], dir, q: qw }); };
  } else if (q.kind === 'correct') {
    const fs = document.getElementById('cF'), gs = document.getElementById('cG');
    fs.oninput = () => { document.getElementById('cFVal').textContent = fmtF(THIRD[+fs.value]); };
    gs.oninput = () => { document.getElementById('cGVal').textContent = (+gs.value > 0 ? '+' : '') + gs.value + ' dB'; };
    document.getElementById('hearFix').onclick = async e => { const btn = e.currentTarget; const out = await render(q.problem, [{ t: 'peak', f: THIRD[+fs.value], g: +gs.value, q: 1.2 }]); matchLevel(out, q.clipBase.ref); q.fixed = out; playBuf(out, btn); };
    document.getElementById('submitBtn').onclick = () => finish({ f: THIRD[+fs.value], g: +gs.value });
  } else {
    app.querySelectorAll('[data-ans]').forEach(b => b.onclick = () => finish(b.dataset.ans));
  }
}

function finish(ans) {
  if (answered) return; answered = true; stopPlay();
  let ok, text;
  if (q.kind === 'freq-dir') {
    ok = withinThird(ans.f, q.correctFreq) && ans.dir === q.correctDir;
    text = '你答：' + fmtF(ans.f) + ' ' + (ans.dir === 'boost' ? 'Boost' : 'Cut') + '。';
    if (ans.q) text += 'Q：你揀' + (ans.q === 'wide' ? '闊' : '窄') + '，實際係' + (q.q === 'wide' ? '闊' : '窄') + (ans.q === q.q ? '，啱。' : '，唔啱。');
    else text += 'Q 未揀。';
  } else if (q.kind === 'correct') {
    ok = withinThird(ans.f, q.pf) && Math.abs(ans.g - (-q.pg)) <= 3;
    text = '你嘅修正：' + fmtF(ans.f) + ' ' + (ans.g > 0 ? '+' : '') + ans.g + ' dB。';
  } else {
    ok = ans === q.correct;
    app.querySelectorAll('[data-ans]').forEach(b => { b.disabled = true; if (b.dataset.ans === q.correct) b.classList.add('correct'); else if (b.dataset.ans === ans) b.classList.add('wrong'); });
    text = '';
  }
  if (q.kind === 'freq-dir' || q.kind === 'correct') { const sb = document.getElementById('submitBtn'); if (sb) sb.disabled = true; }
  hist(curStage).h.push(ok ? 1 : 0);
  if (hist(curStage).h.length > 60) hist(curStage).h = hist(curStage).h.slice(-60);
  const passedNow = checkPass(curStage);
  save();
  let extra = '';
  if (passedNow) {
    const nx = curStage + 1;
    extra = '<div class="feedback ok pass" id="passMsg">🎉 第 ' + curStage + ' 關過咗！' + (nx < STAGES.length ? '第 ' + nx + ' 關「' + esc(STAGES[nx].title) + '」已經開咗。' : '全部 11 關都過咗。') + '</div>';
  }
  const fb = document.getElementById('fb');
  fb.innerHTML = '<div class="feedback ' + (ok ? 'ok' : 'bad') + '" id="feedbackText">' + (ok ? '✓ 啱' : '✗ 唔啱') + '。' + esc(text) + esc(q.explain(ans)) + '</div>' + extra +
    '<button class="next-btn primary" id="nextBtn">' + (passedNow && curStage + 1 < STAGES.length ? '去下一關' : '下一題') + '</button>';
  document.getElementById('nextBtn').onclick = () => { if (passedNow && curStage + 1 < STAGES.length) startStage(curStage + 1); else nextQuestion(); };
  const rule = app.querySelector('.card > .rule:last-child'); if (rule) rule.textContent = '過關標準：' + STAGES[curStage].rule + ' · ' + recentText(curStage) + (state.passed.includes(curStage) ? ' · ✓ 已過關' : '');
}

// Debug/testing hook: lets tests read the current question (not shown in UI)
window.__path = { get question() { return q; }, get state() { return state; }, get stage() { return curStage; }, OLD_KEYS, KEY, SRC };

home();
})();
