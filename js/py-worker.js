// 브라우저 안에서 파이썬을 실행하는 작업자(Web Worker)
// 무한 반복이 생겨도 화면이 멈추지 않도록 별도 스레드에서 돌립니다.
let pyodideReady = null;
let pendingInput = null;

function boot(indexURL) {
  if (!pyodideReady) {
    importScripts(indexURL + 'pyodide.js');
    const libs = ['turtle', 'game'].map((n) => fetch(new URL(`./py/${n}.py?v=43`, self.location)).then((r) => r.text()));
    pyodideReady = loadPyodide({ indexURL }).then(async (py) => {
      const [turtleSrc, gameSrc] = await Promise.all(libs);
      py.registerJsModule('_gfx', { send: (j) => postMessage({ type: 'gfx', op: JSON.parse(j) }) });
      py.FS.writeFile('/home/pyodide/turtle.py', turtleSrc);
      py.FS.writeFile('/home/pyodide/game.py', gameSrc);
      py.setStdout({ batched: (s) => postMessage({ type: 'out', text: s }) });
      py.setStderr({ batched: (s) => postMessage({ type: 'err', text: s }) });
      py.globals.set('__inp__', (prompt) => {
        postMessage({ type: 'input', prompt: prompt === undefined ? '' : String(prompt) });
        return new Promise((resolve) => { pendingInput = resolve; });
      });
      return py;
    });
  }
  return pyodideReady;
}

// input(...) 을 (await __inp__(...)) 로 바꿔서, 입력을 기다리는 동안 화면이 멈추지 않게 합니다.
// 문자열과 주석 안의 input( 은 건드리지 않습니다.
function transform(code) {
  let out = '';
  let i = 0;
  const n = code.length;
  const isWord = (c) => /[\w.]/.test(c || '');
  while (i < n) {
    const c = code[i];
    if (c === '#') { const j = code.indexOf('\n', i); const end = j < 0 ? n : j; out += code.slice(i, end); i = end; continue; }
    if (c === '"' || c === "'") { const end = skipString(code, i); out += code.slice(i, end); i = end; continue; }
    if (code.startsWith('input', i) && !isWord(code[i - 1])) {
      let j = i + 5;
      while (code[j] === ' ') j++;
      if (code[j] === '(') {
        const close = matchParen(code, j);
        if (close > 0) {
          const inner = transform(code.slice(j + 1, close));
          out += '(await __inp__(' + inner + '))';
          i = close + 1;
          continue;
        }
      }
    }
    out += c; i++;
  }
  return out;
}

function skipString(code, i) {
  const q = code[i];
  const triple = code.startsWith(q + q + q, i);
  const delim = triple ? q + q + q : q;
  let j = i + delim.length;
  while (j < code.length) {
    if (code[j] === '\\') { j += 2; continue; }
    if (code.startsWith(delim, j)) return j + delim.length;
    if (!triple && code[j] === '\n') return j;
    j++;
  }
  return code.length;
}

function matchParen(code, open) {
  let depth = 0;
  for (let j = open; j < code.length; j++) {
    const c = code[j];
    if (c === '"' || c === "'") { j = skipString(code, j) - 1; continue; }
    if (c === '(') depth++;
    else if (c === ')') { depth--; if (depth === 0) return j; }
  }
  return -1;
}

self.onmessage = async (e) => {
  const msg = e.data;
  if (msg.type === 'input') {
    if (pendingInput) { const r = pendingInput; pendingInput = null; r(msg.value); }
    return;
  }
  if (msg.type === 'run') {
    try {
      const py = await boot(msg.indexURL);
      postMessage({ type: 'ready' });
      if (msg.fresh) {
        // 채점용: 앞에서 실행한 변수가 남지 않게 새 이름공간에서 실행
        const ns = py.runPython('dict()');
        ns.set('__inp__', py.globals.get('__inp__'));
        ns.set('__name__', '__main__');
        await py.runPythonAsync(transform(msg.code), { globals: ns });
        ns.destroy();
      } else await py.runPythonAsync(transform(msg.code));
      postMessage({ type: 'done' });
    } catch (err) {
      postMessage({ type: 'error', text: friendly(String(err && err.message ? err.message : err)) });
    }
  }
};

function friendly(msg) {
  const lines = msg.trim().split('\n');
  const last = lines[lines.length - 1] || msg;
  const tips = [
    [/ValueError: invalid literal for int\(\)/, '숫자로 바꿀 수 없는 글자를 int()에 넣었어요.'],
    [/NameError: name '(.+)' is not defined/, '아직 만들지 않은 변수 이름을 썼어요. 철자를 확인해 보세요.'],
    [/IndentationError/, '들여쓰기(칸 띄우기)가 맞지 않아요.'],
    [/SyntaxError/, '문법 오류예요. 따옴표, 괄호, 콜론(:)을 확인해 보세요.'],
    [/TypeError: can only concatenate str/, '글자(str)와 숫자를 +로 이으려고 했어요. 자료형을 맞춰 보세요.'],
    [/ZeroDivisionError/, '0으로 나눌 수는 없어요.'],
  ];
  let tip = '';
  for (const [re, t] of tips) if (re.test(msg)) { tip = '\n💡 ' + t; break; }
  // 내부 변환 코드가 오류 메시지에 보이지 않도록 정리
  return last.replace(/\(await __inp__\(/g, 'input(') + tip;
}
