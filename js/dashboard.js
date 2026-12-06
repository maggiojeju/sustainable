import * as db from './db.js?v=39';
import { SESSIONS } from './content.js?v=39';

const app = document.getElementById('app');
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const state = { progress: [], students: [], cards: [], games: [], facts: [], votes: [], rumors: [], ratings: [], responses: [] };
const SESS = Object.keys(SESSIONS).map(Number).filter((n) => n > 1);

async function start() {
  const user = await db.init({ teacher: true });
  document.getElementById('offline-flag').hidden = !db.offline;
  if (!db.offline && (!user || user.isAnonymous)) {
    app.replaceChildren(h('<section class="card center"><p>교사용 화면에서 먼저 로그인해 주세요.</p><a class="btn" href="teacher.html">교사용으로</a></section>'));
    return;
  }
  app.replaceChildren(h(`<div>
    <div class="stats"></div>
    <section class="card"><h2>🍪 참여도 순위</h2>
      <p class="muted">정답보다 <b>참여</b>에 점수를 더 줘요. 퀴즈 응답 1 · 정답 +1 · 투표 1 · 생각 쓰기 2 · 버그 잡기 3 · 미션 클리어 5 · 카드 올리기 2(차시당 1장) · 게임 출시 5 · 충격 사실·루머 판결 3 · 친구에게 하트·별점 1(최대 10)</p>
      <div class="top5"></div>
      <div class="row"><button class="btn small csv-btn">⬇️ 엑셀(CSV)로 내려받기</button></div>
      <div class="table-wrap"><table class="grid-table part-table"></table></div></section>
    <section class="card"><h2>차시별 진행 (✅ 미션 클리어 · 숫자 = 맞힌 퀴즈 수)</h2><div class="table-wrap"><table class="grid-table prog-table"></table></div></section>
    <div class="two">
      <section class="card"><h2>😱 충격 사실 대회 순위</h2><ol class="facts"></ol></section>
      <section class="card"><h2>🎮 게임 별점 순위</h2><ol class="games"></ol></section>
    </div>
    <section class="card"><h2>⚖️ 루머 법정 판결</h2><div class="rumors list"></div></section>
    <section class="card"><h2>🤔 생각해 보기 답변</h2><div class="thinks list"></div></section>
  </div>`));
  Object.keys(state).forEach((col) => db.watch(col, (rows, err) => {
    state[col] = rows;
    if (err) app.querySelector('.stats').innerHTML = `<p class="note bad">${esc(col)} 읽기 실패: 교사 계정이 규칙에 등록됐는지 확인하세요.</p>`;
    draw();
  }));
}

let lastRows = [];
function participation() {
  const uidNum = new Map();
  [...state.progress, ...state.responses, ...state.cards, ...state.facts, ...state.rumors].forEach((r) => { if (r.uid && r.num) uidNum.set(r.uid, Number(r.num)); });
  state.games.forEach((g) => g.uid && g.num && uidNum.set(g.uid, Number(g.num)));
  const S = new Map();
  const get = (num) => {
    num = Number(num);
    if (!S.has(num)) S.set(num, { num, nick: '', quiz: 0, right: 0, poll: 0, think: 0, debug: 0, mission: 0, challenge: 0, card: 0, game: 0, research: 0, cheer: 0 });
    return S.get(num);
  };
  state.progress.forEach((p) => {
    if (!p.num) return;
    const r = get(p.num);
    r.nick = p.nick || r.nick;
    r.quiz += p.quizTotal ?? Object.keys(p.quiz || {}).length;
    r.right += p.quizScore || 0;
    if (p.think && String(p.think).trim()) r.think += 1;
    if (p.debugDone) r.debug += 1;
    if (p.missionDone) r.mission += 1;
    r.challenge += Object.values(p.challenges || {}).filter(Boolean).length;
  });
  state.responses.filter((x) => x.poll && x.num).forEach((x) => { get(x.num).poll += 1; });
  const cardSess = new Map();
  state.cards.filter((c) => c.num).forEach((c) => { const k = `${c.num}`; if (!cardSess.has(k)) cardSess.set(k, new Set()); cardSess.get(k).add(c.session); });
  cardSess.forEach((set, k) => { get(k).card = set.size; });
  state.games.filter((g) => g.num).forEach((g) => { get(g.num).game += 1; });
  [...state.facts, ...state.rumors].filter((f) => f.num).forEach((f) => { get(f.num).research += 1; });
  state.votes.forEach((v) => { const n = uidNum.get(v.uid); if (n) get(n).cheer += 1; });
  state.ratings.forEach((v) => { const n = uidNum.get(v.rater); if (n) get(n).cheer += 1; });
  state.students.forEach((x) => { if (x.num) { const r = get(x.num); r.nick = r.nick || x.nick || ''; } });
  const rows = [...S.values()].map((r) => ({ ...r, score: r.quiz + r.right + r.poll + r.think * 2 + r.debug * 3 + r.mission * 5 + r.challenge * 3 + r.card * 2 + r.game * 5 + r.research * 3 + Math.min(10, r.cheer) }));
  rows.sort((a, b) => b.score - a.score || a.num - b.num);
  return rows;
}
const COLS = [['quiz', '퀴즈'], ['right', '정답'], ['poll', '투표'], ['think', '생각'], ['debug', '버그'], ['mission', '미션'], ['challenge', '도전'], ['card', '카드'], ['game', '게임'], ['research', '조사'], ['cheer', '응원']];
function drawParticipation() {
  const rows = participation();
  lastRows = rows;
  const medal = ['🥇', '🥈', '🥉', '🍪', '🍪'];
  app.querySelector('.top5').innerHTML = rows.length ? `<div class="top5-row">${rows.slice(0, 5).map((r, i) => `<div class="top5-card"><span class="medal">${medal[i]}</span><b>${esc(r.num)}번 ${esc(r.nick)}</b><span>${r.score}점</span></div>`).join('')}</div>` : '<p class="muted">아직 참여 기록이 없어요</p>';
  let rank = 0, prev = null;
  app.querySelector('.part-table').innerHTML = `<thead><tr><th>순위</th><th>번호</th><th>별명</th>${COLS.map(([, l]) => `<th>${l}</th>`).join('')}<th>점수</th></tr></thead><tbody>` +
    rows.map((r, i) => { if (r.score !== prev) { rank = i + 1; prev = r.score; } return `<tr><td>${rank}</td><td>${r.num}</td><td>${esc(r.nick)}</td>${COLS.map(([k]) => `<td>${r[k] || ''}</td>`).join('')}<td><b>${r.score}</b></td></tr>`; }).join('') + '</tbody>';
}

function draw() {
  drawParticipation();
  const byNum = new Map();
  const nums = new Set();
  state.progress.forEach((p) => { if (p.num) { nums.add(p.num); byNum.set(`${p.num}_${p.session}`, p); } });
  state.students.forEach((s) => s.num && nums.add(s.num));
  const sorted = [...nums].sort((a, b) => a - b);
  const done = state.progress.filter((p) => p.missionDone).length;
  app.querySelector('.stats').innerHTML = `
    <div class="stat"><b>${sorted.length}</b><span>참여 학생</span></div>
    <div class="stat"><b>${done}</b><span>미션 클리어</span></div>
    <div class="stat"><b>${state.cards.length}</b><span>카드</span></div>
    <div class="stat"><b>${state.games.length}</b><span>출시된 게임</span></div>`;
  const table = app.querySelector(".prog-table");
  table.innerHTML = `<thead><tr><th>번호</th><th>별명</th>${SESS.map((n) => `<th>${n}</th>`).join('')}<th>합계</th></tr></thead>`;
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

  const votes = (id) => state.votes.filter((v) => v.factId === id).length;
  app.querySelector('.facts').innerHTML = state.facts.map((f) => ({ ...f, v: votes(f.id) })).sort((a, b) => b.v - a.v)
    .map((f) => `<li><b>❤️ ${f.v}</b> ${esc(f.fact)} <small class="muted">${esc(f.source)} · ${esc(f.nick)}</small>${f.py ? `<code>${esc(f.py)}</code>` : ''}</li>`).join('') || '<p class="muted">아직 없어요</p>';
  app.querySelector('.games').innerHTML = state.games.map((g) => {
    const r = state.ratings.filter((x) => x.game === g.uid);
    return { ...g, avg: r.length ? r.reduce((s, x) => s + x.stars, 0) / r.length : 0, n: r.length };
  }).sort((a, b) => b.avg - a.avg).map((g) => `<li><b>★ ${g.avg.toFixed(1)}</b> (${g.n}명) ${esc(g.title)} <small class="muted">${esc(g.num)}번 ${esc(g.nick)}</small></li>`).join('') || '<p class="muted">아직 없어요</p>';
  app.querySelector('.rumors').innerHTML = state.rumors.map((r) => `<div class="item"><span class="tag">${esc(r.verdict)}</span> ${esc(r.rumor)} <small class="muted">${esc(r.s1)} / ${esc(r.s2)} · ${esc(r.nick)}</small></div>`).join('') || '<p class="muted">아직 없어요</p>';
  app.querySelector('.thinks').innerHTML = state.progress.filter((p) => p.think).sort((a, b) => a.session - b.session || a.num - b.num)
    .map((p) => `<div class="item"><span class="tag">${p.session}차시</span> ${esc(p.think)} <small class="muted">${esc(p.num)}번</small></div>`).join('') || '<p class="muted">아직 없어요</p>';
}

app.addEventListener('click', (e) => {
  if (!e.target.classList.contains('csv-btn')) return;
  const head = ['번호', '별명', ...COLS.map(([, l]) => l), '점수'];
  const lines = [head, ...lastRows.map((r) => [r.num, r.nick, ...COLS.map(([k]) => r[k] || 0), r.score])].map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','));
  const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = '참여도.csv'; a.click();
});
start();
