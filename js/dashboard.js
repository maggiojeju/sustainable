import * as db from './db.js?v=12';
import { SESSIONS } from './content.js?v=12';

const app = document.getElementById('app');
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const state = { progress: [], students: [], cards: [], games: [], facts: [], votes: [], rumors: [], ratings: [] };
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
    <section class="card"><h2>차시별 진행 (✅ 미션 클리어 · 숫자 = 맞힌 퀴즈 수)</h2><div class="table-wrap"><table class="grid-table"></table></div></section>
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

function draw() {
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
  const table = app.querySelector('.grid-table');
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

start();
