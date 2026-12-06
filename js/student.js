import * as db from './db.js?v=40';
import { SITE, DAYS, SESSIONS, ORIENTATION_STEPS, PARTS, LEARN, OLD_STARTERS, DEBUG, POLLS, THINK_HELP, CHALLENGES, PYGRAMMAR, PG_CARDS, stepsOf, stepLabel, stepPos, dayOfSession, allSteps } from './content.js?v=40';
import { createRunner } from './runner.js?v=40';
import { parseCard, drawCard, downloadCanvas } from './cards.js?v=40';

const app = document.getElementById('app');
const bannerEl = document.getElementById('banner');
let config = {};
let stopWatchers = [];
let preview = false; // 교사 계정으로 로그인한 브라우저는 잠금 없이 미리 보기
const present = document.body.classList.contains('present'); // 발표 화면(프로젝터): 선생님이 보는 단계만 크게
let canControl = false;

// ---------- 강사 진행에 맞춘 잠금 ----------
function curSession() { return Number(config.currentSession) || 1; }
function curStepIndex(n) {
  const steps = stepsOf(n);
  const i = steps.indexOf(config.currentStep);
  return i < 0 ? 0 : i;
}
function sessionOpen(n) { return preview || present || n <= curSession(); }
function stepOpen(n, key) {
  if (preview || present || n < curSession()) return true;
  if (n > curSession()) return false;
  return stepsOf(n).indexOf(key) <= curStepIndex(n);
}
function applyLocks(root = app) {
  const host = root.matches?.('[data-session]') ? root : root.querySelector('[data-session]');
  const n = Number(host?.dataset.session);
  if (!n) return null;
  let firstNew = null;
  root.querySelectorAll('[data-step]').forEach((sec) => {
    const open = stepOpen(n, sec.dataset.step);
    if (open && sec.classList.contains('locked') && !firstNew) firstNew = sec;
    sec.classList.toggle('locked', !open);
  });
  return firstNew;
}
function lockedPage(n) {
  return h(`<section class="card center locked-page"><h2>🔒 ${n}차시는 아직 열리지 않았어요</h2>
    <p>선생님이 다음으로 넘기면 자동으로 열려요. 지금은 <a href="#/s/${curSession()}">${curSession()}차시</a>를 함께해요!</p></section>`);
}

// ---------- 작은 도우미 ----------
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function profile() { try { return JSON.parse(localStorage.getItem('profile')) || {}; } catch { return {}; } }
function saveProfile(p) { localStorage.setItem('profile', JSON.stringify(p)); }
function toast(msg) {
  const t = h(`<div class="toast">${esc(msg)}</div>`);
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2200);
}
async function copy(text) {
  try { await navigator.clipboard.writeText(text); }
  catch {
    const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
    document.execCommand('copy'); ta.remove();
  }
  toast('복사했어요!');
}
function copyBox(label, value) {
  const el = h(`<div class="copy-box"><span class="copy-label">${esc(label)}</span><code>${esc(value)}</code><button class="btn small">복사</button></div>`);
  el.querySelector('button').onclick = () => copy(value);
  return el;
}

// 번호와 별명이 없으면 물어보기
function ensureProfile() {
  const p = profile();
  if (p.num) return Promise.resolve(p);
  return new Promise((resolve) => {
    const m = h(`<div class="modal"><form class="modal-box">
      <h3>나는 누구?</h3>
      <label>번호 <input name="num" type="number" min="1" max="40" required></label>
      <label>게임 속 별명 <input name="nick" maxlength="12" placeholder="예: 분리수거왕"></label>
      <button class="btn">확인</button></form></div>`);
    m.querySelector('form').onsubmit = async (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      const np = { num: Number(f.get('num')), nick: String(f.get('nick') || '').trim() || `${f.get('num')}번` };
      saveProfile(np);
      db.setDoc('students', db.currentUser().uid, { uid: db.currentUser().uid, ...np }).catch(() => {});
      m.remove();
      renderTopbar();
      resolve(np);
    };
    document.body.appendChild(m);
  });
}

function renderTopbar() {
  const p = profile();
  const pv = preview ? `<button class="chip ${syncOn() ? 'good' : ''}" id="sync-btn" title="켜 두면 이 화면에서 넘기는 대로 학생 화면이 따라와요">📡 학생 화면 따라오기 ${syncOn() ? 'ON' : 'OFF'}</button> <a class="chip warn" href="?student" title="잠금을 적용해 학생처럼 보기">교사 미리보기 · 학생처럼 보기</a> ` : '';
  document.getElementById('who').innerHTML = pv + (p.num
    ? `<button class="chip" id="who-btn">${esc(p.num)}번 · ${esc(p.nick)}</button>`
    : '<button class="chip" id="who-btn">번호 입력</button>');
  document.getElementById('who-btn').onclick = () => { saveProfile({}); ensureProfile(); };
  const sb = document.getElementById('sync-btn');
  if (sb) sb.onclick = () => { localStorage.setItem(SYNC_KEY, syncOn() ? 'off' : 'on'); lastSent = ''; renderTopbar(); if (syncOn()) route(); };
  document.getElementById('offline-flag').hidden = !db.offline;
}

// ---------- 진행 상황 저장 ----------
async function saveResponse(session, key, data) {
  if (present) return; // 발표 화면에서 누른 것은 저장하지 않음
  const p = await ensureProfile();
  const uid = db.currentUser().uid;
  await db.setDoc('responses', `${uid}_${session}_${key}`, { uid, num: p.num, nick: p.nick, session, key, ...data })
    .catch((e) => console.warn('응답 저장 실패', e));
}
async function saveProgress(session, patch) {
  if (present) return;
  const p = await ensureProfile();
  const uid = db.currentUser().uid;
  const key = `progress:${session}`;
  const local = { ...(JSON.parse(localStorage.getItem(key) || '{}')), ...patch };
  if (patch.quiz) local.quiz = { ...(JSON.parse(localStorage.getItem(key) || '{}').quiz || {}), ...patch.quiz };
  localStorage.setItem(key, JSON.stringify(local));
  const quiz = local.quiz || {};
  const quizScore = Object.values(quiz).filter(Boolean).length;
  await db.setDoc('progress', `${uid}_${session}`, { ...local, uid, num: p.num, nick: p.nick, session, quizScore, quizTotal: Object.keys(quiz).length })
    .catch((e) => console.warn('진행 저장 실패', e));
}
function localProgress(session) { try { return JSON.parse(localStorage.getItem(`progress:${session}`)) || {}; } catch { return {}; } }

// ---------- 퀴즈 ----------
function pollBlock(session, stage) {
  const polls = (POLLS[session] || []).filter((x) => x.stage === stage);
  if (!polls.length) return null;
  const wrap = h('<div class="poll-group"></div>');
  const saved = localProgress(session).polls || {};
  polls.forEach((p) => {
    const sec = h(`<section class="card poll-card"><h2>${esc(p.title)}</h2><p class="muted">정답은 없어요. 우리 반은 어떤지 함께 봐요!</p></section>`);
    p.items.forEach((it) => {
      const mine = saved[it.id] || [];
      const el = h(`<div class="poll" data-pid="${it.id}">
        <p class="q">${esc(it.q)}${it.multi ? ' <span class="muted">(여러 개 선택)</span>' : ''}</p>
        <div class="choices">${it.choices.map((c, i) => `<button class="choice ${mine.includes(i) ? 'picked' : ''}" data-i="${i}">${esc(c)}</button>`).join('')}</div>
        ${it.multi ? '<button class="btn small poll-save">제출</button>' : ''}
        <div class="dist" hidden></div></div>`);
      let picked = [...mine];
      const submit = () => {
        const all = { ...(localProgress(session).polls || {}), [it.id]: picked };
        saveProgress(session, { polls: all });
        saveResponse(session, it.id, { picks: picked, poll: true });
        el.dataset.done = '1';
        toast('제출했어요!');
      };
      if (mine.length) el.dataset.done = '1';
      el.querySelectorAll('.choice').forEach((b) => {
        b.onclick = () => {
          const i = Number(b.dataset.i);
          if (it.multi) { picked = picked.includes(i) ? picked.filter((x) => x !== i) : [...picked, i]; b.classList.toggle('picked'); }
          else { picked = [i]; el.querySelectorAll('.choice').forEach((x) => x.classList.toggle('picked', x === b)); submit(); }
        };
      });
      const sb = el.querySelector('.poll-save');
      if (sb) sb.onclick = () => { if (!picked.length) { toast('하나 이상 골라 주세요'); return; } submit(); };
      sec.appendChild(el);
    });
    wrap.appendChild(sec);
  });
  return wrap;
}

function learnBlock(session, stage, after = false) {
  const cards = (LEARN[session] || []).filter((x) => x.stage === stage && !!x.after === after);
  if (!cards.length) return null;
  const wrap = h('<div class="learn-group"></div>');
  cards.forEach((c) => wrap.appendChild(h(`<section class="card learn"><h2>📖 알아보기: ${esc(c.title)}</h2>
    ${c.intro ? `<p class="learn-intro">${esc(c.intro)}</p>` : ''}
    ${c.timeline ? `<ol class="timeline">${c.timeline.map(([y, t, d]) => `<li><span class="tl-year">${esc(y)}</span><div><b>${esc(t)}</b><p>${esc(d)}</p></div></li>`).join('')}</ol>` : ''}
    ${c.compare ? `<h3>${esc(c.compare.title)}</h3><div class="compare" style="grid-template-columns: repeat(${c.compare.cols.length}, 1fr)">${c.compare.cols.map(([name, code]) => `<div><b>${esc(name)}</b><pre class="code-view">${esc(code)}</pre></div>`).join('')}</div>` : ''}
    <div class="learn-grid">${c.items.map(([icon, name, text]) => `<div class="learn-item"><div class="li-icon">${icon}</div><b>${esc(name)}</b><p>${esc(text)}</p></div>`).join('')}</div>
    ${c.video ? `<p><a class="btn" href="${esc(c.video.url)}" target="_blank" rel="noopener">▶ ${esc(c.video.title)} ↗</a></p>` : ''}
    ${c.fun ? `<p class="learn-fun">💬 ${esc(c.fun)}</p>` : ''}</section>`)));
  return wrap;
}

function quizBlock(session, stage, title) {
  const list = (SESSIONS[session].quizzes || []).map((q, i) => ({ ...q, id: `q${i}` })).filter((q) => q.stage === stage);
  if (!list.length) return null;
  const wrap = h(`<section class="card quiz-wrap"><h2>${title}</h2></section>`);
  const done = localProgress(session).quiz || {};
  list.forEach((q) => {
    const el = h(`<div class="quiz" data-qid="${q.id}" data-answer="${q.answer}">
      <p class="q">${esc(q.q)}</p>
      ${q.code ? `<pre class="code-view">${esc(q.code)}</pre>` : ''}
      <div class="choices">${q.choices.map((c, i) => `<button class="choice" data-i="${i}">${esc(c)}</button>`).join('')}</div>
      <p class="explain" hidden></p><div class="dist" hidden></div></div>`);
    const reveal = (picked) => {
      el.querySelectorAll('.choice').forEach((b) => {
        const i = Number(b.dataset.i);
        b.disabled = true;
        if (i === q.answer) b.classList.add('right');
        else if (i === picked) b.classList.add('wrong');
      });
      const ex = el.querySelector('.explain');
      ex.hidden = false;
      ex.innerHTML = `<b>${picked === q.answer ? '정답! 🎉' : '아쉬워요!'}</b> ${esc(q.explain)}`;
    };
    if (q.id in done) reveal(done[q.id] ? q.answer : -1);
    el.querySelectorAll('.choice').forEach((b) => {
      b.onclick = () => {
        const picked = Number(b.dataset.i);
        reveal(picked);
        saveProgress(session, { quiz: { [q.id]: picked === q.answer } });
        saveResponse(session, q.id, { picked, right: picked === q.answer });
      };
    });
    wrap.appendChild(el);
  });
  return wrap;
}

// ---------- 미션 ----------
// 미션 채점: 통과하지 못하면 무엇이 부족한지 이유를 돌려줌
// 도전 미션 결과 검사: 식을 어떻게 썼든 실행 결과의 숫자가 맞는지 확인하고, 틀리면 알아보기 쉬운 말로 알려 줌
const VERIFY = {
  square(out) {
    const m = out.match(/한 변 (-?[\d.]+) → 넓이 (-?[\d.]+), 둘레 (-?[\d.]+)/);
    if (!m) return '실행해서 "한 변 … → 넓이 …, 둘레 …" 줄이 나와야 해요.';
    const [a, area, around] = m.slice(1).map(Number);
    if (area !== a * a) return `넓이가 ${area}로 나왔어요. 한 변이 ${a}이면 넓이는 ${a} × ${a} 예요.`;
    if (around !== a * 4) return `둘레가 ${around}로 나왔어요. 한 변이 ${a}이면 둘레는 ${a} × 4 예요.`;
    return null;
  },
  thermo(out) {
    const m = out.match(/섭씨 (-?[\d.]+)도 = 화씨 (-?[\d.]+)도/);
    if (!m) return '실행해서 "섭씨 …도 = 화씨 …도" 줄이 나와야 해요.';
    const c = Number(m[1]), f = Number(m[2]);
    if (Math.abs(f - (c * 9 / 5 + 32)) > 0.01) return `화씨가 ${f}로 나왔어요. 섭씨 ${c}도는 ${c} × 9 / 5 + 32 = ${+(c * 9 / 5 + 32).toFixed(2)}도예요.`;
    return null;
  },
  clock(out) {
    const m = out.match(/(\d+)초 = (-?\d+)시간 (-?\d+)분 (-?\d+)초/);
    if (!m) return '실행해서 "…초 = …시간 …분 …초" 줄이 나와야 해요.';
    const [sec, h, mi, s] = m.slice(1).map(Number);
    const H = Math.floor(sec / 3600), M = Math.floor((sec % 3600) / 60), S = sec % 60;
    if (mi !== M) return `분이 ${mi}로 나왔어요. ${sec}초는 ${H}시간 ${M}분 ${S}초예요. 3600으로 나눈 나머지(sec % 3600)를 60으로 나눈 몫이 분이에요.`;
    if (s !== S) return `초가 ${s}로 나왔어요. ${sec}초는 ${H}시간 ${M}분 ${S}초예요. 60으로 나눈 나머지(sec % 60)가 초예요.`;
    if (h !== H) return `시간이 ${h}로 나왔어요. 시간은 sec // 3600 이에요.`;
    return null;
  },
  leap(out) {
    const m = out.match(/(\d+)년은 윤년인가\? (True|False)/);
    if (!m) return '실행해서 "…년은 윤년인가? True/False" 줄이 나와야 해요.';
    const y = Number(m[1]), right = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
    if ((m[2] === 'True') !== right) return `${y}년은 윤년이 ${right ? '맞아요' : '아니에요'}. and와 or 자리를 다시 확인해 보세요. (rule1 and rule2) or rule3`;
    return null;
  },
};

function missionProblems(check, out, code) {
  if (!check) return [];
  out = out.replace(/¦/g, '|'); // 키보드에 따라 | 대신 ¦ 가 입력되는 경우
  const pretty = (re) => re.replace(/\\b/g, '').replace(/\\\|/g, '|').replace(/\\/g, '').replace(/\|/g, (m, i, str) => (str.includes(' ') ? m : m));
  const probs = [];
  if ((check.codeNot || []).includes('___') && code.includes('___')) probs.push('___ 빈칸이 아직 남아 있어요.');
  (check.outNot || []).filter((re) => re !== '___' && new RegExp(re).test(out)).forEach((re) => probs.push(`실행 결과에 ${pretty(re)} 이(가) 나오면 안 돼요.`));
  if ((check.outNot || []).includes('___') && out.includes('___')) probs.push('실행 결과에 ___ 가 보여요. 따옴표 안의 ___ 를 바꿔 주세요.');
  (check.out || []).filter((re) => !new RegExp(re).test(out)).forEach((re) => probs.push(`실행 결과에 "${pretty(re).split('|').join(' 또는 ')}" 이(가) 나와야 해요.`));
  (check.code || []).forEach((re, i) => { if (!new RegExp(re).test(code)) probs.push(check.codeMsg?.[i] || `코드에 ${pretty(re).trim()} 을(를) 써야 해요.`); });
  if (check.verify && VERIFY[check.verify]) { const v = VERIFY[check.verify](out.replace(/¦/g, '|')); if (v) probs.push(v); }
  (check.codeNot || []).filter((re) => re !== '___' && new RegExp(re).test(code)).forEach((re) => probs.push(`코드에 ${pretty(re)} 이(가) 남아 있어요.`));
  Object.entries(check.codeMin || {}).forEach(([tok, n]) => {
    const k = (code.match(new RegExp(`\\b${tok}\\b`, 'g')) || []).length;
    if (k < n) probs.push(`${tok} 줄이 ${n}개 이상 필요해요. (지금 ${k}개)`);
  });
  return probs;
}
function checkMission(check, out, code) { return missionProblems(check, out, code).length === 0; }

// ---------- 버그 잡기 ----------
function debugScore(check, out, code) {
  out = out.replace(/¦/g, '|');
  const tests = [
    ...(check.out || []).map((re) => new RegExp(re).test(out)),
    ...(check.outNot || []).map((re) => !new RegExp(re).test(out)),
    ...Object.entries(check.codeMin || {}).map(([tok, n]) => (code.match(new RegExp(`\\b${tok}\\b`, 'g')) || []).length >= n),
  ];
  return { ok: tests.filter(Boolean).length, total: tests.length };
}
function debugBlock(n) {
  const d = DEBUG[n];
  if (!d) return null;
  const prog = localProgress(n);
  const wrap = h(`<section class="card debug">
    <h2>🐞 버그 잡기: ${esc(d.title)}</h2>
    <p class="story">AI가 짜 준 코드인데 뭔가 이상하다! 버그 <b>${d.bugs}개</b>를 찾아서 <b>기대 결과</b>처럼 나오게 고치기</p>
    <details class="expected" open><summary>🎯 기대 결과</summary><pre class="code-view">${esc(d.expected)}</pre></details>
    <div class="runner-host"></div>
    <div class="mission-status ${prog.debugDone ? 'ok' : ''}">${prog.debugDone ? '✅ 버그 전부 잡았다!' : '⬜ ▶ 실행해서 무엇이 이상한지 먼저 확인해 보세요'}</div>
    <div class="row"><button class="btn hint-btn">💡 힌트</button><button class="btn ghost reset-btn">버그 코드로 되돌리기</button></div>
    <ol class="hints" hidden></ol></section>`);
  const key = `dbg:${n}`;
  const runner = createRunner(wrap.querySelector('.runner-host'), {
    code: localStorage.getItem(key) || d.code,
    height: Math.min(360, 40 + d.code.split('\n').length * 21),
    onOutput: (out, code, isErr) => {
      const st = wrap.querySelector('.mission-status');
      const { ok, total } = debugScore(d.check, out, code);
      const done = !isErr && ok === total;
      if (done) { st.className = 'mission-status ok'; st.textContent = '✅ 버그 전부 잡았다! AI보다 낫네요 😎'; saveProgress(n, { debugDone: true }); }
      else if (!localProgress(n).debugDone) st.textContent = isErr ? '⬜ 오류 메시지가 가리키는 줄을 확인해 보세요' : `⬜ 기대 결과와 비교해 보세요. 검사 ${ok} / ${total} 통과`;
    },
  });
  const ta = wrap.querySelector('.code');
  let t = null;
  ta.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => localStorage.setItem(key, ta.value), 400); });
  let shown = 0;
  const hintsEl = wrap.querySelector('.hints');
  wrap.querySelector('.hint-btn').onclick = (e) => {
    hintsEl.hidden = false;
    if (shown < d.hints.length) { hintsEl.appendChild(h(`<li>${esc(d.hints[shown])}</li>`)); shown += 1; }
    if (shown >= d.hints.length) e.target.disabled = true;
  };
  wrap.querySelector('.reset-btn').onclick = () => { if (confirm('버그 코드로 되돌릴까요?')) { runner.code = d.code; localStorage.removeItem(key); } };
  return wrap;
}

function missionBlock(session) {
  const m = SESSIONS[session].mission;
  if (!m) return null;
  const prog = localProgress(session);
  let savedCode = localStorage.getItem(`draft:${session}`) || prog.code || m.starter;
  const isOld = (OLD_STARTERS[session] || []).some((x) => x.trim() === savedCode.trim());
  if (isOld) { savedCode = m.starter; localStorage.removeItem(`draft:${session}`); }
  const marker = m.starter.includes('import game') ? 'import game' : null;
  const outdated = !!marker && !savedCode.includes(marker) && !(m.levelUp && savedCode.includes(m.levelUp.code.split('\n')[0]));
  const wrap = h(`<section class="card mission">
    <h2>🎮 미션: ${esc(m.title)}</h2>
    <p class="story">${esc(m.story)}</p>
    ${m.todo ? `<div class="todo"><b>📝 할 일</b><ol>${m.todo.map((t) => `<li>${esc(t)}</li>`).join('')}</ol><p class="muted">코드에서 <mark class="hl-blank">___</mark> 빈칸과 <mark class="hl-line-demo">노란 줄</mark>이 내가 채우거나 고칠 곳이에요.</p></div>` : ''}
    ${outdated ? '<p class="note newver">🆕 미션 코드가 새 버전으로 바뀌었어요. [처음 코드로]를 누르면 새 코드를 불러와요. (지금 코드는 사라져요)</p>' : ''}
    <div class="runner-host"></div>
    <div class="mission-status ${prog.missionDone ? 'ok' : ''}">${prog.missionDone ? '✅ 미션 클리어!' : '⬜ 아직 미션 진행 중'}</div>
    <div class="row">
      <button class="btn hint-btn">💡 힌트 보기</button>
      <button class="btn card-btn">🃏 카드로 만들기</button>
      <button class="btn ghost reset-btn">처음 코드로</button>
      ${m.levelUp ? `<button class="btn accent lvl-btn">${esc(m.levelUp.title)}</button>` : ''}
      ${SESSIONS[session].final ? '<button class="btn accent publish-btn">🚀 게임 출시하기</button>' : ''}
    </div>
    <ol class="hints" hidden></ol>
    ${m.levelUp ? `<p class="lvl-desc muted" hidden>🔥 Level UP: ${esc(m.levelUp.desc)} 미션 코드로 돌아가려면 [처음 코드로]를 누르세요.</p>` : ''}
  </section>`);
  const runner = createRunner(wrap.querySelector('.runner-host'), {
    code: savedCode,
    height: Math.min(520, 40 + m.starter.split('\n').length * 21),
    onOutput: (out, code, isErr) => {
      const done = !isErr && checkMission(m.check, out, code);
      const status = wrap.querySelector('.mission-status');
      if (done) { status.className = 'mission-status ok'; status.textContent = '✅ 미션 클리어! 카드로 만들어 보세요.'; }
      else if (!localProgress(session).missionDone) status.textContent = isErr ? '⬜ 오류를 고쳐 보세요' : `⬜ 조금만 더! ${missionProblems(m.check, out, code)[0] || '힌트를 참고하세요'}`;
      saveProgress(session, { code, ...(done ? { missionDone: true } : {}) });
    },
  });
  const ta = wrap.querySelector('.code');
  let draftTimer = null;
  ta.addEventListener('input', () => { clearTimeout(draftTimer); draftTimer = setTimeout(() => localStorage.setItem(`draft:${session}`, ta.value), 400); });
  let hintShown = 0;
  const hintsEl = wrap.querySelector('.hints');
  wrap.querySelector('.hint-btn').onclick = () => {
    hintsEl.hidden = false;
    if (hintShown < m.hints.length) { hintsEl.appendChild(h(`<li>${esc(m.hints[hintShown])}</li>`)); hintShown += 1; }
    if (hintShown >= m.hints.length) wrap.querySelector('.hint-btn').disabled = true;
  };
  wrap.querySelector('.reset-btn').onclick = () => { if (confirm('처음 코드로 되돌릴까요?')) { runner.code = m.starter; localStorage.removeItem(`draft:${session}`); } };
  wrap.querySelector('.card-btn').onclick = () => {
    if (!runner.output.trim()) { toast('먼저 ▶ 실행을 눌러 결과를 만들어 주세요.'); return; }
    openCardModal(session, runner.output);
  };
  const lvl = wrap.querySelector('.lvl-btn');
  if (lvl) lvl.onclick = () => {
    if (runner.code.trim() !== m.starter.trim() && !confirm('Level UP 코드를 불러올까요? 지금 코드는 사라져요. (미션을 먼저 클리어했는지 확인!)')) return;
    runner.code = m.levelUp.code;
    localStorage.setItem(`draft:${session}`, m.levelUp.code);
    wrap.querySelector('.lvl-desc').hidden = false;
  };
  const pub = wrap.querySelector('.publish-btn');
  if (pub) pub.onclick = () => publishGame(runner.code);
  return wrap;
}

// ---------- 파이그래머 카드 퀴즈 ----------
function pgCard(name, extra = '') {
  return `<button class="pg-card pg-${PG_CARDS[name] || 'op'} ${extra}" data-card="${esc(name)}"><span class="pg-face">${esc(name)}</span><span class="pg-foot">››››</span></button>`;
}
function pygrammarBlock(session) {
  const list = PYGRAMMAR[session];
  if (!list || !list.length) return null;
  const done = () => localProgress(session).quiz || {};
  const wrap = h(`<section class="card pygrammar">
    <h2>🃏 파이그래머 카드 퀴즈 <small class="muted">알맞은 카드를 골라 보세요!</small></h2>
    <div class="pg-dots">${list.map((q, i) => `<button class="pg-dot" data-i="${i}">${i + 1}</button>`).join('')}</div>
    <div class="pg-stage"></div>
    <div class="row between"><button class="btn ghost pg-prev">← 이전</button><span class="pg-score muted"></span><button class="btn pg-next">다음 →</button></div>
  </section>`);
  let cur = 0;
  const stage = wrap.querySelector('.pg-stage');
  const paintDots = () => {
    const d = done();
    wrap.querySelectorAll('.pg-dot').forEach((b, i) => {
      const id = `pg${i}`;
      b.className = `pg-dot ${i === cur ? 'on' : ''} ${id in d ? (d[id] ? 'ok' : 'no') : ''}`;
    });
    const ids = list.map((_, i) => `pg${i}`).filter((id) => id in d);
    wrap.querySelector('.pg-score').textContent = ids.length ? `맞힌 카드 ${ids.filter((id) => d[id]).length} / ${list.length}` : `${list.length}문제`;
  };
  const show = (i) => {
    cur = Math.max(0, Math.min(list.length - 1, i));
    const q = list[cur], id = `pg${cur}`;
    const fill = q.type === 'fill';
    const hand = fill ? q.cards : ['True', 'False', 'ERROR'];
    const codeHtml = esc(q.code).replace('(가)', '<span class="pg-blank">(가)</span>');
    stage.innerHTML = `<p class="pg-q">${cur + 1}. ${fill ? '아래 (가)에 들어갈 카드는 무엇일까요?' : '아래 코드를 실행하면 어떤 결과가 나올까요?'}</p>
      <div class="pg-board">
        <div><div class="pg-head">코드</div><div class="pg-code"><pre>${codeHtml}</pre></div></div>
        <div><div class="pg-head">${fill ? '출력' : '출력'}</div><div class="pg-out">${fill ? pgCard(q.output, 'static') : '<span class="pg-q-mark">?</span>'}</div></div>
      </div>
      <div class="pg-hand">${hand.map((c) => pgCard(c)).join('')}</div>
      <p class="explain" hidden></p>`;
    const reveal = (picked) => {
      const right = q.answers.includes(picked);
      stage.querySelectorAll('.pg-hand .pg-card').forEach((b) => {
        b.disabled = true;
        if (q.answers.includes(b.dataset.card)) b.classList.add('right');
        else if (b.dataset.card === picked) b.classList.add('wrong');
      });
      if (!fill) stage.querySelector('.pg-out').innerHTML = pgCard(q.answers[0], 'static pop');
      else stage.querySelector('.pg-blank').textContent = picked && right ? picked : q.answers[0];
      const ex = stage.querySelector('.explain');
      ex.hidden = false;
      ex.innerHTML = `<b>${picked == null ? '정답은?' : right ? '정답! 🎉' : '아쉬워요!'}</b> ${esc(q.explain)}${q.answers.length > 1 ? ` <span class="muted">(정답 카드: ${esc(q.answers.join(', '))})</span>` : ''}`;
    };
    if (id in done()) reveal(done()[id] ? q.answers[0] : null);
    stage.querySelectorAll('.pg-hand .pg-card').forEach((b) => {
      b.onclick = () => {
        const picked = b.dataset.card, right = q.answers.includes(picked);
        reveal(picked);
        saveProgress(session, { quiz: { [id]: right } });
        saveResponse(session, id, { picked: q.cards ? q.cards.indexOf(picked) : ['True', 'False', 'ERROR'].indexOf(picked), card: picked, right });
        paintDots();
      };
    });
    wrap.querySelector('.pg-prev').disabled = cur === 0;
    wrap.querySelector('.pg-next').disabled = cur === list.length - 1;
    paintDots();
  };
  wrap.querySelectorAll('.pg-dot').forEach((b) => { b.onclick = () => show(Number(b.dataset.i)); });
  wrap.querySelector('.pg-prev').onclick = () => show(cur - 1);
  wrap.querySelector('.pg-next').onclick = () => show(cur + 1);
  show(0);
  return wrap;
}

// ---------- 도전 미션 (시간이 남을 때) ----------
function challengeBlock(session) {
  const list = CHALLENGES[session];
  if (!list || !list.length) return null;
  const doneMap = () => localProgress(session).challenges || {};
  const wrap = h(`<section class="card mission challenge">
    <h2>🏆 도전 미션 <small class="muted">시간이 남으면 골라서 풀어 보세요!</small></h2>
    <div class="row ch-tabs">${list.map((c, i) => `<button class="btn ch-tab" data-i="${i}">${c.icon} ${esc(c.title)}<span class="ch-done">${doneMap()[c.id] ? ' ✅' : ''}</span></button>`).join('')}</div>
    <p class="story ch-story"></p>
    <div class="ch-idea"></div>
    <div class="todo"><b>📝 할 일</b><ol class="ch-todo"></ol><p class="muted">코드에서 <mark class="hl-blank">___</mark> 빈칸이 내가 채울 곳이에요.</p></div>
    <div class="runner-host"></div>
    <div class="mission-status"></div>
    <div class="row">
      <button class="btn hint-btn">💡 힌트 보기</button>
      <button class="btn ghost reset-btn">처음 코드로</button>
    </div>
    <ol class="hints" hidden></ol>
  </section>`);
  let cur = 0, hintShown = 0;
  const key = (i) => `draft:${session}:ch:${list[i].id}`;
  const status = wrap.querySelector('.mission-status');
  const hintsEl = wrap.querySelector('.hints');
  const hintBtn = wrap.querySelector('.hint-btn');
  const runner = createRunner(wrap.querySelector('.runner-host'), {
    code: localStorage.getItem(key(0)) || list[0].starter,
    height: 420,
    onOutput: (out, code, isErr) => {
      const c = list[cur];
      const done = !isErr && checkMission(c.check, out, code);
      localStorage.setItem(key(cur), code);
      if (done) {
        status.className = 'mission-status ok'; status.textContent = '✅ 도전 성공! 다른 도전도 해 볼까요?';
        if (!doneMap()[c.id]) {
          saveProgress(session, { challenges: { ...doneMap(), [c.id]: true } });
          wrap.querySelector(`.ch-tab[data-i="${cur}"] .ch-done`).textContent = ' ✅';
        }
      } else if (!doneMap()[c.id]) {
        status.className = 'mission-status';
        status.textContent = isErr ? '⬜ 오류를 고쳐 보세요' : `⬜ 조금만 더! ${missionProblems(c.check, out, code)[0] || '힌트를 참고하세요'}`;
      }
    },
  });
  const show = (i) => {
    if (runner.code.trim()) localStorage.setItem(key(cur), runner.code);
    cur = i; hintShown = 0;
    const c = list[i];
    wrap.querySelectorAll('.ch-tab').forEach((b) => b.classList.toggle('accent', Number(b.dataset.i) === i));
    wrap.querySelector('.ch-story').textContent = `${c.icon} ${c.story}`;
    wrap.querySelector('.ch-idea').innerHTML = c.idea ? `<div class="idea-box"><b>💡 원리: ${esc(c.idea.title)}</b><ul>${c.idea.lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>${c.idea.example ? `<p class="idea-ex">예) ${esc(c.idea.example)}</p>` : ''}</div>` : '';
    wrap.querySelector('.ch-todo').innerHTML = c.todo.map((t) => `<li>${esc(t)}</li>`).join('');
    hintsEl.innerHTML = ''; hintsEl.hidden = true; hintBtn.disabled = false;
    const ok = !!doneMap()[c.id];
    status.className = `mission-status ${ok ? 'ok' : ''}`;
    status.textContent = ok ? '✅ 도전 성공!' : '⬜ 빈칸을 채우고 ▶ 실행해 보세요';
    runner.code = localStorage.getItem(key(i)) || c.starter;
  };
  wrap.querySelectorAll('.ch-tab').forEach((b) => { b.onclick = () => show(Number(b.dataset.i)); });
  wrap.querySelector('.code').addEventListener('input', () => localStorage.setItem(key(cur), runner.code));
  hintBtn.onclick = () => {
    const hs = list[cur].hints;
    hintsEl.hidden = false;
    if (hintShown < hs.length) { hintsEl.appendChild(h(`<li>${esc(hs[hintShown])}</li>`)); hintShown += 1; }
    if (hintShown >= hs.length) hintBtn.disabled = true;
  };
  wrap.querySelector('.reset-btn').onclick = () => { if (confirm('이 도전의 처음 코드로 되돌릴까요?')) { runner.code = list[cur].starter; localStorage.removeItem(key(cur)); } };
  show(0);
  return wrap;
}

async function openCardModal(session, output) {
  const p = await ensureProfile();
  const data = parseCard(output);
  const m = h(`<div class="modal"><div class="modal-box wide">
    <h3>내 카드</h3><canvas class="card-canvas"></canvas>
    <div class="row"><button class="btn accent save">갤러리에 올리기</button><button class="btn dl">이미지 저장</button><button class="btn ghost close">닫기</button></div>
  </div></div>`);
  const canvas = m.querySelector('canvas');
  const draw = () => drawCard(canvas, data, { session, author: `${p.num}번 ${p.nick}` });
  draw();
  // 글꼴이 늦게 준비되는 기기를 위해 한 번 더 그리기
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(draw, 150));
  m.querySelector('.close').onclick = () => m.remove();
  m.querySelector('.dl').onclick = () => downloadCanvas(canvas, `card-${session}.png`);
  m.querySelector('.save').onclick = async (e) => {
    e.target.disabled = true;
    try {
      await db.addDoc('cards', { uid: db.currentUser().uid, num: p.num, nick: p.nick, session, text: output.slice(-2500) });
      toast('갤러리에 올렸어요!');
    } catch (err) { toast('올리지 못했어요: ' + err.message); e.target.disabled = false; }
  };
  document.body.appendChild(m);
}

async function publishGame(code) {
  const p = await ensureProfile();
  const title = prompt('게임 제목을 정해 주세요', `${p.nick}의 쓰레기섬 탈출`);
  if (!title) return;
  try {
    await db.setDoc('games', db.currentUser().uid, { uid: db.currentUser().uid, num: p.num, nick: p.nick, title: title.slice(0, 40), code: code.slice(0, 19000) });
    toast('출시 완료! 갤러리에서 친구들이 플레이할 수 있어요.');
    location.hash = '#/gallery';
  } catch (err) { toast('출시하지 못했어요: ' + err.message); }
}

// ---------- 화면: 첫 화면 ----------
function renderHome() {
  const cur = config.currentDay;
  const el = h(`<div class="home">
    <img class="slide" src="assets/title.png" alt="디지털새싹 파이썬 환경 지킴이">
    <div class="day-buttons">
      ${DAYS.map((d) => `<a class="day-btn ${cur === d.day ? 'current' : ''}" href="#/day/${d.day}">${d.label}${cur === d.day ? ' · 오늘' : ''}<small>${d.sessions[0]}~${d.sessions[d.sessions.length - 1]}차시</small></a>`).join('')}
    </div>
    <div class="row center"><a class="btn ghost" href="#/gallery">🖼️ 우리 반 갤러리</a></div>
  </div>`);
  app.replaceChildren(el);
}

function renderDay(day) {
  const d = DAYS.find((x) => x.day === day) || DAYS[0];
  const el = h(`<div><img class="slide" src="assets/title.png" alt="디지털새싹 파이썬 환경 지킴이">
    <h1>${d.label}</h1><div class="session-list"></div></div>`);
  const list = el.querySelector('.session-list');
  d.sessions.forEach((n) => {
    const s = SESSIONS[n];
    const pr = localProgress(n);
    const open = sessionOpen(n);
    list.appendChild(h(`<a class="session-item ${curSession() === n ? 'current' : ''} ${open ? '' : 'locked-item'}" ${open ? `href="#/s/${n}"` : ''}>
      <span class="num">${n}차시</span><span class="t">${esc(s.title)}</span><span class="g">${esc(s.goal)}</span>
      <span class="badge">${!open ? '🔒' : pr.missionDone ? '🃏 미션 클리어' : curSession() === n ? '지금 수업' : ''}</span></a>`));
  });
  if (present && canControl) list.querySelectorAll('a.session-item[href]').forEach((a) => {
    a.onclick = (e) => { e.preventDefault(); presentJump(Number(a.getAttribute('href').split('/')[2])); };
  });
  app.replaceChildren(el);
}

// ---------- 화면: 1일차 1교시 ----------
function renderOrientation(step) {
  let i = Math.max(0, ORIENTATION_STEPS.findIndex((s) => s.key === step));
  while (i > 0 && !stepOpen(1, ORIENTATION_STEPS[i].key)) i -= 1; // 선생님이 아직 열지 않은 화면이면 열린 곳까지
  const cur = ORIENTATION_STEPS[i];
  const next = ORIENTATION_STEPS[i + 1];
  if (preview && !present) sendView(1, cur.key);
  const el = h(`<div class="orient" data-orient="1">
    <nav class="steps">${ORIENTATION_STEPS.map((s, j) => stepOpen(1, s.key)
      ? `<a href="#/s/1/${s.key}" class="${j === i ? 'on' : ''} ${j < i ? 'past' : ''}">${j + 1}. ${s.label}</a>`
      : `<span class="step-locked">🔒 ${j + 1}. ${s.label}</span>`).join('')}</nav>
    <div class="step-body"></div>
    <div class="row between">
      ${i > 0 ? `<a class="btn ghost" href="#/s/1/${ORIENTATION_STEPS[i - 1].key}">← 이전</a>` : '<span></span>'}
      ${next ? (stepOpen(1, next.key) ? `<a class="btn" href="#/s/1/${next.key}">다음 →</a>` : '<span class="muted">🔒 선생님이 넘기면 다음 화면이 열려요</span>') : ''}
    </div></div>`);
  const body = el.querySelector('.step-body');
  const surveyUrl = config.preSurveyUrl || SITE.preSurvey;

  if (cur.key === 'title') {
    body.appendChild(h('<img class="slide" src="assets/title.png" alt="디지털새싹 파이썬 환경 지킴이">'));
  } else if (cur.key === 'teacher') {
    body.appendChild(h(`<section class="card big-text"><h2>👋 강사 소개</h2><div class="intro">${esc(config.teacherIntro || SITE.teacherIntro).replace(/\n/g, '<br>')}</div></section>`));
  } else if (cur.key === 'link') {
    body.appendChild(h(`<section class="card big-text center"><h2>📱 우리 수업 웹앱 주소</h2>
      <p class="huge">${esc(SITE.shortLink)}</p><p>주소창에 그대로 입력하면 이 화면으로 와요. 즐겨찾기 해 두세요!</p></section>`));
  } else if (cur.key === 'survey') {
    const sec = h(`<section class="card"><h2>📝 사전설문</h2>
      <ol class="howto"><li>내 이름을 입력하고 [학생코드 찾기]</li><li>나온 학생코드를 [복사]</li><li>[사전설문 열기]를 눌러 학생코드를 붙여넣고 설문하기</li></ol>
      <form class="row lookup"><input name="name" placeholder="이름 (예: 홍길동)" required><button class="btn">학생코드 찾기</button></form>
      <div class="result"></div>
      <a class="btn accent big" href="${esc(surveyUrl)}" target="_blank" rel="noopener">사전설문 열기 ↗</a></section>`);
    sec.querySelector('form').onsubmit = async (e) => {
      e.preventDefault();
      const name = new FormData(e.target).get('name').trim();
      const res = sec.querySelector('.result');
      res.textContent = '찾는 중…';
      try {
        const doc = await db.getDoc('surveyCodes', db.nameKey(name));
        const matches = (doc?.entries || []).filter((x) => x.masked.length === name.replace(/\s/g, '').length || !name);
        const list = matches.length ? matches : (doc?.entries || []);
        res.replaceChildren();
        if (!list.length) { res.textContent = '이름을 찾지 못했어요. 선생님께 알려 주세요.'; return; }
        if (list.length > 1) res.appendChild(h('<p>비슷한 이름이 여러 명이에요. 내 이름 모양을 골라 주세요.</p>'));
        list.forEach((x) => res.appendChild(copyBox(x.masked, x.code)));
      } catch (err) { res.textContent = '찾지 못했어요: ' + err.message; }
    };
    body.appendChild(sec);
  } else if (cur.key === 'overview') {
    const sec = h(`<section class="card"><h2>🏝️ 우리가 만들 것: 텍스트 RPG "쓰레기섬 탈출"</h2>
      <p>쓰레기 몬스터 <b>페트라곤</b>과 싸우는 게임이에요. 분리배출 퀴즈의 정답이 곧 공격! 차시마다 게임 부품을 하나씩 만들고, 10차시에 조립해서 친구에게 출시해요.</p>
      <div class="parts">${PARTS.map((p) => `<div class="part ${p.s === 10 ? 'final' : ''}"><b>${p.s}차시</b><span>${esc(p.name)}</span><small>${esc(p.grammar)}</small></div>`).join('')}</div>
      <h3>완성 게임 미리 해 보기</h3><p class="muted">▶ 실행을 누르고 아래 칸에 답을 입력하세요.</p><div class="demo"></div></section>`);
    createRunner(sec.querySelector('.demo'), { code: SESSIONS[10].mission.starter, height: 180, readOnly: true });
    body.appendChild(sec);
  } else if (cur.key === 'account') {
    const sec = h(`<section class="card"><h2>🔑 LearnX 로그인</h2>
      <form class="row lookup"><input name="num" type="number" min="1" max="40" placeholder="내 번호" required><button class="btn">계정 보기</button></form>
      <div class="result"></div>
      <a class="btn accent big" href="${esc(SITE.learnx)}" target="_blank" rel="noopener">LearnX 열기 ↗</a></section>`);
    sec.querySelector('form').onsubmit = async (e) => {
      e.preventDefault();
      const num = String(Number(new FormData(e.target).get('num')));
      const res = sec.querySelector('.result');
      res.textContent = '찾는 중…';
      try {
        const a = await db.getDoc('accounts', num);
        res.replaceChildren();
        if (!a) { res.textContent = '계정을 찾지 못했어요. 선생님께 알려 주세요.'; return; }
        res.append(h('<h4>LearnX</h4>'), copyBox('아이디', a.learnxId), copyBox('비밀번호', a.learnxPw));
        if (a.codeId) res.append(h('<h4 class="muted">미션 코드이썬 (6·7차시에 사용)</h4>'), copyBox('아이디', a.codeId), copyBox('비밀번호', a.codePw));
        const p = profile();
        if (!p.num) { saveProfile({ num: Number(num), nick: `${num}번` }); renderTopbar(); }
      } catch (err) { res.textContent = '찾지 못했어요: ' + err.message; }
    };
    body.appendChild(sec);
  } else if (cur.key === 'go') {
    body.appendChild(h(`<section class="card big-text center"><h2>🚀 이제 실습 시작!</h2>
      <p>LearnX에서 슬라이드를 보고 도전 문제를 풀고, 웹앱에서 퀴즈와 미션을 해요.<br>두 창을 오가며 진행합니다.</p>
      <div class="row center">${sessionOpen(2) ? '<a class="btn big" href="#/s/2">2차시로 가기 →</a>' : '<span class="muted">🔒 선생님이 2차시를 열면 시작해요</span>'}<a class="btn ghost big" href="${esc(SITE.learnx)}" target="_blank" rel="noopener">LearnX ↗</a></div></section>`));
  }
  app.replaceChildren(el);
  if (present) markPresent();
}

// ---------- 화면: 차시 ----------
function renderSession(n, sub) {
  const s = SESSIONS[n];
  if (!s) { renderHome(); return; }
  if (!sessionOpen(n)) { app.replaceChildren(lockedPage(n)); return; }
  if (s.orientation) { renderOrientation(sub || 'title'); return; }
  const day = DAYS.find((d) => d.sessions.includes(n));
  const el = h(`<div class="session">
    <header class="session-head"><a href="#/day/${day.day}" class="muted">← ${day.label}</a>
      <h1><span class="num">${n}차시</span> ${esc(s.title)}</h1><p class="goal">학습 목표: ${esc(s.goal)}</p></header>
  </div>`);
  el.dataset.session = n;
  const add = (x, step) => { if (!x) return; x.dataset.step = step; el.appendChild(x); };
  add(pollBlock(n, 'warm'), 'warm');
  add(learnBlock(n, 'warm'), 'warm');
  add(quizBlock(n, 'warm', '⚡ 시작 퀴즈'), 'warm');
  add(learnBlock(n, 'warm', true), 'warm');
  add(h(`<section class="card learnx"><h2>📘 LearnX 실습</h2><p>${esc(s.learnx)}</p>
    <a class="btn" href="${esc(SITE.learnx)}" target="_blank" rel="noopener">LearnX 열기 ↗</a></section>`), 'learnx');
  add(learnBlock(n, 'mid'), 'mid');
  add(quizBlock(n, 'mid', '🧩 중간 퀴즈: 결과를 맞혀라'), 'mid');
  add(debugBlock(n), 'mid');
  add(learnBlock(n, 'mission'), 'mission');
  add(missionBlock(n), 'mission');
  if (s.mission) add(h(`<section class="card class-cards"><h2>🃏 친구들이 만든 카드</h2><div class="cards grid"><p class="muted">아직 카드가 없어요. 미션을 실행하고 [카드로 만들기] → [갤러리에 올리기]를 눌러 보세요.</p></div></section>`), 'mission');
  add(challengeBlock(n), 'mission');
  if (s.planning) add(planningBlock(n), 'mission');
  add(pygrammarBlock(n), 'think');
  add(thinkBlock(n), 'think');
  if (s.game) add(h(`<section class="card game-note"><h2>🎲 게임 시간</h2><p>${esc(s.game)}</p></section>`), 'think');
  add(quizBlock(n, 'exit', '🏁 마무리 퀴즈'), 'exit');
  if (s.final) add(h('<section class="card center"><h2>🏆 마지막은 카훗!</h2><p>선생님 화면의 카훗 PIN을 입력해서 이틀 동안 배운 것을 겨뤄요.</p><a class="btn big" href="#/gallery">🖼️ 친구 게임 플레이하러 가기</a></section>'), 'exit');
  applyLocks(el);
  const prevN = n - 1, nextN = n + 1;
  el.appendChild(h(`<div class="row between">
    ${SESSIONS[prevN] ? `<a class="btn ghost" href="#/s/${prevN}">← ${prevN}차시</a>` : '<span></span>'}
    ${SESSIONS[nextN] && sessionOpen(nextN) ? `<a class="btn" href="#/s/${nextN}">${nextN}차시 →</a>` : ''}</div>`));
  app.replaceChildren(el);
  window.scrollTo(0, 0);
  watchClass(el, n);
  if (pendingScroll && pendingScroll.n === n) { const k = pendingScroll.k; pendingScroll = null; setTimeout(() => scrollToStep(k), 50); }
  if (preview && !present) watchTeacherScroll(el, n);
  if (present) markPresent();
}

// 반 친구들의 퀴즈 답·생각·카드를 실시간으로 보여 주기
function watchClass(el, n) {
  stopWatchers.push(db.watch('responses', (rows) => {
    if (!document.body.contains(el)) return;
    const mine = db.currentUser()?.uid;
    const rs = rows.filter((r) => Number(r.session) === n);
    el.querySelectorAll('.quiz[data-qid]').forEach((qEl) => {
      const qid = qEl.dataset.qid;
      const list = rs.filter((r) => r.key === qid);
      const dist = qEl.querySelector('.dist');
      const answered = present || list.some((r) => r.uid === mine) || qEl.querySelector('.choice.right');
      if (!list.length || !answered) { dist.hidden = !present; dist.innerHTML = present ? '<p class="muted">아직 응답이 없어요</p>' : ''; return; }
      const choices = [...qEl.querySelectorAll('.choice')].map((b) => b.textContent);
      const counts = choices.map((_, i) => list.filter((r) => r.picked === i).length);
      const max = Math.max(1, ...counts);
      const revealed = !!qEl.querySelector('.choice.right');
      const ans = Number(qEl.dataset.answer);
      const right = list.filter((r) => r.right).length;
      dist.hidden = false;
      dist.innerHTML = `<p class="dist-title">📊 우리 반 ${list.length}명 응답${revealed ? ` · 정답률 ${Math.round(right / list.length * 100)}%` : ''}</p>` +
        choices.map((c, i) => `<div class="dist-row ${revealed && i === ans ? 'ok' : ''}"><span class="dl">${esc(c)}</span><span class="db"><i style="width:${counts[i] / max * 100}%"></i></span><b>${counts[i]}</b></div>`).join('');
    });
    el.querySelectorAll('.poll[data-pid]').forEach((pEl) => {
      const list = rs.filter((r) => r.key === pEl.dataset.pid && Array.isArray(r.picks));
      const dist = pEl.querySelector('.dist');
      if (!present && !pEl.dataset.done) { dist.hidden = true; return; }
      dist.hidden = false;
      if (!list.length) { dist.innerHTML = '<p class="muted">아직 응답이 없어요</p>'; return; }
      const choices = [...pEl.querySelectorAll('.choice')].map((b) => b.textContent);
      const counts = choices.map((_, i) => list.filter((r) => r.picks.includes(i)).length);
      const max = Math.max(1, ...counts);
      dist.innerHTML = `<p class="dist-title">📊 우리 반 ${list.length}명 응답</p>` +
        choices.map((c, i) => `<div class="dist-row"><span class="dl">${esc(c)}</span><span class="db"><i style="width:${counts[i] / max * 100}%"></i></span><b>${counts[i]}</b></div>`).join('');
    });
    const wall = el.querySelector('.think-wall');
    if (wall) {
      const th = rs.filter((r) => r.key === 'think' && r.text).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      el.querySelector('.wall-count').textContent = th.length ? `${th.length}명` : '';
      if (th.length) wall.replaceChildren(...th.map((r) => h(`<div class="sticky ${r.uid === mine ? 'mine' : ''}"><p>${esc(r.text)}</p><span>${esc(r.num)}번 ${esc(r.nick || '')}</span></div>`)));
    }
  }));
  const strip = el.querySelector('.class-cards .cards');
  if (strip) stopWatchers.push(db.watch('cards', (rows) => {
    if (!document.body.contains(el)) return;
    const list = rows.filter((c) => Number(c.session) === n).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 40);
    if (!list.length) return;
    strip.replaceChildren(...list.map((c) => {
      const cv = document.createElement('canvas');
      drawCard(cv, parseCard(c.text), { session: c.session, author: `${c.num}번 ${c.nick}` });
      cv.className = 'thumb';
      return cv;
    }));
  }));
}

function thinkBlock(n) {
  const s = SESSIONS[n];
  if (!s.think) return null;
  const pr = localProgress(n);
  const help = THINK_HELP[n];
  const el = h(`<section class="card think"><h2>🤔 생각해 보기</h2><p class="q">${esc(s.think)}</p>
    ${help ? `<div class="think-help"><p class="th-intro">💡 ${esc(help.intro)}</p>
      <div class="th-clues">${help.clues.map((c, i) => `<button type="button" class="th-clue" data-i="${i}"><b>떠올릴 거리 ${i + 1}</b><span hidden>${esc(c)}</span></button>`).join('')}</div>
      ${help.starter ? `<button type="button" class="th-starter">✍️ 문장 시작 넣기: <span>${esc(help.starter)}</span></button>` : ''}</div>` : ''}
    <textarea rows="3" placeholder="내 생각을 한두 줄로 써 보세요">${esc(pr.think || '')}</textarea>
    <button class="btn small save-think">저장</button>
    ${s.watch ? `<a class="watch-link" href="${esc(s.watch.url)}" target="_blank" rel="noopener">🎬 <span><b>${esc(s.watch.title)}</b><small>${esc(s.watch.note || '')}</small></span></a>` : ''}
    <h3 class="wall-title">💬 우리 반 생각 <span class="muted wall-count"></span></h3>
    <div class="think-wall"><p class="muted">아직 아무도 안 썼어요. 첫 번째로 써 보세요!</p></div></section>`);
  el.querySelectorAll('.th-clue').forEach((b) => { b.onclick = () => { b.querySelector('span').hidden = false; b.classList.add('open'); }; });
  const ta = el.querySelector('textarea');
  const st = el.querySelector('.th-starter');
  if (st) st.onclick = () => { if (!ta.value.trim()) ta.value = help.starter; ta.focus(); const k = ta.value.indexOf('___'); if (k >= 0) ta.setSelectionRange(k, k + 3); };
  if (present) { ta.hidden = true; el.querySelector('.save-think').hidden = true; if (st) st.hidden = true; }
  el.querySelector('.save-think').onclick = () => {
    const text = el.querySelector('textarea').value.trim().slice(0, 500);
    if (text.includes('___')) { toast('___ 빈칸을 내 생각으로 채워 주세요!'); return; }
    saveProgress(n, { think: text });
    if (text) saveResponse(n, 'think', { text });
    toast('저장했어요. 우리 반 생각에 올라가요!');
  };
  return el;
}

// ---------- 9차시: 조사 활동 ----------
function planningBlock(n) {
  const el = h(`<div>
    <section class="card"><h2>⚖️ 환경 루머 법정</h2>
      <p>조별로 루머 하나를 골라 판결하세요. 출처 2개가 있어야 인정! 판결한 루머는 10차시 게임의 보스 퀴즈가 돼요.</p>
      <form class="stack rumor-form">
        <input name="rumor" placeholder="루머 (예: 치킨 뼈는 음식물 쓰레기다)" required maxlength="120">
        <select name="verdict"><option>사실</option><option>거짓</option><option>과장·복잡</option></select>
        <input name="s1" placeholder="출처 1 (주소 또는 기관 이름)" required maxlength="300">
        <input name="s2" placeholder="출처 2" required maxlength="300">
        <button class="btn">판결 제출</button></form>
      <div class="list rumors"></div></section>
    <section class="card"><h2>😱 가장 충격적인 환경 사실 대회</h2>
      <p>규칙: ① 사실 한 문장 + 출처(정부·국제기구·논문·주요 언론만) ② 숫자를 "우리 반 크기"로 바꾼 파이썬 한 줄 ③ 30초 발표. 마음에 드는 사실에 ❤️ 투표!</p>
      <form class="stack fact-form">
        <input name="fact" placeholder="충격적인 사실 한 문장" required maxlength="160">
        <input name="source" placeholder="출처" required maxlength="300">
        <input name="py" placeholder='파이썬 한 줄 (예: print(1.18 * 22 * 365))' maxlength="200">
        <button class="btn">출품하기</button></form>
      <div class="list facts"></div></section>
    <section class="card"><h2>🗺️ 우리 조 게임 설계</h2>
      <form class="stack plan-form">
        <input name="world" placeholder="세계관 (예: 좀비가 된 플라스틱의 섬)" maxlength="80">
        <input name="boss" placeholder="보스 이름 (예: 페트라곤)" maxlength="40">
        <textarea name="pseudo" rows="5" placeholder="의사코드: 게임이 어떻게 진행되는지 순서대로 써 보세요" maxlength="1500"></textarea>
        <button class="btn">저장</button></form></section>
    <section class="card center"><h2>📋 사후설문</h2><p>선생님 안내에 따라 진행해요.</p>
      <a class="btn accent big post-survey" target="_blank" rel="noopener">사후설문 열기 ↗</a></section>
  </div>`);
  const post = el.querySelector('.post-survey');
  post.href = config.postSurveyUrl || config.preSurveyUrl || SITE.preSurvey;
  const pr = localProgress(n);
  const pf = el.querySelector('.plan-form');
  ['world', 'boss', 'pseudo'].forEach((k) => { if (pr[k]) pf.elements[k].value = pr[k]; });
  pf.onsubmit = (e) => { e.preventDefault(); const f = new FormData(pf); saveProgress(n, { world: f.get('world'), boss: f.get('boss'), pseudo: f.get('pseudo') }); toast('저장했어요'); };

  el.querySelector('.rumor-form').onsubmit = async (e) => {
    e.preventDefault();
    const p = await ensureProfile();
    const f = new FormData(e.target);
    await db.addDoc('rumors', { uid: db.currentUser().uid, num: p.num, nick: p.nick, rumor: f.get('rumor'), verdict: f.get('verdict'), s1: f.get('s1'), s2: f.get('s2') })
      .then(() => { e.target.reset(); toast('판결 제출!'); }).catch((err) => toast(err.message));
  };
  el.querySelector('.fact-form').onsubmit = async (e) => {
    e.preventDefault();
    const p = await ensureProfile();
    const f = new FormData(e.target);
    await db.addDoc('facts', { uid: db.currentUser().uid, num: p.num, nick: p.nick, fact: f.get('fact'), source: f.get('source'), py: f.get('py') })
      .then(() => { e.target.reset(); toast('출품 완료!'); }).catch((err) => toast(err.message));
  };
  const rumorsEl = el.querySelector('.rumors');
  stopWatchers.push(db.watch('rumors', (rows) => {
    rumorsEl.replaceChildren(...rows.sort((a, b) => b.createdAt - a.createdAt).map((r) => h(`<div class="item"><span class="tag ${r.verdict === '사실' ? 'good' : r.verdict === '거짓' ? 'bad' : 'warn'}">${esc(r.verdict)}</span> ${esc(r.rumor)} <small class="muted">${esc(r.nick)}</small></div>`)));
  }));
  const factsEl = el.querySelector('.facts');
  let votes = [];
  let facts = [];
  const drawFacts = () => {
    const me = db.currentUser().uid;
    factsEl.replaceChildren(...facts.map((f) => {
      const n = votes.filter((v) => v.factId === f.id).length;
      const mine = votes.some((v) => v.factId === f.id && v.uid === me);
      const item = h(`<div class="item"><button class="vote ${mine ? 'on' : ''}">❤️ ${n}</button> ${esc(f.fact)} <small class="muted">${esc(f.source)} · ${esc(f.nick)}</small></div>`);
      item.querySelector('.vote').onclick = async () => {
        const id = `${f.id}_${me}`;
        if (mine) await db.deleteDoc('votes', id).catch(() => {});
        else await db.setDoc('votes', id, { factId: f.id, uid: me }).catch((err) => toast(err.message));
      };
      return item;
    }).sort((a, b) => 0));
  };
  stopWatchers.push(db.watch('facts', (rows) => { facts = rows.sort((a, b) => b.createdAt - a.createdAt); drawFacts(); }));
  stopWatchers.push(db.watch('votes', (rows) => { votes = rows; drawFacts(); }));
  return el;
}

// ---------- 화면: 갤러리 ----------
function renderGallery() {
  const el = h(`<div><h1>🖼️ 우리 반 갤러리</h1>
    <section class="card"><h2>🚀 출시된 게임</h2><div class="games grid"></div></section>
    <section class="card"><h2>🃏 카드</h2><div class="cards grid"></div></section></div>`);
  const gamesEl = el.querySelector('.games');
  const cardsEl = el.querySelector('.cards');
  stopWatchers.push(db.watch('games', (rows) => {
    if (!rows.length) { gamesEl.innerHTML = '<p class="muted">아직 출시된 게임이 없어요. 10차시에 만나요!</p>'; return; }
    gamesEl.replaceChildren(...rows.sort((a, b) => (a.num || 0) - (b.num || 0)).map((g) => h(`<a class="game-tile" href="#/play/${esc(g.uid)}"><b>${esc(g.title)}</b><span>${esc(g.num)}번 ${esc(g.nick)}</span><span class="btn small">▶ 플레이</span></a>`)));
  }));
  stopWatchers.push(db.watch('cards', (rows) => {
    if (!rows.length) { cardsEl.innerHTML = '<p class="muted">아직 카드가 없어요. 미션을 실행하고 [카드로 만들기]를 눌러 보세요.</p>'; return; }
    cardsEl.replaceChildren(...rows.sort((a, b) => b.createdAt - a.createdAt).slice(0, 120).map((c) => {
      const cv = document.createElement('canvas');
      drawCard(cv, parseCard(c.text), { session: c.session, author: `${c.num}번 ${c.nick}` });
      cv.className = 'thumb';
      return cv;
    }));
  }));
  app.replaceChildren(el);
}

async function renderPlay(uid) {
  app.replaceChildren(h('<p>불러오는 중…</p>'));
  const g = await db.getDoc('games', uid).catch(() => null);
  if (!g) { app.replaceChildren(h('<p>게임을 찾지 못했어요. <a href="#/gallery">갤러리로</a></p>')); return; }
  const el = h(`<div><a href="#/gallery" class="muted">← 갤러리</a><h1>🎮 ${esc(g.title)}</h1><p class="muted">만든 사람: ${esc(g.num)}번 ${esc(g.nick)}</p>
    <section class="card"><p>▶ 실행을 누르고, 질문이 나오면 아래 칸에 답을 입력하세요.</p><div class="play-host"></div>
    <div class="row"><span>별점:</span>${[1, 2, 3, 4, 5].map((n) => `<button class="star" data-n="${n}">★</button>`).join('')}<span class="avg muted"></span></div></section></div>`);
  const runner = createRunner(el.querySelector('.play-host'), {
    code: g.code, height: 160, readOnly: true,
    onOutput: (out) => { el.dataset.out = out; },
  });
  const ending = h('<button class="btn">🃏 내 결과 카드 만들기</button>');
  ending.onclick = () => { if (!runner.output.trim()) toast('먼저 플레이해 주세요!'); else openCardModal(10, runner.output); };
  el.querySelector('.card').appendChild(ending);
  const me = db.currentUser().uid;
  el.querySelectorAll('.star').forEach((b) => {
    b.onclick = async () => {
      await db.setDoc('ratings', `${uid}_${me}`, { game: uid, rater: me, stars: Number(b.dataset.n) }).catch((e) => toast(e.message));
      toast('별점을 남겼어요!');
    };
  });
  stopWatchers.push(db.watch('ratings', (rows) => {
    const mine = rows.filter((r) => r.game === uid);
    const avg = mine.length ? (mine.reduce((s, r) => s + r.stars, 0) / mine.length).toFixed(1) : '-';
    el.querySelector('.avg').textContent = `평균 ${avg} (${mine.length}명)`;
    const my = mine.find((r) => r.rater === me);
    el.querySelectorAll('.star').forEach((b) => b.classList.toggle('on', my && Number(b.dataset.n) <= my.stars));
  }));
  app.replaceChildren(el);
}

// ---------- 라우터 ----------
function route() {
  stopWatchers.forEach((f) => f && f());
  stopWatchers = [];
  const parts = location.hash.replace(/^#\/?/, '').split('/');
  if (parts[0] === 'day') renderDay(Number(parts[1]));
  else if (parts[0] === 's') renderSession(Number(parts[1]), parts[2]);
  else if (parts[0] === 'gallery') renderGallery();
  else if (parts[0] === 'play') renderPlay(parts[1]);
  else renderHome();
}

// ---------- 선생님 화면 따라가기 ----------
let pendingScroll = null;
function scrollToStep(k) {
  if (present) { window.scrollTo(0, 0); return; }
  const sec = app.querySelector(`[data-step="${k}"]`);
  if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
// 선생님이 보고 있는 화면(viewSession·viewStep)으로 학생 화면을 옮기기
function followView() {
  if ((preview && !present) || !config.viewSession) return;
  const n = Number(config.viewSession), k = config.viewStep;
  const target = n === 1 ? `#/s/1/${k || 'title'}` : `#/s/${n}`;
  if (location.hash !== target) {
    if (n !== 1) pendingScroll = { n, k };
    location.hash = target;
  } else if (n !== 1 && app.querySelector(`[data-session="${n}"]`)) { applyLocks(); if (present) markPresent(); scrollToStep(k); }
  else { if (n !== 1) pendingScroll = { n, k }; route(); }
}

// 교사 미리보기에서 화면을 옮기면 학생 화면도 같이 옮기기
const SYNC_KEY = 'teacherSync';
function syncOn() { return preview && !present && localStorage.getItem(SYNC_KEY) !== 'off'; }

// ---------- 발표 화면 ----------
function viewPos() {
  const n = Number(config.viewSession || config.currentSession) || 1;
  const k = config.viewSession ? config.viewStep : (config.currentStep || stepsOf(n)[0]);
  return [n, k];
}
function markPresent() {
  const [n, k] = viewPos();
  const secs = [...app.querySelectorAll('[data-step]')];
  const key = secs.some((x) => x.dataset.step === k) ? k : (secs[0] && secs[0].dataset.step);
  secs.forEach((x) => x.classList.toggle('pv-on', x.dataset.step === key));
  const lab = document.querySelector('.present-bar .pb-label');
  if (lab) lab.textContent = `${n}차시 ${SESSIONS[n]?.title || ''} · ${stepLabel(n, k)}`;
  const op = document.querySelector('.present-bar .pb-open');
  if (op) {
    const cs = Number(config.currentSession) || 1, ck = config.currentStep || stepsOf(cs)[0];
    const ahead = stepPos(cs, ck) > stepPos(n, k);
    op.innerHTML = `학생에게 열림: ${cs}차시 ${esc(stepLabel(cs, ck))}${ahead ? ' <button class="btn small warn pb-lock">🔒 여기까지만 열기</button>' : ''}`;
    op.classList.toggle('ahead', ahead);
    const lb = op.querySelector('.pb-lock');
    if (lb) lb.onclick = async () => {
      const patch = { currentSession: n, currentStep: k, currentDay: dayOfSession(n) };
      Object.assign(config, patch); markPresent();
      try { await db.setDoc('config', 'app', patch); toast('지금 화면 뒤는 학생에게 잠갔어요'); } catch (e) { toast('잠그기 실패: ' + e.message); }
    };
  }
  window.scrollTo(0, 0);
}
async function presentMove(d) {
  if (!canControl) return;
  const [n, k] = viewPos();
  return presentGo(stepPos(n, k) + d);
}
// 목차에서 차시·단계를 눌러 바로 이동 (▶처럼, 학생에게 열린 곳보다 앞이면 거기까지 열림)
function presentJump(n, k) {
  if (!canControl) return;
  return presentGo(stepPos(n, k || stepsOf(n)[0]));
}
async function presentGo(target) {
  const order = allSteps();
  const i = Math.max(0, Math.min(order.length - 1, target));
  const [n2, k2] = order[i];
  const patch = { viewSession: n2, viewStep: k2, viewAt: Date.now() };
  const cur = stepPos(config.currentSession || 1, config.currentStep || stepsOf(Number(config.currentSession) || 1)[0]);
  if (i > cur) Object.assign(patch, { currentSession: n2, currentStep: k2, currentDay: dayOfSession(n2) });
  Object.assign(config, patch); // 빠르게 여러 번 눌러도 바로 반영
  followView();
  try { await db.setDoc('config', 'app', patch); } catch (e) { toast('넘기기 실패: ' + e.message); }
}
function openPresentToc() {
  document.querySelector('.modal.toc')?.remove();
  const [vn, vk] = viewPos();
  const m = h(`<div class="modal toc"><div class="modal-box wide">
    <div class="row between"><h3>📋 목차 <small class="muted">누르면 바로 그 화면으로 가요</small></h3><button class="btn ghost close">닫기</button></div>
    ${DAYS.map((d) => `<h4>${d.label}</h4><div class="toc-list">${d.sessions.map((n) => `<div class="toc-row ${n === vn ? 'on' : ''}">
      <button class="toc-sess" data-n="${n}"><b>${n}차시</b> ${esc(SESSIONS[n].title)}</button>
      <div class="toc-steps">${stepsOf(n).map((k) => `<button class="chip toc-step ${n === vn && k === vk ? 'on' : ''}" data-n="${n}" data-k="${k}">${esc(stepLabel(n, k))}</button>`).join('')}</div>
    </div>`).join('')}</div>`).join('')}
  </div></div>`);
  m.querySelector('.close').onclick = () => m.remove();
  m.onclick = (e) => { if (e.target === m) m.remove(); };
  m.querySelectorAll('.toc-sess, .toc-step').forEach((b) => {
    b.onclick = () => { m.remove(); presentJump(Number(b.dataset.n), b.dataset.k); };
  });
  document.body.appendChild(m);
}
function setupPresent() {
  const bar = h(`<div class="present-bar">
    ${canControl ? '<button class="btn ghost pb-prev" title="← 키">◀</button>' : ''}
    <span class="pb-label"></span>
    ${canControl ? '<button class="btn pb-next" title="→ 또는 스페이스">▶</button>' : '<span class="muted">선생님 화면을 따라가요</span>'}
    ${canControl ? '<button class="btn ghost pb-toc" title="T 키">📋 목차</button>' : ''}
    <button class="btn ghost pb-full" title="F 키">⛶ 전체 화면</button>
    ${canControl ? '<span class="pb-open muted"></span>' : ''}</div>`);
  document.body.appendChild(bar);
  bar.querySelector('.pb-full').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen());
  if (canControl) {
    bar.querySelector('.pb-prev').onclick = () => presentMove(-1);
    bar.querySelector('.pb-next').onclick = () => presentMove(1);
    bar.querySelector('.pb-toc').onclick = openPresentToc;
  }
  document.addEventListener('keydown', (e) => {
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable) return;
    if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); presentMove(1); }
    else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); presentMove(-1); }
    else if (e.key === 'f' || e.key === 'F') bar.querySelector('.pb-full').click();
    else if ((e.key === 't' || e.key === 'T') && canControl) openPresentToc();
    else if (e.key === 'Escape') document.querySelector('.modal.toc')?.remove();
  });
}
let lastSent = '';
let sendTimer = null;
function sendView(n, k) {
  if (!syncOn() || !k) return;
  const key = n + '/' + k;
  if (key === lastSent) return;
  clearTimeout(sendTimer);
  sendTimer = setTimeout(async () => {
    lastSent = key;
    // 미리보기에서 스크롤만 했다고 단계가 열리면 안 됨: 열린 범위 안에서만 학생 화면을 옮김
    const cur = stepPos(config.currentSession || 1, config.currentStep || stepsOf(config.currentSession || 1)[0]);
    if (stepPos(n, k) > cur) return;
    const patch = { viewSession: n, viewStep: k, viewAt: Date.now() };
    try { await db.setDoc('config', 'app', patch); } catch (e) { toast('학생 화면 맞추기 실패: ' + e.message); }
  }, 700);
}
let scrollHandler = null;
function watchTeacherScroll(el, n) {
  if (scrollHandler) window.removeEventListener('scroll', scrollHandler);
  scrollHandler = () => {
    if (!document.body.contains(el)) return;
    let cur = null;
    el.querySelectorAll('[data-step]').forEach((sec) => { if (sec.getBoundingClientRect().top < window.innerHeight * 0.4) cur = sec.dataset.step; });
    sendView(n, cur || stepsOf(n)[0]);
  };
  window.addEventListener('scroll', scrollHandler, { passive: true });
  scrollHandler();
}

// 선생님이 차시·단계를 넘기면 학생 화면이 따라가기
function onPaceChange(prevSession, prevStep) {
  if (preview || present) return;
  const parts = location.hash.replace(/^#\/?/, '').split('/');
  const view = parts[0] || 'home';
  const viewing = view === 's' ? Number(parts[1]) : null;
  const now = curSession();
  if (now !== prevSession) {
    // 지난 차시를 다시 보고 있던 학생은 그대로 두고, 방금까지 수업하던 화면에 있던 학생만 새 차시로 이동
    if (viewing === prevSession || view === 'home' || view === 'day' || (viewing && viewing > now)) {
      location.hash = now === 1 ? `#/s/1/${config.currentStep || 'title'}` : `#/s/${now}`;
      toast(`${now}차시가 열렸어요!`);
      if (location.hash === `#/s/${now}`) route();
    }
    return;
  }
  if (config.currentStep === prevStep) { if (view === 'home' || view === 'day') route(); return; }
  if (viewing === 1 && now === 1) {
    location.hash = `#/s/1/${config.currentStep || 'title'}`;
    return;
  }
  if (viewing === now) {
    const opened = applyLocks();
    if (opened) { opened.scrollIntoView({ behavior: 'smooth', block: 'start' }); toast(`${stepLabel(now, config.currentStep)} 단계가 열렸어요!`); }
  }
}

// 교사 화면 '처음으로'를 누르면(config.resetAt) 발표 화면·교사 미리보기에서 연습한 기록을 지움. 학생 기록은 그대로
// 선생님이 '학생 기록 모두 지우기'를 누르면 이 브라우저의 임시 기록·번호·별명도 지움
function applyTeacherWipe() {
  if (!config.wipeAt) return false;
  const seen = Number(localStorage.getItem('wipeSeen') || 0);
  localStorage.setItem('wipeSeen', String(config.wipeAt));
  if (seen >= config.wipeAt) return false;
  const had = Object.keys(localStorage).filter((k) => /^(draft|progress|dbg):|^profile$/.test(k));
  had.forEach((k) => localStorage.removeItem(k));
  return had.length > 0;
}

async function applyTeacherReset() {
  if (!(present || preview) || !config.resetAt) return false;
  if (Number(localStorage.getItem('resetSeen') || 0) >= config.resetAt) return false;
  Object.keys(localStorage).filter((k) => /^(draft|progress|dbg):/.test(k)).forEach((k) => localStorage.removeItem(k));
  localStorage.setItem('resetSeen', String(config.resetAt));
  if (preview && !db.offline) {
    // 선생님 계정으로 미리보기에서 푼 기록이 대시보드·발표 화면 집계에 섞이지 않게 지움
    const uid = db.currentUser().uid;
    const ids = [];
    Object.keys(SESSIONS).forEach((n) => {
      ids.push(['progress', `${uid}_${n}`], ['responses', `${uid}_${n}_think`]);
      (SESSIONS[n].quizzes || []).forEach((_, i) => ids.push(['responses', `${uid}_${n}_q${i}`]));
      (PYGRAMMAR[n] || []).forEach((_, i) => ids.push(['responses', `${uid}_${n}_pg${i}`]));
      (POLLS[n] || []).forEach((g) => (g.items || []).forEach((it) => ids.push(['responses', `${uid}_${n}_${it.id}`])));
    });
    await Promise.all(ids.map(([c, id]) => db.deleteDoc(c, id).catch(() => {})));
  }
  return true;
}

async function start() {
  app.innerHTML = '<p class="muted">불러오는 중…</p>';
  const u = await db.init();
  canControl = !!(u && !u.isAnonymous) || db.offline;
  preview = !present && !!(u && !u.isAnonymous) && !new URLSearchParams(location.search).has('student');
  if (present) setupPresent();
  renderTopbar();
  db.watchDoc('config', 'app', async (c) => {
    const first = !config.__loaded;
    const prevSession = curSession();
    const prevStep = config.currentStep;
    const prevViewAt = config.viewAt;
    config = { ...(c || {}), __loaded: true };
    bannerEl.hidden = !config.banner;
    bannerEl.textContent = config.banner || '';
    if (applyTeacherWipe()) { location.reload(); return; }
    if (await applyTeacherReset()) { toast('선생님이 처음으로 되돌려서 연습 기록을 지웠어요'); if (!first) { followView(); route(); return; } }
    if (first) { if ((!preview || present) && config.viewSession && (present || Date.now() - (config.viewAt || 0) < 3 * 3600 * 1000)) followView(); else route(); return; }
    if (config.viewAt && config.viewAt !== prevViewAt && (!preview || present)) { followView(); return; }
    onPaceChange(prevSession, prevStep);
    if (present) markPresent();
  });
  window.addEventListener('hashchange', route);
}
start();
