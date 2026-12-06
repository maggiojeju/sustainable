// 카드 변환기: 실행 결과를 게임 카드 이미지로 바꿉니다.
// CARD|이름|직업|레벨|HP|무기  → 캐릭터 카드
// RESULT|이름|턴|남은 HP        → 엔딩 카드
// 그 밖의 출력                    → 게임 화면 카드 (영수증, 체력바 등)

export function parseCard(text) {
  const lines = String(text || '').split('\n').map((l) => l.trimEnd());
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
  const body = lines.filter((l) => l.trim() !== '').slice(-18);
  return { kind: 'screen', lines: body };
}

const W = 600, H = 820;
const PALETTE = {
  character: ['#1f6f4a', '#46b37a', '#e9f8ef'],
  ending: ['#1d3c78', '#4f86f7', '#eaf1ff'],
  lose: ['#5b2333', '#c44569', '#fdecef'],
  screen: ['#22252d', '#3a3f4b', '#e9edf5'],
};

export function drawCard(canvas, data, { session, author } = {}) {
  canvas.width = W; canvas.height = H;
  const c = canvas.getContext('2d');
  const kind = data.kind === 'ending' && !data.win ? 'lose' : data.kind;
  const [dark, mid, light] = PALETTE[kind];
  // 바탕
  c.fillStyle = dark; roundRect(c, 0, 0, W, H, 36); c.fill();
  c.fillStyle = mid; roundRect(c, 18, 18, W - 36, H - 36, 26); c.fill();
  c.fillStyle = light; roundRect(c, 36, 120, W - 72, H - 220, 18); c.fill();
  c.fillStyle = '#fff';
  c.font = 'bold 26px "Noto Sans KR", sans-serif';
  c.textBaseline = 'middle';
  const tag = { character: 'CHARACTER CARD', ending: 'ENDING', lose: 'GAME OVER', screen: 'GAME SCREEN' }[kind];
  c.fillText(tag, 48, 70);
  c.textAlign = 'right';
  c.font = '20px "Noto Sans KR", sans-serif';
  c.fillText(session ? `${session}차시` : '', W - 48, 70);
  c.textAlign = 'left';

  if (data.kind === 'character') {
    c.fillStyle = dark;
    c.font = 'bold 54px "Noto Sans KR", sans-serif';
    fitText(c, data.name || '이름 없음', 60, 200, W - 120, 54);
    c.font = '28px "Noto Sans KR", sans-serif';
    c.fillText(data.job || '', 60, 258);
    drawHero(c, W / 2, 400, mid);
    const rows = [['레벨', data.level], ['체력', data.hp], ['무기', data.weapon]];
    rows.forEach(([k, v], i) => {
      const y = 540 + i * 50;
      c.fillStyle = mid; roundRect(c, 60, y - 20, 110, 40, 10); c.fill();
      c.fillStyle = '#fff'; c.font = 'bold 22px "Noto Sans KR", sans-serif'; c.fillText(k, 82, y);
      c.fillStyle = dark; c.font = '26px "Noto Sans KR", sans-serif'; fitText(c, String(v || '-'), 190, y, W - 260, 26);
    });
  } else if (data.kind === 'ending') {
    c.fillStyle = dark;
    c.font = 'bold 50px "Noto Sans KR", sans-serif';
    c.textAlign = 'center';
    c.fillText(data.win ? '탈출 성공!' : '다시 도전!', W / 2, 200);
    c.font = '30px "Noto Sans KR", sans-serif';
    fitText(c, data.name || '', W / 2, 260, W - 120, 30, true);
    c.font = '120px sans-serif';
    c.fillText(data.win ? '🏝️' : '💀', W / 2, 410);
    c.font = 'bold 32px "Noto Sans KR", sans-serif';
    c.fillText(`${data.turns || '?'} · ${data.hp || ''}`, W / 2, 560);
    c.font = '22px "Noto Sans KR", sans-serif';
    c.fillText('쓰레기섬 탈출', W / 2, 610);
    c.textAlign = 'left';
  } else {
    c.fillStyle = '#111418'; roundRect(c, 50, 134, W - 100, H - 248, 12); c.fill();
    c.fillStyle = '#7CFC9A';
    c.font = '20px "D2Coding", "Consolas", monospace';
    data.lines.forEach((l, i) => fitText(c, l, 66, 162 + i * 30, W - 132, 20));
  }
  // 아래쪽
  c.fillStyle = '#fff';
  c.font = '20px "Noto Sans KR", sans-serif';
  c.fillText('파이썬 환경 지킴이 · 애월중', 48, H - 56);
  c.textAlign = 'right';
  c.fillText(author || '', W - 48, H - 56);
  c.textAlign = 'left';
  return canvas;
}

function drawHero(c, x, y, color) {
  c.save();
  c.fillStyle = color;
  c.beginPath(); c.arc(x, y - 60, 44, 0, Math.PI * 2); c.fill();
  roundRect(c, x - 55, y - 10, 110, 110, 30); c.fill();
  c.fillStyle = '#fff';
  c.beginPath(); c.arc(x - 15, y - 66, 7, 0, Math.PI * 2); c.arc(x + 15, y - 66, 7, 0, Math.PI * 2); c.fill();
  c.font = '64px sans-serif'; c.textAlign = 'center';
  c.fillText('🥤', x + 92, y + 30);
  c.restore();
}

function fitText(c, text, x, y, maxW, size, center) {
  let s = size;
  const fam = c.font.replace(/^.*?\d+px\s*/, '');
  const weight = c.font.startsWith('bold') ? 'bold ' : '';
  c.font = `${weight}${s}px ${fam}`;
  while (c.measureText(text).width > maxW && s > 10) { s -= 2; c.font = `${weight}${s}px ${fam}`; }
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
