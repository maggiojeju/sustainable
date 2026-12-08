import * as db from './db.js?v=54';
import { DAYS, SESSIONS, SITE, stepsOf, stepLabel, allSteps, dayOfSession, sessLong } from './content.js?v=54';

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
  const sessionOptions = Object.entries(SESSIONS).map(([n, s]) => `<option value="${n}" ${Number(n) === cfg.currentSession ? 'selected' : ''}>${sessLong(n)} ${esc(s.title)}</option>`).join('');
  const el = h(`<div>
    <section class="card remote"><h2>🎮 진행 리모컨</h2>
      <p class="muted">[다음]을 누르면 학생 화면이 선생님이 보는 단계로 따라오고, 거기까지 열려요. [이전]으로 돌아가면 학생도 같이 돌아가지만, 이미 연 단계는 열린 채로 있어요. 잠그고 싶으면 [이 단계 뒤 잠그기]를 누르세요. 학생 화면 미리보기(교사 로그인)에서 넘기거나 스크롤해도 따라와요.</p>
      <div class="remote-now"></div>
      <div class="row"><button class="btn ghost r-prev">◀ 이전 단계</button><button class="btn big r-next">다음 ▶</button></div>
      <div class="row"><button class="btn ghost r-lock">🔒 이 단계 뒤 잠그기</button><button class="btn ghost r-unlock">🔓 다음 단계 미리 열기</button><button class="btn ghost r-reset">⏮ 처음으로 (모두 잠그기)</button></div>
      <div class="row"><button class="btn danger r-wipe">🧹 학생 기록 모두 지우기</button><span class="muted small">수업 전에 테스트로 남긴 답·투표·카드·게임·학생 별명을 지워요. 진행 상태와 학생 코드·계정은 남아요.</span></div>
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
        <label>미션 코드이썬 주소 <input name="codeythonUrl" value="${esc(cfg.codeythonUrl || '')}" placeholder="비우면 https://www.missioncy.co.kr/"></label>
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

    <section class="card"><h2>⛏️ 마인크래프트 에듀케이션 계정 넣기</h2>
      <p>한 줄에 한 명씩: 번호, 아이디(이메일), 비밀번호를 탭으로 나눠 붙여넣으세요. 다른 계정 정보는 그대로 남아요. 학생은 화면 위 [🔑 내 계정]에서 봐요.</p>
      <textarea class="mc-in" rows="6" placeholder="1&#9;아이디@학교.kr&#9;비밀번호"></textarea>
      <button class="btn mc-btn">저장</button><p class="note mc-note"></p></section>

    <section class="card"><h2>🧹 학생 게시물 관리</h2><p class="muted">부적절한 게시물을 지울 수 있어요.</p>
      <div class="moderate"></div></section>
  </div>`);

  // ---- 진행 리모컨: 선생님이 보는 화면(view)으로 학생 화면이 따라오고, 그 이전 단계까지 열림(open) ----
  const order = allSteps();
  const find = (n, k) => order.findIndex(([m, kk]) => m === Number(n) && kk === k);
  let openIdx = Math.max(0, find(cfg.currentSession || 1, cfg.currentStep || stepsOf(Number(cfg.currentSession) || 1)[0]));
  let viewIdx = cfg.viewSession ? Math.max(0, find(cfg.viewSession, cfg.viewStep)) : openIdx;
  const pos = { get session() { return order[openIdx][0]; } };
  const rNote = el.querySelector('.r-note');
  const paint = () => {
    const [n, k] = order[viewIdx];
    const [on, ok] = order[openIdx];
    el.querySelector('.remote-now').innerHTML = `<p class="big-now">학생 화면: <b>${sessLong(n)} ${esc(SESSIONS[n].title)}</b> · <b>${esc(stepLabel(n, k))}</b></p>
      <p class="muted">열린 곳: ${sessLong(on)} ${esc(stepLabel(on, ok))}까지</p>`;
    el.querySelector('.remote-steps').innerHTML = stepsOf(n).map((key) => {
      const i = find(n, key);
      return `<button class="chip ${i === viewIdx ? 'good' : ''}" data-k="${key}">${i === viewIdx ? '👀' : i <= openIdx ? '✅' : '🔒'} ${esc(stepLabel(n, key))}</button>`;
    }).join(' ');
    el.querySelectorAll('.remote-steps [data-k]').forEach((b) => { b.onclick = () => go(find(n, b.dataset.k)); });
    el.querySelector('.r-prev').disabled = viewIdx === 0;
    el.querySelector('.r-next').disabled = viewIdx === order.length - 1;
    const nx = order[viewIdx + 1];
    el.querySelector('.r-lock').disabled = openIdx <= viewIdx;
    el.querySelector('.r-unlock').disabled = openIdx >= order.length - 1;
    el.querySelector('.r-next').textContent = nx ? `다음 ▶ ${nx[0] !== n ? sessLong(nx[0]) + ' ' : ''}${stepLabel(nx[0], nx[1])}` : '마지막 단계';
  };
  const save = async (patch, msg) => {
    try { await db.setDoc('config', 'app', patch); paint(); say(rNote, msg); }
    catch (err) { say(rNote, '저장 실패: ' + err.message, false); }
  };
  const go = (i) => {
    if (i < 0 || i >= order.length) return;
    viewIdx = i;
    const [n, k] = order[i];
    const patch = { viewSession: n, viewStep: k, viewAt: Date.now() };
    if (i > openIdx) { openIdx = i; Object.assign(patch, { currentSession: n, currentStep: k, currentDay: dayOfSession(n) }); }
    const sel = el.querySelector('[name=currentSession]'); if (sel) sel.value = String(order[openIdx][0]);
    const ds = el.querySelector('[name=currentDay]'); if (ds) ds.value = String(dayOfSession(order[openIdx][0]));
    save(patch, `학생 화면을 ${sessLong(n)} ${stepLabel(n, k)}(으)로 옮겼어요.`);
  };
  // 지금 보는 단계 뒤를 잠그거나 다음 단계를 미리 열기
  const setOpen = (i, msg) => {
    openIdx = Math.max(0, Math.min(order.length - 1, i));
    const [n, k] = order[openIdx];
    save({ currentSession: n, currentStep: k, currentDay: dayOfSession(n) }, msg);
  };
  el.querySelector('.r-next').onclick = () => go(viewIdx + 1);
  el.querySelector('.r-prev').onclick = () => go(viewIdx - 1);
  el.querySelector('.r-lock').onclick = () => setOpen(viewIdx, '지금 화면 뒤 단계를 잠갔어요.');
  el.querySelector('.r-unlock').onclick = () => setOpen(openIdx + 1, '다음 단계를 열었어요. 학생 화면은 그대로예요.');
  el.querySelector('.r-reset').onclick = () => {
    if (!confirm('학생 화면을 1차시 첫 화면으로 되돌리고 나머지를 모두 잠글까요?\n발표 화면과 선생님 미리보기에서 써 본 코드·퀴즈 기록도 지워져요. (학생들이 푼 기록은 지워지지 않아요)')) return;
    viewIdx = 0; openIdx = 0;
    const [n0, k0] = order[0];
    // resetAt: 발표 화면·교사 미리보기 브라우저가 이 값을 보고 연습한 기록을 지움
    save({ viewSession: n0, viewStep: k0, viewAt: Date.now(), currentSession: n0, currentStep: k0, currentDay: 1, resetAt: Date.now() }, '처음으로 되돌리고 나머지를 잠갔어요. 발표 화면·미리보기 연습 기록도 지웠어요.');
  };
  // 수업 전에 테스트 기록을 지움 (config·surveyCodes·accounts는 남김)
  el.querySelector('.r-wipe').onclick = async () => {
    if (!confirm('학생들이 남긴 기록을 모두 지울까요?\n퀴즈 답, 생각 공유, 투표, 미션·도전, 카드, 게임, 별점, 조사, 학생 번호·별명이 지워지고 되돌릴 수 없어요.\n(진행 상태, 학생 코드·계정은 남아요)')) return;
    if (prompt('정말 지우려면 "지우기"라고 입력하세요.') !== '지우기') { say(rNote, '지우지 않았어요.', false); return; }
    const btn = el.querySelector('.r-wipe'); btn.disabled = true;
    const cols = ['progress', 'responses', 'votes', 'cards', 'games', 'ratings', 'rumors', 'facts', 'students'];
    let done = 0; const failed = [];
    for (const c of cols) {
      say(rNote, `${c} 지우는 중… (지금까지 ${done}개)`);
      try {
        const docs = await db.listDocs(c);
        for (let i = 0; i < docs.length; i += 20) {
          await Promise.all(docs.slice(i, i + 20).map((d) => db.deleteDoc(c, d.id)));
          done += Math.min(20, docs.length - i);
        }
      } catch (err) { failed.push(c); console.warn(c, err); }
    }
    // wipeAt: 학생·발표 화면 브라우저에 남은 임시 기록과 번호·별명도 지우게 함
    try { await db.setDoc('config', 'app', { wipeAt: Date.now(), resetAt: Date.now() }); await db.setDoc('config', 'checks', { clearedAt: Date.now() }, false); } catch (err) { failed.push('config'); }
    btn.disabled = false;
    if (failed.length) say(rNote, `${done}개를 지웠지만 ${failed.join(', ')}은(는) 권한이 없어 못 지웠어요. Firestore 규칙을 최신으로 다시 게시해 주세요.`, false);
    else say(rNote, `학생 기록 ${done}개를 모두 지웠어요. 열려 있던 학생 화면도 번호부터 다시 입력하게 돼요.`);
  };
  // 다른 탭(학생 화면 미리보기)에서 옮긴 것도 리모컨에 반영
  db.watchDoc('config', 'app', (c) => {
    if (!c) return;
    const o = find(c.currentSession || 1, c.currentStep || stepsOf(Number(c.currentSession) || 1)[0]);
    const v = c.viewSession ? find(c.viewSession, c.viewStep) : o;
    if (o >= 0) openIdx = o;
    if (v >= 0) viewIdx = v;
    paint();
  });
  paint();

  el.querySelector('.cfg-live').onsubmit = async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    try {
      const ns = Number(f.get('currentSession'));
      const patch = { currentDay: Number(f.get('currentDay')), currentSession: ns, banner: f.get('banner').trim() };
      if (ns !== pos.session) { patch.currentStep = stepsOf(ns)[0]; Object.assign(patch, { viewSession: ns, viewStep: patch.currentStep, viewAt: Date.now() }); }
      await db.setDoc('config', 'app', patch);
      say(e.target.querySelector('.note'), '적용했어요. 학생 화면에 바로 반영돼요.');
    } catch (err) { say(e.target.querySelector('.note'), '저장 실패 (교사 계정이 규칙에 등록됐는지 확인): ' + err.message, false); }
  };
  el.querySelector('.cfg-info').onsubmit = async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    try {
      await db.setDoc('config', 'app', { teacherIntro: f.get('teacherIntro'), preSurveyUrl: f.get('preSurveyUrl').trim(), codeythonUrl: f.get('codeythonUrl').trim() });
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
        await db.setDoc('accounts', String(Number(c[0])), { codeId: c[3] || '', codePw: c[4] || '', learnxId: c[5] || '', learnxPw: c[6] || '' });   // 병합 저장: 마인크래프트 계정은 남김
      }
      say(note, `${rows.length}명 계정 저장 완료`);
    } catch (err) { say(note, '저장 실패: ' + err.message, false); }
  };

  el.querySelector('.mc-btn').onclick = async () => {
    const note = el.querySelector('.mc-note');
    const rows = el.querySelector('.mc-in').value.split('\n').map((l) => l.split(/\t|\s{2,}|,/).map((x) => x.trim()).filter(Boolean)).filter((c) => /^\d+$/.test(c[0]) && c[1]);
    if (!rows.length) return say(note, '번호로 시작하는 줄이 없어요.', false);
    try {
      for (const c of rows) await db.setDoc('accounts', String(Number(c[0])), { mcId: c[1], mcPw: c[2] || '' });
      say(note, `${rows.length}명 마인크래프트 계정 저장 완료`);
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
