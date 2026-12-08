// 파이썬 실행기: 코드 편집기 + 실행 결과 창 + 입력 칸 (+ turtle·게임 그림판)
import { createGfx } from './gfx.js?v=50';
const DEFAULT_PYODIDE = 'https://cdn.jsdelivr.net/npm/pyodide@0.27.8/';
const params = new URLSearchParams(location.search);
export const PYODIDE_URL = params.get('pyodide') || DEFAULT_PYODIDE;
const MAX_LINES = 3000;

export function createRunner(host, { code = '', onOutput, height = 260, readOnly = false } = {}) {
  host.classList.add('runner');
  host.innerHTML = `
    <div class="runner-bar">
      <button class="btn run">▶ 실행</button>
      <button class="btn ghost stop" disabled>■ 멈추기</button>
      <span class="runner-status"></span>
    </div>
    <div class="runner-body">
      <div class="runner-code"><div class="code-wrap"><pre class="code-hl" aria-hidden="true"></pre><textarea class="code" spellcheck="false" style="height:${height}px"></textarea></div></div>
      <div class="gfx-host" hidden></div>
      <div class="runner-io">
        <div class="console" aria-live="polite"></div>
        <form class="input-row" hidden>
          <span class="prompt"></span>
          <input type="text" autocomplete="off" placeholder="여기에 입력하고 Enter">
          <button class="btn">입력</button>
        </form>
      </div>
    </div>`;
  const ta = host.querySelector('.code');
  const out = host.querySelector('.console');
  const runBtn = host.querySelector('.run');
  const stopBtn = host.querySelector('.stop');
  const status = host.querySelector('.runner-status');
  const form = host.querySelector('.input-row');
  const field = form.querySelector('input');
  const promptEl = form.querySelector('.prompt');
  const gfx = createGfx(host.querySelector('.gfx-host'));
  const hl = host.querySelector('.code-hl');
  const escH = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  // 학생이 채울 곳 표시: ___ 는 빨간 칸, ✏️ 가 있는 줄은 노란 줄
  function paintHl() {
    hl.innerHTML = ta.value.split('\n').map((l) => {
      let e = escH(l).replace(/___/g, '<mark class="hl-blank">___</mark>');
      if (l.includes('✏️')) e = `<span class="hl-line">${e || ' '}</span>`;
      return e;
    }).join('\n') + '\n';
    syncHl();
  }
  function syncHl() { hl.scrollTop = ta.scrollTop; hl.scrollLeft = ta.scrollLeft; }
  ta.addEventListener('input', paintHl);
  ta.addEventListener('scroll', syncHl);
  ta.value = code;
  paintHl();
  ta.readOnly = readOnly;

  // Tab 키로 들여쓰기
  ta.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const s = ta.selectionStart;
      ta.value = ta.value.slice(0, s) + '    ' + ta.value.slice(ta.selectionEnd);
      ta.selectionStart = ta.selectionEnd = s + 4;
      paintHl();
    }
  });

  let worker = null;
  let lines = 0;
  let transcript = '';

  function write(text, cls) {
    if (lines > MAX_LINES) return;
    lines += 1;
    transcript += text + '\n';
    const div = document.createElement('div');
    div.textContent = text;
    if (cls) div.className = cls;
    out.appendChild(div);
    out.scrollTop = out.scrollHeight;
    if (lines === MAX_LINES) {
      write('⚠️ 출력이 너무 많아서 멈췄어요. 무한 반복이 아닌지 확인해 보세요!', 'warn');
      stop(true);
      onOutput && onOutput(transcript, ta.value, true);
    }
  }

  // 출력·그림·입력을 순서대로 처리하는 대기열 (그림이 그려지는 동안 다음 출력이 먼저 나오지 않게)
  let queue = [];
  let busy = false;
  let runId = 0;
  async function pump(id) {
    if (busy) return;
    busy = true;
    while (queue.length && id === runId) {
      const m = queue.shift();
      gfx.setFast(queue.length > 800);
      if (m.type === 'gfx') { try { await gfx.handle(m.op); } catch (err) { console.warn(err); } }
      else handle(m);
    }
    busy = false;
  }

  function stop(byUser) {
    if (byUser) { queue = []; runId += 1; busy = false; }
    if (worker) { worker.terminate(); worker = null; }
    form.hidden = true;
    runBtn.disabled = false;
    stopBtn.disabled = true;
    status.textContent = byUser ? '멈췄어요' : status.textContent;
  }

  function run() {
    stop();
    out.innerHTML = '';
    queue = []; runId += 1; busy = false;
    gfx.reset();
    lines = 0;
    transcript = '';
    runBtn.disabled = true;
    stopBtn.disabled = false;
    status.textContent = '파이썬 준비 중… (처음 한 번은 10초쯤 걸려요)';
    worker = new Worker(new URL('./py-worker.js?v=50', import.meta.url));
    const id = runId;
    worker.onmessage = (e) => {
      const m = e.data;
      if (m.type === 'ready') { status.textContent = '실행 중'; return; }
      queue.push(m);
      pump(id);
    };
    worker.onerror = () => { write('파이썬을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.', 'err'); stop(); };
    worker.postMessage({ type: 'run', code: ta.value, indexURL: PYODIDE_URL });
  }

  function handle(m) {
      if (m.type === 'out') write(m.text);
      else if (m.type === 'err') write(m.text, 'err');
      else if (m.type === 'input') {
        promptEl.textContent = m.prompt;
        if (m.prompt) write(m.prompt, 'prompt-line');
        form.hidden = false;
        field.value = '';
        field.focus();
        status.textContent = '입력을 기다리는 중';
      } else if (m.type === 'done') {
        status.textContent = '실행 종료';
        stop();
        onOutput && onOutput(transcript, ta.value);
      } else if (m.type === 'error') {
        write(m.text, 'err');
        status.textContent = '오류가 났어요';
        stop();
        onOutput && onOutput(transcript, ta.value, true);
      }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!worker) return;
    const v = field.value;
    const last = out.lastElementChild;
    if (last && last.classList.contains('prompt-line')) last.textContent += v;
    else write(v, 'echo');
    transcript = transcript.replace(/\n$/, '') + v + '\n';
    form.hidden = true;
    status.textContent = '실행 중';
    worker.postMessage({ type: 'input', value: v });
  });
  // 거북이·게임 그림이 나오는 코드는 PC에서 코드 아래에 그림(왼쪽)과 실행 결과·입력 칸(오른쪽)을 나란히 보여 줌
  const GFX_RE = /^\s*(import|from)\s+[^\n#]*\b(turtle|game)\b/m;
  const layout = () => host.classList.toggle('has-gfx', GFX_RE.test(ta.value));
  ta.addEventListener('input', layout);
  layout();
  runBtn.addEventListener('click', run);
  stopBtn.addEventListener('click', () => stop(true));

  return {
    get code() { return ta.value; },
    set code(v) { ta.value = v; paintHl(); layout(); },
    get output() { return transcript; },
    run,
    stop,
  };
}

// 채점기: 화면 없이 숨은 입력을 넣어 실행하고 결과를 모아 줌 (실습 문제 자동 채점용)
// tests: [{ in: ['입력1', ...], out: '기대 출력', used: 입력 횟수 }]
// 돌려주는 값: [{ ok, out, err, used, expected, inputs }]
export function runTests(code, tests, { timeout = 6000 } = {}) {
  // 띄어쓰기 개수·줄 앞뒤 칸·빈 줄은 따지지 않음 (학생이 칸을 조금 다르게 써도 정답)
  const norm = (t) => String(t).replace(/\r/g, '').split('\n').map((l) => l.replace(/[ \t\u3000]+/g, ' ').trim()).filter((l) => l).join('\n');
  return new Promise((resolve) => {
    const worker = new Worker(new URL('./py-worker.js?v=50', import.meta.url));
    const results = [];
    let i = -1, out = '', err = '', used = 0, timer = null, extra = false;
    const finish = () => { clearTimeout(timer); worker.terminate(); resolve(results); };
    const record = (errText) => {
      const t = tests[i];
      let got = norm(out);
      const gl = got.split('\n');
      const shown = gl.length > 40 ? gl.slice(0, 40).join('\n') + `\n… (${gl.length - 40}줄 더)` : got;
      const ok = !errText && !extra && got === norm(t.out) && (t.used == null || used === t.used);
      results.push({ ok, out: shown, err: errText || (extra ? '입력을 기다리는데 더 넣을 값이 없어요. 반복이 끝나지 않는 건 아닌지 확인해 보세요.' : ''), used, expected: norm(t.out), inputs: t.in || [], needUsed: t.used });
    };
    const next = () => {
      i += 1;
      if (i >= tests.length) { finish(); return; }
      out = ''; err = ''; used = 0; extra = false;
      clearTimeout(timer);
      timer = setTimeout(() => { record('시간이 너무 오래 걸려요. 무한 반복이 아닌지 확인해 보세요.'); for (let k = i + 1; k < tests.length; k++) results.push({ ok: false, out: '', err: '앞 테스트가 끝나지 않아 건너뛰었어요.', used: 0, expected: norm(tests[k].out), inputs: tests[k].in || [] }); finish(); }, timeout);
      worker.postMessage({ type: 'run', code, indexURL: PYODIDE_URL, fresh: true });
    };
    worker.onmessage = (e) => {
      const m = e.data;
      if (m.type === 'out') { out += m.text + '\n'; if (out.length > 20000) { record('출력이 너무 많아요. 무한 반복이 아닌지 확인해 보세요.'); finish(); } }
      else if (m.type === 'err') err += m.text + '\n';
      else if (m.type === 'input') {
        const ins = tests[i].in || [];
        if (used < ins.length) { worker.postMessage({ type: 'input', value: String(ins[used]) }); used += 1; }
        else { extra = true; record(); for (let k = i + 1; k < tests.length; k++) results.push({ ok: false, out: '', err: '앞 테스트가 끝나지 않아 건너뛰었어요.', used: 0, expected: norm(tests[k].out), inputs: tests[k].in || [] }); finish(); }
      } else if (m.type === 'done') { record(); next(); }
      else if (m.type === 'error') { record(m.text); next(); }
    };
    worker.onerror = () => { results.push({ ok: false, out: '', err: '파이썬을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.', expected: '', inputs: [] }); finish(); };
    next();
  });
}
