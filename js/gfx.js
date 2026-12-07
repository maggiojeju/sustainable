// 파이썬 turtle·game 모듈이 보낸 명령을 캔버스에 그리는 쪽
const W = 560, H = 400;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const frame = () => new Promise((r) => requestAnimationFrame(r));

export function createGfx(host) {
  const canvas = document.createElement('canvas');
  canvas.width = W * 2; canvas.height = H * 2;
  canvas.className = 'gfx';
  host.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);
  // 그려진 그림을 보관하는 층 (거북이 커서는 매 프레임 위에 그림)
  const layer = document.createElement('canvas');
  layer.width = W * 2; layer.height = H * 2;
  const lx = layer.getContext('2d');
  lx.scale(2, 2);

  let mode = null; // 'turtle' | 'game'
  let bg = '#ffffff';
  let tur = { x: 0, y: 0, h: 0, show: true, c: 'black' };
  let fast = false;
  const g = { title: '', name: '', max: 100, hp: 100, shownHp: 100, my: 3, myMax: 3, say: '', sayUntil: 0, fx: null, fxStart: 0, dead: false, over: null };

  const X = (x) => W / 2 + x;
  const Y = (y) => H / 2 - y;

  function reset() {
    mode = null; bg = '#ffffff'; fast = false;
    tur = { x: 0, y: 0, h: 0, show: true, c: 'black' };
    Object.assign(g, { title: '', name: '', max: 100, hp: 100, shownHp: 100, my: 3, myMax: 3, say: '', sayUntil: 0, fx: null, dead: false, over: null, look: '', theme: '', hero: '' });
    lx.clearRect(0, 0, W, H);
    ctx.clearRect(0, 0, W, H);
    host.hidden = true;
  }

  // ---------- turtle ----------
  function paintTurtle(extra) {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.drawImage(layer, 0, 0, W, H);
    if (extra) extra(ctx);
    if (tur.show) {
      ctx.save();
      ctx.translate(X(tur.x), Y(tur.y));
      ctx.rotate(-tur.h * Math.PI / 180);
      ctx.fillStyle = '#2fb36b'; ctx.strokeStyle = '#185c37'; ctx.lineWidth = 1.2;
      // 거북이: 등껍질 + 머리 + 발
      ctx.beginPath(); ctx.ellipse(0, 0, 9, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(11, 0, 3.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      [[5, 7], [5, -7], [-5, 7], [-5, -7]].forEach(([a, b]) => { ctx.beginPath(); ctx.arc(a, b, 2.5, 0, Math.PI * 2); ctx.fill(); });
      ctx.restore();
    }
  }
  function lineOn(c, a, col, w) {
    c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round';
    c.beginPath(); c.moveTo(X(a[0]), Y(a[1])); c.lineTo(X(a[2]), Y(a[3])); c.stroke();
  }
  async function animate(a, sp, draw) {
    const len = Math.hypot(a[2] - a[0], a[3] - a[1]);
    const pxPerMs = sp === 0 || fast ? Infinity : [0, 0.08, 0.15, 0.22, 0.3, 0.4, 0.5, 0.65, 0.8, 1.0, 1.4][Math.max(1, Math.min(10, Math.round(sp)))] || 0.5;
    const dur = len / pxPerMs;
    if (dur > 16) {
      const t0 = performance.now();
      for (;;) {
        const t = Math.min(1, (performance.now() - t0) / dur);
        const p = [a[0], a[1], a[0] + (a[2] - a[0]) * t, a[1] + (a[3] - a[1]) * t];
        tur.x = p[2]; tur.y = p[3];
        paintTurtle(draw ? (c) => draw(c, p) : null);
        if (t >= 1) break;
        await frame();
      }
    }
  }

  async function turtleOp(op) {
    if (mode !== 'turtle') { mode = 'turtle'; host.hidden = false; }
    if (op.o === 'line') {
      await animate(op.a, op.sp, (c, p) => lineOn(c, p, op.c, op.w));
      lineOn(lx, op.a, op.c, op.w);
      tur.x = op.a[2]; tur.y = op.a[3];
    } else if (op.o === 'move') {
      await animate(op.a, op.sp);
      tur.x = op.a[2]; tur.y = op.a[3];
    } else if (op.o === 'tur') {
      tur = { x: op.x, y: op.y, h: op.h, show: op.show, c: op.c };
    } else if (op.o === 'fill') {
      lx.fillStyle = op.c; lx.beginPath();
      op.pts.forEach(([x, y], i) => (i ? lx.lineTo(X(x), Y(y)) : lx.moveTo(X(x), Y(y))));
      lx.closePath(); lx.fill();
      if (op.pc) { lx.strokeStyle = op.pc; lx.lineWidth = op.w; lx.stroke(); }
    } else if (op.o === 'dot') {
      lx.fillStyle = op.c; lx.beginPath(); lx.arc(X(op.x), Y(op.y), op.r, 0, Math.PI * 2); lx.fill();
    } else if (op.o === 'text') {
      lx.fillStyle = op.c; lx.font = `${op.size * 1.3}px 'Noto Sans KR', sans-serif`;
      lx.textAlign = op.align === 'center' ? 'center' : op.align === 'right' ? 'right' : 'left';
      lx.fillText(op.t, X(op.x), Y(op.y));
    } else if (op.o === 'bg') {
      bg = op.c;
    } else if (op.o === 'clear') {
      lx.clearRect(0, 0, W, H);
    }
    paintTurtle();
  }

  // ---------- game ----------
  function drawBackground(c, t) {
    const P = THEMES[g.theme] || THEMES['바다'];
    const sky = c.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, P[0]); sky.addColorStop(0.55, P[1]); sky.addColorStop(0.56, P[2]); sky.addColorStop(1, P[3]);
    c.fillStyle = sky; c.fillRect(0, 0, W, H);
    // 파도
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2;
    for (let row = 0; row < 4; row++) {
      c.beginPath();
      for (let x = 0; x <= W; x += 8) c.lineTo(x, 236 + row * 40 + Math.sin(x / 30 + t / 500 + row) * 3);
      c.stroke();
    }
    // 쓰레기섬
    if (P[5]) { c.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 24; i++) { c.fillRect((i * 97) % W, (i * 53) % 150, 2, 2); } }
    c.fillStyle = P[4];
    c.beginPath(); c.ellipse(W / 2, 300, 230, 46, 0, 0, Math.PI * 2); c.fill();
    const junk = [[-170, 290, '#e0563f'], [-120, 305, '#f2c14e'], [-60, 285, '#5aa9e6'], [20, 308, '#ffffff'], [90, 288, '#7bd389'], [150, 300, '#e88bd2'], [-20, 296, '#c4c4c4'], [180, 284, '#f29e4c']];
    junk.forEach(([dx, y, col], i) => { c.save(); c.translate(W / 2 + dx, y); c.rotate(i); c.fillStyle = col; c.fillRect(-9, -5, 18, 10); c.restore(); });
  }

  function drawMonster(c, t, name, alpha) {
    c.save();
    c.globalAlpha = alpha;
    const bob = Math.sin(t / 400) * 5;
    c.translate(W / 2, 205 + bob);
    const eye = (x, y, angry = true) => {
      c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, y, 9, 10, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#222'; c.beginPath(); c.arc(x + 2, y + 2, 4.5, 0, Math.PI * 2); c.fill();
      if (angry) { c.strokeStyle = '#222'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 11, y - 16 + (x < 0 ? -4 : 4)); c.lineTo(x + 11, y - 16 + (x < 0 ? 4 : -4)); c.stroke(); }
    };
    if (g.look) {
      // 학생이 고른 이모지 몬스터
      c.font = "150px 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(g.look, 0, 0); c.textBaseline = 'alphabetic';
    } else if (name.includes('페트')) {
      // 페트병 드래곤: 날개 + 병 몸통 + 빨간 뚜껑 머리
      c.fillStyle = 'rgba(120,200,255,.85)';
      c.beginPath(); c.moveTo(-40, -30); c.lineTo(-115, -80 + Math.sin(t / 150) * 10); c.lineTo(-95, -20); c.lineTo(-120, 0); c.lineTo(-40, 10); c.fill();
      c.beginPath(); c.moveTo(40, -30); c.lineTo(115, -80 + Math.sin(t / 150) * 10); c.lineTo(95, -20); c.lineTo(120, 0); c.lineTo(40, 10); c.fill();
      c.fillStyle = 'rgba(170,225,255,.95)'; c.strokeStyle = '#3b8cc4'; c.lineWidth = 3;
      roundRect(c, -48, -70, 96, 150, 30); c.fill(); c.stroke();
      c.fillStyle = '#2f7d4f'; c.fillRect(-48, 0, 96, 30);
      c.fillStyle = '#fff'; c.font = "bold 18px 'Noto Sans KR', sans-serif"; c.textAlign = 'center'; c.fillText('PET', 0, 22);
      c.fillStyle = '#d93a2b'; roundRect(c, -24, -100, 48, 34, 8); c.fill();
      eye(-20, -38); eye(20, -38);
      c.fillStyle = '#222'; c.beginPath(); c.moveTo(-18, -14); c.lineTo(18, -14); c.lineTo(0, -4); c.fill();
      // 불꽃 숨결
      if (Math.sin(t / 300) > 0.6) { c.fillStyle = 'rgba(255,140,0,.85)'; c.beginPath(); c.moveTo(-14, -10); c.lineTo(-95, 10); c.lineTo(-80, 30); c.fill(); c.fillStyle = 'rgba(255,220,0,.9)'; c.beginPath(); c.moveTo(-14, -10); c.lineTo(-70, 8); c.lineTo(-62, 20); c.fill(); }
    } else if (name.includes('캔')) {
      c.fillStyle = '#b8c0c8'; c.strokeStyle = '#6b7680'; c.lineWidth = 3;
      roundRect(c, -50, -70, 100, 140, 14); c.fill(); c.stroke();
      c.fillStyle = '#e04848'; c.fillRect(-50, -20, 100, 46);
      c.fillStyle = '#fff'; c.font = "bold 16px 'Noto Sans KR', sans-serif"; c.textAlign = 'center'; c.fillText('COLA', 0, 9);
      c.strokeStyle = '#6b7680'; c.lineWidth = 4; c.beginPath(); c.ellipse(0, -80, 14, 7, 0, 0, Math.PI * 2); c.stroke();
      eye(-20, -45); eye(20, -45);
      c.fillStyle = '#fff'; for (let i = -3; i < 3; i++) { c.beginPath(); c.moveTo(i * 8, 40); c.lineTo(i * 8 + 8, 40); c.lineTo(i * 8 + 4, 50); c.fill(); }
      c.strokeStyle = '#222'; c.lineWidth = 3; c.beginPath(); c.moveTo(-26, 40); c.lineTo(26, 40); c.stroke();
    } else if (name.includes('비닐')) {
      c.fillStyle = 'rgba(255,255,255,.85)'; c.strokeStyle = 'rgba(150,170,190,.9)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(-60, 70);
      c.lineTo(-60, -20); c.quadraticCurveTo(-60, -90, 0, -90); c.quadraticCurveTo(60, -90, 60, -20); c.lineTo(60, 70);
      for (let i = 0; i < 6; i++) c.quadraticCurveTo(60 - i * 20 - 10, 90 + Math.sin(t / 200 + i) * 8, 60 - (i + 1) * 20, 70);
      c.fill(); c.stroke();
      // 손잡이
      c.beginPath(); c.ellipse(-30, -95, 14, 18, 0, 0, Math.PI * 2); c.ellipse(30, -95, 14, 18, 0, 0, Math.PI * 2); c.stroke();
      c.fillStyle = '#333'; c.beginPath(); c.ellipse(-20, -30, 8, 12, 0, 0, Math.PI * 2); c.ellipse(20, -30, 8, 12, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(0, 5, 12, 16, 0, 0, Math.PI * 2); c.fill();
    } else {
      c.fillStyle = '#6d6a5f'; c.strokeStyle = '#3f3d36'; c.lineWidth = 3;
      c.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; const r = 70 + (i % 2 ? 12 : -4) + Math.sin(t / 300 + i) * 3; c.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.85); } c.closePath(); c.fill(); c.stroke();
      [['#e0563f', -30, 20], ['#f2c14e', 30, 25], ['#5aa9e6', 0, 45]].forEach(([col, x, y]) => { c.fillStyle = col; c.fillRect(x - 10, y - 6, 20, 12); });
      eye(-22, -15); eye(22, -15);
    }
    c.restore();
  }

  function drawHud(c, t) {
    // 몬스터 이름 + 체력바
    c.fillStyle = 'rgba(0,0,0,.55)'; roundRect(c, 20, 14, W - 40, 44, 10); c.fill();
    c.fillStyle = '#fff'; c.font = "bold 15px 'Noto Sans KR', sans-serif"; c.textAlign = 'left';
    c.fillText(g.name || '???', 32, 33);
    const ratio = Math.max(0, g.shownHp) / (g.max || 1);
    c.fillStyle = '#333'; roundRect(c, 32, 40, W - 64, 10, 5); c.fill();
    c.fillStyle = ratio > 0.5 ? '#3fd06f' : ratio > 0.25 ? '#f2c14e' : '#ef4b4b';
    roundRect(c, 32, 40, (W - 64) * ratio, 10, 5); c.fill();
    c.textAlign = 'right'; c.fillText(`${Math.max(0, Math.round(g.shownHp))} / ${g.max}`, W - 32, 33);
    if (g.title) { c.textAlign = 'center'; c.fillStyle = 'rgba(255,255,255,.9)'; c.font = "bold 13px 'Noto Sans KR', sans-serif"; c.fillText(g.title, W / 2, 76); }
    // 내 하트
    c.textAlign = 'left'; c.font = "22px 'Noto Sans KR', sans-serif";
    let hearts = '';
    for (let i = 0; i < Math.max(g.myMax, g.my); i++) hearts += i < g.my ? '❤️' : '🤍';
    c.fillStyle = 'rgba(0,0,0,.45)'; roundRect(c, 14, H - 46, Math.max(80, hearts.length * 14 + 50), 34, 10); c.fill();
    c.fillStyle = '#fff'; c.font = "bold 13px 'Noto Sans KR', sans-serif"; c.fillText(g.hero ? '' : '나', 24, H - 24); if (g.hero) { c.font = "20px sans-serif"; c.fillText(g.hero, 18, H - 21); }
    c.font = "20px sans-serif"; c.fillText(hearts, 44, H - 21);
    // 말풍선
    if (g.say && t < g.sayUntil) {
      c.font = "bold 15px 'Noto Sans KR', sans-serif";
      const lines = wrapText(c, g.say, 200);
      const bw = 224, bh = lines.length * 20 + 16, bx = W - bw - 16, by = 92;
      c.fillStyle = '#fff'; c.strokeStyle = '#333'; c.lineWidth = 2; roundRect(c, bx, by, bw, bh, 12); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(bx + 30, by + bh); c.lineTo(bx + 10, by + bh + 18); c.lineTo(bx + 50, by + bh); c.fill();
      c.fillStyle = '#222'; c.textAlign = 'left';
      lines.forEach((ln, i) => c.fillText(ln, bx + 12, by + 24 + i * 20));
    }
  }

  function paintGame(t) {
    const fx = g.fx;
    const e = fx ? (t - g.fxStart) : 0;
    ctx.save();
    if (fx && (fx.kind === 'hit' || fx.kind === 'critical') && e < 400) ctx.translate(Math.sin(e / 20) * (fx.kind === 'critical' ? 10 : 5), 0);
    if (fx && fx.kind === 'hurt' && e < 400) ctx.translate(Math.sin(e / 15) * 8, Math.cos(e / 15) * 4);
    drawBackground(ctx, t);
    const alpha = g.dead ? Math.max(0, 1 - (t - g.fxStart) / 900) : 1;
    if (g.name) drawMonster(ctx, t, g.name, alpha);
    ctx.restore();
    drawHud(ctx, t);
    if (fx && e < 1100) {
      const k = fx.kind;
      ctx.textAlign = 'center';
      if (k === 'hit' || k === 'critical') {
        if (e < 150) { ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(0, 0, W, H); }
        ctx.fillStyle = k === 'critical' ? '#ffd23f' : '#fff'; ctx.strokeStyle = '#a3261b'; ctx.lineWidth = 5;
        ctx.font = `900 ${k === 'critical' ? 44 : 34}px 'Noto Sans KR', sans-serif`;
        const y = 170 - e / 25;
        const txt = (k === 'critical' ? 'CRITICAL! ' : '') + (fx.amount != null ? `-${fx.amount}` : 'HIT!');
        ctx.strokeText(txt, W / 2, y); ctx.fillText(txt, W / 2, y);
      } else if (k === 'miss') {
        ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.font = "900 34px 'Noto Sans KR', sans-serif"; ctx.fillText('MISS', W / 2 + 60, 160 - e / 30);
      } else if (k === 'hurt') {
        ctx.fillStyle = `rgba(220,30,30,${Math.max(0, 0.45 - e / 1500)})`; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#fff'; ctx.strokeStyle = '#a3261b'; ctx.lineWidth = 4; ctx.font = "900 30px 'Noto Sans KR', sans-serif";
        const txt = fx.amount != null ? `내 HP -${fx.amount}` : '으악!'; ctx.strokeText(txt, 110, H - 70 - e / 30); ctx.fillText(txt, 110, H - 70 - e / 30);
      } else if (k === 'heal') {
        ctx.fillStyle = `rgba(60,220,120,${Math.max(0, 0.35 - e / 2000)})`; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#3fd06f'; ctx.font = "900 30px 'Noto Sans KR', sans-serif"; ctx.fillText(fx.amount != null ? `+${fx.amount}` : '회복!', 100, H - 70 - e / 30);
      }
    }
    if (g.over) {
      const e2 = t - g.over.t;
      if (g.over.kind === 'win') {
        for (let i = 0; i < 60; i++) {
          const x = (i * 97 + e2 * (0.05 + (i % 5) * 0.01)) % W, y = ((i * 53) + e2 * (0.12 + (i % 7) * 0.02)) % H;
          ctx.fillStyle = ['#ef4b4b', '#f2c14e', '#3fd06f', '#5aa9e6', '#e88bd2'][i % 5]; ctx.fillRect(x, y, 7, 11);
        }
        banner('탈출 성공!', '#ffd23f');
      } else {
        ctx.fillStyle = `rgba(0,0,0,${Math.min(0.7, e2 / 1200)})`; ctx.fillRect(0, 0, W, H);
        banner('GAME OVER', '#ef4b4b');
      }
    }
  }
  function banner(txt, col) {
    ctx.textAlign = 'center'; ctx.font = "900 52px 'Noto Sans KR', sans-serif";
    ctx.lineWidth = 7; ctx.strokeStyle = '#222'; ctx.strokeText(txt, W / 2, H / 2 + 10);
    ctx.fillStyle = col; ctx.fillText(txt, W / 2, H / 2 + 10);
  }

  let loop = null;
  function ensureLoop() {
    if (loop) return;
    const tick = (t) => {
      if (mode !== 'game') { loop = null; return; }
      g.shownHp += (g.hp - g.shownHp) * 0.15;
      paintGame(t);
      loop = requestAnimationFrame(tick);
    };
    loop = requestAnimationFrame(tick);
  }

  async function gameOp(op) {
    if (mode !== 'game') { mode = 'game'; host.hidden = false; ensureLoop(); }
    const now = performance.now();
    if (op.o === 'g_start') { g.title = op.title; }
    else if (op.o === 'g_monster') { g.name = op.name; g.look = op.look ? String(op.look).slice(0, 8) : ''; g.max = Number(op.hp) || 100; g.hp = g.shownHp = g.max; g.dead = false; g.over = null; await sleep(fast ? 0 : 500); }
    else if (op.o === 'g_bosshp') { g.hp = Math.max(0, Number(op.hp) || 0); if (g.hp > g.max) g.max = g.hp; await sleep(fast ? 0 : 350); }
    else if (op.o === 'g_myhp') { g.my = Math.max(0, Number(op.hp) || 0); if (op.max != null) g.myMax = Number(op.max); else if (g.my > g.myMax) g.myMax = g.my; }
    else if (op.o === 'g_theme') { g.theme = op.name; }
    else if (op.o === 'g_hero') { g.hero = String(op.look || '').slice(0, 8); }
    else if (op.o === 'g_say') { g.say = op.text; g.sayUntil = now + 2600; await sleep(fast ? 0 : 500); }
    else if (op.o === 'g_effect') {
      if (op.kind === 'win') { g.dead = true; g.fxStart = now; g.over = { kind: 'win', t: now }; g.hp = 0; }
      else if (op.kind === 'lose') { g.over = { kind: 'lose', t: now }; g.my = 0; }
      else { g.fx = { kind: op.kind, amount: op.amount }; g.fxStart = now; }
      await sleep(fast ? 0 : 700);
    }
  }

  async function handle(op) {
    if (op.o === 'wait') { if (!fast) await sleep(Math.min(op.ms, 5000)); return; }
    if (op.o.startsWith('g_')) return gameOp(op);
    return turtleOp(op);
  }

  return { reset, handle, setFast: (v) => { fast = v; }, get active() { return mode !== null; } };
}

// 배경 테마: 하늘 위, 하늘 아래, 바다 위, 바다 아래, 섬 색, 별
const THEMES = {
  '바다': ['#7ec8f2', '#c9ecff', '#3a8fc4', '#1d5f8f', '#8c7b62'],
  '밤': ['#0b1030', '#2a2f6a', '#15325a', '#071a30', '#4a4238', true],
  '노을': ['#ff9a5a', '#ffd3a0', '#c0587a', '#5a2a5a', '#7a5a48'],
  '용암': ['#3a0a0a', '#a8321e', '#ff6a1a', '#8a1a00', '#2a2420'],
  '얼음': ['#d8f2ff', '#ffffff', '#9fd8f0', '#5aa8d0', '#e8f4fa'],
  '숲': ['#9ad97a', '#e2f7c8', '#3f8f4a', '#1f5a2a', '#6b4f2a'],
  '우주': ['#000000', '#1a0a3a', '#2a1a5a', '#0a0420', '#555566', true],
};
function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function wrapText(c, text, maxW) {
  const out = [];
  let line = '';
  for (const ch of text) {
    if (c.measureText(line + ch).width > maxW) { out.push(line); line = ch; } else line += ch;
  }
  if (line) out.push(line);
  return out.slice(0, 4);
}
