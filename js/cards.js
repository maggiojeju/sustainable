// 카드 변환기: 실행 결과를 게임 카드 이미지로 바꿉니다.
// CARD|이름|직업|레벨|HP|무기  → 캐릭터 카드 (능력치로 등급 N·R·SR·SSR)
// RESULT|이름|랭크·턴|남은 HP   → 엔딩 카드
// 그 밖의 출력                    → 레트로 게임 화면 카드

export function parseCard(text) {
  const lines = String(text || '').replace(/¦/g, '|').split('\n').map((l) => l.trimEnd());
  const card = [...lines].reverse().find((l) => l.startsWith('CARD|'));
  const result = [...lines].reverse().find((l) => l.startsWith('RESULT|'));
  if (result) {
    const [, name, turns, hp] = result.split('|');
    const win = /성공|CLEAR|탈출/.test(text) && !/GAME OVER/.test(text);
    return { kind: 'ending', name, turns, hp, win };
  }
  if (card) {
    const [, name, job, level, hp, weapon] = card.split('|');
    return { kind: 'character', name, job, level, hp, weapon };
  }
  const body = lines.filter((l) => l.trim() !== '').slice(-16);
  return { kind: 'screen', lines: body };
}

const W = 600, H = 840;
const FONT = '"Noto Sans KR", sans-serif';
const num = (s) => { const m = String(s || '').match(/-?\d+/); return m ? Number(m[0]) : 0; };
const RARITY = [
  { key: 'SSR', min: 300, frame: ['#fff3b0', '#f5b301', '#b36b00'], glow: 'rgba(255,200,40,.55)', label: '전설' },
  { key: 'SR', min: 160, frame: ['#f2d4ff', '#a855f7', '#5b1f99'], glow: 'rgba(168,85,247,.5)', label: '영웅' },
  { key: 'R', min: 80, frame: ['#d4ecff', '#3b9cff', '#1b4f9c'], glow: 'rgba(59,156,255,.45)', label: '희귀' },
  { key: 'N', min: -Infinity, frame: ['#f1f1f1', '#9aa3ad', '#59606a'], glow: 'rgba(200,200,200,.3)', label: '일반' },
];

export function drawCard(canvas, data, { session, author } = {}) {
  canvas.width = W; canvas.height = H;
  const c = canvas.getContext('2d');
  c.textBaseline = 'middle';
  if (data.kind === 'character') drawCharacter(c, data);
  else if (data.kind === 'ending') drawEnding(c, data);
  else drawScreen(c, data);
  // 아래쪽 정보
  c.fillStyle = 'rgba(255,255,255,.85)';
  c.font = `16px ${FONT}`; c.textAlign = 'left';
  c.fillText(`파이썬 환경 지킴이 · 애월중${session ? ` · ${session}차시` : ''}`, 44, H - 40);
  c.textAlign = 'right'; c.fillText(author || '', W - 44, H - 40);
  c.textAlign = 'left';
  return canvas;
}

// ---------- 캐릭터 카드 ----------
function drawCharacter(c, d) {
  const lv = num(d.level), hp = num(d.hp);
  const power = lv * 20 + hp;
  const r = RARITY.find((x) => power >= x.min);
  frame(c, r.frame, r.glow);
  // 아트 창
  const ax = 44, ay = 112, aw = W - 88, ah = 330;
  const bg = c.createLinearGradient(0, ay, 0, ay + ah);
  bg.addColorStop(0, '#1b1f4a'); bg.addColorStop(1, '#3a2a6b');
  c.fillStyle = bg; roundRect(c, ax, ay, aw, ah, 14); c.fill();
  c.save(); roundRect(c, ax, ay, aw, ah, 14); c.clip();
  // 빛줄기 + 별
  c.fillStyle = r.glow;
  for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(W / 2, ay + 190); const a = i * Math.PI / 4; c.lineTo(W / 2 + Math.cos(a) * 400, ay + 190 + Math.sin(a) * 400); c.lineTo(W / 2 + Math.cos(a + 0.18) * 400, ay + 190 + Math.sin(a + 0.18) * 400); c.fill(); }
  c.fillStyle = '#fff';
  for (let i = 0; i < 40; i++) { const x = ax + ((i * 137) % aw), y = ay + ((i * 71) % ah); c.fillRect(x, y, i % 3 ? 2 : 3, i % 3 ? 2 : 3); }
  // 바닥 쓰레기섬
  c.fillStyle = '#6b5a45'; c.beginPath(); c.ellipse(W / 2, ay + ah - 20, 190, 34, 0, 0, Math.PI * 2); c.fill();
  c.restore();
  // 픽셀 영웅
  const tint = hueFrom(d.job || d.name || '');
  pixelSprite(c, HERO, W / 2 - 96, ay + 70, 12, {
    K: '#1b1b2f', H: `hsl(${tint},55%,35%)`, S: '#ffd1a8', W: '#ffffff', E: '#1b1b2f', M: '#d1495b',
    C: `hsl(${(tint + 140) % 360},65%,50%)`, D: `hsl(${(tint + 140) % 360},65%,35%)`, B: '#6d4c41', Y: '#ffd23f', P: '#34495e',
  });
  c.font = '70px sans-serif'; c.textAlign = 'center';
  c.fillText(weaponIcon(d.weapon), W / 2 + 140, ay + 210);
  // 등급 배지
  badge(c, W - 98, 84, r);
  // 이름 리본
  ribbon(c, ay + ah + 8, d.name || '이름 없음', d.job || '', r.frame);
  // 능력치
  const sy = 560;
  statBar(c, '레벨', `Lv.${lv || '?'}`, Math.min(1, lv / 10), sy, '#ffd23f');
  statBar(c, '체력', `HP ${hp || '?'}`, Math.min(1, hp / 300), sy + 54, '#3fd06f');
  // 무기
  c.fillStyle = 'rgba(0,0,0,.35)'; roundRect(c, 60, sy + 92, W - 120, 52, 12); c.fill();
  c.fillStyle = r.frame[0]; c.font = `bold 20px ${FONT}`; c.textAlign = 'left'; c.fillText('무기', 80, sy + 118);
  c.fillStyle = '#fff'; c.font = `bold 24px ${FONT}`; fit(c, `${weaponIcon(d.weapon)} ${d.weapon || '-'}`, 150, sy + 118, W - 230, 24);
  c.fillStyle = 'rgba(255,255,255,.7)'; c.font = `15px ${FONT}`; c.textAlign = 'center';
  c.fillText(`전투력 ${power} · ${r.label} 등급`, W / 2, sy + 172);
}

// ---------- 엔딩 카드 ----------
function drawEnding(c, d) {
  const rank = (String(d.turns || '').match(/\b([SABF])\s*랭크|([SABF])랭크/) || [])[1] || (String(d.turns || '').match(/([SABF])랭크/) || [])[1] || (d.win ? 'A' : 'F');
  const r = d.win ? (rank === 'S' ? RARITY[0] : rank === 'A' ? RARITY[1] : RARITY[2]) : { frame: ['#ffd0d6', '#c44569', '#5b2333'], glow: 'rgba(196,69,105,.45)' };
  frame(c, r.frame, r.glow);
  const ax = 44, ay = 112, aw = W - 88, ah = 420;
  const bg = c.createLinearGradient(0, ay, 0, ay + ah);
  if (d.win) { bg.addColorStop(0, '#ffb347'); bg.addColorStop(0.5, '#ff7e5f'); bg.addColorStop(0.51, '#2b7bb9'); bg.addColorStop(1, '#174a75'); }
  else { bg.addColorStop(0, '#2a1b2e'); bg.addColorStop(1, '#120c14'); }
  c.fillStyle = bg; roundRect(c, ax, ay, aw, ah, 14); c.fill();
  c.save(); roundRect(c, ax, ay, aw, ah, 14); c.clip();
  if (d.win) {
    c.fillStyle = '#fff4c2'; c.beginPath(); c.arc(W / 2, ay + 210, 70, Math.PI, 0); c.fill();
    for (let i = 0; i < 70; i++) { c.fillStyle = ['#ef4b4b', '#f2c14e', '#3fd06f', '#5aa9e6', '#e88bd2'][i % 5]; c.fillRect(ax + (i * 83) % aw, ay + (i * 47) % ah, 8, 12); }
    pixelSprite(c, TROPHY, W / 2 - 84, ay + 220, 12, { K: '#3b2a00', Y: '#ffd23f', O: '#f5a400', W: '#fff7cc' });
  } else {
    pixelSprite(c, SKULL, W / 2 - 84, ay + 120, 12, { K: '#000', W: '#e8e8e8', G: '#9a9a9a' });
  }
  c.restore();
  c.textAlign = 'center';
  c.font = `900 56px ${FONT}`; c.lineWidth = 8; c.strokeStyle = '#1b1b2f';
  const title = d.win ? '탈출 성공!' : 'GAME OVER';
  c.strokeText(title, W / 2, ay + 60); c.fillStyle = d.win ? '#ffd23f' : '#ff6b81'; c.fillText(title, W / 2, ay + 60);
  // 랭크 도장
  if (d.win) {
    c.save(); c.translate(W - 120, ay + ah - 70); c.rotate(-0.2);
    c.fillStyle = r.frame[1]; c.beginPath(); c.arc(0, 0, 54, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke();
    c.fillStyle = '#fff'; c.font = `900 60px ${FONT}`; c.fillText(rank, 0, 4);
    c.font = `bold 13px ${FONT}`; c.fillText('RANK', 0, 38); c.restore();
  }
  ribbon(c, ay + ah + 8, d.name || '', '쓰레기섬 탈출', r.frame);
  c.fillStyle = '#fff'; c.font = `bold 26px ${FONT}`; c.textAlign = 'center';
  fit(c, `${d.turns || ''}  ·  ${d.hp || ''}`, W / 2, ay + ah + 136, W - 120, 26, true);
}

// ---------- 게임 화면 카드 ----------
function drawScreen(c, d) {
  frame(c, ['#d9dde5', '#4a5162', '#22252d'], 'rgba(124,252,154,.25)');
  const ax = 44, ay = 100, aw = W - 88, ah = H - 190;
  c.fillStyle = '#0b0f0c'; roundRect(c, ax, ay, aw, ah, 18); c.fill();
  c.save(); roundRect(c, ax, ay, aw, ah, 18); c.clip();
  const glow = c.createRadialGradient(W / 2, ay + ah / 2, 50, W / 2, ay + ah / 2, 420);
  glow.addColorStop(0, 'rgba(60,255,120,.10)'); glow.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = glow; c.fillRect(ax, ay, aw, ah);
  c.fillStyle = '#7CFC9A'; c.shadowColor = '#3cff78'; c.shadowBlur = 8;
  c.font = '20px "D2Coding", "Consolas", monospace'; c.textAlign = 'left';
  d.lines.forEach((l, i) => fit(c, l, ax + 22, ay + 40 + i * 36, aw - 44, 20));
  c.shadowBlur = 0;
  c.fillStyle = 'rgba(0,0,0,.25)';
  for (let y = ay; y < ay + ah; y += 4) c.fillRect(ax, y, aw, 2);
  c.restore();
  c.fillStyle = '#fff'; c.font = `bold 22px ${FONT}`; c.textAlign = 'left'; c.fillText('▶ GAME SCREEN', 50, 60);
  c.fillStyle = '#3cff78'; c.beginPath(); c.arc(W - 64, 60, 8, 0, Math.PI * 2); c.fill();
}

// ---------- 부품 ----------
function frame(c, [light, mid, dark], glow) {
  c.fillStyle = '#0f1021'; c.fillRect(0, 0, W, H);
  const g = c.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, light); g.addColorStop(0.35, mid); g.addColorStop(0.65, dark); g.addColorStop(1, mid);
  c.fillStyle = g; roundRect(c, 6, 6, W - 12, H - 12, 34); c.fill();
  // 홀로그램 줄무늬
  c.save(); roundRect(c, 6, 6, W - 12, H - 12, 34); c.clip();
  c.fillStyle = 'rgba(255,255,255,.12)';
  for (let i = -H; i < W; i += 70) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 30, 0); c.lineTo(i + 30 + H, H); c.lineTo(i + H, H); c.fill(); }
  c.restore();
  const inner = c.createLinearGradient(0, 0, 0, H);
  inner.addColorStop(0, '#1a1c3a'); inner.addColorStop(1, '#0d0e22');
  c.fillStyle = inner; roundRect(c, 24, 24, W - 48, H - 48, 24); c.fill();
  c.shadowColor = glow; c.shadowBlur = 30;
  c.strokeStyle = light; c.lineWidth = 3; roundRect(c, 24, 24, W - 48, H - 48, 24); c.stroke();
  c.shadowBlur = 0;
  c.fillStyle = light; c.font = `900 22px ${FONT}`; c.textAlign = 'left';
  c.fillText('쓰레기섬 탈출', 50, 70);
}
function badge(c, x, y, r) {
  c.save(); c.translate(x, y);
  c.fillStyle = r.frame[1]; c.strokeStyle = r.frame[0]; c.lineWidth = 3;
  c.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; c.lineTo(Math.cos(a) * 40, Math.sin(a) * 40); } c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#fff'; c.font = `900 ${r.key.length > 2 ? 24 : 30}px ${FONT}`; c.textAlign = 'center'; c.fillText(r.key, 0, 2);
  c.restore();
}
function ribbon(c, y, name, sub, [light, mid, dark]) {
  const g = c.createLinearGradient(0, y, 0, y + 90);
  g.addColorStop(0, mid); g.addColorStop(1, dark);
  c.fillStyle = g;
  c.beginPath(); c.moveTo(30, y); c.lineTo(W - 30, y); c.lineTo(W - 50, y + 45); c.lineTo(W - 30, y + 90); c.lineTo(30, y + 90); c.lineTo(50, y + 45); c.closePath(); c.fill();
  c.strokeStyle = light; c.lineWidth = 2; c.stroke();
  c.fillStyle = '#fff'; c.textAlign = 'center';
  c.font = `900 38px ${FONT}`; fit(c, name, W / 2, y + 34, W - 160, 38, true);
  c.fillStyle = light; c.font = `bold 18px ${FONT}`; fit(c, sub, W / 2, y + 70, W - 160, 18, true);
}
function statBar(c, label, value, ratio, y, color) {
  c.fillStyle = 'rgba(255,255,255,.85)'; c.font = `bold 20px ${FONT}`; c.textAlign = 'left'; c.fillText(label, 64, y);
  c.fillStyle = 'rgba(255,255,255,.15)'; roundRect(c, 130, y - 13, 300, 26, 13); c.fill();
  c.fillStyle = color; roundRect(c, 130, y - 13, Math.max(26, 300 * ratio), 26, 13); c.fill();
  c.fillStyle = 'rgba(255,255,255,.35)'; roundRect(c, 136, y - 10, Math.max(14, 300 * ratio - 12), 8, 4); c.fill();
  c.fillStyle = '#fff'; c.font = `bold 22px ${FONT}`; c.textAlign = 'right'; fit(c, value, W - 64, y, 100, 22);
  c.textAlign = 'left';
}
function weaponIcon(w = '') {
  const map = [[/텀블러|컵|병/, '🥤'], [/가방|백|봉투/, '👜'], [/빗자루|청소/, '🧹'], [/집게/, '🥢'], [/칼|검|소드/, '🗡️'], [/방패/, '🛡️'], [/활/, '🏹'], [/망치/, '🔨'], [/장갑/, '🧤'], [/물/, '💧'], [/불/, '🔥']];
  const hit = map.find(([re]) => re.test(w));
  return hit ? hit[1] : '✨';
}
function hueFrom(s) { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; }

// 16칸 픽셀 그림 (글자 하나 = 한 칸, . = 빈칸)
const HERO = [
  '.....KKKKKK.....',
  '....KHHHHHHK....',
  '...KHHHHHHHHK...',
  '...KHSSSSSSHK...',
  '...KSWESSWESK...',
  '...KSSSSSSSSK...',
  '....KSSMMSSK....',
  '.....KKKKKK.....',
  '....KCCCCCCK....',
  '...KCCYCCYCCK...',
  '..KSKCCCCCCKSK..',
  '..KSKDBBBBDKSK..',
  '....KCCCCCCK....',
  '....KPPKKPPK....',
  '....KPPK.KPPK...',
  '....KKKK.KKKK...',
];
const TROPHY = [
  '..KKKKKKKKKKKK..',
  '.KYYYYYYYYYYWYK.',
  'KYKYYYYYYYYYWKYK',
  'KYKYYYYYYYYYYKYK',
  '.KYKYYYYYYYYKYK.',
  '..KKOYYYYYYOKK..',
  '....KOYYYYOK....',
  '.....KOYYOK.....',
  '......KYYK......',
  '......KYYK......',
  '.....KOOOOK.....',
  '....KYYYYYYK....',
  '....KKKKKKKK....',
];
const SKULL = [
  '....KKKKKKKK....',
  '..KKWWWWWWWWKK..',
  '.KWWWWWWWWWWWWK.',
  'KWWWWWWWWWWWWWWK',
  'KWWKKKWWWWKKKWWK',
  'KWWKKKWWWWKKKWWK',
  'KWWKKKWWWWKKKWWK',
  'KWWWWWWKKWWWWWWK',
  '.KWWWWKKKKWWWWK.',
  '..KWWWWWWWWWWK..',
  '..KWKWKWKWKWKK..',
  '...KGKGKGKGKK...',
  '....KKKKKKKK....',
];
function pixelSprite(c, rows, x, y, size, colors) {
  rows.forEach((row, j) => [...row].forEach((ch, i) => {
    if (ch === '.' || !colors[ch]) return;
    c.fillStyle = colors[ch]; c.fillRect(x + i * size, y + j * size, size, size);
  }));
}

function fit(c, text, x, y, maxW, size, center) {
  text = String(text ?? '');
  const m = c.font.match(/^(.*?)(\d+)px\s*(.*)$/);
  const pre = m ? m[1] : '', fam = m ? m[3] : FONT;
  let s = size;
  c.font = `${pre}${s}px ${fam}`;
  while (c.measureText(text).width > maxW && s > 10) { s -= 1; c.font = `${pre}${s}px ${fam}`; }
  if (center) c.textAlign = 'center';
  c.fillText(text, x, y);
}

function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

export function downloadCanvas(canvas, filename) {
  const a = document.createElement('a');
  a.href = canvas.toDataURL('image/png');
  a.download = filename;
  a.click();
}
