// 참여도 점수 (대시보드 '참여도 순위'와 5교시 시상 화면이 함께 씀)
// 정답보다 참여에 점수를 더 줌. state: progress, responses, cards, games, facts, rumors, votes, ratings, students 목록
export const COLS = [['quiz', '퀴즈'], ['right', '정답'], ['poll', '투표'], ['think', '생각'], ['debug', '버그'], ['mission', '미션'], ['challenge', '도전'], ['practice', '실습'], ['card', '카드'], ['game', '게임'], ['research', '조사'], ['review', '리뷰'], ['cheer', '응원']];
export const RULE = '퀴즈 응답 1 · 정답 +1 · 투표 1 · 생각·워드클라우드 2 · 버그 잡기 3 · 미션 클리어 5 · 도전 3 · 실습 제출 1 + 정답 +1 · 카드 2(차시당 1장) · 게임 출시 5 · 조사(루머·사실·렌즈·검색) 3 · 게임 리뷰 2(5개까지) · 하트·별점 1(10점까지)';

export function participation(state) {
  const uidNum = new Map();
  [...state.progress, ...state.responses, ...state.cards, ...state.facts, ...state.rumors].forEach((r) => { if (r.uid && r.num) uidNum.set(r.uid, Number(r.num)); });
  state.games.forEach((g) => g.uid && g.num && uidNum.set(g.uid, Number(g.num)));
  const S = new Map();
  const get = (num) => {
    num = Number(num);
    if (!S.has(num)) S.set(num, { num, nick: '', quiz: 0, right: 0, poll: 0, think: 0, debug: 0, mission: 0, challenge: 0, practice: 0, practiceOk: 0, card: 0, game: 0, research: 0, review: 0, cheer: 0 });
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
    const pr = Object.values(p.practice || {});
    r.practice += pr.length;
    r.practiceOk += pr.filter((x) => x && x.ok).length;
    r.research += Object.values(p.search || {}).filter(Boolean).length ? 1 : 0;
  });
  state.responses.filter((x) => x.num).forEach((x) => {
    if (x.nick) { const r = get(x.num); r.nick = r.nick || x.nick; }
    if (x.poll) get(x.num).poll += 1;
    else if (x.key === 'wc') get(x.num).think += 1;
    else if (x.key === 'lens' || x.key === 'rumorpic') get(x.num).research += 1;
    else if (String(x.key || '').startsWith('rv_') && x.text) get(x.num).review += 1;
  });
  const cardSess = new Map();
  state.cards.filter((c) => c.num).forEach((c) => { const k = `${c.num}`; if (!cardSess.has(k)) cardSess.set(k, new Set()); cardSess.get(k).add(c.session); });
  cardSess.forEach((set, k) => { get(k).card = set.size; });
  state.games.filter((g) => g.num).forEach((g) => { get(g.num).game += 1; });
  [...state.facts, ...state.rumors].filter((f) => f.num).forEach((f) => { get(f.num).research += 1; });
  state.votes.forEach((v) => { const n = uidNum.get(v.uid); if (n) get(n).cheer += 1; });
  state.ratings.forEach((v) => { const n = uidNum.get(v.rater); if (n) get(n).cheer += 1; });
  (state.students || []).forEach((x) => { if (x.num) { const r = get(x.num); r.nick = r.nick || x.nick || ''; } });
  const rows = [...S.values()].map((r) => ({ ...r,
    score: r.quiz + r.right + r.poll + r.think * 2 + r.debug * 3 + r.mission * 5 + r.challenge * 3 + r.practice + r.practiceOk + r.card * 2 + r.game * 5 + r.research * 3 + Math.min(5, r.review) * 2 + Math.min(10, r.cheer) }));
  rows.sort((a, b) => b.score - a.score || a.num - b.num);
  return rows;
}
