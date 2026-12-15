/* 日日識字 · 任務版. Static, no build, no network except loading its own files. */
(function () {
  "use strict";
  const KEY = "vocab-mission.v1";
  const OLD_KEY = "everyday-vocab-v1";
  const VERSION = "任務版 2.0.0";
  const MISSIONS = window.MISSIONS;
  const app = document.getElementById("app");

  
  function migrateIfNeeded(st) {
    if (st.migratedFrom) return st;
    let raw;
    try { raw = localStorage.getItem(OLD_KEY); } catch (e) { return st; }
    if (!raw) return st;
    let old;
    try { old = JSON.parse(raw); } catch (e) { return st; }
    if (!old || old.schema !== 1) return st;
    const passed = (old.course && old.course.passed) || {};
    const days = Object.keys(passed).map(Number).filter(n => n >= 1 && n <= 28).sort((a,b)=>a-b);
    for (const d of days) {
      const id = "day" + String(d).padStart(2, "0");
      if (st.missions[id]) {
        st.missions[id].done = true;
        st.missions[id].unlocked = true;
        st.missions[id].migrated = true;
      }
      const nx = "day" + String(d + 1).padStart(2, "0");
      if (st.missions[nx]) st.missions[nx].unlocked = true;
    }
    if (st.missions.day01) st.missions.day01.unlocked = true;
    st.cards = old.cards && typeof old.cards === "object" ? old.cards : {};
    st.own = Array.isArray(old.own) ? old.own.slice(0, 5000) : [];
    st.activity = old.activity && typeof old.activity === "object" ? old.activity : {};
    st.migratedFrom = new Date().toISOString();
    st.log = st.log || [];
    st.log.push({ type: "migrate", at: st.migratedFrom, passedDays: days });
    return st;
  }

  // ---------- state ----------
  function fresh() {
    const m = {};
    MISSIONS.forEach((x, i) => { m[x.id] = { unlocked: i === 0, done: false, runs: [], bestSecond: null, bestFirst: null }; });
    return { v: 1, missions: m, srs: {}, log: [], session: null, own: [], cards: {}, migratedFrom: null, activity: {} };
  }
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return migrateIfNeeded(fresh());
      const s = JSON.parse(raw);
      if (!s || s.v !== 1 || !s.missions) return migrateIfNeeded(fresh());
      const f = fresh();
      for (const id in f.missions) s.missions[id] = Object.assign(f.missions[id], s.missions[id] || {});
      s.srs = s.srs || {}; s.log = s.log || [];
      s.own = s.own || []; s.cards = s.cards || {}; s.activity = s.activity || {};
      if (!s.migratedFrom) migrateIfNeeded(s);
      return s;
    } catch (e) { return migrateIfNeeded(fresh()); }
  }
  let state = load();
  save();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const addDays = (iso, n) => { const [y, m, d] = iso.split("-").map(Number); const t = new Date(y, m - 1, d + n); return t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0"); };

  // ---------- matching (transparent keyword / phrase checks) ----------
  const NUM = { "0": "zero", "1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "6": "six", "7": "seven", "8": "eight", "9": "nine", "10": "ten", "11": "eleven", "12": "twelve", "30": "thirty" };
  const ORD = { "1st": "first", "2nd": "second", "3rd": "third" };
  const CONTR = { im: "i am", cant: "can not", cannot: "can not", dont: "do not", id: "i would", ill: "i will", ive: "i have", thats: "that is", theres: "there is", theyre: "they are", youre: "you are", isnt: "is not", wont: "will not", lets: "let us" };
  function norm(s) {
    let t = String(s || "").toLowerCase().replace(/[’‘]/g, "'");
    t = t.replace(/\b(\d+)(st|nd|rd|th)\b/g, (m, n, suf) => ORD[n + suf] || n);
    t = t.replace(/\b\d+\b/g, m => NUM[m] || m);
    t = t.replace(/'/g, "");
    t = t.replace(/[^a-z\s]/g, " ");
    t = " " + t.replace(/\s+/g, " ").trim() + " ";
    // expand common contractions so "im"/"i am", "cant"/"cannot" compare alike
    for (const [k, v] of Object.entries(CONTR)) t = t.replace(new RegExp(" " + k + " ", "g"), " " + v + " ");
    return t;
  }
  function findAny(text, list) {
    const t = norm(text);
    for (const p of list) { const q = norm(p); if (q.trim() && t.includes(q)) return p; }
    return null;
  }
  function hasForbid(text, forbid) {
    if (!forbid || !forbid.length) return null;
    return findAny(text, forbid);
  }
  function checkMove(move, text) {
    const banned = hasForbid(text, move.forbid);
    const groups = move.groups.map(g => ({ label: g.label, hit: banned ? null : findAny(text, g.any) }));
    const hit = !banned && groups.every(g => g.hit);
    return { id: move.id, hit, groups, banned: banned || null };
  }
  function checkAll(mission, text) { return mission.moves.map(m => checkMove(m, text)); }
  const count = res => res.filter(r => r.hit).length;

  // drill answer check: same words as the model sentence (order ignored), small typo tolerance
  function words(s) { return norm(s).trim().split(" ").filter(Boolean); }
  function lev(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  function sameWord(a, b) { return a === b || (a.length >= 5 && b.length >= 5 && lev(a, b) <= 1); }
  function checkDrill(answer, target) {
    const A = words(answer), T = words(target), used = new Array(A.length).fill(false), missing = [];
    for (const w of T) {
      const i = A.findIndex((x, k) => !used[k] && sameWord(x, w));
      if (i >= 0) used[i] = true; else missing.push(w);
    }
    return { ok: T.length > 0 && missing.length === 0, missing };
  }

  // ---------- speech ----------
  let voiceCache = [];
  function refreshVoices() { try { voiceCache = speechSynthesis.getVoices() || []; } catch (e) {} }
  if ("speechSynthesis" in window) { refreshVoices(); speechSynthesis.addEventListener("voiceschanged", refreshVoices); }
  function pickVoice() {
    const en = voiceCache.filter(v => /^en([-_]|$)/i.test(v.lang));
    return en.find(v => /^en[-_]CA/i.test(v.lang)) || en.find(v => /^en[-_]US/i.test(v.lang)) || en[0] || null;
  }
  let speakToken = 0;
  function stopSpeak() { speakToken++; try { speechSynthesis.cancel(); } catch (e) {} }
  function speak(text, rate) {
    return new Promise(res => {
      if (!("speechSynthesis" in window)) { res(false); return; }
      const tok = ++speakToken;
      try { speechSynthesis.cancel(); } catch (e) {}
      const u = new SpeechSynthesisUtterance(text);
      const v = pickVoice(); if (v) u.voice = v; u.lang = v ? v.lang : "en-US"; u.rate = rate || 0.95;
      let done = false;
      const fin = ok => { if (!done) { done = true; res(ok && tok === speakToken); } };
      u.onend = () => fin(true); u.onerror = () => fin(false);
      setTimeout(() => fin(true), 15000);
      speechSynthesis.speak(u);
    });
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));
  function voiceLabel() { const v = pickVoice(); return v ? v.name + " · " + v.lang : ("speechSynthesis" in window ? "系統預設英文聲" : "呢個瀏覽器冇發音功能"); }

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

  // ---------- render helpers ----------
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const missionById = id => MISSIONS.find(m => m.id === id);
  const STEPS = [["brief", "簡介"], ["listen", "冷聽"], ["take1", "第一次"], ["feedback", "回饋"], ["drill", "操練"], ["take2", "第二次"], ["result", "結果"]];

  function header(title, back) {
    return '<header class="top"><button class="icon-btn" data-act="home" aria-label="返回任務列表">' + (back === false ? "" : "‹") + '</button><div class="top-title">' + esc(title) + '</div><span class="badge">' + esc(VERSION) + '</span></header>';
  }
  function stepper(step) {
    const i = STEPS.findIndex(s => s[0] === step);
    return '<div class="stepnow small muted">第 ' + (i + 1) + ' / ' + STEPS.length + ' 步 · ' + STEPS[i][1] + '</div><ol class="steps" aria-label="流程">' + STEPS.map((s, k) => '<li class="' + (k < i ? "done" : k === i ? "now" : "") + '"><span>' + (k + 1) + '</span>' + s[1] + '</li>').join("") + '</ol>';
  }
  function render(html) { stopSpeak(); app.innerHTML = html; window.scrollTo(0, 0); }
  function missionHead(m, sub) {
    const idx = MISSIONS.indexOf(m) + 1;
    return '<div class="mhead"><div class="eyebrow">任務 ' + idx + ' / ' + MISSIONS.length + ' · Day ' + m.day + '</div><h1>' + esc(m.zh) + '</h1><div class="en-sub">' + esc(m.en) + '</div>' + (sub ? '<div class="muted small">' + esc(sub) + '</div>' : "") + '</div>';
  }

  // ---------- home ----------
  function dueItems() {
    const t = today(), out = [];
    for (const k in state.srs) { const it = state.srs[k]; if (!it.due || it.due <= t) out.push(it); }
    return out;
  }
  function home() {
    state.session = state.session && state.session.step !== "result" && !state.session.drill?.standalone ? state.session : null; save();
    const due = dueItems();
    let html = header("日日識字 · 任務版", false);
    html += '<section class="card intro"><h1>每日一個生活任務</h1><p>每個任務大約 10 分鐘：簡介 → 冷聽 → 第一次自己講 → 回饋 → 操練弱項 → 第二次（條件微變）。第二次 checklist 達標先算完成並解鎖下一個。打字為主；語音輸入可選。</p></section>';
    html += '<h2 class="sec">任務</h2><ul class="mlist">';
    MISSIONS.forEach((m, i) => {
      const st = state.missions[m.id];
      const status = st.done ? '<span class="pill ok">✓ 已完成</span>' : st.unlocked ? '<span class="pill now">可以開始</span>' : '<span class="pill lock">🔒 未解鎖</span>';
      const rev = m.review ? '<span class="pill">複習</span>' : '';
      const sess = state.session && state.session.mid === m.id;
      const btn = !st.unlocked ? "" : '<button class="btn ' + (st.done ? "ghost" : "primary") + '" data-act="start" data-mid="' + m.id + '">' + (sess ? "繼續" : st.done ? "再練一次" : "開始") + '</button>';
      const stats = st.runs.length ? '<div class="small muted">做過 ' + st.runs.length + ' 次 · 第一次最好 ' + (st.bestFirst == null ? "–" : st.bestFirst + "/5") + ' · 第二次最好 ' + (st.bestSecond == null ? "–" : st.bestSecond + "/5") + '</div>' : "";
      html += '<li class="card mitem ' + (st.unlocked ? "" : "locked") + '"><div class="mnum">' + (i + 1) + '</div><div class="mbody"><div class="mrow"><strong>' + esc(m.zh) + '</strong>' + status + rev + '</div><div class="small muted">' + esc(m.en) + ' · Day ' + m.day + '</div>' + stats + (!st.unlocked ? '<div class="small muted">完成上一個任務嘅第二次就會解鎖。</div>' : "") + '</div>' + btn + '</li>';
    });
    html += '</ul>';
    html += '<section class="card small-card"><div class="mrow"><strong>到期要溫</strong><span class="pill">' + due.length + ' 個步驟</span></div><p class="small muted">第一次漏咗嘅步驟，佢啲句子會喺之後嘅操練再出現（包括其他任務嘅操練）。之後再做到嗰個步驟，就聽日先再出。重複舊句冇問題。</p>' +
      (due.length ? '<button class="btn ghost" data-act="due">而家溫到期句子</button>' : "") + '</section>';
    html += '<section class="card small-card"><div class="mrow"><strong>工具</strong></div><div class="arow wrap"><button class="btn ghost" data-act="dict">字典</button><button class="btn ghost" data-act="reading">閱讀</button><button class="btn ghost" data-act="phonics">拼音筆記</button><button class="btn ghost" data-act="settings">設定／備份</button></div></section>';
    if (state.migratedFrom) html += '<section class="card small-card"><p class="small muted">已由舊版 <code>everyday-vocab-v1</code> 匯入進度（' + esc(state.migratedFrom) + '）。舊 key 仍然保留。</p></section>';
    html += '<section class="card small-card"><p class="small muted">發音：' + esc(voiceLabel()) + '<br>key：<code>' + KEY + '</code> · ' + esc(VERSION) + '</p></section>';
    html += '<p class="foot small muted">' + VERSION + ' · 內容重用「日日識字」v1.6.0 二十八課</p>';
    render(html);
  }

  // ---------- session ----------
  function startMission(mid) {
    const st = state.missions[mid];
    if (!st || !st.unlocked) return;
    if (!(state.session && state.session.mid === mid && state.session.step !== "result")) {
      state.session = { mid, step: "brief", take1: [], take2: [], first: null, second: null, drill: null, startedAt: Date.now() };
      save();
    }
    go(state.session.step);
  }
  function go(step) { state.session.step = step; save(); ROUTES[step](); }
  const S = () => state.session;
  const M = () => missionById(S().mid);

  function brief() {
    const m = M();
    let html = header(m.zh) + stepper("brief") + missionHead(m);
    html += '<section class="card"><div class="label">今日任務</div><p class="task">' + esc(m.takes[0].you) + '</p><div class="label">點先算成功</div><p>' + esc(m.goal) + ' 你要喺對話入面做到下面 ' + m.moves.length + ' 個步驟，第二次做到 ' + m.pass + '/' + m.moves.length + ' 個就完成。</p></section>';
    html += '<section class="card"><div class="label">Checklist（' + m.moves.length + ' 個步驟）</div><ol class="check">' + m.moves.map(mv => '<li><span class="box"></span>' + esc(mv.zh) + '</li>').join("") + '</ol><p class="small muted">唔使背晒成段對話。用你自己嘅講法都得，只要做到呢啲步驟。</p></section>';
    html += '<div class="actions"><button class="btn primary" data-act="next" data-to="listen">開始：先冷聽對方講咩</button></div>';
    render(html);
  }

  function otherLines(m, takeIdx) { return m.takes[takeIdx].turns.filter(x => x.s !== "Y"); }

  function listen() {
    const m = M();
    const lines = otherLines(m, 0);
    let html = header(m.zh) + stepper("listen") + missionHead(m, "第 2 步 · 冷聽");
    html += '<section class="card"><p>聽一次<strong>' + esc(m.whoZh) + '</strong>講咩。呢一步唔會顯示你要講嘅稿，亦唔會顯示對方嘅文字；聽完先自己諗點回應。</p><button class="btn primary wide" id="play" data-act="play-cold">▶ 播放對方（' + lines.length + ' 句）</button><div id="play-status" class="small muted center">聲線：' + esc(voiceLabel()) + '</div><div id="bubbles" class="bubbles"></div></section>';
    html += '<details class="card small-card"><summary>聽唔到聲？顯示對方講過嘅嘢（只係對方）</summary><ul class="plain">' + lines.map(l => '<li>' + esc(l.en) + '</li>').join("") + '</ul></details>';
    html += '<div class="actions"><button class="btn primary" data-act="next" data-to="take1">聽完，輪到我講（第一次）</button></div>';
    render(html);
  }
  async function playCold() {
    const m = M(), lines = otherLines(m, 0), btn = document.getElementById("play"), st = document.getElementById("play-status"), bb = document.getElementById("bubbles");
    if (!btn) return;
    btn.disabled = true; bb.innerHTML = "";
    for (let i = 0; i < lines.length; i++) {
      if (!document.getElementById("play")) return;
      st.textContent = "播放緊第 " + (i + 1) + " / " + lines.length + " 句…";
      bb.insertAdjacentHTML("beforeend", '<div class="bubble them speaking">' + esc(m.whoZh) + ' 講緊…</div>');
      await speak(lines[i].en);
      if (!document.getElementById("play")) return;
      bb.lastElementChild.classList.remove("speaking");
      bb.lastElementChild.textContent = m.whoZh + "（第 " + (i + 1) + " 句）";
      await wait(900); // gap where you would answer
    }
    if (!document.getElementById("play")) return;
    st.textContent = "播完。可以再播一次。";
    btn.disabled = false; btn.textContent = "↻ 再播一次";
  }

  // turn-by-turn take
  function takeView(n) {
    const m = M(), s = S(), t = m.takes[n - 1];
    const key = n === 1 ? "take1" : "take2";
    s[key] = s[key] || [];
    const answers = s[key];
    const totalY = t.turns.filter(x => x.s === "Y").length;
    const cur = answers.length;
    let html = header(m.zh) + stepper(n === 1 ? "take1" : "take2") + missionHead(m, (n === 1 ? "第 3 步 · 第一次" : "第 6 步 · " + t.label));
    html += '<section class="card task-card"><div class="label">任務</div><p>' + esc(t.you) + '</p>' + (t.change ? '<div class="change">🔀 今次唔同：' + esc(t.change) + '</div>' : "") + '</section>';
    html += '<details class="card small-card tight"><summary>Checklist 提示</summary><ol class="check small">' + m.moves.map(mv => '<li>' + esc(mv.zh) + '</li>').join("") + '</ol></details>';

    let convo = '<section class="convo" id="convo">';
    let yi = 0;
    for (const tr of t.turns) {
      if (tr.s === "Y") {
        if (yi < cur) { convo += '<div class="bubble me"><span class="who">你</span>' + esc(answers[yi]) + '</div>'; yi++; continue; }
        yi++; break;
      }
      if (yi <= cur) convo += '<div class="bubble them"><span class="who">' + esc(m.whoZh) + '</span><span class="txt hidden-txt">' + esc(m.whoZh) + '講咗（撳 ▶ 再聽）</span><button class="mini" data-act="replay" data-text="' + esc(tr.en) + '" aria-label="再聽對方">▶</button><button class="mini" data-act="show-txt" aria-label="顯示對方文字">Aa</button></div>';
    }
    convo += '</section>';
    html += convo;

    if (cur < totalY) {
      html += '<section class="card answer"><div class="label">輪到你講（第 ' + (cur + 1) + ' / ' + totalY + ' 次）</div>' +
        '<textarea id="ans" rows="3" lang="en" autocapitalize="sentences" autocomplete="off" spellcheck="false" placeholder="用英文打你會講嘅嘢…"></textarea>' +
        '<div class="arow">' + (SR ? '<button class="btn ghost" id="mic" data-act="mic">🎤 講出嚟（可選）</button>' : '<span class="small muted">呢個瀏覽器冇語音輸入，用打字就得。</span>') + '<button class="btn primary" data-act="send">講咗，下一句</button></div><div id="mic-status" class="small muted"></div></section>';
    } else {
      html += '<section class="card center"><p>對話完成。</p><button class="btn primary wide" data-act="' + (n === 1 ? "finish1" : "finish2") + '">' + (n === 1 ? "睇吓做到幾多個步驟" : "睇第二次結果") + '</button>' +
        '<button class="btn link" data-act="redo-take" data-n="' + n + '">重新做呢一次</button></section>';
    }
    render(html);
    autoPlayPartner(m, t, cur);
    const ta = document.getElementById("ans"); if (ta) ta.focus({ preventScroll: true });
  }
  async function autoPlayPartner(m, t, cur) {
    const seq = [];
    let yi = 0;
    for (const tr of t.turns) {
      if (tr.s === "Y") { if (yi === cur) break; yi++; }
      else if (yi === cur) seq.push(tr.en);
    }
    for (const line of seq) { await speak(line); if (!document.getElementById("convo")) return; await wait(250); }
  }
  function sendAnswer() {
    const ta = document.getElementById("ans"); if (!ta) return;
    const v = ta.value.trim();
    if (!v) { ta.classList.add("err"); ta.placeholder = "試吓打一句先，就算唔肯定都得。"; ta.focus(); return; }
    const n = S().step === "take1" ? 1 : 2;
    S()[n === 1 ? "take1" : "take2"].push(v); save();
    takeView(n);
  }

  function moveList(m, res, showModel) {
    return '<ul class="moves">' + m.moves.map((mv, i) => {
      const r = res[i];
      const ev = (r.banned ? ("否定／排除句：「" + esc(r.banned) + "」→ 唔算呢步；") : "") + r.groups.map(g => g.hit ? esc(g.label) + "：見到「" + esc(g.hit) + "」" : esc(g.label) + "：冇見到關鍵字").join("；");
      let model = "";
      if (!r.hit && showModel) model = '<div class="model">' + mv.model.map(k => '<div><button class="mini" data-act="replay" data-text="' + esc(m.dialogue[k].en) + '" aria-label="聽">▶</button> <span class="en">' + esc(m.dialogue[k].en) + '</span><div class="small muted">' + esc(m.dialogue[k].zh) + '</div></div>').join("") + '</div>';
      return '<li class="' + (r.hit ? "hit" : "miss") + '"><div class="mk">' + (r.hit ? "✓" : "✗") + '</div><div><div>' + esc(mv.zh) + '</div><div class="small muted">偵測：' + ev + '</div>' + model + '</div></li>';
    }).join("") + '</ul>';
  }
  function saidBlock(arr) {
    return '<details class="card small-card tight"><summary>你講過嘅嘢</summary>' + arr.map((a, i) => '<div class="said"><span class="small muted">' + (i + 1) + '.</span> ' + esc(a) + '</div>').join("") + '</details>';
  }

  function finish1() {
    const m = M(), s = S();
    s.first = checkAll(m, s.take1.join(" \n "));
    const c = count(s.first);
    const st = state.missions[m.id];
    st.bestFirst = Math.max(st.bestFirst == null ? 0 : st.bestFirst, c);
    m.moves.forEach((mv, i) => {
      const k = m.id + ":" + mv.id;
      if (!s.first[i].hit) state.srs[k] = { key: k, mid: m.id, move: mv.id, due: today(), misses: ((state.srs[k] || {}).misses || 0) + 1 };
      else if (state.srs[k]) state.srs[k].due = addDays(today(), 1);
    });
    go("feedback");
  }
  function feedback() {
    const m = M(), s = S(), res = s.first, c = count(res);
    const missed = m.moves.filter((mv, i) => !res[i].hit);
    let html = header(m.zh) + stepper("feedback") + missionHead(m, "第 4 步 · 回饋");
    html += '<section class="card score"><div class="big">' + c + ' / ' + m.moves.length + '</div><div>第一次做到嘅步驟</div><p class="small muted">呢度只係用關鍵字／片語檢查，唔係完整評分。如果 ✓ 但其實你冇咁講，或者 ✗ 但你用咗另一個啱嘅講法，以你自己判斷為準。</p></section>';
    html += '<section class="card">' + moveList(m, res, true) + (missed.length ? '<p class="small muted">✗ 下面係原課程對話入面嘅講法，可以撳 ▶ 聽。</p>' : '<p class="small muted">全部步驟都偵測到。下一步會溫之前到期嘅句子（如果有）。</p>') + '</section>';
    html += saidBlock(s.take1);
    html += '<div class="actions"><button class="btn primary" data-act="start-drill">下一步：操練' + (missed.length ? "漏咗嘅步驟" : "到期句子") + '</button></div>';
    render(html);
  }

  function drillItemsFor(m, res) {
    const items = [], seen = new Set();
    const add = (mid, moveId, why) => {
      const mm = missionById(mid);
      mm.drills.filter(d => d.move === moveId).forEach(d => { const k = mid + "|" + d.en; if (!seen.has(k)) { seen.add(k); items.push({ mid, move: moveId, zh: d.zh, en: d.en, why }); } });
    };
    if (res) m.moves.forEach((mv, i) => { if (!res[i].hit) add(m.id, mv.id, "今次漏咗"); });
    for (const it of dueItems()) {
      if (res && it.mid === m.id && !res[m.moves.findIndex(x => x.id === it.move)].hit) continue;
      add(it.mid, it.move, it.mid === m.id ? "到期要溫" : "到期要溫 · " + missionById(it.mid).zh);
    }
    return items;
  }
  function startDrill() {
    const m = M(), s = S();
    s.drill = { items: drillItemsFor(m, s.first), i: 0, checked: null, correct: 0, typed: "", standalone: false };
    go("drill");
  }
  function startDue() {
    const items = [];
    for (const it of dueItems()) { const mm = missionById(it.mid); mm.drills.filter(d => d.move === it.move).forEach(d => items.push({ mid: it.mid, move: it.move, zh: d.zh, en: d.en, why: "到期要溫 · " + mm.zh })); }
    state.session = { mid: null, step: "drill", drill: { items, i: 0, checked: null, correct: 0, typed: "", standalone: true } };
    save(); drill();
  }
  function drill() {
    const s = S(), d = s.drill, m = s.mid ? M() : null;
    let html = header(m ? m.zh : "到期要溫") + (m ? stepper("drill") : "") + (m ? missionHead(m, "第 5 步 · 操練弱項") : '<div class="mhead"><h1>到期要溫</h1></div>');
    const finished = !d.items.length || d.i >= d.items.length;
    if (!d.items.length) {
      html += '<section class="card center"><p>今次冇漏步驟，亦冇到期要溫嘅句子。</p>' + (d.standalone ? "" : '<p class="small muted">可以直接做第二次。</p>') + '</section>';
    } else if (d.i >= d.items.length) {
      html += '<section class="card center"><div class="big">' + d.correct + ' / ' + d.items.length + '</div><p>操練完成（一次就答啱嘅句數）。</p></section>';
    } else {
      const it = d.items[d.i];
      html += '<div class="progress small muted">第 ' + (d.i + 1) + ' / ' + d.items.length + ' 句 · <span class="pill">' + esc(it.why) + '</span></div>';
      html += '<section class="card drill"><div class="label">中文 → 打英文</div><p class="zh-prompt">' + esc(it.zh) + '</p>' +
        '<textarea id="dans" rows="2" lang="en" autocomplete="off" spellcheck="false" placeholder="打英文…" ' + (d.checked ? "disabled" : "") + '>' + esc(d.typed || "") + '</textarea>' +
        (d.checked ? "" : '<button class="btn primary wide" data-act="check-drill">檢查</button>');
      if (d.checked) {
        const c = d.checked;
        html += '<div class="dresult ' + (c.ok ? "ok" : "bad") + '">' + (c.ok ? "✓ 啱" : "✗ 未啱" + (c.missing.length ? "，未見到：" + c.missing.map(esc).join("、") : "")) + '</div>' +
          '<div class="model"><button class="mini" data-act="replay" data-text="' + esc(it.en) + '" aria-label="聽">▶</button> <span class="en">' + esc(it.en) + '</span></div>' +
          '<div class="small muted">你打：' + esc(d.typed || "") + '</div>' +
          '<div class="arow">' + (c.ok ? "" : '<button class="btn ghost" data-act="retry-drill">再試一次</button>') + '<button class="btn primary" data-act="next-drill">下一句</button></div>';
      }
      html += '</section><p class="small muted">檢查方法：答案要有齊原句每個字（次序唔理，5 個字母以上嘅字容許錯 1 個字母）。</p>';
    }
    html += '<div class="actions">' + (d.standalone ? (finished ? '<button class="btn primary" data-act="home">返任務列表</button>' : "") : (finished ? '<button class="btn primary" data-act="next" data-to="take2">下一步：第二次</button>' : '<p class="small muted center">請先做完操練句子；呢步係主路徑一部分。</p><button class="btn link" data-act="force-skip-drill">我明白評分限制，仍然跳去第二次</button>')) + '</div>';
    render(html);
    const ta = document.getElementById("dans"); if (ta && !d.checked) ta.focus({ preventScroll: true });
    if (d.checked) speak(d.items[d.i].en);
  }
  function checkDrillNow() {
    const d = S().drill, ta = document.getElementById("dans");
    d.typed = ta.value.trim();
    if (!d.typed) { ta.focus(); return; }
    const c = checkDrill(d.typed, d.items[d.i].en);
    if (!d.failed) { if (c.ok) d.correct++; else d.failed = true; }
    const it = d.items[d.i], k = it.mid + ":" + it.move;
    if (state.srs[k] && !c.ok) state.srs[k].due = today();
    d.checked = c; save(); drill();
  }

  function finish2() {
    const m = M(), s = S();
    s.second = checkAll(m, s.take2.join(" \n "));
    const c = count(s.second), passed = c >= m.pass;
    const st = state.missions[m.id];
    st.bestSecond = Math.max(st.bestSecond == null ? 0 : st.bestSecond, c);
    st.runs.push({ at: new Date().toISOString(), first: count(s.first), second: c, passed, take1: s.take1.slice(), take2: s.take2.slice() });
    m.moves.forEach((mv, i) => {
      const k = m.id + ":" + mv.id;
      if (s.second[i].hit) { if (state.srs[k]) state.srs[k].due = addDays(today(), 1); }
      else state.srs[k] = { key: k, mid: m.id, move: mv.id, due: today(), misses: ((state.srs[k] || {}).misses || 0) + 1 };
    });
    if (passed) {
      st.done = true;
      const nx = MISSIONS[MISSIONS.indexOf(m) + 1];
      if (nx) state.missions[nx.id].unlocked = true;
    }
    s.passed = passed;
    go("result");
  }
  function result() {
    const m = M(), s = S(), res = s.second, c = count(res), passed = c >= m.pass;
    const nx = MISSIONS[MISSIONS.indexOf(m) + 1];
    let html = header(m.zh) + stepper("result") + missionHead(m, "結果");
    html += '<section class="card score ' + (passed ? "pass" : "fail") + '"><div class="big">' + (passed ? "✓ 完成" : "未達標") + '</div><div>第二次：' + c + ' / ' + m.moves.length + ' 個步驟（要 ' + m.pass + ' 個）</div><div class="small muted">第一次：' + count(s.first) + ' / ' + m.moves.length + '</div></section>';
    html += '<section class="card">' + moveList(m, res, true) + '</section>';
    html += saidBlock(s.take2);
    if (passed && nx) html += '<section class="card center"><p>🔓 ' + (state.missions[nx.id].done ? "下一個任務：" : "已解鎖下一個任務：") + '<strong>' + esc(nx.zh) + '</strong></p></section>';
    if (passed && !nx) html += '<section class="card center"><p>🎉 你已完成全部 28 個任務。可以再練舊任務。</p></section>';
    html += '<div class="actions">';
    if (!passed) html += '<button class="btn primary" data-act="retry2">再做一次第二次</button><button class="btn ghost" data-act="start-drill">再操練一次</button>';
    else if (nx && !state.missions[nx.id].done) html += '<button class="btn primary" data-act="start" data-mid="' + nx.id + '">開始下一個任務</button>';
    html += '<button class="btn ' + (passed && (!nx || state.missions[nx.id].done) ? "primary" : "ghost") + '" data-act="home">返任務列表</button></div>';
    render(html);
  }

  const ROUTES = { brief, listen, take1: () => takeView(1), feedback, drill, take2: () => takeView(2), result };

  
  // ---------- side features ----------
  let WORDS = null, READINGS = null;
  async function loadWords() {
    if (WORDS) return WORDS;
    try { WORDS = await (await fetch("./data/words.json")).json(); } catch (e) { WORDS = []; }
    return WORDS;
  }
  async function loadReadings() {
    if (READINGS) return READINGS;
    try {
      const j = await (await fetch("./data/reading.json")).json();
      READINGS = j.lessons || j.readings || j || [];
    } catch (e) { READINGS = []; }
    return READINGS;
  }
  async function dictView() {
    await loadWords();
    let html = header("字典") + '<section class="card"><p class="small muted">搜尋 500 字庫。主路徑仍然係任務。</p><input id="dq" type="search" placeholder="英文或中文…" style="width:100%;padding:10px;border:1px solid var(--border);border-radius:8px"><div id="dres"></div></section>';
    if (state.own && state.own.length) {
      html += '<section class="card"><div class="label">自加字（舊版匯入）</div><ul class="plain">' + state.own.slice(0,40).map(w => '<li><strong>' + esc(w.word||"") + '</strong> · ' + esc(w.meaning||"") + '</li>').join("") + '</ul></section>';
    }
    html += '<div class="actions"><button class="btn ghost" data-act="home">返回</button></div>';
    render(html);
    const q = document.getElementById("dq"), box = document.getElementById("dres");
    const run = () => {
      const t = (q.value||"").trim().toLowerCase();
      if (!t) { box.innerHTML = '<p class="small muted">輸入關鍵字。</p>'; return; }
      const hits = WORDS.filter(w => (w.word||"").toLowerCase().includes(t) || (w.meaning||"").includes(t)).slice(0,20);
      box.innerHTML = hits.length ? '<ul class="plain">' + hits.map(w => '<li><strong>' + esc(w.word) + '</strong> ' + esc(w.ipa||"") + '<div class="small muted">' + esc(w.meaning) + '</div></li>').join("") + '</ul>' : '<p class="small muted">搵唔到。</p>';
    };
    q.addEventListener("input", run); q.focus(); run();
  }
  async function readingView() {
    await loadReadings();
    const list = Array.isArray(READINGS) ? READINGS : [];
    let html = header("閱讀（選做）") + '<section class="card"><p class="small muted">沿用舊課程閱讀；完成／解鎖對應任務後可睇。</p></section><ul class="mlist">';
    for (const m of MISSIONS) {
      const r = list.find(x => Number(x.day) === m.day);
      if (!r) continue;
      const open = state.missions[m.id].done || state.missions[m.id].unlocked;
      html += '<li class="card mitem"><div class="mbody"><strong>Day ' + m.day + ' · ' + esc(m.zh) + '</strong><div class="small muted">' + esc(r.title || r.kind || "閱讀") + '</div></div>' + (open ? '<button class="btn ghost" data-act="read-one" data-day="' + m.day + '">睇</button>' : '<span class="pill lock">鎖</span>') + '</li>';
    }
    html += '</ul><div class="actions"><button class="btn ghost" data-act="home">返回</button></div>';
    render(html);
  }
  async function readOne(day) {
    await loadReadings();
    const list = Array.isArray(READINGS) ? READINGS : [];
    const r = list.find(x => Number(x.day) === Number(day));
    if (!r) return;
    const body = r.text || r.body || r.content || (Array.isArray(r.sentences) ? r.sentences.map(function(x){return typeof x==="string"?x:(x.en||x.text||"");}).join("\n") : "") || (r.lines ? r.lines.join("\n") : "") || "";
    let html = header("Day " + day + " 閱讀") + '<section class="card"><h2>' + esc(r.title || "") + '</h2><p class="small muted">' + esc(r.zh || "") + '</p><pre class="reading">' + esc(body) + '</pre></section><div class="actions"><button class="btn ghost" data-act="reading">返回</button></div>';
    render(html);
  }
  function phonicsView() {
    render(header("拼音筆記") + '<section class="card"><p>自然拼讀／練耳係支援工具，唔再搶「今日」主按鈕。</p><p class="small muted">完整 12 課拼音仍可喺舊版用。任務版建議：冷聽先唔睇字；跟讀時留意詞重音。</p></section><div class="actions"><button class="btn primary" data-act="home">返任務</button></div>');
  }
  function settingsView() {
    let html = header("設定／備份");
    html += '<section class="card"><div class="label">匯出</div><p class="small muted">只匯出 <code>' + KEY + '</code>，唔含 AI key。</p><button class="btn primary" data-act="export">下載 JSON</button><div id="bak-status" class="small muted"></div></section>';
    html += '<section class="card"><div class="label">匯入</div><p class="small muted">只接受任務版（v:1 + missions）。</p><input type="file" id="import-file" accept="application/json,.json"></section>';
    let hasOld = false; try { hasOld = !!localStorage.getItem(OLD_KEY); } catch (e) {}
    html += '<section class="card"><div class="label">舊版</div><p class="small muted"><code>everyday-vocab-v1</code> ' + (hasOld ? "仍然存在。" : "未見。") + (state.migratedFrom ? " 已匯入：" + esc(state.migratedFrom) : "") + '</p><button class="btn ghost" data-act="remigrate">重新匯入舊進度</button></section>';
    html += '<section class="card"><button class="btn danger" data-act="reset">重設任務版進度</button></section>';
    html += '<div class="actions"><button class="btn ghost" data-act="home">返回</button></div>';
    render(html);
    const inp = document.getElementById("import-file");
    if (inp) inp.onchange = importBackup;
  }
  function exportBackup() {
    try {
      const dump = Object.assign({}, state, { exportedAt: new Date().toISOString(), app: KEY, version: VERSION });
      delete dump.ai; delete dump.aiKey; delete dump.apiKey;
      const blob = new Blob([JSON.stringify(dump, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a"); a.href = url; a.download = "vocab-mission-backup.json";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      const st = document.getElementById("bak-status"); if (st) st.textContent = "已開始下載。";
    } catch (e) { const st = document.getElementById("bak-status"); if (st) st.textContent = "匯出失敗。"; }
  }
  function importBackup(ev) {
    const f = ev.target.files && ev.target.files[0]; if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (data && data.schema === 1 && data.cards && !data.missions) {
          alert("呢個係舊版 everyday-vocab 備份，唔係任務版。"); return;
        }
        if (!data || data.v !== 1 || !data.missions) {
          alert("唔似任務版備份（需要 v:1 同 missions）。未改動進度。"); return;
        }
        if (data.app && data.app !== KEY && data.app !== "vocab-mission.v1" && data.app !== "vocab-mission-proto.v1") {
          alert("呢個備份標示嘅 app 唔係任務版。未改動進度。"); return;
        }
        const fsh = fresh();
        for (const id in fsh.missions) fsh.missions[id] = Object.assign(fsh.missions[id], (data.missions || {})[id] || {});
        fsh.srs = data.srs || {}; fsh.log = data.log || []; fsh.own = data.own || [];
        fsh.cards = data.cards || {}; fsh.activity = data.activity || {};
        fsh.migratedFrom = data.migratedFrom || null;
        state = fsh; save(); alert("已匯入。"); home();
      } catch (e) { alert("匯入失敗。"); }
    };
    reader.readAsText(f);
  }


  // ---------- mic (optional) ----------
  let rec = null;
  function mic() {
    if (!SR) return;
    const ta = document.getElementById("ans"), st = document.getElementById("mic-status");
    if (rec) { try { rec.stop(); } catch (e) {} return; }
    try {
      rec = new SR(); rec.lang = "en-US"; rec.interimResults = true; rec.continuous = false;
      const base = ta.value.trim();
      st.textContent = "聽緊…講完會自動停。辨識未必準，請檢查文字。";
      rec.onresult = e => { let t = ""; for (const r of e.results) t += r[0].transcript; ta.value = (base ? base + " " : "") + t; };
      rec.onerror = e => { st.textContent = "語音輸入唔得（" + e.error + "），請用打字。"; };
      rec.onend = () => { rec = null; if (st && st.textContent && st.textContent.startsWith("聽緊")) st.textContent = "辨識完，請檢查文字再撳「講咗」。"; };
      rec.start();
    } catch (e) { rec = null; st.textContent = "語音輸入唔得，請用打字。"; }
  }

  // ---------- events ----------
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-act]"); if (!b) return;
    const a = b.dataset.act;
    if (a === "home") home();
    else if (a === "start") startMission(b.dataset.mid);
    else if (a === "next") go(b.dataset.to);
    else if (a === "play-cold") playCold();
    else if (a === "replay") speak(b.dataset.text);
    else if (a === "show-txt") { const t = b.parentElement.querySelector(".txt"); const txt = b.parentElement.querySelector("[data-text]").dataset.text; const hidden = t.classList.contains("hidden-txt"); t.textContent = hidden ? txt : M().whoZh + "講咗（撳 ▶ 再聽）"; t.classList.toggle("hidden-txt"); }
    else if (a === "send") sendAnswer();
    else if (a === "mic") mic();
    else if (a === "redo-take") { const n = +b.dataset.n; S()[n === 1 ? "take1" : "take2"] = []; save(); takeView(n); }
    else if (a === "finish1") finish1();
    else if (a === "start-drill") startDrill();
    else if (a === "check-drill") checkDrillNow();
    else if (a === "retry-drill") { const d = S().drill; d.checked = null; d.typed = ""; save(); drill(); }
    else if (a === "next-drill") { const d = S().drill; d.i++; d.checked = null; d.typed = ""; d.failed = false; save(); drill(); }
    else if (a === "finish2") finish2();
    else if (a === "retry2") { S().take2 = []; S().second = null; go("take2"); }
    else if (a === "due") startDue();
    else if (a === "reset") { if (confirm("重設任務版進度？唔會刪 everyday-vocab-v1。")) { localStorage.removeItem(KEY); state = migrateIfNeeded(fresh()); save(); home(); } }
    else if (a === "dict") dictView();
    else if (a === "reading") readingView();
    else if (a === "read-one") readOne(b.dataset.day);
    else if (a === "phonics") phonicsView();
    else if (a === "settings") settingsView();
    else if (a === "export") exportBackup();
    else if (a === "force-skip-drill") { if (confirm("操練係主路徑一部分。確定跳去第二次？")) go("take2"); }
    else if (a === "remigrate") { state.migratedFrom = null; state = migrateIfNeeded(state); save(); home(); }
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.shiftKey && e.target && e.target.id === "dans" && S() && S().drill && !S().drill.checked) { e.preventDefault(); checkDrillNow(); }
  });

  // expose for tests
  window.__mission = { checkAll, checkMove, checkDrill, norm, findAny, KEY, OLD_KEY, VERSION, MISSIONS, migrateIfNeeded, get state() { return state; }, setState(s){ state=s; save(); }, home, startMission };

  if (state.session && state.session.step && ROUTES[state.session.step] && (state.session.mid || (state.session.drill && state.session.drill.standalone))) ROUTES[state.session.step]();
  else home();
})();

