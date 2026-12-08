import * as db from './db.js?v=54';
import { SITE, DAYS, SESSIONS, ORIENTATION_STEPS, PARTS, LEARN, OLD_STARTERS, DEBUG, POLLS, THINK_HELP, CHALLENGES, PYGRAMMAR, PG_CARDS, ENTRY, PRACTICE, RESEARCH, ANATOMY, WEBLAB, GAME_PLAN, stepsOf, stepLabel, stepPos, dayOfSession, allSteps, sessLabel, sessLong } from './content.js?v=54';
import { createRunner, runTests } from './runner.js?v=54';
import { participation } from './score.js?v=54';
import { parseCard, drawCard, downloadCanvas } from './cards.js?v=54';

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
  return h(`<section class="card center locked-page"><h2>🔒 ${sessLong(n)}: 아직 열리지 않았어요</h2>
    <p>선생님이 다음으로 넘기면 자동으로 열려요. 지금 수업: <a href="#/s/${curSession()}">${sessLong(curSession())}</a></p></section>`);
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
  document.getElementById('who').innerHTML = pv + '<a class="chip" href="#/accounts">🔑 내 계정</a> ' + (p.num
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
      ${DAYS.map((d) => `<a class="day-btn ${cur === d.day ? 'current' : ''}" href="#/day/${d.day}">${d.label}${cur === d.day ? ' · 오늘' : ''}<small>${d.day === 2 ? '1~5교시' : `${d.sessions[0]}~${d.sessions[d.sessions.length - 1]}차시`}</small></a>`).join('')}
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
      <span class="num">${sessLabel(n)}</span><span class="t">${esc(s.title)}</span><span class="g">${esc(s.goal)}</span>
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
      <div class="parts">${PARTS.map((p) => `<div class="part ${p.s === 10 ? 'final' : ''}"><b>${sessLong(p.s)}</b><span>${esc(p.name)}</span><small>${esc(p.grammar)}</small></div>`).join('')}</div>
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
        if (a.codeId) res.append(h('<h4 class="muted">미션 코드이썬 (2일차 2·3교시에 사용)</h4>'), copyBox('아이디', a.codeId), copyBox('비밀번호', a.codePw));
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
      <h1><span class="num">${sessLabel(n)}</span> ${esc(s.title)}</h1><p class="goal">학습 목표: ${esc(s.goal)}</p></header>
  </div>`);
  el.dataset.session = n;
  const add = (x, step) => { if (!x) return; x.dataset.step = step; el.appendChild(x); };
  if (s.steps) {
    // 2일차: 교시 흐름(steps)대로. 단계마다 블록 묶음을 하나의 상자로 감싸서 잠금·발표 화면 단위로 씀
    s.steps.forEach(([k, label]) => {
      const blocks = blocksForStep(n, k);
      if (!blocks.length) return;
      const box = h(`<section class="step-group"><h2 class="step-title">${esc(label)}</h2></section>`);
      blocks.forEach((b) => box.appendChild(b));
      add(box, k);
    });
  } else {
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
  }
  applyLocks(el);
  const prevN = n - 1, nextN = n + 1;
  el.appendChild(h(`<div class="row between">
    ${SESSIONS[prevN] ? `<a class="btn ghost" href="#/s/${prevN}">← ${sessLabel(prevN)}</a>` : '<span></span>'}
    ${SESSIONS[nextN] && sessionOpen(nextN) ? `<a class="btn" href="#/s/${nextN}">${sessLabel(nextN)} →</a>` : ''}</div>`));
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
      <p>조별로 루머 하나를 골라 판결하세요. 출처 2개가 있어야 인정! 판결한 루머는 5교시 게임의 보스 퀴즈가 돼요.</p>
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
    <section class="card game-plan"><h2>🗺️ 내가 만들 환경 게임 기획서</h2>
      <p>5교시에 완성할 내 게임을 먼저 글로 설계해요. 모든 게임은 <b>반복</b>(계속 돌아가는 부분)과 <b>조건</b>(상황에 따라 달라지는 부분)으로 만들어져요. 칸을 채우고 [📤 제출]을 누르면 선생님 화면에 올라가요.</p>
      <details class="gp-example"><summary>👀 예시 보기: 「${esc(GAME_PLAN.example.title)}」</summary>
        <table class="grid-table gp-table">${GAME_PLAN.fields.map(([k, l]) => `<tr><th>${esc(l)}</th><td>${esc(GAME_PLAN.example[k])}</td></tr>`).join('')}
          <tr><th>📝 의사코드</th><td><pre class="code-view">${esc(GAME_PLAN.pseudo)}</pre></td></tr></table></details>
      <form class="stack plan-form">
        ${GAME_PLAN.fields.map(([k, l, ph]) => `<label class="gp-field"><b>${esc(l)}</b><input name="${k}" placeholder="${esc(ph)}" maxlength="160"></label>`).join('')}
        <label class="gp-field"><b>📝 의사코드 (말로 쓴 코드)</b><textarea name="pseudo" rows="7" placeholder="반복은 '~인 동안 반복:', 조건은 '만약 ~이면:'으로 써 보세요. 예시를 참고해요!" maxlength="1500"></textarea></label>
        <button class="btn accent">📤 기획서 제출</button><span class="muted gp-saved"></span></form></section>
    <section class="card plan-gallery"><h2>👀 친구들의 게임 기획서</h2><div class="pg-body"><p class="muted">아직 제출한 친구가 없어요.</p></div></section>
  </div>`);
  const pr = localProgress(n);
  const pf = el.querySelector('.plan-form');
  const planKeys = [...GAME_PLAN.fields.map(([k]) => k), 'pseudo'];
  // 친구들 기획서: 제출 여부와 관계없이 누구나 봄(사용자 요청 12-08). 별명만 표시
  let planRows = [];
  const pgBody = el.querySelector('.pg-body');
  const drawPlans = () => {
    const me = db.currentUser()?.uid;
    const rows = planRows.filter((r) => r.plan && r.title).sort((a, b) => (b.uid === me) - (a.uid === me) || (b.updatedAt || 0) - (a.updatedAt || 0));
    pgBody.innerHTML = rows.length ? `<p class="muted">${rows.length}명이 제출했어요. 제목을 누르면 자세히 볼 수 있어요.</p>` + rows.map((r) => `<details class="item pg-item"><summary><b>「${esc(r.title)}」</b> <small class="muted">${esc(r.nick || '')}${r.uid === me ? ' (나)' : ''} · ${esc(r.world || '')}</small></summary>
      <table class="grid-table gp-table">${GAME_PLAN.fields.filter(([k]) => k !== 'title').map(([k, l]) => `<tr><th>${esc(l)}</th><td>${esc(r[k] || '')}</td></tr>`).join('')}
      ${r.pseudo ? `<tr><th>📝 의사코드</th><td><pre class="code-view">${esc(r.pseudo)}</pre></td></tr>` : ''}</table></details>`).join('')
      : '<p class="muted">아직 제출한 친구가 없어요.</p>';
  };
  stopWatchers.push(db.watch('responses', (rows) => { planRows = rows.filter((r) => Number(r.session) === n && r.key === 'plan'); drawPlans(); }));
  planKeys.forEach((k) => { if (pr[k]) pf.elements[k].value = pr[k]; });
  if (pr.planAt) pf.querySelector('.gp-saved').textContent = `✅ ${new Date(pr.planAt).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}에 제출했어요`;
  planKeys.forEach((k) => pf.elements[k].addEventListener('input', () => localStorage.setItem(`draft:plan:${k}`, pf.elements[k].value)));
  planKeys.forEach((k) => { const d = localStorage.getItem(`draft:plan:${k}`); if (d && !pr[k]) pf.elements[k].value = d; });
  pf.onsubmit = async (e) => {
    e.preventDefault();
    const f = new FormData(pf);
    const data = Object.fromEntries(planKeys.map((k) => [k, String(f.get(k) || '').trim()]));
    await saveProgress(n, { ...data, planAt: Date.now() });
    await saveResponse(n, 'plan', { ...data, plan: true });   // 친구들과 함께 보기 (responses는 학생끼리 읽기 가능)
    drawPlans();
    pf.querySelector('.gp-saved').textContent = '✅ 방금 제출했어요. 고쳐서 다시 제출해도 돼요';
    toast('기획서를 제출했어요');
  };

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

// ===================== 2일차 블록 (12-07) =====================
// 반 친구 답 모아 보기: responses에서 key가 같은 것
function askBox(n, key, { title, placeholder, rows = 3, reveal } = {}) {
  const mine = localProgress(n)[`ask_${key}`] || '';
  const el = h(`<div class="ask-box">
    ${title ? `<p class="q">${esc(title)}</p>` : ''}
    <textarea rows="${rows}" maxlength="550" placeholder="${esc(placeholder || '')}">${esc(mine)}</textarea>
    <div class="row"><button class="btn small ask-save">올리기</button><span class="muted ask-count"></span></div>
    <div class="think-wall ask-wall"><p class="muted">아직 아무도 안 올렸어요.</p></div></div>`);
  const ta = el.querySelector('textarea');
  if (present) { ta.hidden = true; el.querySelector('.ask-save').hidden = true; }
  el.querySelector('.ask-save').onclick = () => {
    const text = ta.value.trim().slice(0, 550);
    if (!text) { toast('먼저 써 주세요!'); return; }
    saveProgress(n, { [`ask_${key}`]: text });
    saveResponse(n, key, { text });
    toast('올렸어요!');
    if (reveal) reveal();
  };
  stopWatchers.push(db.watch('responses', (rows) => {
    if (!document.body.contains(el)) return;
    const me = db.currentUser()?.uid;
    const list = rows.filter((r) => Number(r.session) === n && r.key === key && r.text).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    el.querySelector('.ask-count').textContent = list.length ? `우리 반 ${list.length}명` : '';
    if (list.length) el.querySelector('.ask-wall').replaceChildren(...list.map((r) => h(`<div class="sticky ${r.uid === me ? 'mine' : ''}"><p>${esc(r.text)}</p><span>${esc(r.num)}번 ${esc(r.nick || '')}</span></div>`)));
  }));
  return el;
}

// 1교시: 어제 배운 것 워드클라우드
function wordcloudBlock(n) {
  const w = SESSIONS[n].wordcloud;
  if (!w) return null;
  const el = h(`<section class="card wordcloud"><h2>☁️ ${esc(w.q)}</h2>
    <p class="muted">${esc(w.hint)}</p>
    <form class="wc-form"><textarea rows="2" maxlength="300" placeholder="예) print, 변수, 나머지"></textarea><button class="btn">☁️ 올리기</button></form>
    <p class="wc-mine muted"></p>
    <div class="cloud"><p class="muted">친구들이 올리면 여기에 단어 구름이 생겨요. 많이 나온 말일수록 크게!</p></div>
    <p class="muted wc-count"></p></section>`);
  const paintMine = () => { const m = localProgress(n).wc || []; el.querySelector('.wc-mine').textContent = m.length ? `내가 올린 말: ${m.join(', ')}` : ''; };
  paintMine();
  if (present) el.querySelector('.wc-form').hidden = true;
  el.querySelector('.wc-form').onsubmit = (e) => {
    e.preventDefault();
    const ta = e.target.querySelector('textarea');
    const add = ta.value.split(/[,，\n]/).map((x) => x.trim()).filter((x) => x && x.length <= 20);
    if (!add.length) { toast('단어를 하나 이상 써 주세요'); return; }
    const words = [...new Set([...(localProgress(n).wc || []), ...add])].slice(0, 30);
    saveProgress(n, { wc: words });
    saveResponse(n, w.key, { text: words.join(', ').slice(0, 590), words });
    ta.value = '';
    paintMine();
    toast('올렸어요! 구름에 들어가요 ☁️');
  };
  const COLORS = ['#7b5cff', '#2fb36b', '#e0563f', '#2a8bd8', '#f29e4c', '#d6409f', '#0f9b8e', '#8a6d1f'];
  const hash = (t) => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  stopWatchers.push(db.watch('responses', (rows) => {
    if (!document.body.contains(el)) return;
    const list = rows.filter((r) => Number(r.session) === n && r.key === w.key);
    const count = new Map();
    list.forEach((r) => (r.words || String(r.text || '').split(',')).forEach((x) => {
      const k = String(x).trim().replace(/[.!?~]+$/, '');
      if (!k) return;
      const norm = k.toLowerCase().replace(/\s+/g, '');
      const cur = count.get(norm) || { label: k, c: 0 };
      cur.c += 1; count.set(norm, cur);
    }));
    const words = [...count.values()].sort((a, b) => b.c - a.c).slice(0, 70);
    el.querySelector('.wc-count').textContent = list.length ? `${list.length}명이 ${words.length}가지 말을 올렸어요` : '';
    if (!words.length) return;
    const max = words[0].c;
    const shuffled = [...words].sort((a, b) => hash(a.label) - hash(b.label));
    el.querySelector('.cloud').innerHTML = shuffled.map((x) => {
      const size = 15 + Math.round(46 * Math.pow(x.c / max, 0.75));
      return `<span style="font-size:${size}px;color:${COLORS[hash(x.label) % COLORS.length]}" title="${x.c}명">${esc(x.label)}</span>`;
    }).join(' ');
  }));
  return el;
}

// 1교시: 파이썬 코드를 바이트코드와 0·1로 바꿔 보기
const TRANSLATE_CODE = `# ✏️ 따옴표 세 개 사이의 코드를 바꿔 보세요. 예) print("안녕") 또는 hp = 100 - 30
code = """
x = 3 + 4
print(x)
"""
import dis
print("① 내가 쓴 파이썬 코드 (사람이 읽는 말)")
print(code.strip())
print()
print("② 바이트코드 (파이썬 가상 기계가 읽는 명령)")
c = compile(code, "내 코드", "exec")
dis.dis(c)
raw = c.co_code
print()
print(f"③ 실제로 저장된 숫자 {len(raw)}개 (16진수)")
print(raw.hex(" "))
print()
print("④ 0과 1로 쓰면 (앞 12개만)")
print(" ".join(f"{b:08b}" for b in raw[:12]))
print()
print("⑤ 실행 결과")
exec(code)`;
function translateBlock(n) {
  if (n !== 6) return null;
  const el = h(`<section class="card translate"><h2>🔬 번역기: 내 코드를 컴퓨터 말로</h2>
    <p>▶ 실행을 누르면 파이썬이 내 코드를 실제로 어떻게 바꾸는지 보여 줘요. <b>x = 3 + 4</b> 가 바이트코드에서는 이미 <b>7</b>로 계산돼 있는 것도 찾아보세요!</p>
    <div class="runner-host"></div>
    <div class="idea-box"><b>💡 CPU의 기계어는 어떻게 생겼을까?</b><ul>
      <li>CPU 종류마다 기계어가 달라요. 예를 들어 PC의 x86 CPU에게 <code>10111000 01100100 00000000 00000000 00000000</code> 은 "eax라는 칸에 100을 넣어라"(mov eax, 100)라는 뜻이에요.</li>
      <li>파이썬은 ②의 바이트코드를 "파이썬 가상 기계"가 한 줄씩 읽으며 CPU 기계어로 실행해요. C 같은 언어는 처음부터 기계어 파일로 번역(컴파일)해 둬요.</li>
      <li>그래서 프로그래밍 언어는 <b>사람이 이해할 수 있는 중간 언어</b>! 사람의 말 → 프로그래밍 언어 → 0과 1</li></ul></div></section>`);
  createRunner(el.querySelector('.runner-host'), { code: localStorage.getItem('draft:6:tr') || TRANSLATE_CODE, height: 200 });
  el.querySelector('.code').addEventListener('input', (e) => localStorage.setItem('draft:6:tr', e.target.value));
  return el;
}

// LEARN 카드의 링크 버튼·도전 목록 (learnBlock 뒤에 덧붙임)
function learnExtras(n, stage) {
  const cards = (LEARN[n] || []).filter((x) => x.stage === stage && (x.links || x.challenges));
  if (!cards.length) return null;
  const el = h('<section class="card links-card"></section>');
  cards.forEach((c) => {
    if (c.challenges) el.appendChild(h(`<div><h3>🎯 도전! 하나씩 입력해 보세요</h3><ol class="challenge-list">${c.challenges.map((x) => `<li><code>${esc(x.split(' → ')[0])}</code> → ${esc(x.split(' → ')[1] || '')}</li>`).join('')}</ol></div>`));
    if (c.links) el.appendChild(h(`<div class="row center">${c.links.map((l) => `<a class="btn accent big" href="${esc(l.url)}" target="_blank" rel="noopener">🔗 ${esc(l.title)} ↗</a>`).join('')}</div>`));
  });
  return el;
}

// 2·3교시: 엔트리 블록 ↔ 파이썬
function entryBlock(n) {
  const e = ENTRY[n];
  if (!e) return null;
  return h(`<section class="card entry-map"><h2>🧩 ${esc(e.title)}</h2>
    <p class="muted">어제 본 엔트리(스크래치) 블록이 파이썬에서는 이렇게 생겼어요. 왼쪽 블록 = 오른쪽 코드!</p>
    <div class="em-rows">${e.rows.map((r) => `<div class="em-row">
      <div class="eblock"><div class="eb-head">${esc(r.block)}</div><div class="eb-slot">명령</div><div class="eb-foot"></div></div>
      <div class="em-arrow">=</div>
      <div><pre class="code-view">${esc(r.py)}</pre><p class="muted small">${esc(r.note || '')}</p></div></div>`).join('')}</div>
    ${e.diff ? `<div class="idea-box"><b>💡 ${esc(e.diff.title)}</b><ul>${e.diff.lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
      <div class="em-ex">${e.diff.ex.map(([t, c]) => `<div><p>${esc(t)}</p><pre class="code-view">${esc(c)}</pre></div>`).join('')}</div>${e.diff.note ? `<p class="idea-ex">${esc(e.diff.note)}</p>` : ''}</div>` : ''}</section>`);
}

// 2·3교시: 웹앱 안 실습 (자동 채점 + 문제별 제출)
let checksCache = {};
function practiceBlock(n, opts = {}) {
  const list = PRACTICE[n];
  if (!list || !list.length) return null;
  const pmap = () => localProgress(n).practice || {};
  const wrap = h(`<section class="card practice ${opts.quiz ? 'codequiz' : ''}">
    ${opts.quiz ? `<h2>✍️ 코드 퀴즈 <small class="muted">이틀 동안 배운 문법을 한 번씩 직접 써 봐요 · 시상에 들어가요!</small></h2>
    <p class="note">${list.length}문제 · 맞힌 문제 수로 순위를 정하고, 같으면 제출 횟수가 적은 사람이 앞서요. 힌트는 봐도 괜찮아요.</p>`
    : '<h2>✍️ 웹앱 실습 <small class="muted">코드를 고치고 ▶ 실행으로 확인 → 📤 채점하고 제출</small></h2>'}
    <div class="pr-dots">${list.map((p, i) => `<button class="pr-dot" data-i="${i}" title="${esc(p.title)}"><b>${i + 1}</b><span>${esc(p.title)}</span></button>`).join('')}</div>
    <div class="pr-head"><h3 class="pr-title"></h3><span class="chip pr-concept"></span></div>
    <p class="story pr-story"></p>
    <div class="runner-host"></div>
    <div class="row pr-actions">
      <button class="btn accent big pr-submit">📤 채점하고 제출</button>
      <button class="btn hint-btn">💡 힌트</button>
      <button class="btn ghost reset-btn">처음 코드로</button>
      <button class="btn ghost pr-next">다음 문제 →</button>
    </div>
    <div class="pr-status"></div>
    <div class="pr-result"></div>
    <ol class="hints" hidden></ol>
    <div class="pr-peek" hidden><button class="btn ghost pr-peek-btn">🆘 막혔어요: 정답 코드 보고 따라 쓰기</button><pre class="code-view pr-answer" hidden></pre></div>
    <p class="pr-class muted"></p>
  </section>`);
  let cur = 0, hintShown = 0;
  const key = (i) => `draft:${n}:pr:${list[i].id}`;
  const runner = createRunner(wrap.querySelector('.runner-host'), { code: '', height: 230 });
  const ta = wrap.querySelector('.code');
  ta.addEventListener('input', () => localStorage.setItem(key(cur), ta.value));
  const fmtTime = (t) => new Date(t).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
  let classStats = null;
  const paint = () => {
    const pm = pmap();
    wrap.querySelectorAll('.pr-dot').forEach((b, i) => {
      const r = pm[list[i].id];
      b.className = `pr-dot ${i === cur ? 'on' : ''} ${r ? (r.ok ? 'ok' : 'sub') : ''}`;
      if (classStats) b.title = `${list[i].title} · 제출 ${classStats[list[i].id]?.sub || 0}명 · 정답 ${classStats[list[i].id]?.ok || 0}명`;
    });
    const p = list[cur], r = pm[p.id];
    const st = wrap.querySelector('.pr-status');
    const checked = checksCache[`${db.currentUser()?.uid}_${n}_${p.id}`];
    st.className = `pr-status ${r ? (r.ok ? 'ok' : 'sub') : ''}`;
    st.innerHTML = !r ? '⬜ 아직 제출하지 않았어요. 빈칸을 채우고 ▶ 실행해 본 뒤 [📤 채점하고 제출]!'
      : r.ok ? `✅ 정답! ${fmtTime(r.at)}에 제출했어요. 선생님 화면에 올라갔어요.${checked ? ' <b class="teacher-ok">👍 선생님 확인</b>' : ''}`
        : `📤 ${fmtTime(r.at)}에 제출했어요. 아직 틀린 곳이 있어요. 고쳐서 다시 제출하면 새로 덮어써요.${checked ? ' <b class="teacher-ok">👍 선생님 확인</b>' : ''}`;
    const peek = wrap.querySelector('.pr-peek');
    peek.hidden = opts.quiz || present || !p.answer || !r || r.ok || (r.tries || 0) < 2;
    const done = list.filter((x) => pm[x.id]?.ok).length;
    wrap.querySelector('.pr-class').textContent = (classStats ? `우리 반: 이 문제 제출 ${classStats[p.id]?.sub || 0}명 · 정답 ${classStats[p.id]?.ok || 0}명 · ` : '') + `나: ${list.length}문제 중 ${done}문제 정답`;
  };
  const show = (i) => {
    cur = Math.max(0, Math.min(list.length - 1, i)); hintShown = 0;
    const p = list[cur];
    wrap.querySelector('.pr-title').textContent = `${cur + 1}. ${p.title}`;
    wrap.querySelector('.pr-concept').textContent = p.concept;
    wrap.querySelector('.pr-story').textContent = p.story;
    const hs = wrap.querySelector('.hints'); hs.innerHTML = ''; hs.hidden = true;
    wrap.querySelector('.hint-btn').disabled = false;
    wrap.querySelector('.pr-result').innerHTML = '';
    wrap.querySelector('.pr-answer').hidden = true;
    wrap.querySelector('.pr-next').hidden = cur === list.length - 1;
    runner.code = localStorage.getItem(key(cur)) || pmap()[p.id]?.code || p.starter;
    ta.style.height = `${Math.max(200, 50 + runner.code.split('\n').length * 26)}px`;
    paint();
  };
  wrap.querySelectorAll('.pr-dot').forEach((b) => { b.onclick = () => show(Number(b.dataset.i)); });
  wrap.querySelector('.pr-next').onclick = () => show(cur + 1);
  wrap.querySelector('.hint-btn').onclick = (e) => {
    const hs = list[cur].hints || [];
    const ol = wrap.querySelector('.hints'); ol.hidden = false;
    if (hintShown < hs.length) { ol.appendChild(h(`<li>${esc(hs[hintShown])}</li>`)); hintShown += 1; }
    if (hintShown >= hs.length) e.target.disabled = true;
  };
  wrap.querySelector('.reset-btn').onclick = () => { if (confirm('이 문제의 처음 코드로 되돌릴까요?')) { runner.code = list[cur].starter; localStorage.removeItem(key(cur)); } };
  wrap.querySelector('.pr-peek-btn').onclick = () => {
    const p = list[cur], a = wrap.querySelector('.pr-answer');
    a.textContent = p.answer; a.hidden = false;
    const r = pmap()[p.id];
    if (r && !r.peek) saveProgress(n, { practice: { ...pmap(), [p.id]: { ...r, peek: true } } });
    toast('정답을 보고 내 코드를 직접 고쳐서 다시 제출해 보세요!');
  };
  const sub = wrap.querySelector('.pr-submit');
  if (present) sub.hidden = true;
  sub.onclick = async () => {
    const p = list[cur], code = runner.code, i = cur;
    sub.disabled = true; sub.textContent = '⏳ 채점 중… (처음엔 10초쯤)';
    const resEl = wrap.querySelector('.pr-result');
    resEl.innerHTML = '';
    const probs = missionProblems({ code: p.code, codeMsg: p.codeMsg, codeNot: ['___'] }, '', code);
    let results = [];
    try { results = await runTests(code, p.tests); } catch (err) { results = [{ ok: false, err: String(err), expected: '', out: '', inputs: [] }]; }
    sub.disabled = false; sub.textContent = '📤 채점하고 제출';
    const ok = !probs.length && results.length === p.tests.length && results.every((r) => r.ok);
    const prev = pmap()[p.id] || {};
    const rec = { ok, at: Date.now(), tries: (prev.tries || 0) + 1, peek: !!prev.peek, code: code.slice(0, 3000), pass: results.filter((r) => r.ok).length, total: p.tests.length };
    await saveProgress(n, { practice: { ...pmap(), [p.id]: rec } });
    if (i !== cur) return;
    resEl.innerHTML = `${probs.map((x) => `<p class="note bad">⚠️ ${esc(x)}</p>`).join('')}
      <div class="tests">${results.map((r, k) => `<div class="test ${r.ok ? 'ok' : 'no'}">
        <b>${r.ok ? '✅' : '❌'} 테스트 ${k + 1}</b>${r.inputs && r.inputs.length ? ` <span class="muted">입력: ${r.inputs.map((x) => `<code>${esc(x)}</code>`).join(' → ')}</span>` : ''}
        ${r.ok ? '' : `<div class="test-cmp"><div><small>기대 결과</small><pre>${esc(r.expected)}</pre></div><div><small>내 결과</small><pre>${esc(r.out || '(아무것도 안 나왔어요)')}</pre></div></div>
        ${r.err ? `<p class="note bad">${esc(r.err)}</p>` : ''}${r.needUsed != null && r.used !== r.needUsed && !r.err ? `<p class="note bad">입력을 ${r.needUsed}번 받아야 하는데 ${r.used}번 받았어요. 반복 조건을 확인해 보세요.</p>` : ''}`}</div>`).join('')}</div>`;
    paint();
    toast(ok ? '정답! 제출했어요 🎉' : '제출했어요. 틀린 테스트를 확인해 보세요');
  };
  if (canControl && (present || preview)) {
    stopWatchers.push(db.watch('progress', (rows) => {
      if (!document.body.contains(wrap)) return;
      classStats = {};
      rows.filter((r) => Number(r.session) === n && r.practice).forEach((r) => Object.entries(r.practice).forEach(([id, x]) => {
        const s = classStats[id] || (classStats[id] = { sub: 0, ok: 0 }); s.sub += 1; if (x && x.ok) s.ok += 1;
      }));
      paint();
    }));
  }
  stopWatchers.push(db.watchDoc('config', 'checks', (c) => { checksCache = c || {}; if (document.body.contains(wrap)) paint(); }));
  show(Math.max(0, list.findIndex((p) => !pmap()[p.id]?.ok)));
  return wrap;
}

// 2·3교시: 미션 코드이썬 (계정 확인 + 링크 + 막힐 때 힌트)
function codeythonBlock(n) {
  const c = SESSIONS[n].codeython;
  if (!c) return null;
  const url = config.codeythonUrl || SITE.codeython;
  const el = h(`<section class="card codeython"><h2>🎮 미션 코드이썬</h2>
    <p>오늘 할 단계: <b>${esc(c.stages)}</b>. 웹앱에서 연습한 반복·조건문으로 캐릭터를 움직여요!</p>
    <form class="row lookup"><input name="num" type="number" min="1" max="40" placeholder="내 번호" required><button class="btn">내 코드이썬 계정 보기</button></form>
    <div class="result"></div>
    <div class="row">${url ? `<a class="btn accent big" href="${esc(url)}" target="_blank" rel="noopener">🔗 코드이썬 열기 ↗</a>` : `<a class="btn accent big" href="${esc(SITE.learnx)}" target="_blank" rel="noopener">🔗 LearnX에서 '미션! 코드이썬' 열기 ↗</a>`}</div>
    <details class="cy-tips"><summary>💡 막히면 힌트 보기</summary><ul>${c.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></details></section>`);
  const p = profile();
  if (p.num) el.querySelector('input[name=num]').value = p.num;
  el.querySelector('form').onsubmit = async (e) => {
    e.preventDefault();
    const num = String(Number(new FormData(e.target).get('num')));
    const res = el.querySelector('.result');
    res.textContent = '찾는 중…';
    try {
      const a = await db.getDoc('accounts', num);
      res.replaceChildren();
      if (!a || !a.codeId) { res.textContent = '계정을 찾지 못했어요. 선생님께 알려 주세요.'; return; }
      res.append(copyBox('아이디', a.codeId), copyBox('비밀번호', a.codePw));
    } catch (err) { res.textContent = '찾지 못했어요: ' + err.message; }
  };
  return el;
}

// 4교시: 구글 렌즈
function lensBlock(n) {
  const L = RESEARCH.lens;
  const done = () => !!localProgress(n).ask_lens;
  const el = h(`<section class="card lens"><h2>🔎 구글 렌즈: 이 그림은 무엇일까?</h2>
    <div class="lens-grid"><img src="${esc(L.image)}" alt="조사할 그림" class="lens-img">
    <div><h3>렌즈 쓰는 법</h3><ol>${L.howto.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
    <h3>알아낼 것</h3><ul>${L.questions.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    <a class="btn small" href="${esc(L.image)}" download="mystery.jpg">⬇️ 그림 내려받기</a> <a class="btn small" href="https://images.google.com/" target="_blank" rel="noopener">Google 이미지 검색 ↗</a></div></div>
    <div class="ask-host"></div>
    <div class="reveal" hidden><h3>🕵️ 정답</h3>${L.answer.map((x) => `<p>${esc(x)}</p>`).join('')}<p class="muted small">출처: ${L.sources.map(([t, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join(' · ')}</p></div>
    <button class="btn ghost reveal-btn">🕵️ 정답 보기</button></section>`);
  const rv = el.querySelector('.reveal'), rb = el.querySelector('.reveal-btn');
  const unlock = () => { rb.hidden = false; };
  rb.hidden = !(canControl || done());
  rb.onclick = () => { rv.hidden = !rv.hidden; };
  el.querySelector('.ask-host').appendChild(askBox(n, 'lens', { title: '✍️ 찾아낸 것을 적어 보세요 (제목, 화가, 사건)', placeholder: '예) 제목은 ___, 화가는 ___, ___년에 도난당했다', reveal: unlock }));
  return el;
}

// 4교시: 환경 루머 사진 추적
function rumorPicBlock(n) {
  const canSee = () => canControl || !!localProgress(n).ask_rumorpic;
  const el = h(`<section class="card rumorpic"><h2>📸 유명한 환경 루머 사진, 진짜일까?</h2>
    <p>전 세계에 퍼졌던 환경 사진·영상 3개예요. 하나를 골라 구글 렌즈와 검색으로 <b>원래 언제·어디서 찍혔는지, 누가 확인했는지</b> 추적해 보세요. 사진은 직접 검색해서 찾아요!</p>
    <div class="rp-grid">${RESEARCH.rumors.map((r, i) => `<div class="rp-card">
      <h3>${r.icon} ${esc(r.title)}</h3><p>${esc(r.claim)}</p>
      <p class="rp-kw">${r.keywords.map((k) => `<a class="chip" href="https://www.google.com/search?q=${encodeURIComponent(k)}" target="_blank" rel="noopener">🔍 ${esc(k)}</a>`).join(' ')}</p>
      <div class="rp-truth" hidden><p><b>진실:</b> ${esc(r.truth)}</p><p class="learn-fun">💡 교훈: ${esc(r.lesson)}</p><p class="muted small">${r.sources.map(([t, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join(' · ')}</p></div>
      <button class="btn small ghost rp-btn" data-i="${i}">🕵️ 진실 보기</button></div>`).join('')}</div>
    <div class="ask-host"></div></section>`);
  const btns = el.querySelectorAll('.rp-btn');
  const setVis = () => btns.forEach((b) => { b.hidden = !canSee(); });
  setVis();
  btns.forEach((b) => { b.onclick = () => { const t = b.parentElement.querySelector('.rp-truth'); t.hidden = !t.hidden; }; });
  el.querySelector('.ask-host').appendChild(askBox(n, 'rumorpic', { title: '✍️ 내가 추적한 결과 (어떤 사진? 원래 언제·어디? 누가 확인? 출처 주소)', placeholder: '예) 아마존 화재 사진 중 ___ 은 원래 ___년 사진이었다. 출처: ___', rows: 4, reveal: setVis }));
  return el;
}

// 4교시: 구글 고급검색 연습
function searchBlock(n) {
  const R = RESEARCH;
  const doneMap = () => localProgress(n).search || {};
  const el = h(`<section class="card adv-search"><h2>🧭 구글 고급검색: 원하는 자료만 쏙</h2>
    <p>검색 결과가 너무 많을 때는 <a href="https://www.google.com/advanced_search" target="_blank" rel="noopener">구글 고급검색 화면 ↗</a>을 쓰거나, 검색창에 아래 기호를 직접 써요. 고급검색 칸에 쓰면 이 기호로 바뀌어 검색돼요.</p>
    <div class="table-wrap"><table class="grid-table op-table"><thead><tr><th>고급검색 칸</th><th>검색창에 쓰는 법</th><th>뜻</th></tr></thead>
    <tbody>${R.operators.map(([a, b, c]) => `<tr><td>${esc(a)}</td><td><code>${esc(b)}</code></td><td>${esc(c)}</td></tr>`).join('')}</tbody></table></div>
    <h3>🎯 검색어 만들기 연습 <small class="muted">맞으면 ✅, 그다음 구글에서 직접 검색해 봐요</small></h3>
    <div class="drills">${R.drills.map((d) => `<form class="drill" data-id="${d.id}"><p><span class="dr-ok">${doneMap()[d.id] ? '✅' : '⬜'}</span> ${esc(d.task)}</p>
      <div class="row"><input name="q" placeholder="검색어를 써 보세요" autocomplete="off"><button class="btn small">확인</button><a class="btn small ghost dr-go" target="_blank" rel="noopener" hidden>구글에서 검색 ↗</a></div>
      <p class="dr-msg muted"></p></form>`).join('')}</div></section>`);
  el.querySelectorAll('.drill').forEach((f) => {
    const d = R.drills.find((x) => x.id === f.dataset.id);
    let tries = 0;
    const go = f.querySelector('.dr-go');
    f.onsubmit = (e) => {
      e.preventDefault();
      const q = f.elements.q.value.trim().replace(/[“”]/g, '"');
      if (!q) return;
      go.href = `https://www.google.com/search?q=${encodeURIComponent(q)}`;
      go.hidden = false;
      const miss = d.need.filter((re) => !new RegExp(re, 'i').test(q));
      const msg = f.querySelector('.dr-msg');
      if (!miss.length) {
        f.querySelector('.dr-ok').textContent = '✅';
        msg.textContent = '좋아요! [구글에서 검색]을 눌러 결과가 어떻게 달라지는지 보세요.';
        if (!doneMap()[d.id]) saveProgress(n, { search: { ...doneMap(), [d.id]: true } });
      } else {
        tries += 1;
        msg.textContent = tries >= 2 ? `예시 답: ${d.answer}` : '조금 부족해요. 위 표에서 알맞은 기호를 찾아보세요. (한 번 더 틀리면 예시 답이 나와요)';
      }
    };
  });
  return el;
}

// 5교시: 친구 게임 리뷰
function reviewBlock(n) {
  const el = h(`<section class="card review"><h2>📝 친구 게임 해 보고 리뷰 남기기</h2>
    <p>적어도 <b>3개</b> 게임을 플레이하고 별점과 리뷰를 남겨요. 리뷰는 <b>👍 좋았던 점 1개 + 💡 이렇게 바꾸면 더 재밌을 점 1개</b>! 리뷰 하나에 참여 점수 2점.</p>
    <p class="muted rv-mine"></p>
    <div class="games grid"><p class="muted">아직 출시된 게임이 없어요. 먼저 [🚀 게임 출시하기]!</p></div></section>`);
  let games = [], rs = [], ratings = [];
  const me = db.currentUser()?.uid;
  const draw = () => {
    if (!document.body.contains(el)) return;
    const mineRv = rs.filter((r) => r.uid === me && String(r.key).startsWith('rv_'));
    el.querySelector('.rv-mine').textContent = `내가 쓴 리뷰 ${mineRv.length}개`;
    if (!games.length) return;
    el.querySelector('.games').replaceChildren(...games.sort((a, b) => (a.num || 0) - (b.num || 0)).map((g) => {
      const r = ratings.filter((x) => x.game === g.uid);
      const avg = r.length ? (r.reduce((s, x) => s + x.stars, 0) / r.length).toFixed(1) : '-';
      const nrv = rs.filter((x) => x.key === `rv_${g.uid}` && x.text).length;
      const did = mineRv.some((x) => x.key === `rv_${g.uid}`);
      return h(`<a class="game-tile ${did ? 'done' : ''}" href="#/play/${esc(g.uid)}"><b>${esc(g.title)}</b><span>${esc(g.num)}번 ${esc(g.nick)}</span><span class="muted">★ ${avg} · 리뷰 ${nrv}개</span><span class="btn small">${did ? '✅ 리뷰 완료' : g.uid === me ? '내 게임' : '▶ 플레이·리뷰'}</span></a>`);
    }));
  };
  stopWatchers.push(db.watch('games', (rows) => { games = rows; draw(); }));
  stopWatchers.push(db.watch('responses', (rows) => { rs = rows.filter((r) => Number(r.session) === 10); draw(); }));
  stopWatchers.push(db.watch('ratings', (rows) => { ratings = rows; draw(); }));
  return el;
}

// 5교시: 시상 (선생님 화면에서 발표)
// ---------- 플랜 B: HTML·CSS·JavaScript 클리커 게임 ----------
function webLabBlock() {
  const W = WEBLAB;
  const files = ['html', 'css', 'js'];
  const label = { html: 'HTML', css: 'CSS', js: 'JavaScript' };
  const get = (f) => localStorage.getItem(`draft:web:${f}`) ?? W[f];
  const code = Object.fromEntries(files.map((f) => [f, get(f)]));
  const done = JSON.parse(localStorage.getItem('draft:web:done') || '{}');
  const el = h(`<section class="card weblab"><h2>🅱️ 웹페이지 클리커 게임 만들기 <small class="muted">HTML · CSS · JavaScript</small></h2>
    <p>웹페이지는 세 가지 언어가 힘을 합쳐 만들어요. 고치면 오른쪽 화면이 바로 바뀌어요.</p>
    <div class="learn-grid">${W.langs.map(([n, r, t]) => `<div class="learn-item"><b>${esc(n)}</b><small class="muted">${esc(r)}</small><p>${esc(t)}</p></div>`).join('')}</div>
    <div class="wl-main">
      <div class="wl-edit">
        <div class="row wl-tabs">${files.map((f, i) => `<button class="btn small wl-tab ${i === 0 ? 'accent' : ''}" data-f="${f}">${label[f]}</button>`).join('')}
          <button class="btn small ghost wl-reset">처음 코드로</button></div>
        <textarea class="code wl-code" spellcheck="false"></textarea>
      </div>
      <div class="wl-view"><iframe class="wl-frame" sandbox="allow-scripts" title="미리보기"></iframe></div>
    </div>
    <h3>🎯 미션</h3>
    <ol class="wl-missions">${W.missions.map(([tag, t, d], i) => `<li><label><input type="checkbox" data-i="${i}" ${done[i] ? 'checked' : ''}> <span class="tag">${esc(tag)}</span> <b>${esc(t)}</b> <span class="muted">${esc(d)}</span></label></li>`).join('')}</ol>
    <h3>🐍 파이썬과 비교해 보기</h3>
    <div class="compare" style="grid-template-columns: 1fr 1fr">${W.compare.map(([n, c]) => `<div><b>${esc(n)}</b><pre class="code-view">${esc(c)}</pre></div>`).join('')}</div>
  </section>`);
  let cur = 'html';
  const ta = el.querySelector('.wl-code');
  const frame = el.querySelector('.wl-frame');
  const render = () => {
    frame.srcdoc = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${code.css}</style></head><body>${code.html}<script>try{${code.js.replace(/<\/script/gi, '<\\/script')}}catch(e){document.body.insertAdjacentHTML('beforeend','<pre style="color:red;text-align:left">JavaScript 오류: '+e.message+'</pre>')}<\/script></body></html>`;
  };
  const show = (f) => {
    cur = f; ta.value = code[f];
    el.querySelectorAll('.wl-tab').forEach((b) => b.classList.toggle('accent', b.dataset.f === f));
  };
  let t = null;
  ta.addEventListener('input', () => {
    code[cur] = ta.value; localStorage.setItem(`draft:web:${cur}`, ta.value);
    clearTimeout(t); t = setTimeout(render, 400);
  });
  ta.addEventListener('keydown', (e) => { if (e.key === 'Tab') { e.preventDefault(); const s0 = ta.selectionStart; ta.setRangeText('  ', s0, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')); } });
  el.querySelectorAll('.wl-tab').forEach((b) => { b.onclick = () => show(b.dataset.f); });
  el.querySelector('.wl-reset').onclick = () => {
    if (!confirm(`${label[cur]} 코드를 처음으로 되돌릴까요?`)) return;
    code[cur] = W[cur]; localStorage.removeItem(`draft:web:${cur}`); show(cur); render();
  };
  el.querySelectorAll('.wl-missions input').forEach((c) => { c.onchange = () => { done[c.dataset.i] = c.checked; localStorage.setItem('draft:web:done', JSON.stringify(done)); }; });
  show('html'); render();
  return el;
}

function awardBlock(n) {
  const el = h(`<section class="card award center"><h2>🏆 시상식</h2>
    <p>이틀 동안 정말 수고했어요! 오늘(2일차) 참여 점수로 시상해요. 정답보다 <b>참여</b>에 점수를 더 줬어요.</p>
    <div class="aw-body">${canControl ? '<button class="btn accent big aw-go">🥁 결과 발표</button>' : '<p class="muted">선생님 화면을 봐 주세요 👀</p>'}</div></section>`);
  const go = el.querySelector('.aw-go');
  if (go) go.onclick = async () => {
    go.disabled = true; go.textContent = '집계 중…';
    const cols = ['progress', 'responses', 'cards', 'games', 'facts', 'rumors', 'votes', 'ratings', 'students'];
    const state = {};
    try { await Promise.all(cols.map(async (c) => { state[c] = await db.listDocs(c).catch(() => []); })); }
    catch (e) { go.textContent = '집계 실패: ' + e.message; return; }
    // 2일차 점수만으로 시상 (사용자 요청). 세션 번호가 있는 기록은 2일차 차시 것만 셈
    ['progress', 'responses', 'cards'].forEach((c) => { state[c] = state[c].filter((x) => dayOfSession(x.session) === 2); });
    const rows = participation(state);
    const nameOf = (num) => { const r = rows.find((x) => x.num === Number(num)); return `${num}번 ${r ? r.nick : ''}`; };
    const gameStats = state.games.map((g) => { const r = state.ratings.filter((x) => x.game === g.uid); return { g, n: r.length, avg: r.length ? r.reduce((s, x) => s + x.stars, 0) / r.length : 0 }; }).filter((x) => x.n >= 2).sort((a, b) => b.avg - a.avg || b.n - a.n);
    const best = (k) => [...rows].sort((a, b) => b[k] - a[k] || a.num - b.num).find((r) => r[k] > 0);
    const medal = ['🥇', '🥈', '🥉'];
    // 코드 퀴즈 순위: 맞힌 문제 수 → 제출 횟수 적은 순 → 마지막 정답 시간 빠른 순
    const cq = state.progress.filter((p) => Number(p.session) === 10 && p.num && p.practice).map((p) => {
      const xs = (PRACTICE[10] || []).map((q) => p.practice[q.id]).filter(Boolean);
      const ok = xs.filter((x) => x.ok);
      return { num: p.num, nick: p.nick || '', ok: ok.length, tries: xs.reduce((a, x) => a + (x.tries || 1), 0), last: Math.max(0, ...ok.map((x) => x.at || 0)) };
    }).filter((x) => x.ok > 0).sort((a, b) => b.ok - a.ok || a.tries - b.tries || a.last - b.last);
    const awards = [
      ...cq.slice(0, 3).map((r, i) => [`${medal[i]} 코드 퀴즈 ${i + 1}위`, `${r.num}번 ${r.nick}`, `${(PRACTICE[10] || []).length}문제 중 ${r.ok}문제 · 제출 ${r.tries}번`]),
      ...rows.slice(0, 3).map((r, i) => [`${medal[i]} 참여왕 ${i + 1}위`, `${r.num}번 ${r.nick}`, `${r.score}점`]),
      gameStats[0] && ['🎮 별점왕', `${gameStats[0].g.num}번 ${gameStats[0].g.nick}`, `「${gameStats[0].g.title}」 ★ ${gameStats[0].avg.toFixed(1)} (${gameStats[0].n}명)`],
      best('review') && ['📝 리뷰왕', nameOf(best('review').num), `리뷰 ${best('review').review}개`],
      best('research') && ['🔎 탐정상', nameOf(best('research').num), `조사 ${best('research').research}건`],
    ].filter(Boolean);
    const body = el.querySelector('.aw-body');
    body.innerHTML = '<div class="aw-list"></div>';
    const listEl = body.querySelector('.aw-list');
    // 하나씩 차례로 공개 (긴장감!)
    for (let i = awards.length - 1; i >= 0; i--) {
      const [t, who, why] = awards[i];
      listEl.prepend(h(`<div class="aw-item pop"><span class="aw-t">${esc(t)}</span><b>${esc(who)}</b><small>${esc(why)}</small></div>`));
      await new Promise((r) => setTimeout(r, 900));
    }
  };
  return el;
}


// 3교시 끝: 완성작 해부하기
function anatomyBlock() {
  const A = ANATOMY;
  const lines = SESSIONS[10].mission.starter.split('\n');
  const at = new Array(lines.length).fill(-1);
  let pos = 0;
  A.parts.forEach((p, i) => {
    const a = lines.findIndex((l, k) => k >= pos && l.includes(p.from));
    if (a < 0) return;
    let b = lines.findIndex((l, k) => k >= a && l.includes(p.to));
    if (b < 0) b = a;
    if (p.before) b -= 1;
    for (let k = a; k <= b; k++) at[k] = i;
    p._start = a; pos = b + 1;
  });
  const code = lines.map((l, k) => {
    const i = at[k];
    const badge = i >= 0 && A.parts[i]._start === k ? `<b class="an-badge">${i + 1}</b>` : '';
    return `<div class="an-line ${i >= 0 ? 'an-p' + i : ''}" ${i >= 0 ? `data-p="${i}" style="background:${A.parts[i].color}"` : ''}><span class="an-no">${k + 1}</span>${badge}${esc(l) || ' '}</div>`;
  }).join('');
  const el = h(`<section class="card anatomy"><h2>🔬 ${esc(A.title)}</h2>
    <p>${esc(A.intro)}</p>
    <ol class="an-flow">${A.flow.map((f) => `<li>${esc(f)}</li>`).join('')}</ol>
    <div class="an-grid"><div class="an-code">${code}</div>
    <div class="an-list">${A.parts.map((p, i) => `<button type="button" class="an-item" data-p="${i}" style="border-left-color:${p.color}"><b><span class="an-badge">${i + 1}</span> ${esc(p.title)}</b><span class="chip">${esc(p.tag)}</span><p>${esc(p.text)}</p></button>`).join('')}</div></div></section>`);
  const box = el.querySelector('.an-code');
  const focus = (i) => {
    el.querySelectorAll('.an-line').forEach((x) => x.classList.toggle('dim', x.dataset.p !== String(i)));
    el.querySelectorAll('.an-item').forEach((x) => x.classList.toggle('on', x.dataset.p === String(i)));
    const first = el.querySelector(`.an-line[data-p="${i}"]`);
    if (first) box.scrollTo({ top: first.offsetTop - 20, behavior: 'smooth' });
  };
  el.querySelectorAll('.an-item').forEach((b) => { b.onclick = () => (b.classList.contains('on') ? (el.querySelectorAll('.dim,.an-item.on').forEach((x) => x.classList.remove('dim', 'on'))) : focus(Number(b.dataset.p))); });
  el.querySelectorAll('.an-line[data-p]').forEach((l) => { l.onclick = () => focus(Number(l.dataset.p)); });
  return el;
}
// 교시별 흐름(steps)이 있는 차시: 단계마다 블록을 모아서 그림
function blocksForStep(n, k) {
  const s = SESSIONS[n];
  const out = [];
  const push = (x) => { if (x) out.push(x); };
  if (k === 'warm') push(wordcloudBlock(n));
  push(pollBlock(n, k));
  push(learnBlock(n, k));
  push(learnExtras(n, k));
  const quizTitle = { warm: '⚡ 시작 퀴즈', mid: '🧩 중간 퀴즈: 결과를 맞혀라', exit: '🏁 마무리 퀴즈' }[k] || '🧠 퀴즈';
  if (n === 10 && k === 'warm') push(practiceBlock(10, { quiz: true }));   // 5교시 시작은 코드 퀴즈(시상용)
  else push(quizBlock(n, k, quizTitle));
  push(learnBlock(n, k, true));
  if (k === 'translate') push(translateBlock(n));
  if (k === 'practice') { push(entryBlock(n)); push(practiceBlock(n)); }
  if (k === 'mid') push(debugBlock(n));
  if (k === 'mission') {
    push(missionBlock(n));
    if (s.mission) push(h(`<section class="card class-cards"><h2>🃏 친구들이 만든 카드</h2><div class="cards grid"><p class="muted">아직 카드가 없어요. 미션을 실행하고 [카드로 만들기] → [갤러리에 올리기]를 눌러 보세요.</p></div></section>`));
    push(challengeBlock(n));
  }
  if (k === 'codeython') push(codeythonBlock(n));
  if (k === 'anatomy') push(anatomyBlock());
  if (k === 'lens') push(lensBlock(n));
  if (k === 'rumorpic') push(rumorPicBlock(n));
  if (k === 'search') push(searchBlock(n));
  if (k === 'plan' && s.planning) push(planningBlock(n));
  if (k === 'think') { push(pygrammarBlock(n)); push(thinkBlock(n)); }
  if (k === 'review') push(reviewBlock(n));
  if (k === 'exit' && s.final) push(h('<section class="card center"><h2>🏆 카훗으로 이틀 복습!</h2><p>선생님 화면의 카훗 PIN을 입력해서 이틀 동안 배운 것을 겨뤄요.</p><a class="btn big" href="https://kahoot.it/" target="_blank" rel="noopener">kahoot.it 열기 ↗</a></section>'));
  if (k === 'planb') push(webLabBlock());
  if (k === 'award') push(awardBlock(n));
  return out;
}

// ---------- 화면: 갤러리 ----------
function renderGallery() {
  const el = h(`<div><h1>🖼️ 우리 반 갤러리</h1>
    <section class="card"><h2>🚀 출시된 게임</h2><div class="games grid"></div></section>
    <section class="card"><h2>🃏 카드</h2><div class="cards grid"></div></section></div>`);
  const gamesEl = el.querySelector('.games');
  const cardsEl = el.querySelector('.cards');
  stopWatchers.push(db.watch('games', (rows) => {
    if (!rows.length) { gamesEl.innerHTML = '<p class="muted">아직 출시된 게임이 없어요. 2일차 5교시에 만나요!</p>'; return; }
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
  const el = h(`<div><a href="#/gallery" class="muted">← 갤러리</a><h1>🎮 ${esc(g.title)}</h1><p class="muted">만든 사람: ${esc(g.num)}번 ${esc(g.nick)} · <a href="#/s/10">← 5교시 리뷰 목록</a></p>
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
  // 리뷰: 좋았던 점 + 바꾸면 더 재밌을 점 (responses에 rv_게임uid 로 저장, 5교시 리뷰 목록·참여도에 반영)
  const rvKey = `rv_${uid}`;
  const rv = h(`<section class="card"><h2>📝 리뷰 남기기</h2>
    ${g.uid === me ? '<p class="muted">내 게임에 친구들이 남긴 리뷰예요. 고칠 점을 반영해서 다시 출시해 보세요!</p>' : `<label>👍 좋았던 점 <input class="rv-good" maxlength="200" placeholder="예) 보스 이모지가 웃겼다, 문제가 진짜 헷갈렸다"></label>
    <label>💡 이렇게 바꾸면 더 재밌겠다 <input class="rv-idea" maxlength="200" placeholder="예) 제한 시간을 더 짧게, 문제를 더 많이"></label>
    <button class="btn rv-save">리뷰 올리기</button>`}
    <div class="think-wall rv-wall"><p class="muted">아직 리뷰가 없어요.</p></div></section>`);
  const saveBtn = rv.querySelector('.rv-save');
  if (saveBtn) saveBtn.onclick = async () => {
    const good = rv.querySelector('.rv-good').value.trim(), idea = rv.querySelector('.rv-idea').value.trim();
    if (!good || !idea) { toast('좋았던 점과 바꿀 점을 둘 다 써 주세요!'); return; }
    await saveResponse(10, rvKey, { text: `👍 ${good}\n💡 ${idea}`.slice(0, 590), game: uid });
    toast('리뷰를 올렸어요!');
  };
  el.appendChild(rv);
  stopWatchers.push(db.watch('responses', (rows) => {
    const list = rows.filter((r) => r.key === rvKey && r.text).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    const mineR = list.find((r) => r.uid === me);
    if (mineR && saveBtn && !rv.dataset.filled) {
      rv.dataset.filled = '1';
      const [a, b] = mineR.text.split('\n');
      rv.querySelector('.rv-good').value = (a || '').replace(/^👍 /, ''); rv.querySelector('.rv-idea').value = (b || '').replace(/^💡 /, '');
      saveBtn.textContent = '리뷰 고쳐 올리기';
    }
    if (list.length) rv.querySelector('.rv-wall').replaceChildren(...list.map((r) => h(`<div class="sticky ${r.uid === me ? 'mine' : ''}"><p>${esc(r.text).replace(/\n/g, '<br>')}</p><span>${esc(r.num)}번 ${esc(r.nick || '')}</span></div>`)));
  }));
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
  else if (parts[0] === 'accounts') renderAccounts();
  else renderHome();
}

// ---------- 내 계정 보기 (LearnX · 코드이썬 · 마인크래프트) ----------
// 계정은 저장소에 두지 않고 교사 화면에서 붙여넣어 Firestore accounts/{번호}에만 저장
function renderAccounts() {
  const el = h(`<div><h1>🔑 내 계정</h1>
    <section class="card"><form class="row lookup"><input name="num" type="number" min="1" max="40" placeholder="내 번호" required><button class="btn">계정 보기</button></form>
    <div class="result"></div></section></div>`);
  const p = profile();
  if (p.num) el.querySelector('input[name=num]').value = p.num;
  el.querySelector('form').onsubmit = async (e) => {
    e.preventDefault();
    const num = String(Number(new FormData(e.target).get('num')));
    const res = el.querySelector('.result');
    res.textContent = '찾는 중…';
    try {
      const a = await db.getDoc('accounts', num);
      res.replaceChildren();
      if (!a) { res.textContent = '계정을 찾지 못했어요. 선생님께 알려 주세요.'; return; }
      if (a.mcId) res.append(h('<h3>⛏️ 마인크래프트 에듀케이션</h3>'), copyBox('아이디(이메일)', a.mcId), copyBox('비밀번호', a.mcPw));
      if (a.codeId) res.append(h('<h3>🎮 미션 코드이썬</h3>'), copyBox('아이디', a.codeId), copyBox('비밀번호', a.codePw));
      if (a.learnxId) res.append(h('<h3>📘 LearnX</h3>'), copyBox('아이디', a.learnxId), copyBox('비밀번호', a.learnxPw));
      if (!res.childElementCount) res.textContent = '이 번호에 등록된 계정이 없어요. 선생님께 알려 주세요.';
    } catch (err) { res.textContent = '찾지 못했어요: ' + err.message; }
  };
  app.replaceChildren(el);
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
  if (lab) lab.textContent = `${sessLong(n)} ${SESSIONS[n]?.title || ''} · ${stepLabel(n, k)}`;
  const op = document.querySelector('.present-bar .pb-open');
  if (op) {
    const cs = Number(config.currentSession) || 1, ck = config.currentStep || stepsOf(cs)[0];
    const ahead = stepPos(cs, ck) > stepPos(n, k);
    op.innerHTML = `학생에게 열림: ${sessLong(cs)} ${esc(stepLabel(cs, ck))}${ahead ? ' <button class="btn small warn pb-lock">🔒 여기까지만 열기</button>' : ''}`;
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
      <button class="toc-sess" data-n="${n}"><b>${sessLabel(n)}</b> ${esc(SESSIONS[n].title)}</button>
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
      toast(`${sessLong(now)}이(가) 열렸어요!`);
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
