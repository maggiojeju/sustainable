import * as db from './db.js?v=3';
import { DAYS, SESSIONS, SITE, stepsOf, stepLabel } from './content.js?v=3';

const app = document.getElementById('app');
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const say = (el, msg, ok = true) => { el.textContent = msg; el.classList.remove('good', 'bad'); el.classList.add('note', ok ? 'good' : 'bad'); };

async function start() {
  const user = await db.init({ teacher: true });
  document.getElementById('offline-flag').hidden = !db.offline;
  if (!db.offline && (!user || user.isAnonymous)) return renderLogin();
  document.getElementById('who').innerHTML = `<span class="chip">${esc(user.email || '오프라인')}</span>`;
  render();
}

function renderLogin() {
  const el = h(`<section class="card center"><h1>교사 로그인</h1>
    <p>Firebase 규칙에 등록한 구글 계정으로 로그인하세요.</p>
    <button class="btn big">Google로 로그인</button><p class="note"></p></section>`);
  el.querySelector('button').onclick = async () => {
    try { await db.teacherSignIn(); location.reload(); }
    catch (e) { say(el.querySelector('.note'), '로그인 실패: ' + e.message, false); }
  };
  app.replaceChildren(el);
}

async function render() {
  const cfg = (await db.getDoc('config', 'app').catch(() => null)) || {};
  const sessionOptions = Object.entries(SESSIONS).map(([n, s]) => `<option value="${n}" ${Number(n) === cfg.currentSession ? 'selected' : ''}>${n}차시 ${esc(s.title)}</option>`).join('');
  const el = h(`<div>
    <section class="card remote"><h2>🎮 진행 리모컨</h2>
      <p class="muted">학생은 여기서 연 단계까지만 볼 수 있어요. 지난 차시는 언제든 다시 볼 수 있어요.</p>
      <div class="remote-now"></div>
      <div class="row"><button class="btn ghost r-prev">◀ 이전 단계</button><button class="btn big r-next">다음 단계 열기 ▶</button></div>
      <div class="remote-steps"></div><p class="note r-note"></p></section>

    <section class="card"><h2>🕹️ 수업 진행</h2>
      <form class="stack cfg-live">
        <label>오늘 <select name="currentDay">${DAYS.map((d) => `<option value="${d.day}" ${d.day === cfg.currentDay ? 'selected' : ''}>${d.label}</option>`).join('')}</select></label>
        <label>지금 차시 <select name="currentSession">${sessionOptions}</select></label>
        <label>학생 화면 맨 위 알림 (비우면 숨김) <input name="banner" value="${esc(cfg.banner || '')}" placeholder="예: 카훗 시간! PIN 123 4567"></label>
        <button class="btn">학생 화면에 적용</button><p class="note"></p>
      </form></section>

    <section class="card"><h2>👋 강사 소개와 링크</h2>
      <form class="stack cfg-info">
        <label>강사 소개 (1일차 1교시 2번째 화면) <textarea name="teacherIntro" rows="5">${esc(cfg.teacherIntro || SITE.teacherIntro)}</textarea></label>
        <label>사전설문 링크 <input name="preSurveyUrl" value="${esc(cfg.preSurveyUrl || 'https://newsac.kosac.re.kr/public/survey')}"></label>
        <label>사후설문 링크 <input name="postSurveyUrl" value="${esc(cfg.postSurveyUrl || '')}" placeholder="9차시에 학생 화면에 나와요"></label>
        <button class="btn">저장</button><p class="note"></p>
      </form></section>

    <section class="card"><h2>📝 사전설문 학생코드 넣기</h2>
      <p>엑셀에서 <b>이름</b>과 <b>학생코드</b> 두 열을 복사해서 붙여넣으세요. (예: 고*아 &nbsp; BT36VP)<br>
      학생이 이름을 입력하면 첫 글자와 마지막 글자가 같은 학생코드를 보여 줘요. 이 자료는 GitHub가 아니라 Firebase에만 저장돼요.</p>
      <textarea class="codes-in" rows="6" placeholder="이름&#9;학생코드"></textarea>
      <button class="btn codes-btn">저장</button><p class="note codes-note"></p></section>

    <section class="card"><h2>🔑 LearnX · 코드이썬 계정 넣기</h2>
      <p>계정 표를 그대로 붙여넣으세요. 열 순서: 번호, 학교명, 학급명, 코드이썬 아이디, 비밀번호, LearnX 아이디, 비밀번호. 머리글 줄은 자동으로 건너뛰어요.</p>
      <textarea class="acc-in" rows="6"></textarea>
      <button class="btn acc-btn">저장</button><p class="note acc-note"></p></section>

    <section class="card"><h2>🧹 학생 게시물 관리</h2><p class="muted">부적절한 게시물을 지울 수 있어요.</p>
      <div class="moderate"></div></section>
  </div>`);

  // ---- 진행 리모컨 ----
  const order = [];
  Object.keys(SESSIONS).map(Number).sort((a, b) => a - b).forEach((n) => stepsOf(n).forEach((k) => order.push([n, k])));
  const dayOf = (n) => (DAYS.find((d) => d.sessions.includes(n)) || DAYS[0]).day;
  let pos = { session: Number(cfg.currentSession) || 1, step: cfg.currentStep || stepsOf(Number(cfg.currentSession) || 1)[0] };
  const idx = () => Math.max(0, order.findIndex(([n, k]) => n === pos.session && k === pos.step));
  const paint = () => {
    const [n, k] = order[idx()];
    el.querySelector('.remote-now').innerHTML = `<p class="big-now">지금: <b>${n}차시 ${esc(SESSIONS[n].title)}</b> · <b>${esc(stepLabel(n, k))}</b>까지 열림</p>`;
    el.querySelector('.remote-steps').innerHTML = stepsOf(n).map((key, i) => {
      const open = i <= stepsOf(n).indexOf(k);
      return `<button class="chip ${open ? 'good' : ''}" data-k="${key}">${open ? '✅' : '🔒'} ${esc(stepLabel(n, key))}</button>`;
    }).join(' ');
    el.querySelectorAll('.remote-steps [data-k]').forEach((b) => { b.onclick = () => go(order.findIndex(([m, kk]) => m === n && kk === b.dataset.k)); });
    el.querySelector('.r-prev').disabled = idx() === 0;
    el.querySelector('.r-next').disabled = idx() === order.length - 1;
    const nx = order[idx() + 1];
    el.querySelector('.r-next').textContent = nx ? `다음 열기 ▶ ${nx[0] !== n ? nx[0] + '차시 ' : ''}${stepLabel(nx[0], nx[1])}` : '마지막 단계';
  };
  const rNote = el.querySelector('.r-note');
  const go = async (i) => {
    if (i < 0 || i >= order.length) return;
    const [n, k] = order[i];
    try {
      await db.setDoc('config', 'app', { currentSession: n, currentStep: k, currentDay: dayOf(n) });
      pos = { session: n, step: k };
      const sel = el.querySelector('[name=currentSession]'); if (sel) sel.value = String(n);
      const ds = el.querySelector('[name=currentDay]'); if (ds) ds.value = String(dayOf(n));
      paint();
      say(rNote, `학생 화면에 ${n}차시 ${stepLabel(n, k)}까지 열었어요.`);
    } catch (err) { say(rNote, '저장 실패: ' + err.message, false); }
  };
  el.querySelector('.r-next').onclick = () => go(idx() + 1);
  el.querySelector('.r-prev').onclick = () => go(idx() - 1);
  paint();

  el.querySelector('.cfg-live').onsubmit = async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    try {
      const ns = Number(f.get('currentSession'));
      const patch = { currentDay: Number(f.get('currentDay')), currentSession: ns, banner: f.get('banner').trim() };
      if (ns !== pos.session) { patch.currentStep = stepsOf(ns)[0]; pos = { session: ns, step: patch.currentStep }; paint(); }
      await db.setDoc('config', 'app', patch);
      say(e.target.querySelector('.note'), '적용했어요. 학생 화면에 바로 반영돼요.');
    } catch (err) { say(e.target.querySelector('.note'), '저장 실패 (교사 계정이 규칙에 등록됐는지 확인): ' + err.message, false); }
  };
  el.querySelector('.cfg-info').onsubmit = async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    try {
      await db.setDoc('config', 'app', { teacherIntro: f.get('teacherIntro'), preSurveyUrl: f.get('preSurveyUrl').trim(), postSurveyUrl: f.get('postSurveyUrl').trim() });
      say(e.target.querySelector('.note'), '저장했어요.');
    } catch (err) { say(e.target.querySelector('.note'), '저장 실패: ' + err.message, false); }
  };

  el.querySelector('.codes-btn').onclick = async () => {
    const note = el.querySelector('.codes-note');
    const groups = {};
    let count = 0;
    el.querySelector('.codes-in').value.split('\n').forEach((line) => {
      const [name, code] = line.split('\t').map((x) => (x || '').trim());
      if (!name || !code || name === '이름') return;
      const key = db.nameKey(name);
      if (!key) return;
      (groups[key] ||= []).push({ masked: name, code });
      count += 1;
    });
    if (!count) return say(note, '읽은 줄이 없어요. 엑셀에서 두 열을 복사했는지 확인해 주세요.', false);
    try {
      for (const [key, entries] of Object.entries(groups)) await db.setDoc('surveyCodes', key, { entries }, false);
      say(note, `${count}명 저장 완료 (같은 첫·끝 글자 묶음 ${Object.keys(groups).length}개)`);
    } catch (err) { say(note, '저장 실패: ' + err.message, false); }
  };

  el.querySelector('.acc-btn').onclick = async () => {
    const note = el.querySelector('.acc-note');
    const rows = el.querySelector('.acc-in').value.split('\n').map((l) => l.split('\t').map((x) => x.trim())).filter((c) => /^\d+$/.test(c[0]));
    if (!rows.length) return say(note, '번호로 시작하는 줄이 없어요.', false);
    try {
      for (const c of rows) {
        await db.setDoc('accounts', String(Number(c[0])), { codeId: c[3] || '', codePw: c[4] || '', learnxId: c[5] || '', learnxPw: c[6] || '' }, false);
      }
      say(note, `${rows.length}명 계정 저장 완료`);
    } catch (err) { say(note, '저장 실패: ' + err.message, false); }
  };

  const mod = el.querySelector('.moderate');
  const cols = [['games', (d) => `🎮 ${d.title} · ${d.num}번 ${d.nick}`], ['cards', (d) => `🃏 ${d.session}차시 카드 · ${d.num}번 ${d.nick}`], ['rumors', (d) => `⚖️ ${d.rumor} · ${d.nick}`], ['facts', (d) => `😱 ${d.fact} · ${d.nick}`]];
  for (const [col, label] of cols) {
    const box = h(`<div><h4>${col}</h4><div class="list"></div></div>`);
    mod.appendChild(box);
    db.watch(col, (rows) => {
      box.querySelector('.list').replaceChildren(...rows.map((d) => {
        const it = h(`<div class="item">${esc(label(d))} <button class="btn small ghost">삭제</button></div>`);
        it.querySelector('button').onclick = () => confirm('삭제할까요?') && db.deleteDoc(col, d.id).catch((e) => alert(e.message));
        return it;
      }));
    });
  }
  app.replaceChildren(el);
}

start();
