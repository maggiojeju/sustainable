import * as db from './db.js?v=53';
import { SESSIONS, PRACTICE, GAME_PLAN, DAYS, sessLabel, dayOfSession } from './content.js?v=53';
import { participation as participationOf, COLS, RULE } from './score.js?v=53';

const app = document.getElementById('app');
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const state = { progress: [], students: [], cards: [], games: [], facts: [], votes: [], rumors: [], ratings: [], responses: [] };
const SESS_ALL = Object.keys(SESSIONS).map(Number).filter((n) => n > 1);
// 일차 보기: 'all' 또는 1·2. 세션 번호가 있는 기록은 그 차시의 일차로 나누고,
// 세션 번호가 없는 게임·별점·충격 사실·루머·하트는 2일차 활동이라 2일차에 넣음
let dayView = 2;
const inDay = (session) => dayView === 'all' || dayOfSession(session) === dayView;
const day2Only = () => dayView === 'all' || dayView === 2;
function view() {
  const v = { students: state.students };
  ['progress', 'responses', 'cards'].forEach((k) => { v[k] = state[k].filter((x) => inDay(x.session)); });
  ['games', 'ratings', 'facts', 'rumors', 'votes'].forEach((k) => { v[k] = day2Only() ? state[k] : []; });
  return v;
}
const sessList = () => SESS_ALL.filter((n) => inDay(n));

async function start() {
  const user = await db.init({ teacher: true });
  document.getElementById('offline-flag').hidden = !db.offline;
  if (!db.offline && (!user || user.isAnonymous)) {
    app.replaceChildren(h('<section class="card center"><p>교사용 화면에서 먼저 로그인해 주세요.</p><a class="btn" href="teacher.html">교사용으로</a></section>'));
    return;
  }
  app.replaceChildren(h(`<div>
    <div class="row day-tabs"><b>보기:</b>${DAYS.map((d) => `<button class="btn day-tab" data-d="${d.day}">${d.label}</button>`).join('')}<button class="btn day-tab" data-d="all">전체</button></div>
    <div class="stats"></div>
    <section class="card"><h2>🍪 참여도 순위 <small class="muted day-note"></small></h2>
      <p class="muted">정답보다 <b>참여</b>에 점수를 더 줘요. ${RULE}</p>
      <div class="top5"></div>
      <div class="row"><button class="btn small csv-btn">⬇️ 엑셀(CSV)로 내려받기</button></div>
      <div class="table-wrap"><table class="grid-table part-table"></table></div></section>
    <section class="card" id="practice"><h2>📤 웹앱 실습 제출 현황 <small class="muted">칸을 누르면 학생 코드를 보고 👍 확인을 줄 수 있어요 · 🆘 = 두 번 틀린 뒤 정답 코드를 본 학생</small></h2>
      <div class="row pr-tabs"></div>
      <div class="table-wrap"><table class="grid-table pr-table"></table></div></section>
    <section class="card"><h2>차시별 진행 (✅ 미션 클리어 · 숫자 = 맞힌 퀴즈 수)</h2><div class="table-wrap"><table class="grid-table prog-table"></table></div></section>
    <div class="two">
      <section class="card"><h2>😱 충격 사실 대회 순위</h2><ol class="facts"></ol></section>
      <section class="card"><h2>🎮 게임 별점 순위</h2><ol class="games"></ol></section>
    </div>
    <section class="card"><h2>⚖️ 루머 법정 판결</h2><div class="rumors list"></div></section>
    <section class="card plans-sec"><h2>🗺️ 내 환경 게임 기획서 <small class="muted">4교시 제출</small></h2><div class="plans list"></div></section>
    <section class="card"><h2>🤔 생각해 보기 답변</h2><div class="thinks list"></div></section>
  </div>`));
  app.querySelectorAll('.day-tab').forEach((b) => { b.onclick = () => { dayView = b.dataset.d === 'all' ? 'all' : Number(b.dataset.d); draw(); }; });
  let picked = false;
  app.querySelectorAll('.day-tab').forEach((b) => b.addEventListener('click', () => { picked = true; }));
  db.watchDoc('config', 'app', (c) => { if (!picked && c?.currentDay) { dayView = Number(c.currentDay); draw(); } });
  db.watchDoc('config', 'checks', (c) => { checks = c || {}; drawPractice(); });
  Object.keys(state).forEach((col) => db.watch(col, (rows, err) => {
    state[col] = rows;
    if (err) app.querySelector('.stats').innerHTML = `<p class="note bad">${esc(col)} 읽기 실패: 교사 계정이 규칙에 등록됐는지 확인하세요.</p>`;
    draw();
  }));
}

let lastRows = [];
function participation() { return participationOf(view()); }
function drawParticipation() {
  const rows = participation();
  lastRows = rows;
  const medal = ['🥇', '🥈', '🥉', '🍪', '🍪'];
  app.querySelector('.top5').innerHTML = rows.length ? `<div class="top5-row">${rows.slice(0, 5).map((r, i) => `<div class="top5-card"><span class="medal">${medal[i]}</span><b>${esc(r.num)}번 ${esc(r.nick)}</b><span>${r.score}점</span></div>`).join('')}</div>` : '<p class="muted">아직 참여 기록이 없어요</p>';
  let rank = 0, prev = null;
  app.querySelector('.part-table').innerHTML = `<thead><tr><th>순위</th><th>번호</th><th>별명</th>${COLS.map(([, l]) => `<th>${l}</th>`).join('')}<th>점수</th></tr></thead><tbody>` +
    rows.map((r, i) => { if (r.score !== prev) { rank = i + 1; prev = r.score; } return `<tr><td>${rank}</td><td>${r.num}</td><td>${esc(r.nick)}</td>${COLS.map(([k]) => `<td>${r[k] || ''}</td>`).join('')}<td><b>${r.score}</b></td></tr>`; }).join('') + '</tbody>';
}

let prSession = Number(Object.keys(PRACTICE)[0]);
let checks = {};
function drawPractice() {
  const table = app.querySelector('.pr-table');
  if (!table) return;
  const prSess = Object.keys(PRACTICE).map(Number).filter((n) => inDay(n));
  const tabs = app.querySelector('.pr-tabs');
  const sec = app.querySelector('#practice');
  sec.hidden = !prSess.length;
  if (!prSess.length) return;
  if (!prSess.includes(prSession)) prSession = prSess[0];
  tabs.innerHTML = prSess.map((n) => `<button class="btn small pr-tab ${n === prSession ? 'accent' : ''}" data-n="${n}">${sessLabel(n)} ${esc(SESSIONS[n].title)}</button>`).join('');
  tabs.querySelectorAll('.pr-tab').forEach((b) => { b.onclick = () => { prSession = Number(b.dataset.n); drawPractice(); }; });
  const list = PRACTICE[prSession] || [];
  const rows = state.progress.filter((p) => Number(p.session) === prSession && p.num).sort((a, b) => a.num - b.num);
  const nums = new Set(rows.map((r) => r.num));
  state.students.forEach((x) => x.num && nums.add(x.num));
  const byNum = new Map(rows.map((r) => [r.num, r]));
  const sorted = [...nums].sort((a, b) => a - b);
  const cnt = list.map((q) => ({ sub: rows.filter((r) => r.practice?.[q.id]).length, ok: rows.filter((r) => r.practice?.[q.id]?.ok).length }));
  table.innerHTML = `<thead><tr><th>번호</th><th>별명</th>${list.map((q, i) => `<th title="${esc(q.title)}">${i + 1}. ${esc(q.title)}</th>`).join('')}<th>정답</th></tr></thead><tbody>` +
    sorted.map((num) => {
      const r = byNum.get(num);
      const nick = r?.nick || (state.students.find((x) => x.num === num) || {}).nick || '';
      let okN = 0;
      const cells = list.map((q) => {
        const x = r?.practice?.[q.id];
        if (!x) return '<td></td>';
        if (x.ok) okN += 1;
        const chk = checks[`${r.uid}_${prSession}_${q.id}`];
        return `<td class="pr-cell ${x.ok ? 'done' : 'sub'}" data-uid="${esc(r.uid)}" data-id="${q.id}">${x.ok ? '✅' : `❌<small>${x.pass ?? 0}/${x.total ?? ''}</small>`}${chk ? '👍' : ''}${x.peek ? '🆘' : ''}<small class="muted"> ${x.tries || 1}회</small></td>`;
      }).join('');
      return `<tr><td>${num}</td><td>${esc(nick)}</td>${cells}<td><b>${okN}</b></td></tr>`;
    }).join('') + `<tr class="pr-sum"><td colspan="2">제출 / 정답</td>${cnt.map((c) => `<td>${c.sub} / <b>${c.ok}</b></td>`).join('')}<td></td></tr></tbody>`;
  table.querySelectorAll('.pr-cell').forEach((td) => { td.onclick = () => openSubmission(td.dataset.uid, td.dataset.id); });
}
function openSubmission(uid, id) {
  const r = state.progress.find((p) => p.uid === uid && Number(p.session) === prSession);
  const q = (PRACTICE[prSession] || []).find((x) => x.id === id);
  const x = r?.practice?.[id];
  if (!x || !q) return;
  const key = `${uid}_${prSession}_${id}`;
  const m = h(`<div class="modal"><div class="modal-box wide">
    <h3>${esc(r.num)}번 ${esc(r.nick || '')} · ${esc(q.title)}</h3>
    <p>${x.ok ? '✅ 정답' : `❌ 테스트 ${x.pass ?? 0}/${x.total ?? ''} 통과`} · ${x.tries || 1}번째 제출 · ${new Date(x.at).toLocaleTimeString('ko-KR')}</p>
    <pre class="code-view">${esc(x.code || '')}</pre>
    <div class="row"><button class="btn accent chk">${checks[key] ? '👍 확인 취소' : '👍 확인했어요'}</button><button class="btn ghost close">닫기</button></div>
  </div></div>`);
  m.querySelector('.close').onclick = () => m.remove();
  m.onclick = (e) => { if (e.target === m) m.remove(); };
  m.querySelector('.chk').onclick = async () => {
    try { await db.setDoc('config', 'checks', { [key]: !checks[key] }); m.remove(); } catch (e) { alert('저장 실패: ' + e.message); }
  };
  document.body.appendChild(m);
}

function draw() {
  app.querySelectorAll('.day-tab').forEach((b) => b.classList.toggle('accent', String(dayView) === b.dataset.d));
  const V = view();
  const SESS = sessList();
  app.querySelector('.day-note').textContent = dayView === 'all' ? '· 1·2일차 합계' : `· ${dayView}일차만`;
  drawParticipation();
  drawPractice();
  const byNum = new Map();
  const nums = new Set();
  V.progress.forEach((p) => { if (p.num) { nums.add(p.num); byNum.set(`${p.num}_${p.session}`, p); } });
  state.students.forEach((s) => s.num && nums.add(s.num));
  const sorted = [...nums].sort((a, b) => a - b);
  const done = V.progress.filter((p) => p.missionDone).length;
  app.querySelector('.stats').innerHTML = `
    <div class="stat"><b>${sorted.length}</b><span>참여 학생</span></div>
    <div class="stat"><b>${done}</b><span>미션 클리어</span></div>
    <div class="stat"><b>${V.cards.length}</b><span>카드</span></div>
    <div class="stat"><b>${V.games.length}</b><span>출시된 게임</span></div>`;
  const table = app.querySelector(".prog-table");
  table.innerHTML = `<thead><tr><th>번호</th><th>별명</th>${SESS.map((n) => `<th>${sessLabel(n)}</th>`).join('')}<th>합계</th></tr></thead>`;
  const tb = document.createElement('tbody');
  sorted.forEach((num) => {
    let total = 0;
    let nick = '';
    const cells = SESS.map((n) => {
      const p = byNum.get(`${num}_${n}`);
      if (!p) return '<td></td>';
      nick = p.nick || nick;
      total += (p.quizScore || 0) + (p.missionDone ? 3 : 0) + (p.debugDone ? 2 : 0);
      return `<td class="${p.missionDone ? 'done' : ''}">${p.missionDone ? '✅' : ''}${p.debugDone ? '🐞' : ''}${p.quizTotal ? `<small>${p.quizScore}/${p.quizTotal}</small>` : ''}</td>`;
    }).join('');
    if (!nick) nick = (state.students.find((s) => s.num === num) || {}).nick || '';
    tb.insertAdjacentHTML('beforeend', `<tr><td>${num}</td><td>${esc(nick)}</td>${cells}<td><b>${total}</b></td></tr>`);
  });
  table.appendChild(tb);

  const votes = (id) => V.votes.filter((v) => v.factId === id).length;
  app.querySelector('.facts').innerHTML = V.facts.map((f) => ({ ...f, v: votes(f.id) })).sort((a, b) => b.v - a.v)
    .map((f) => `<li><b>❤️ ${f.v}</b> ${esc(f.fact)} <small class="muted">${esc(f.source)} · ${esc(f.nick)}</small>${f.py ? `<code>${esc(f.py)}</code>` : ''}</li>`).join('') || '<p class="muted">아직 없어요</p>';
  app.querySelector('.games').innerHTML = V.games.map((g) => {
    const r = V.ratings.filter((x) => x.game === g.uid);
    return { ...g, avg: r.length ? r.reduce((s, x) => s + x.stars, 0) / r.length : 0, n: r.length };
  }).sort((a, b) => b.avg - a.avg).map((g) => `<li><b>★ ${g.avg.toFixed(1)}</b> (${g.n}명) ${esc(g.title)} <small class="muted">${esc(g.num)}번 ${esc(g.nick)}</small></li>`).join('') || '<p class="muted">아직 없어요</p>';
  app.querySelector('.rumors').innerHTML = V.rumors.map((r) => `<div class="item"><span class="tag">${esc(r.verdict)}</span> ${esc(r.rumor)} <small class="muted">${esc(r.s1)} / ${esc(r.s2)} · ${esc(r.nick)}</small></div>`).join('') || '<p class="muted">아직 없어요</p>';
  const plans = V.progress.filter((p) => Number(p.session) === 9 && p.num && (p.planAt || p.title || p.pseudo)).sort((a, b) => a.num - b.num);
  app.querySelector('.plans-sec').hidden = !day2Only();
  app.querySelector('.plans').innerHTML = plans.map((p) => `<details class="item"><summary><b>${esc(p.num)}번 ${esc(p.nick || '')}</b> · 「${esc(p.title || '제목 없음')}」 <small class="muted">${esc(p.world || '')}</small></summary>
    <table class="grid-table gp-table">${GAME_PLAN.fields.filter(([k]) => k !== 'title').map(([k, l]) => `<tr><th>${esc(l)}</th><td>${esc(p[k] || '')}</td></tr>`).join('')}
    <tr><th>📝 의사코드</th><td><pre class="code-view">${esc(p.pseudo || '')}</pre></td></tr></table></details>`).join('') || '<p class="muted">아직 제출한 기획서가 없어요</p>';
  app.querySelector('.thinks').innerHTML = V.progress.filter((p) => p.think).sort((a, b) => a.session - b.session || a.num - b.num)
    .map((p) => `<div class="item"><span class="tag">${sessLabel(p.session)}</span> ${esc(p.think)} <small class="muted">${esc(p.num)}번</small></div>`).join('') || '<p class="muted">아직 없어요</p>';
}

app.addEventListener('click', (e) => {
  if (!e.target.classList.contains('csv-btn')) return;
  const head = ['번호', '별명', ...COLS.map(([, l]) => l), '점수'];
  const lines = [head, ...lastRows.map((r) => [r.num, r.nick, ...COLS.map(([k]) => r[k] || 0), r.score])].map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','));
  const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `참여도_${dayView === 'all' ? '전체' : dayView + '일차'}.csv`; a.click();
});
start();
