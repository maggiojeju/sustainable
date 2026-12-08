// 수업 내용: 차시별 퀴즈, 이야기, 미션 코드
// 퀴즈의 일화와 환경 사실은 출처를 확인한 것만 넣었습니다. (README의 출처 목록 참고)

export const SITE = {
  title: '파이썬 환경 지킴이',
  shortLink: '숏.한국/인공지능/애월중',
  learnx: 'https://www.learnx.kr/',
  codeython: 'https://www.missioncy.co.kr/',
  preSurvey: 'https://newsac.kosac.re.kr/public/survey',
  teacherIntro: '안녕하세요! 이번 수업을 함께할 강사 윤들, 정현주입니다.\n이틀 동안 파이썬으로 쓰레기섬 탈출 게임을 만들어 봐요.',
};

export const DAYS = [
  { day: 1, label: '1일차', sessions: [1, 2, 3, 4, 5] },
  { day: 2, label: '2일차', sessions: [6, 7, 8, 9, 10] },
];

// stage: warm(시작 퀴즈) · mid(실습 중간 퀴즈) · exit(마무리 퀴즈)
export const SESSIONS = {
  1: {
    title: '오리엔테이션',
    goal: '수업 소개, 사전설문, LearnX 로그인',
    orientation: true,
  },
  2: {
    title: '프로그래밍의 세계로',
    goal: '기본 출력문과 변수',
    learnx: '출력 → 변수와 대입연산자 → 변수와 문자 함께 출력 → 도전',
    think: '바이브 코딩(말로 설명하면 AI가 코드를 짜 주는 방식)이 흔해진 지금, 프로그래밍 언어를 배우는 의미는 뭘까?',
    watch: { title: 'AI 시대, 컴퓨터를 공부하는 학생은 무엇을 배워야 할까? (서울대 이재욱 교수, SNU Catch)', url: 'https://www.youtube.com/watch?v=i0NcKL1JLfg', note: '관심 있는 사람은 쉬는 시간에 보세요! 약 20분' },
    game: null,
    quizzes: [
      { stage: 'warm', q: '파이썬(Python)이라는 이름은 어디서 왔을까?', choices: ['비단뱀', '영국 코미디 프로그램', '그리스 신화 속 괴물', '만든 사람의 반려동물'], answer: 1,
        explain: '만든 사람 귀도 반 로섬이 영국 코미디 "몬티 파이선의 비행 서커스" 대본을 읽던 중이라, 짧고 조금 신비로운 이름으로 골랐대요. (Python 공식 FAQ)' },
      { stage: 'warm', q: '파이썬은 언제 만들기 시작했을까?', choices: ['1969년 달 착륙 해', '1989년 크리스마스 휴가', '2007년 아이폰이 나온 해', '2016년 알파고 대국 해'], answer: 1,
        explain: '귀도 반 로섬이 1989년 크리스마스 휴가 때 "시간이 남아서" 만들기 시작했고, 1991년 2월에 공개했어요. 기존 언어 ABC의 불편한 점을 고칠 수 없어서 새로 만든 거예요.' },
      { stage: 'mid', q: '실행 결과는?', code: 'a = 5\na = 1\nprint(a)', choices: ['5', '1', '6', '오류'], answer: 1,
        explain: '변수는 상자! 새 값을 넣으면 예전 값은 사라져요. 게임에서 레벨업할 때 level = 2 로 바꾸는 것과 같아요.' },
      { stage: 'mid', q: '아이폰 앱을 만들 때 주로 쓰는 언어는?', choices: ['Swift', 'SQL', 'R', 'Scratch'], answer: 0,
        explain: '언어마다 잘하는 분야가 달라요. 파이썬은 AI·데이터, JavaScript는 웹페이지, Kotlin은 안드로이드 앱, C#은 Unity 게임, SQL은 데이터베이스에 많이 쓰여요.' },
      { stage: 'exit', q: '실행 결과는?', code: 'name = "펭수"\nprint(f"안녕 {name}!")', choices: ['안녕 {name}!', '안녕 펭수!', '안녕 name!', '오류'], answer: 1,
        explain: 'f-string 안의 { } 자리에 변수 값이 들어가요.' },
      // 변수 이름 규칙 (12-06 추가, 기존 퀴즈 번호가 밀리지 않게 맨 뒤에 붙임)
      { stage: 'mid', q: '변수 이름으로 쓸 수 없는 것은?', choices: ['my_score', 'score2', '2score', '_hp'], answer: 2,
        explain: '변수 이름은 숫자로 시작할 수 없어요! 영어·한글·숫자·밑줄(_)을 쓸 수 있지만 첫 글자는 숫자가 아니어야 해요. score2 는 OK, 2score 는 오류.' },
      { stage: 'mid', q: '변수 이름으로 쓸 수 있는 것은?', choices: ['my score', 'hp-max', 'for', '점수'], answer: 3,
        explain: '파이썬 3은 한글 변수 이름도 돼요(그래도 보통 영어로 써요). 띄어쓰기는 안 되고(my_score 처럼 밑줄로), - 는 빼기로 읽혀서 안 되고, for 처럼 파이썬이 이미 쓰는 단어(예약어)도 안 돼요.' },
      { stage: 'mid', q: '변수 이름으로 쓸 수 없는 것은?', choices: ['True', 'true', 'TRUE', 'is_true'], answer: 0,
        explain: 'True 는 파이썬 예약어라서 변수 이름이 될 수 없어요. 파이썬은 대소문자를 구별해서 true, TRUE 는 True 와 다른 이름이라 쓸 수 있어요. (if, for, while, and, or 도 예약어)' },
    ],
    mission: {
      title: '내 캐릭터 상태창 만들기',
      story: '쓰레기섬에 떨어진 나. 살아남으려면 먼저 내 캐릭터부터 만들어야 한다!',
      todo: ["빨간 ___ 두 곳에 내 캐릭터 이름과 무기를 써요.", "노란 줄 자리에 직업, HP, 무기를 보여 주는 print 줄을 1개 이상 써요.", "▶ 실행 → 맨 아래 CARD| 줄이 나오면 [카드로 만들기]!"],
      starter: `name = "___"          # ✏️ 내 캐릭터 이름
job = "분리수거 마스터"   # ✏️ 직업도 바꿔 보세요
level = 1
hp = 100
weapon = "___"        # ✏️ 내 무기 (예: 찌그러진 텀블러)
print("+----------------------------+")
print(f"|  {name}  Lv.{level}")
# ✏️ 여기에 직업, HP, 무기를 출력하는 print 줄을 써 보세요

print("+----------------------------+")
level = 2
print(f"띠링! 레벨업! 이제 Lv.{level}")
print(f"CARD|{name}|{job}|Lv.{level}|HP {hp}|{weapon}")`,
      check: { out: ['CARD\\|', 'HP'], outNot: ['___'], codeMin: { 'print': 6 } },
      hints: ['"___" 를 지우고 내 이름과 무기를 따옴표 안에 써요.', 'print(f"|  직업 : {job}") 처럼 써 보세요.', '실행 결과 맨 아래 CARD| 줄이 나오면 [카드로 만들기]를 눌러요!'],
    },
  },
  3: {
    title: '연산으로 키우는 코딩 감각',
    goal: '산술 연산과 계산 결과 출력',
    learnx: '덧셈 · 뺄셈 · 곱셈 · 나눗셈 · 제곱 · 몫 · 나머지 → 도전 → 파이그래머',
    think: '생활 속에서 나머지(%)로 풀 수 있는 문제를 하나 찾아 식으로 써 보자!',
    game: '파이그래머 보드블록 게임',
    quizzes: [
      { stage: 'warm', q: '2014년 싸이 "강남스타일"이 유튜브 조회수 카운터의 최대값을 넘었어요. 그 숫자는 약 얼마?', choices: ['약 2억', '약 21억', '약 210억', '약 2,100억'], answer: 1,
        explain: '2,147,483,647! 카운터가 담을 수 있는 숫자 크기를 넘어서 유튜브가 "업그레이드해야 한다"고 발표했어요. 숫자를 담는 칸에도 크기가 있답니다. (CBS News)' },
      { stage: 'mid', q: 'print(7 // 2) 의 결과는?', choices: ['3.5', '3', '1', '14'], answer: 1, explain: '// 는 몫! 7을 2로 나누면 몫이 3이에요.' },
      { stage: 'mid', q: 'print(7 % 2) 의 결과는?', choices: ['3', '1', '0', '3.5'], answer: 1, explain: '% 는 나머지! 7 = 2×3 + 1 이니까 1이에요.' },
      { stage: 'mid', q: 'print(2 ** 3) 의 결과는?', choices: ['6', '5', '8', '9'], answer: 2, explain: '** 는 거듭제곱! 2×2×2 = 8' },
      { stage: 'exit', q: '어떤 수가 짝수인지 알아낼 때 가장 쓸모 있는 연산은?', choices: ['%', '**', '+', '//'], answer: 0,
        explain: '수 % 2 가 0이면 짝수! 나머지는 짝·홀 판별, 시계(60분 → 1시간), 차례 돌리기(1, 2, 3, 1, 2, 3…)에 많이 쓰여요.' },
    ],
    mission: {
      title: '매점 영수증 + 데미지 계산기',
      story: '전투 전 매점 쇼핑! 진짜 영수증처럼 출력하고, 보스를 몇 번 때려야 하는지 계산하기',
      todo: ["total = ___ 에 합계를 구하는 식을 써요. (컵라면 2개 + 콜라 + 젤리)", "거스름돈을 1000원 지폐 몇 장과 동전으로 나눠요. 몫 // 과 나머지 %", "보스를 다 때리고 남는 HP를 계산해요."],
      starter: `ramen = 1500
cola = 2000
jelly = 1200
total = ___                 # ✏️ 컵라면 2개 + 콜라 + 젤리
change = 10000 - total
print("====== 애월중 매점 영수증 ======")
print(f"컵라면 x2      {ramen * 2}원")
print(f"콜라 x1        {cola}원")
print(f"젤리 x1        {jelly}원")
print("------------------------------")
print(f"합계           {total}원")
print(f"거스름돈       {change}원")
print(f" = 1000원 {___}장 + 동전 {___}원")   # ✏️ 몫과 나머지!

attack = 27
damage = attack * 2 - 4
boss_hp = 320
print(f"텀블러 공격! {damage} 데미지!")
print(f"{boss_hp // damage}번 때려도 보스 HP가 {___} 남는다")   # ✏️ 남는 HP는?`,
      check: { out: ['합계\\s+6200원', '1000원 3장', '동전 800원', 'HP가 20'], outNot: [] },
      hints: ['total = ramen * 2 + cola + jelly', '1000원 몇 장? change // 1000, 남는 동전은 change % 1000', '보스 남은 HP는 boss_hp % damage'],
    },
  },
  4: {
    title: '입력으로 소통하는 코드',
    goal: '자료형, 입력받아 저장하기, 자료형 변환',
    learnx: '자료형 → 입력 방법 → 자료형 변환(int, float, str) → 도전',
    think: '파이썬은 왜 입력값을 모두 문자열로 받을까?',
    game: null,
    quizzes: [
      { stage: 'warm', q: '파이썬 3에서 input()이 무엇이든 "문자열"로 받는 이유는?', choices: ['예전 파이썬 2의 input()은 입력한 글자를 코드로 실행해 버려서, 일단 글자로 받도록 바꿨다', '컴퓨터는 원래 숫자를 못 읽어서', '키보드에 숫자 키가 없던 시절의 흔적이라서', '그냥 우연이다'], answer: 0,
        explain: '파이썬 2의 input()은 입력을 코드처럼 실행했어요. 위험하고 헷갈려서, 파이썬 3에서는 "전부 글자로 받고, 숫자가 필요하면 int()로 바꿔라"로 정했어요. (PEP 3111)' },
      { stage: 'mid', q: '1996년 유럽의 아리안 5 로켓이 발사 약 37초 만에 폭발한 원인은?', choices: ['64비트 실수를 16비트 정수로 바꾸다 숫자가 넘쳐서', '연료가 부족해서', '새와 부딪혀서', '번개를 맞아서'], answer: 0,
        explain: '값이 너무 커서 16비트 정수 칸에 들어가지 못했어요. 자료형 변환을 대충 하면 로켓도 떨어집니다. (아리안 5 조사 보고서)' },
      { stage: 'mid', q: '실행 결과는?', code: 'print("3" + "2")', choices: ['5', '32', '오류', '"3""2"'], answer: 1, explain: '문자열끼리 + 는 이어 붙이기! 숫자로 더하려면 int("3") + int("2")' },
      { stage: 'mid', q: 'int("사랑") 을 실행하면?', choices: ['0', '사랑', '오류', '2'], answer: 2, explain: '숫자로 바꿀 수 없는 글자라서 ValueError 오류가 나요.' },
      { stage: 'exit', q: 'power = input() 에 20을 입력했어요. print(power * 2) 의 결과는?', choices: ['40', '2020', '오류', '22'], answer: 1,
        explain: '"20"은 글자라서 * 2 하면 두 번 이어 붙여요. 오늘 미션의 그 버그!' },
    ],
    mission: {
      title: '캐릭터 생성기 + "공격력 2020" 버그 잡기',
      story: '친구가 이름과 공격력을 입력하면 캐릭터가 태어난다. 그런데… 레벨업을 했더니 공격력이 이상하다?!',
      todo: ["그대로 ▶ 실행하고 공격력에 20을 넣어 보세요. 레벨업 공격력이 이상하죠?", "input()으로 받은 값을 숫자로 바꿔서 버그를 고쳐요.", "다시 실행해서 20을 넣었을 때 40이 나오면 성공!"],
      starter: `name = input("캐릭터 이름: ")
power = input("공격력 (1~50): ")
print(f"{name} 탄생! 공격력 {power}")
print(f"레벨업! 공격력이 {power * 2}이(가) 되었다")
# ✏️ 공격력 20을 넣었는데 2020이 나온다면? 위쪽 코드에서 버그를 고쳐 보세요!
print(f"CARD|{name}|신입 용사|Lv.2|HP 100|공격력 {power * 2}")`,
      check: { code: ['int\\('], out: ['CARD\\|'] },
      hints: ['먼저 그대로 실행해서 20을 넣어 보세요. 무슨 일이 생기나요?', 'input()은 무조건 글자(str)로 받아요.', 'power = int(input("공격력 (1~50): "))'],
    },
  },
  5: {
    title: '나도 이제 진짜 논리왕',
    goal: '관계 연산과 논리 연산',
    learnx: '관계 연산(> < >= <= == !=) → 논리 연산(and, or) → 관계&논리 → 웹앱 파이그래머 카드 퀴즈',
    think: '자료형은 왜 나눠야 했을까?',
    game: null,   // 12-06: 종이 파이그래머 대신 웹앱 '파이그래머 카드 퀴즈'(PYGRAMMAR)
    quizzes: [
      { stage: 'warm', q: '컴퓨터는 결국 모든 것을 무엇으로 저장할까?', choices: ['0과 1', '가와 나', '빨강과 파랑', '낮과 밤'], answer: 0, explain: '0과 1, 거짓과 참! 오늘 배우는 True/False가 컴퓨터 생각의 가장 작은 단위예요.' },
      { stage: 'mid', q: 'print(3 > 3) 의 결과는?', choices: ['True', 'False', '3', '오류'], answer: 1, explain: '3은 3보다 크지 않아요. 같거나 크면 >= 를 써요.' },
      { stage: 'mid', q: 'print(bool(-10)) 의 결과는?', choices: ['True', 'False', '-10', '오류'], answer: 0, explain: '0만 False! 음수도 0이 아니니까 True예요.' },
      { stage: 'mid', q: 'print(bool("")) 의 결과는?', choices: ['True', 'False', '""', '오류'], answer: 1, explain: '빈 문자열은 "없음"이라서 False예요.' },
      { stage: 'exit', q: '라벨을 뗐고(True) 찌그러뜨리지는 않았어요(False). label and crushed 는?', choices: ['True', 'False'], answer: 1, explain: 'and는 둘 다 True여야 True! 페트라곤의 약점 공격은 실패…' },
      // 이상·초과·이하·미만 (12-06 추가, 맨 뒤에 붙임)
      { stage: 'mid', q: '"14세 이상 관람가"를 파이썬으로 쓰면?', choices: ['age > 14', 'age >= 14', 'age < 14', 'age <= 14'], answer: 1,
        explain: '이상은 그 수를 포함해요. 14세도 볼 수 있으니까 >= ! 이상 >=, 초과 >, 이하 <=, 미만 <' },
      { stage: 'mid', q: '"60점 미만이면 재시험"을 파이썬으로 쓰면?', choices: ['score < 60', 'score <= 60', 'score > 60', 'score >= 60'], answer: 0,
        explain: '미만은 그 수를 포함하지 않아요. 60점은 통과, 59점부터 재시험이니까 < !' },
      { stage: 'mid', q: '"키 130cm 초과만 탑승 가능"을 파이썬으로 쓰면?', choices: ['height >= 130', 'height <= 130', 'height > 130', 'height < 130'], answer: 2,
        explain: '초과는 그 수를 포함하지 않아요. 딱 130cm는 탈 수 없으니까 > !' },
      { stage: 'mid', q: '"종량제 봉투에 5kg 이하만 담기"를 파이썬으로 쓰면?', choices: ['weight < 5', 'weight > 5', 'weight >= 5', 'weight <= 5'], answer: 3,
        explain: '이하는 그 수를 포함해요. 딱 5kg도 괜찮으니까 <= !' },
      { stage: 'mid', q: 'x = 10 일 때 결과가 False 인 것은?', choices: ['x >= 10', 'x <= 10', 'x > 10', 'x == 10'], answer: 2,
        explain: '10은 10보다 크지 않아요(초과 X). 하지만 10 이상(>=)도, 10 이하(<=)도 맞아요. = 가 붙으면 그 수를 포함!' },
    ],
    mission: {
      title: '몬스터 약점 스캐너',
      story: '쓰레기 몬스터 "페트라곤"의 약점 찾기! 스캐너는 True / False 로만 대답한다.',
      todo: ["첫 번째 ___ 에 and 또는 or를 넣어요. (라벨도 뜯고 찌그러뜨려야 성공)", "두 번째 ___ 에 비교 연산자를 넣어요. (50 이상이면 한 방)", "y/n과 숫자를 여러 가지로 넣어 True/False를 확인해요."],
      starter: `monster = "페트라곤"
label = input("라벨을 뜯었나? (y/n): ") == "y"
crushed = input("찌그러뜨렸나? (y/n): ") == "y"
print(f"{monster} 약점 공격 성공: {label ___ crushed}")   # ✏️ and? or?
power = int(input("내 공격력: "))
print(f"한 방에 쓰러뜨릴 수 있나? {power ___ 50}")        # ✏️ 비교 연산자를 넣어요`,
      check: { code: ['\\band\\b|\\bor\\b', '>=|<=|>|<|=='], codeNot: ['___'], out: ['True|False'] },
      hints: ['둘 다 해야 성공이면 and, 하나만 해도 되면 or', '공격력이 50 이상이면? power >= 50'],
    },
  },
  6: {
    title: '어제 돌아보기 · 블록 코딩의 뿌리',
    period: '1교시',
    goal: '어제 배운 것 떠올리기, 거북이 LOGO에서 스크래치·엔트리까지, 미로로 알고리즘 맛보기',
    steps: [['warm', '어제 돌아보기'], ['history', '블록 코딩의 뿌리'], ['turtle', '터틀 아카데미'], ['translate', '컴퓨터 말로 번역'], ['maze', '블로클리 미로'], ['think', '생각 나누기']],
    wordcloud: { key: 'wc', q: '어제 배운 것, 생각나는 대로 다 적어 보세요!', hint: '단어나 짧은 말을 쉼표(,) 또는 엔터로 나눠서 여러 개! 예) print, 변수, f-string, 나머지, 아리안 5, 파이그래머' },
    think: 'LOGO 거북이에게는 영어로 명령했어요. 한국어로 명령하는 프로그래밍 언어가 있다면 더 쉬울까? 그런데 왜 대부분의 언어는 영어 단어를 쓸까?',
    game: null,
    quizzes: [
      { stage: 'history', q: 'LOGO에서 명령을 받아 선을 그리던 주인공은?', choices: ['거북이', '고양이', '토끼', '로봇 강아지'], answer: 0,
        explain: 'LOGO의 거북이(turtle)는 처음엔 바닥을 기어 다니며 펜으로 선을 긋는 진짜 로봇이었어요. 나중에 화면 속 거북이가 됐고, 파이썬의 turtle 모듈도 여기서 이름을 따왔어요. 어제 5교시에 쓴 그 거북이!' },
      { stage: 'history', q: '레고 마인드스톰(1998)의 이름은 어디서 왔을까?', choices: ['LOGO를 만든 시모어 페퍼트의 책 「Mindstorms」', '폭풍을 부르는 마법 블록', '덴마크의 옛 전설', '레고 사장의 별명'], answer: 0,
        explain: 'LOGO를 만든 시모어 페퍼트가 1980년에 쓴 책 「마인드스톰」에서 따왔어요. 스크래치를 만든 MIT 미디어랩의 미첼 레스닉도 페퍼트와 함께 연구했어요. LOGO → 마인드스톰 → 스크래치 → 엔트리로 이어지는 한 가족!' },
      { stage: 'translate', q: 'CPU(컴퓨터의 두뇌)가 직접 알아듣는 말은?', choices: ['0과 1로 된 기계어', '파이썬', '영어', '한국어'], answer: 0,
        explain: '파이썬도 영어도 CPU는 못 알아들어요. 파이썬 코드는 먼저 바이트코드로 바뀌고, 파이썬 프로그램(가상 기계)이 그걸 기계어로 실행해요. 프로그래밍 언어는 사람과 컴퓨터 사이의 "중간 언어"예요.' },
    ],
  },
  7: {
    title: '반복의 힘으로 코드 레벨업',
    period: '2교시',
    steps: [['warm', '시작 퀴즈'], ['practice', '웹앱 실습'], ['mid', '중간 퀴즈'], ['mission', '미션'], ['codeython', '코드이썬'], ['think', '생각해 보기'], ['exit', '마무리 퀴즈']],
    codeython: { stages: '1-1 · 1-2 · 2-1 · 2-3', tips: ['1-2: 같은 움직임이 몇 번 되풀이되는지 세어 보세요. 그 묶음을 for i in range(몇 번): 안에 넣어요.', '2-1: for i in range(10): 안에서 print(i) 를 하면 0부터 9까지! 출력한 뒤 목표 지점까지 가는 것도 잊지 마세요.', '2-3: HP가 100이 될 때까지 응급치료제를 쓰려면? while getHp() < 100: 안에 use("응급치료제")', '난이도 UP 2-1: 7부터 20까지 출력하려면 range(7, 21) — 끝 숫자는 포함되지 않아요!'] },
    goal: 'for문과 while문으로 반복 처리',
    learnx: 'for문 → 반복 끝난 다음 이어서 하기 → while문 → 미션 코드이썬',
    think: '반복문은 왜 for와 while 두 가지나 있을까?',
    game: null,
    quizzes: [
      { stage: 'warm', q: '애플의 옛 본사(1997~2017) 주소는?', choices: ['1 Infinite Loop (무한 반복 1번지)', '1 Hacker Way', '1600 Amphitheatre Parkway', '1 Microsoft Way'], answer: 0,
        explain: '"무한 반복 1번지"라니, 개발자다운 주소죠. 1 Hacker Way는 메타, 1600 Amphitheatre Parkway는 구글 본사 주소예요.' },
      { stage: 'mid', q: 'for i in range(5): print(i) 에서 마지막으로 출력되는 숫자는?', choices: ['5', '4', '6', '0'], answer: 1, explain: 'range(5)는 0, 1, 2, 3, 4. 5개지만 0부터 시작해요.' },
      { stage: 'mid', q: 'while True: print("사랑해!") 를 실행하면?', choices: ['한 번 출력', '5번 출력', '멈출 때까지 계속 출력', '오류'], answer: 2,
        explain: '조건이 늘 True라 끝나지 않아요. 웹앱 실행기에서는 [■ 멈추기]로 세울 수 있어요.' },
      { stage: 'exit', q: '"보스 HP가 0보다 큰 동안 계속 공격"에 더 어울리는 반복문은?', choices: ['for', 'while'], answer: 1, explain: '횟수가 정해져 있으면 for, 조건이 참인 동안이면 while!' },
    ],
    mission: {
      title: '로딩바 + 보스 체력바',
      story: '게임 로딩 화면과, 엔터를 칠 때마다 줄어드는 보스 체력바 만들기. 실행하면 아래에 진짜 게임 화면이 나타난다!',
      todo: ["range(___) 에 로딩바 칸 수를 넣어요.", "boss_hp = ___ 에 HP가 줄어드는 식을 써요.", "▶ 실행 → 엔터를 눌러 공격하면 아래 게임 화면의 체력바가 줄어요!"],
      starter: `import game
for i in range(___):            # ✏️ 로딩바 10칸
    print("게임 로딩 중 " + "■" * (i + 1) + "□" * (9 - i))

boss_hp = 10
game.monster("페트라곤", boss_hp)
while boss_hp > 0:
    print("페트라곤 HP " + "█" * boss_hp + "░" * (10 - boss_hp))
    input("엔터를 눌러 공격!")
    boss_hp = ___            # ✏️ 한 번 때릴 때마다 HP가 줄어야 해요
    game.effect("hit", 2)
    game.boss_hp(boss_hp)
game.effect("win")
print("페트라곤을 쓰러뜨렸다!")`,
      check: { code: ['for ', 'while '], codeNot: ['___'], out: ['쓰러뜨렸다'] },
      hints: ['로딩바는 10칸: range(10)', 'boss_hp = boss_hp - 2', 'game.으로 시작하는 줄은 웹앱 게임 화면을 그리는 명령이에요.', '무한 반복이 되면 [■ 멈추기]!'],
      levelUp: { title: '🐢 거북이로 그리기', desc: 'for 반복으로 정다각형, 꽃, 별을 그려요. 숫자를 바꿔서 나만의 그림을 만들어 보세요!', code: `import turtle
t = turtle.Turtle()
t.speed(8)

# 1) 정다각형: sides 를 3, 4, 6, 8 로 바꿔 보세요
sides = 6                    # ✏️ 숫자를 바꿔 보세요
t.color("green", "lightgreen")
t.begin_fill()
for i in range(sides):
    t.forward(70)
    t.left(360 / sides)
t.end_fill()

# 2) 반복 속의 반복: 사각형을 30도씩 돌려 꽃 만들기
t.penup()
t.goto(-150, -40)
t.pendown()
t.color("purple")
for j in range(12):
    for i in range(4):
        t.forward(50)
        t.left(90)
    t.left(30)

# 3) 별: 144도씩 꺾으면 별이 돼요
t.penup()
t.goto(90, 60)
t.pendown()
t.color("orange", "gold")
t.begin_fill()
for i in range(5):
    t.forward(100)
    t.right(144)
t.end_fill()
t.hideturtle()
print("거북이 그림 완성!")` },
    },
  },
  8: {
    title: '생각하는 코드, 조건문 완전 정복',
    period: '3교시',
    steps: [['warm', '시작 퀴즈'], ['practice', '웹앱 실습'], ['mid', '중간 퀴즈'], ['mission', '미션'], ['codeython', '코드이썬'], ['anatomy', '완성작 해부하기'], ['think', '생각해 보기'], ['exit', '마무리 퀴즈']],
    codeython: { stages: '2-2 (레벨 1~3) · 2-3', tips: ['2-2 레벨1: 15번 반복하면서 앞으로 가고, 만약 앞에 폭탄이 있으면 점프! for 안에 if checkFront() == "폭탄": jump()', '2-2 레벨2: 벽을 만나면 어느 쪽으로 돌아야 할까? if checkFront() == "벽": turnRight()', '2-2 레벨3: 폭탄이면 옆으로 돌아서 피하고(turnRight → go → turnLeft), 아니면(else) 그냥 go()', '들여쓰기 두 단계! for 안에 if, if 안에 명령. 엔트리에서 "반복하기" 블록 안에 "만일" 블록을 끼운 것과 똑같아요.'] },
    goal: '선택 구조와 중첩 제어 구조',
    learnx: 'if → if-else → if-elif-else → 중첩 → break → 미션 코드이썬',
    think: 'if만 여러 개 나열하는 것과 if-elif-else, 그리고 중첩은 어떻게 다를까?',
    game: null,
    quizzes: [
      { stage: 'warm', q: '1947년 하버드의 Mark II 컴퓨터 작업 일지에 "버그가 발견된 첫 실제 사례"로 붙여진 것은?', choices: ['개미', '나방', '거미', '바퀴벌레'], answer: 1,
        explain: '진짜 나방이었어요! 다만 "버그"라는 말은 에디슨 시절부터 이미 쓰였대요. 유명한 이야기도 확인해 보면 더 재밌죠. (스미스소니언)' },
      { stage: 'mid', q: '등교까지 7분 남았어요. 출력은?', code: 'a = 7\nif a > 10:\n    print("샤워")\nelif a > 5:\n    print("머리 감기")\nelse:\n    print("바로 출발")', choices: ['샤워', '머리 감기', '바로 출발', '머리 감기, 바로 출발'], answer: 1, explain: '위에서부터 처음 맞는 조건 하나만 실행돼요.' },
      { stage: 'mid', q: 'elif를 if로 바꾸면? 출력은?', code: 'a = 7\nif a > 5:\n    print("A")\nif a > 1:\n    print("B")', choices: ['A만', 'B만', 'A와 B 둘 다', '아무것도 안 나옴'], answer: 2, explain: 'if를 나열하면 조건마다 따로 검사해서 둘 다 실행돼요. 그래서 elif가 필요해요!' },
      { stage: 'exit', q: 'break 의 역할은?', choices: ['반복을 즉시 끝낸다', '프로그램을 지운다', '한 줄 띄운다', '반복을 처음부터 다시 한다'], answer: 0, explain: '해양 청소 로봇이 쓰레기통이 꽉 차면 break로 멈췄죠!' },
    ],
    mission: {
      title: '퀴즈 배틀: 정답이 곧 공격이다',
      story: '페트라곤이 분리배출 문제로 공격해 온다. 정답이면 반사, 틀리면 내 HP가 깎인다!',
      todo: ["elif ___ 에 틀린 답일 때의 조건을 써요.", "마지막 ___ 를 \"나머지 모든 경우\"로 바꿔요.", "1, 2, 3, 엉뚱한 글자를 넣어 세 가지 결과를 모두 확인해요."],
      starter: `import game
my_hp = 3
boss_hp = 60
game.monster("페트라곤", boss_hp)
game.my_hp(my_hp)
game.say("치킨 뼈는 어디에 버릴까?")
answer = input("페트라곤의 공격! 치킨 뼈는? (1 음식물 / 2 종량제 봉투 / 3 플라스틱): ")
if answer == "2":
    boss_hp = boss_hp - 30
    game.effect("hit", 30)
    game.boss_hp(boss_hp)
    print("반사 성공! 페트라곤에게 30 데미지")
elif ___:                 # ✏️ 틀린 답일 때
    my_hp = my_hp - 1
    game.effect("hurt", 1)
    game.my_hp(my_hp)
    print(f"으악! 뼈는 음식물도 플라스틱도 아니다. 남은 HP {my_hp}")
___:                      # ✏️ 나머지 모든 경우
    game.effect("miss")
    print("버튼을 잘못 눌렀다! 턴을 넘긴다")`,
      check: { code: ['\\bif\\b', '\\belif\\b', '\\belse\\b'], codeNot: ['___'], out: ['데미지|HP|턴'] },
      hints: ['틀린 답은 두 개: answer == "1" or answer == "3"', '나머지 모든 경우는 else:', '1, 2, 3, 엉뚱한 글자를 차례로 넣어 실행해 보세요.'],
      levelUp: { title: '🔥 랜덤 문제 + 콤보 + 크리티컬', desc: 'random으로 매번 다른 문제가 나오고, 연속으로 맞히면 데미지가 커져요. 문제를 우리 조 것으로 바꿔 보세요!', code: `import game, random
my_hp = 3
boss_hp = 100
combo = 0
game.monster("캔고블린", boss_hp)
game.my_hp(my_hp)
for turn in range(6):
    q = random.randint(1, 3)          # ✏️ 문제를 우리 조 것으로 바꿔 보세요
    if q == 1:
        answer = input("영수증은? (1 종이류 / 2 종량제 봉투): ")
        right = "2"
    elif q == 2:
        answer = input("귤껍질은? (1 음식물 / 2 종량제 봉투): ")
        right = "1"
    else:
        answer = input("우유팩은? (1 종이팩 따로 / 2 일반 종이와 함께): ")
        right = "1"
    if answer == right:
        combo = combo + 1
        damage = random.randint(10, 20) + combo * 5     # 콤보가 쌓일수록 세져요
        if random.randint(1, 5) == 1:                   # 5번에 1번 크리티컬
            damage = damage * 2
            game.effect("critical", damage)
        else:
            game.effect("hit", damage)
        boss_hp = boss_hp - damage
        game.boss_hp(boss_hp)
        print(f"{combo}콤보! {damage} 데미지")
    else:
        combo = 0
        my_hp = my_hp - 1
        game.effect("hurt", 1)
        game.my_hp(my_hp)
        print("틀렸다! 콤보가 끊겼다")
    if boss_hp <= 0 or my_hp <= 0:
        break
if boss_hp <= 0:
    game.effect("win")
    print("캔고블린 격파!")
else:
    game.effect("lose")
    print("후퇴! 다시 도전")` },
    },
  },
  9: {
    title: '조사의 기술 + 환경 보호 프로젝트',
    period: '4교시',
    goal: '이미지 검색·고급검색으로 루머 추적하기, 분리배출 도우미 고치기, 우리 조 게임 기획',
    learnx: '실행-프로그램(분리배출 도우미) → 문제 탐색(SDGs) → 주제 선정 → 아이디어 → 의사코드',
    think: '우리가 찾은 환경 문제를 게임으로 바꾸면, 보스와 무기는 무엇이 될까?',
    game: null,
    planning: true,
    steps: [['warm', '시작 퀴즈'], ['lens', '구글 렌즈'], ['rumorpic', '루머 사진 추적'], ['search', '구글 고급검색'], ['mission', '예시 프로젝트'], ['plan', '프로젝트 기획'], ['think', '생각해 보기']],
    quizzes: [
      { stage: 'warm', q: '"우리는 매주 신용카드 한 장 분량의 플라스틱을 먹는다"는 말은?', choices: ['확실한 사실', '과장·논란이 있는 주장', '완전히 지어낸 말'], answer: 1,
        explain: '2019년 WWF 보고서의 "주 5g" 추정에서 나왔지만 다른 과학자들이 반박했어요. "숨으로 마신다" 버전은 숫자를 잘못 읽어 생긴 오류로 정정됐고요. 오늘은 이런 말이 진짜인지 직접 추적하는 법을 배워요. (Full Fact)' },
      { stage: 'warm', q: '"2050년엔 바다에 물고기보다 플라스틱이 많아진다"는 말은?', choices: ['확정된 미래', '여러 추정을 겹쳐 계산한 전망', '근거가 전혀 없는 말'], answer: 1,
        explain: '2016년 엘렌 맥아더 재단의 "무게 기준" 전망이에요. 가정이 많아 확실한 예측은 아니지만, 플라스틱 오염이 심각하다는 점은 사실이에요. (CBC 팩트체크)' },
      { stage: 'mission', q: '"태평양 쓰레기섬"은 걸어 다닐 수 있는 섬이다?', choices: ['O', 'X'], answer: 1,
        explain: '대부분 눈에 잘 안 보이는 작은 플라스틱 조각이라, 배로 지나가도 거의 안 보일 수 있어요. "섬"보다 "플라스틱 수프"에 가까워요. (NOAA)' },
      { stage: 'mission', q: '전 세계 플라스틱 쓰레기 중 실제로 재활용되는 비율은?', choices: ['9%', '30%', '50%', '90%'], answer: 0, explain: 'OECD(2022) 기준 9%뿐! 나머지는 매립, 소각되거나 자연으로 새어 나가요.' },
      { stage: 'mission', q: '분리배출 도우미의 while 분리배출: 은 오늘 몇 교시에 배운 것일까?', choices: ['1교시 블록 코딩', '2교시 반복', '3교시 조건문', '처음 보는 것'], answer: 1, explain: '2교시 보스 체력바와 같은 while! 이미 여러분이 만든 부품이에요. 안쪽의 if-elif는 3교시 조건문이고요.' },
      { stage: 'plan', q: '환경 사실 대회에 낼 수 있는 출처는?', choices: ['환경부·국제기구 자료', '익명 SNS 글', 'AI 답변만', '친구가 들은 말'], answer: 0, explain: '정부·국제기구·논문(A등급), 주요 언론(B등급)만 인정! AI 답변은 출처를 찾아 확인해야 해요. 고급검색의 site:go.kr 을 써 보세요.' },
    ],
    mission: {
      title: '분리배출 도우미 업그레이드',
      story: 'learnX의 분리배출 도우미에 기능 더하기. 모르는 쓰레기를 넣으면 안내하는 else, 그리고 새 품목 하나 이상!',
      todo: ["elif로 새 쓰레기 품목을 하나 이상 추가해요.", "모르는 쓰레기를 넣으면 안내하는 else를 추가해요.", "실행해서 여러 품목을 넣어 보고 \"종료\"로 끝내요."],
      starter: `분리배출 = True
print("--- 올바른 분리배출 도우미 가동합니다 ---")

while 분리배출:
    쓰레기 = input("쓰레기 종류 입력 (플라스틱 / 페트병 / 종료): ")
    if 쓰레기 == "플라스틱":
        print("깨끗이 씻어서 버리기!")
    elif 쓰레기 == "페트병":
        print("라벨 뜯고 찌그러뜨려서 버리기!")
    elif 쓰레기 == "종료":
        분리배출 = False
        print("도우미를 종료합니다. 지구를 아껴줘서 고마워요!")
    # ✏️ 새 품목을 elif로 추가하고, 모르는 쓰레기는 else로 안내해 보세요`,
      check: { code: ['\\belse\\s*:'], codeMin: { 'elif': 3 }, out: ['종료합니다'] },
      hints: ['elif 쓰레기 == "치킨 뼈": print("종량제 봉투에!")', 'else: print("올바른 종류를 입력해주세요.")', '마지막에 "종료"를 입력해야 끝나요.'],
    },
  },
  10: {
    title: '환경 보호 프로젝트 구현 및 배포',
    period: '5교시',
    steps: [['warm', '코드 퀴즈'], ['ai', 'AI로 게임 고치기'], ['mission', '게임 완성·출시'], ['review', '친구 게임 리뷰'], ['planb', '플랜B 웹페이지'], ['exit', '카훗'], ['award', '시상']],
    goal: '게임을 완성하고 친구에게 공유하기',
    learnx: '프로그램 개발 및 배포 → 정리하기',
    think: 'AI가 준 코드가 틀렸을 때, 나는 고칠 수 있었나?',
    game: null,
    final: true,
    quizzes: [
      { stage: 'warm', q: '2025년 콜린스 사전이 뽑은 "올해의 단어"는?', choices: ['vibe coding (바이브 코딩)', 'metaverse', 'selfie', 'emoji'], answer: 0,
        explain: '말로 설명하면 AI가 코드를 만들어 주는 방식이에요. 안드레이 카파시가 만든 말이에요. 그래도 틀린 코드를 고치려면 문법을 알아야겠죠?' },
      { stage: 'warm', q: 'turn = 4 일 때 turn % 3 은?', choices: ['1', '0', '4', '3'], answer: 0, explain: '4 = 3×1 + 1. 그래서 4턴에는 1번 문제가 다시 나와요. 나머지로 문제를 돌아가며 내는 거예요!' },
      { stage: 'mission', q: 'while boss_hp > 0 and my_hp > 0: 은 언제 끝날까?', choices: ['보스나 내 HP 중 하나라도 0 이하가 될 때', '둘 다 0이 될 때만', '10번 반복하면', '끝나지 않는다'], answer: 0, explain: 'and는 둘 다 True여야 계속! 하나라도 False가 되면 반복이 끝나요.' },
    ],
    mission: {
      title: '쓰레기섬 탈출: 내 게임 완성하기',
      story: '지금까지 만든 부품(상태창·계산·입력·판별·반복·조건)을 조립해서 친구가 플레이할 게임 출시하기! 랜덤 문제, 7초 제한, 콤보, 분노 모드, 랭크까지 들어 있다.',
      todo: ["맨 위 🎨 꾸미기 구역에서 제목, 보스 이름·이모지, 배경, 내 캐릭터, 대사를 바꿔요.", "문제와 정답(right)을 우리 조가 조사한 내용으로 바꿔요. 루머 사진 추적에서 찾은 것도 좋아요!", "직접 플레이해서 너무 쉬우면 boss_hp나 LIMIT을 바꾸고, 완성되면 [🚀 게임 출시하기]!"],
      starter: `import game, random, time

# ===== 🎨 꾸미기 구역: 마음대로 바꿔서 나만의 게임으로! =====
GAME_TITLE = "쓰레기섬 탈출"      # ✏️ 게임 제목
BOSS = "페트라곤"                # ✏️ 보스 이름 (페트라곤, 캔고블린, 비닐유령은 전용 그림)
BOSS_LOOK = ""                   # ✏️ 보스 이모지 (예: "🐙" "🦖" "👾" "🦠") 비우면 기본 그림
THEME = "바다"                   # ✏️ 배경: 바다, 밤, 노을, 용암, 얼음, 숲, 우주
HERO = "🧑"                      # ✏️ 내 캐릭터 이모지 (예: "🦸" "🐱" "🤖")
boss_hp = 200                    # ✏️ 보스 체력 (클수록 어려워요)
my_hp = 5                        # ✏️ 내 하트 수
LIMIT = 7                        # ✏️ 제한 시간(초)
BOSS_TALK = "크아아! 분노 모드! 반격이 두 배다!"   # ✏️ 보스가 화날 때 대사
WIN_MSG = "쓰레기섬 탈출 성공!"   # ✏️ 이겼을 때 나오는 말
# ==========================================================

name = input("용사 이름: ")
half = boss_hp // 2              # 체력이 절반 아래로 내려가면 분노 모드
turn = 0
combo = 0
rage = False
deck = list(range(1, 11))     # 문제 번호 1~10 카드 묶음
random.shuffle(deck)          # 카드를 섞어 두고 차례대로 뽑으면 중복이 없어요
game.theme(THEME)
game.hero(HERO)
game.start(f"{name}의 {GAME_TITLE}")
game.monster(BOSS, boss_hp, BOSS_LOOK)
game.my_hp(my_hp)
print(f"===== {name}의 {GAME_TITLE} =====")
print(f"⏱ {LIMIT}초 안에 맞혀야 공격이 들어간다!")

while boss_hp > 0 and my_hp > 0:
    turn = turn + 1
    print(f"[{turn}턴] 보스 HP {boss_hp}   내 HP " + "♥" * my_hp)
    q = deck[(turn - 1) % 10]    # 섞은 순서대로 한 장씩 (10턴이 넘으면 처음부터 다시)
    # ✏️ 아래 문제와 정답(right)을 우리 조가 조사한 내용으로 바꿔 보세요
    if q == 1:
        question = "치킨 뼈는? (1 음식물 / 2 종량제 봉투 / 3 플라스틱): "
        right = "2"
    elif q == 2:
        question = "영수증은? (1 종이류 / 2 플라스틱 / 3 종량제 봉투): "
        right = "3"
    elif q == 3:
        question = "귤껍질은? (1 음식물 / 2 종량제 봉투 / 3 종이류): "
        right = "1"
    elif q == 4:
        question = "다 쓴 칫솔은? (1 플라스틱 / 2 종량제 봉투 / 3 캔류): "
        right = "2"
    elif q == 5:
        question = "우유팩은? (1 일반 종이와 함께 / 2 종량제 봉투 / 3 종이팩 따로): "
        right = "3"
    elif q == 6:
        question = "달걀 껍데기는? (1 음식물 / 2 종량제 봉투 / 3 종이류): "
        right = "2"
    elif q == 7:
        question = "기름이 묻은 피자 상자는? (1 종이류 / 2 음식물 / 3 종량제 봉투): "
        right = "3"
    elif q == 8:
        question = "깨진 유리컵은? (1 신문지에 싸서 종량제 봉투 / 2 유리병류 / 3 플라스틱): "
        right = "1"
    elif q == 9:
        question = "다 마신 투명 생수병은? (1 라벨째 플라스틱 / 2 라벨 떼고 찌그러뜨려 투명 페트병 / 3 종량제 봉투): "
        right = "2"
    else:
        question = "태평양 쓰레기섬은 걸어 다닐 수 있다? (1 O / 2 X): "
        right = "2"
    game.say(question.split("?")[0] + "?")

    start = time.time()
    answer = input(question)
    spent = time.time() - start

    if answer == right and spent <= LIMIT:
        combo = combo + 1
        damage = random.randint(20, 35) + combo * 5
        if random.randint(1, 5) == 1:
            damage = damage * 2
            game.effect("critical", damage)
            print(f"크리티컬!! {damage} 데미지! ({combo}콤보)")
        else:
            game.effect("hit", damage)
            print(f"명중! {damage} 데미지! ({combo}콤보)")
        boss_hp = boss_hp - damage
        game.boss_hp(boss_hp)
    else:
        if answer == right:
            print(f"정답이지만 너무 느렸다! ({spent:.1f}초)")
        else:
            print(f"틀렸다! 정답은 {right}번")
        combo = 0
        attack = 1
        if rage:
            attack = 2
        my_hp = my_hp - attack
        game.effect("hurt", attack)
        game.my_hp(my_hp)
        print(f"보스의 반격! 내 HP -{attack}")

    if boss_hp > 0 and boss_hp <= half and rage == False:
        rage = True
        game.say(BOSS_TALK)
        print(f"⚠️ {BOSS}이(가) 분노했다! 이제 반격 데미지 2배")

if boss_hp <= 0:
    game.effect("win")
    if turn <= 5 and my_hp >= 4:
        rank = "S"
    elif turn <= 8:
        rank = "A"
    else:
        rank = "B"
    print(f"{name}, {WIN_MSG} 랭크 {rank}")
else:
    game.effect("lose")
    rank = "F"
    print("GAME OVER... 다시 도전?")
print(f"RESULT|{name}|{rank}랭크 · {turn}턴|남은 HP {my_hp}")`,
      check: { out: ['RESULT\\|'] },
      hints: ['BOSS_LOOK = "🐙" 처럼 이모지를 넣으면 보스 모양이 바뀌어요. 윈도우는 윈도우키 + . (마침표)로 이모지를 고를 수 있어요.', 'THEME 를 "밤", "용암", "우주"로 바꿔 보세요.', '루머 법정에서 판결한 문제를 퀴즈로 넣어 보세요.', '너무 쉬우면 boss_hp를 늘리거나 제한 시간을 줄여 보세요.', '다 됐으면 [게임 출시하기]!'],
    },
  },
};

// 정답 없는 투표 (아이스브레이킹). 결과는 반 전체 막대그래프로 보여 줌
// 시간이 남을 때 푸는 도전 미션 (12-06 추가, 사용자 요청: 프로젝트와 무관해도 기초 문법 대표 예제 + 시각화)
// 해당 차시까지 배운 것만 쓰도록: 5차시 = 출력·변수·연산·입력·자료형 변환·관계/논리 연산 (반복문·조건문 없음)
export const CHALLENGES = {
  5: [
    { id: 'square', icon: '🐢', title: '거북이 정사각형 + 넓이 계산기',
      story: '입력한 길이만큼 거북이가 정사각형을 그리고, 넓이와 둘레를 계산해요.',
      idea: { title: '넓이와 둘레', lines: ['넓이 = 가로 × 세로. 정사각형은 가로와 세로가 같으니까 한 변 × 한 변이에요.', '둘레 = 네 변의 길이를 모두 더한 것. 정사각형은 네 변이 같으니까 한 변 × 4 예요.'], example: '한 변 5 → 넓이 5 × 5 = 25, 둘레 5 × 4 = 20' },
      todo: ['area = ___ 에 넓이 식을 써요. (한 변 × 한 변)', 'around = ___ 에 둘레 식을 써요. (한 변 × 4)', '▶ 실행하고 50~300 사이 숫자를 넣어 보세요. 그림 크기가 바뀌어요!'],
      starter: `import turtle
t = turtle.Turtle()
t.speed(5)
side = int(input("정사각형 한 변 길이 (50~300): "))
area = ___            # ✏️ 넓이 = 한 변 × 한 변
around = ___          # ✏️ 둘레 = 한 변 × 4

t.penup()
t.goto(-side / 2, -side / 2)
t.pendown()
t.pensize(3)
t.color("seagreen", "honeydew")
t.begin_fill()
t.forward(side)
t.left(90)
t.forward(side)
t.left(90)
t.forward(side)
t.left(90)
t.forward(side)
t.left(90)
t.end_fill()
t.penup()
t.goto(0, -side / 2 - 30)
t.write(f"넓이 {area}  둘레 {around}", align="center", font=("Arial", 14, "bold"))
t.hideturtle()
print(f"한 변 {side} → 넓이 {area}, 둘레 {around}")
print("💡 forward와 left 두 줄이 4번 반복되죠? 6차시 for문을 배우면 2줄로 줄일 수 있어요!")`,
      check: { codeNot: ['___'], verify: 'square' },
      hints: ['area = side * side (또는 side ** 2)', 'around = side * 4', '정사각형 색은 t.color("선 색", "채우기 색")에서 바꿀 수 있어요.'] },
    { id: 'thermo', icon: '🌡️', title: '섭씨 → 화씨 온도계',
      story: '미국 날씨 앱은 화씨(°F)를 써요. 섭씨를 넣으면 화씨로 바꾸고, 온도계 기둥이 올라가요.',
      idea: { title: '섭씨와 화씨는 어떻게 다를까?', lines: ['물이 어는 온도: 섭씨 0도 = 화씨 32도. 물이 끓는 온도: 섭씨 100도 = 화씨 212도.', '섭씨 100칸이 화씨 180칸이라서, 섭씨 1도는 화씨 1.8도(= 9 / 5)만큼이에요. 그래서 섭씨 × 9 / 5 를 해요.', '화씨는 0이 아니라 32에서 시작하니까 마지막에 + 32 를 해요.', '이상(>=)은 그 수를 포함, 미만(<)은 포함하지 않아요.'], example: '섭씨 10도 → 10 × 9 / 5 = 18 → 18 + 32 = 화씨 50도' },
      todo: ['f = ___ 에 화씨 변환 식을 써요. (섭씨 × 9 / 5 + 32)', '{c ___ 30} 에 "30도 이상"을 뜻하는 연산자를 넣어요.', '{c ___ 0} 에 "0도 미만"을 뜻하는 연산자를 넣어요.'],
      starter: `import turtle
t = turtle.Turtle()
t.speed(0)
t.hideturtle()
c = float(input("기온은 섭씨 몇 도? (-10~40): "))
f = ___                       # ✏️ 화씨 = 섭씨 × 9 / 5 + 32
print(f"섭씨 {c}도 = 화씨 {f}도")
print(f"30도 이상 폭염인가? {c ___ 30}")      # ✏️ 이상
print(f"0도 미만 영하인가? {c ___ 0}")        # ✏️ 미만

height = (c + 10) * 5         # 빨간 기둥 높이 (-10도면 0)
# 유리관
t.penup()
t.goto(-20, -130)
t.pendown()
t.pensize(3)
t.color("gray")
t.forward(40)
t.left(90)
t.forward(260)
t.left(90)
t.forward(40)
t.left(90)
t.forward(260)
t.left(90)
# 빨간 기둥
t.penup()
t.goto(-12, -130)
t.color("red", "red")
t.begin_fill()
t.forward(24)
t.left(90)
t.forward(height)
t.left(90)
t.forward(24)
t.left(90)
t.forward(height)
t.left(90)
t.end_fill()
t.goto(0, -150)
t.dot(60, "red")
# 눈금 글자
t.color("black")
t.goto(40, -135)
t.write("-10°C", font=("Arial", 10, "normal"))
t.goto(40, 115)
t.write("40°C", font=("Arial", 10, "normal"))
t.goto(-40, -130 + height)
t.write(f"{c}°C = {f}°F", align="right", font=("Arial", 14, "bold"))`,
      check: { code: ['c\\s*>=\\s*30', 'c\\s*<\\s*0'], codeMsg: ['"30도 이상"은 그 수를 포함하니까 c >= 30 이에요.', '"0도 미만"은 그 수를 포함하지 않으니까 c < 0 이에요.'], codeNot: ['___'], verify: 'thermo' },
      hints: ['f = c * 9 / 5 + 32', '이상은 그 수를 포함하니까 >= , 미만은 포함하지 않으니까 <', '섭씨 100도(물이 끓는 온도)는 화씨 212도! 기둥은 넘치지만 계산은 맞아요.'] },
    { id: 'clock', icon: '⏰', title: '초를 넣으면 시계가 돌아가요',
      story: '하루가 시작되고 몇 초가 지났는지 넣으면, 몫(//)과 나머지(%)로 시·분·초를 구해서 시곗바늘을 그려요.',
      idea: { title: '초를 시·분·초로 바꾸는 방법', lines: ['1분 = 60초, 1시간 = 60분 = 3600초', '시간: 3600초 묶음이 몇 개? → 3600으로 나눈 몫 (sec // 3600)', '시간을 빼고 남은 초: → 3600으로 나눈 나머지 (sec % 3600)', '분: 남은 초 안에 60초 묶음이 몇 개? → 남은 초 // 60', '초: 60초 묶음을 다 빼고 남은 것 → sec % 60'], example: '3725초 → 3725 // 3600 = 1시간, 남은 초 3725 % 3600 = 125 → 125 // 60 = 2분, 3725 % 60 = 5초 → 1시간 2분 5초' },
      todo: ['minute = ___ 에 분을 구하는 식을 써요. (3600으로 나눈 나머지를 60으로 나눈 몫)', 'second = ___ 에 초를 구하는 식을 써요. (60으로 나눈 나머지)', '45000, 3661, 86399 를 넣어 보세요. 시곗바늘이 맞게 가리키나요?'],
      starter: `import turtle
t = turtle.Turtle()
t.speed(0)
t.hideturtle()
sec = int(input("0시부터 몇 초가 지났을까? (예: 45000): "))
hour = sec // 3600
minute = ___               # ✏️ 3600으로 나눈 나머지를, 다시 60으로 나눈 몫
second = ___               # ✏️ 60으로 나눈 나머지
print(f"{sec}초 = {hour}시간 {minute}분 {second}초")

# 시계판
t.penup()
t.goto(0, -150)
t.pendown()
t.pensize(4)
t.color("black", "white")
t.begin_fill()
t.circle(150)
t.end_fill()
t.penup()
t.goto(0, 115)
t.write("12", align="center", font=("Arial", 16, "bold"))
t.goto(130, -8)
t.write("3", align="center", font=("Arial", 16, "bold"))
t.goto(0, -140)
t.write("6", align="center", font=("Arial", 16, "bold"))
t.goto(-130, -8)
t.write("9", align="center", font=("Arial", 16, "bold"))

# 바늘 각도 (12시 방향에서 시계 방향으로 몇 도?)
hour_angle = hour % 12 * 30 + minute * 0.5
minute_angle = minute * 6
second_angle = second * 6
t.goto(0, 0)
t.pendown()
t.pensize(9)
t.color("navy")
t.setheading(90 - hour_angle)
t.forward(70)
t.penup()
t.goto(0, 0)
t.pendown()
t.pensize(5)
t.color("royalblue")
t.setheading(90 - minute_angle)
t.forward(115)
t.penup()
t.goto(0, 0)
t.pendown()
t.pensize(2)
t.color("red")
t.setheading(90 - second_angle)
t.forward(130)
t.penup()
t.goto(0, 0)
t.dot(14, "black")
t.goto(0, 165)
t.write(f"{hour}:{minute}:{second}", align="center", font=("Arial", 18, "bold"))`,
      check: { codeNot: ['___'], verify: 'clock' },
      hints: ['minute = sec % 3600 // 60', 'second = sec % 60', '45000초는 12시간 30분 0초예요. 시곗바늘이 12시 반을 가리키면 성공!'] },
    { id: 'leap', icon: '📅', title: '윤년 판별기',
      story: '2월이 29일까지 있는 해가 윤년! 규칙: 4로 나누어떨어지고 100으로는 안 나누어떨어지면 윤년. 단, 400으로 나누어떨어지면 무조건 윤년.',
      idea: { title: '윤년은 왜 있을까?', lines: ['지구가 태양을 한 바퀴 도는 데 약 365.24일이 걸려요. 1년을 365일로 하면 해마다 0.24일씩 밀려서, 4년마다 하루(2월 29일)를 더해요.', '그런데 0.24는 0.25보다 조금 작아서 4년마다 더하면 너무 많아요. 그래서 100년마다 한 번은 빼고(1900년은 평년), 400년마다는 다시 넣어요(2000년은 윤년).', '"나누어떨어진다" = 나머지가 0 → year % 4 == 0'], example: '2024: 4로 O, 100으로 X → 윤년 / 1900: 4로 O, 100으로도 O, 400으로 X → 평년 / 2000: 400으로 O → 윤년' },
      todo: ['rule3 = ___ 에 "400으로 나누어떨어진다"를 써요.', 'leap = (rule1 ___ rule2) ___ rule3 에 and, or를 알맞게 넣어요.', '2024, 1900, 2000, 2026 을 넣어 보세요. 순서대로 True, False, True, False 가 나오면 성공!'],
      starter: `year = int(input("연도를 입력하세요 (예: 2028): "))
rule1 = year % 4 == 0          # 4로 나누어떨어진다
rule2 = year % 100 != 0        # 100으로는 나누어떨어지지 않는다
rule3 = ___                    # ✏️ 400으로 나누어떨어진다
leap = (rule1 ___ rule2) ___ rule3     # ✏️ and? or?
print(f"{year}년은 윤년인가? {leap}")

days = 28 + leap               # 계산할 때 True는 1, False는 0이에요!
print(f"{year}년 2월은 {days}일까지")
print("=== 2월 달력 ===")
print("■ " * 7)
print("■ " * 7)
print("■ " * 7)
print("■ " * 7)
print("★ " * (days - 28) + "← 2월 29일 보너스 데이!" * leap)
print(f"2월 29일생은 생일이 4년에 한 번! {year}년엔 생일 파티 가능? {leap}")`,
      check: { code: ['\\(\\s*rule1\\s+and\\s+rule2\\s*\\)\\s+or\\s+rule3'], codeMsg: ['leap = (rule1 ___ rule2) ___ rule3 에서 앞의 두 규칙은 둘 다 맞아야 하고(and), 400 규칙은 그것만 맞아도 돼요(or).'], codeNot: ['___'], verify: 'leap' },
      hints: ['rule3 = year % 400 == 0', '앞의 두 규칙은 둘 다 맞아야 하니까 and, 400 규칙은 그것만 맞아도 되니까 or', 'leap = (rule1 and rule2) or rule3'] },
  ],
};

// 파이그래머 카드 퀴즈 (12-06, 사용자 요청: 종이 카드를 펴고 접는 시간이 길어 5차시는 웹앱으로)
// type 'out': 실행 결과 카드 고르기 / type 'fill': (가)에 들어갈 카드 고르기. answers: 정답 카드(여러 개 가능)
// 카드 색: kw 키워드(True·False·and·or), op 연산자, etc 기타(ERROR)
export const PG_CARDS = {
  True: 'kw', False: 'kw', ERROR: 'etc', and: 'kw', or: 'kw',
  '>': 'op', '<': 'op', '>=': 'op', '<=': 'op', '==': 'op', '!=': 'op',
};
export const PYGRAMMAR = {
  5: [
    { type: 'out', code: 'print(71 < 70)', answers: ['False'], explain: '71은 70보다 작지 않아요. 그래서 False!' },
    { type: 'out', code: 'a = 8\nb = 8\nprint(a == b)', answers: ['True'], explain: '== 는 같은지 비교해요. 8과 8은 같으니까 True!' },
    { type: 'out', code: 'a = 6\nprint(a <= 6)', answers: ['True'], explain: '<= 는 "작거나 같다(이하)". 6은 6과 같으니까 True!' },
    { type: 'out', code: 'print(7 != 7)', answers: ['False'], explain: '!= 는 "같지 않다". 7과 7은 같으니까 False!' },
    { type: 'out', code: 'print(3 = 3)', answers: ['ERROR'], explain: '= 하나는 "저장(대입)"이라서 비교할 수 없어요. 같은지 비교하려면 == !' },
    { type: 'fill', code: 'x = 12\ny = 8\nprint(x (가) y)', output: 'True', cards: ['>', '<', '>=', '<=', '==', '!='], answers: ['>', '>=', '!='],
      explain: '12 > 8, 12 >= 8 모두 True! 12 != 8 (같지 않다)도 True라서 정답이에요.' },
    { type: 'fill', code: 'x = 5\ny = 5\nprint(x (가) y)', output: 'False', cards: ['>', '<', '>=', '<=', '==', '!='], answers: ['>', '<', '!='],
      explain: '5와 5는 같으니까 > , < , != 는 False. >= , <= , == 는 True예요.' },
    { type: 'fill', code: 'age = 14\n# "14세 이상"이면 True\nprint(age (가) 14)', output: 'True', cards: ['>', '<', '>=', '<=', '==', '!='], answers: ['>='],
      explain: '이상은 그 수를 포함하니까 >= ! (> 는 초과라서 14세는 False가 돼요)' },
    { type: 'out', code: 'print(5 > 3 and 10 < 8)', answers: ['False'], explain: '5 > 3 은 True, 10 < 8 은 False. and는 둘 다 True여야 True라서 False!' },
    { type: 'out', code: 'a = 15\nb = 8\nprint(a == 13 or b < 9)', answers: ['True'], explain: 'a == 13 은 False, b < 9 는 True. or는 하나만 True여도 True!' },
    { type: 'out', code: 'a = 10\nprint(a >= 10 and a < 20)', answers: ['True'], explain: '10 >= 10 은 True, 10 < 20 도 True. 둘 다 True라서 True! (10 이상 20 미만)' },
    { type: 'fill', code: 'a = 3\nb = 7\nprint(a > 5 (가) b > 5)', output: 'True', cards: ['and', 'or'], answers: ['or'],
      explain: 'a > 5 는 False, b > 5 는 True. 하나만 True인데 결과가 True가 되려면 or!' },
    { type: 'out', code: 'print("3" == 3)', answers: ['False'], explain: '"3"은 글자(str), 3은 숫자(int). 자료형이 다르면 같지 않아요!' },
  ],
};

export const POLLS = {
  2: [{ stage: 'warm', title: '🙋 아이스브레이킹: 나와 프로그래밍 언어', items: [
    { id: 'p_tried', q: '다뤄 본 적 있는 것을 모두 골라 보세요', multi: true,
      choices: ['스크래치', '엔트리', '파이썬', 'C / C++', 'Java', 'JavaScript', 'HTML·CSS', '앱 인벤터', '마인크래프트 코딩', '처음이에요!'] },
    { id: 'p_like', q: '가장 좋아하는(또는 배워 보고 싶은) 언어는?',
      choices: ['스크래치·엔트리', '파이썬', 'C / C++', 'Java', 'JavaScript', 'Swift (아이폰 앱)', 'Kotlin (안드로이드 앱)', '아직 모르겠어요'] },
  ] }],
};

// 퀴즈·미션 앞에 먼저 읽는 '알아보기' 카드 (차시 → 단계별)
export const LEARN = {
  2: [{ stage: 'warm', after: true, title: '파이썬은 어떻게 1등 언어가 됐을까?',
    intro: '언어를 만들었다고 모두가 쓰는 건 아니에요. 수천 개의 언어가 조용히 사라졌어요. 파이썬은 30년 넘게 천천히 자라다가 "딱 맞는 때"를 만나 폭발했어요.',
    timeline: [
      ['1980년대', '부모 언어 ABC', '귀도 반 로섬이 네덜란드 CWI 연구소에서 교육용 언어 ABC를 함께 만들었어요. 읽기는 쉬웠지만, 다른 프로그램과 연결하거나 기능을 덧붙이기 어려운 "닫힌" 언어라 널리 퍼지지 못했어요.'],
      ['1989.12', '크리스마스 취미 프로젝트', '연구소가 문을 닫은 휴가 주간에 집에서 새 언어를 만들기 시작. 이름은 영국 코미디 「몬티 파이썬의 비행 서커스」에서 따왔어요.'],
      ['1991.2', '첫 공개 (0.9.0)', '인터넷에 무료로 공개. 처음부터 누구나 쓰고 고칠 수 있었어요.'],
      ['2000', '파이썬 2', '전 세계 사람들이 함께 고치는 커뮤니티 언어로 자리 잡아요.'],
      ['2005~2006', '구글 · 웹 · 과학', '귀도가 구글에 들어가고(2005~2012), 웹 도구 Django와 숫자 계산 도구 NumPy가 나와요. 웹 개발자와 과학자들이 몰려들기 시작!'],
      ['2008', '파이썬 3: 용감한 대청소', '예전 코드와 맞지 않는 걸 감수하고 문법을 정리했어요. print "안녕" 이 print("안녕") 이 된 게 이때예요.'],
      ['2012', '라즈베리 파이', '교육용 초소형 컴퓨터. 이름의 "Pi"도 파이썬에서 왔어요. 전 세계 교실로 퍼져요.'],
      ['2014', '대학 입문 수업 1위', '미국 상위 대학들이 첫 프로그래밍 수업 언어로 Java 대신 파이썬을 가장 많이 쓰게 됐어요.'],
      ['2015~2016', 'AI 도구가 파이썬으로', 'TensorFlow, PyTorch 같은 인공지능 도구가 파이썬을 기본 언어로 골랐어요. AI 붐과 함께 폭발!'],
      ['2021.10', 'TIOBE 인기 순위 1위', '20년 넘게 C와 Java가 번갈아 지키던 1위에 처음 올랐고, 지금까지 1위를 지키고 있어요.'],
    ],
    items: [
      ['👪', '부모 언어 ABC', '지금은 거의 쓰이지 않는 언어예요. 읽기 쉬운 장점(들여쓰기)은 물려받고, "다른 프로그램과 연결이 안 되는" 약점은 고쳤어요. 실패한 언어에서 배운 교훈으로 성공한 셈이죠.'],
      ['⚖️', 'C · Java와 비교하면', '{ } 대신 들여쓰기로 묶고, 줄 끝 ; 가 없어요. int hp = 100; 처럼 자료형을 미리 적지 않고 hp = 100 이면 끝. 번역(컴파일) 없이 바로 실행해 볼 수 있어요.'],
      ['🧩', '스크래치 · 엔트리와 비교하면', '블록을 끼우는 대신 글자로 써요. 하지만 생각하는 방법은 같아요. "~번 반복하기" 블록 = for, "만약 ~라면" 블록 = if, 변수 블록 = 변수!'],
      ['🚀', '퍼진 이유', '① 읽기 쉬움 ② 무료·오픈소스 ③ 도구(라이브러리)가 엄청 많음 ④ 다른 언어와 잘 연결됨 ⑤ 데이터·AI 시대를 딱 만남'],
    ],
    compare: { title: '"안녕!"을 출력하는 코드, 언어마다 비교하면?', cols: [
      ['C', '#include <stdio.h>\n\nint main() {\n    printf("안녕!\\n");\n    return 0;\n}'],
      ['Java', 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("안녕!");\n    }\n}'],
      ['Python', 'print("안녕!")'],
    ] },
    fun: '귀도는 2018년까지 "자비로운 종신 독재자(BDFL)"라는 별명으로 파이썬의 방향을 결정했어요. 지금은 사용자들이 뽑은 위원회가 결정해요.' },
  { stage: 'warm', title: '언어마다 잘하는 일이 달라요',
    intro: '컴퓨터는 원래 0과 1만 알아들어요. 그래서 사람이 읽기 쉬운 "프로그래밍 언어"로 쓰고, 컴퓨터 말로 바꿔서 실행해요. 언어는 수백 가지인데, 저마다 잘하는 분야가 있어요.',
    items: [
      ['🐍', 'Python', 'AI, 데이터 분석, 반복 작업 자동화. 문법이 쉬워서 처음 배우는 언어로 인기 1위예요.'],
      ['🌐', 'JavaScript', '웹페이지를 움직이게 해요. 지금 보고 있는 이 웹앱도 JavaScript로 만들었어요.'],
      ['🍎', 'Swift', '아이폰·아이패드 앱. 애플이 2014년에 발표했어요.'],
      ['🤖', 'Kotlin', '안드로이드 앱. 구글이 안드로이드 앱 개발에 먼저 쓰라고 권하는 언어예요.'],
      ['🎮', 'C#', 'Unity로 만드는 게임. 모바일 게임에서 많이 써요.'],
      ['⚙️', 'C / C++', '게임 엔진, 운영체제, 로봇처럼 아주 빨라야 하는 프로그램.'],
      ['🗄️', 'SQL', '데이터베이스에서 원하는 자료를 찾고 정리해요.'],
      ['🧩', 'Scratch', '블록을 끼워 맞추는 교육용 언어. MIT에서 만들었어요.'],
    ],
    fun: 'Java와 JavaScript는 이름만 비슷할 뿐 전혀 다른 언어예요. "햄"과 "햄스터" 정도의 차이라는 농담도 있어요.' }],
  3: [{ stage: 'mid', title: '파이썬의 계산 기호',
    items: [
      ['➕', '+  -  *', '더하기, 빼기, 곱하기. 곱하기는 × 대신 * 를 써요.'],
      ['➗', '/', '나누기. 7 / 2 → 3.5 처럼 소수점까지 나와요.'],
      ['📦', '//', '몫. 7 // 2 → 3 (사탕 7개를 2명이 나누면 1명당 3개)'],
      ['🍬', '%', '나머지. 7 % 2 → 1 (나누고 남은 사탕 1개)'],
      ['🚀', '**', '거듭제곱. 2 ** 3 → 2×2×2 = 8'],
    ],
    fun: '나머지는 생각보다 쓸모가 많아요. 짝수·홀수 판별(% 2), 125분이 몇 시간 몇 분인지(125 // 60, 125 % 60), 게임에서 문제를 돌아가며 내기(turn % 3)에 써요.' }],

  4: [{ stage: 'mid', title: '① 자료형: 값에도 종류가 있어요',
    items: [
      ['🔢', 'int (정수)', '3, -10, 2026 처럼 소수점 없는 수'],
      ['🌡️', 'float (실수)', '3.14, 36.5 처럼 소수점 있는 수. 7 / 2 의 결과 3.5도 float예요.'],
      ['🔤', 'str (문자열)', '"안녕", "3" 처럼 따옴표 안의 글자. "3"은 숫자가 아니라 글자예요!'],
      ['💡', 'bool (참·거짓)', 'True 또는 False 둘 중 하나. 5차시 비교 연산의 결과가 바로 이것!'],
    ],
    fun: 'type(값)을 실행하면 자료형을 알려 줘요. type(3) → int, type(3.0) → float, type("3") → str' },
  { stage: 'mid', title: '② 자료형은 왜 나눌까?',
    intro: '컴퓨터 메모리에는 모든 값이 결국 0과 1로 저장돼요. 같은 01000001도 숫자 칸이면 65, 글자 칸이면 "A"로 읽어요. 그래서 이 0과 1이 숫자인지, 글자인지, 참·거짓인지 "꼬리표"를 붙여 둬야 제대로 쓸 수 있어요. 그 꼬리표가 바로 자료형이에요.',
    items: [
      ['📦', '담는 칸(메모리)이 달라요', 'C·Java 같은 언어는 자료형마다 칸 크기가 정해져 있어요. 정수 int는 보통 4바이트, 실수는 8바이트, 글자 하나는 1~2바이트. 파이썬은 크기를 알아서 정해 주지만, 값마다 자료형 꼬리표는 꼭 붙여 둬요.'],
      ['💾', '저장하는 방법이 달라요', '정수는 정확하게, 실수는 소수점까지 "비슷한 값"으로, 글자는 한 글자씩 번호로 저장해요. 그래서 0.1 + 0.2 가 0.30000000000000004 가 되기도 해요.'],
      ['🧮', '할 수 있는 일이 달라요', '숫자는 더하고 나누고, 글자는 이어 붙이고, True/False는 맞다·아니다를 판단해요. 3 + 3 은 6, "3" + "3" 은 "33"!'],
      ['🚫', '말이 안 되는 계산을 막아요', '"홍길동" / 2 는 뜻이 없죠? 파이썬이 자료형을 보고 오류로 알려 줘서 실수를 일찍 찾을 수 있어요.'],
    ],
    fun: 'input()으로 받은 값은 무엇을 입력하든 str이에요. 그래서 "3" + "2"는 5가 아니라 "32"! 계산하려면 int()로 바꿔야 해요. 이렇게 자료형을 바꾸는 걸 "자료형 변환"이라고 해요.' },
  { stage: 'mid', title: '③ 칸에 안 맞으면? 아리안 5 로켓 폭발',
    intro: '1996년 6월 4일, 유럽이 10년 동안 준비한 아리안 5 로켓이 위성 4개를 싣고 첫 발사를 했어요. 그런데 약 37초 만에 스스로 폭발했어요. 범인은 코드 속 "자료형 변환" 한 줄이었어요.',
    items: [
      ['📦', '칸에도 크기가 있어요', '컴퓨터는 값을 정해진 크기의 칸에 담아요. 16비트 정수 칸에는 -32,768 ~ 32,767 까지만 들어가요.'],
      ['🚀', '너무 큰 숫자', '로켓의 옆 방향 속도 값(64비트 실수)을 16비트 정수 칸으로 바꿔 담았어요. 예전 아리안 4보다 훨씬 빠른 아리안 5에서는 값이 32,767을 넘어 버렸어요.'],
      ['💥', '오류 → 폭발', '칸에 들어가지 않자 오류가 나서 방향을 잡는 컴퓨터가 멈췄어요. 로켓이 크게 꺾이자 안전을 위해 스스로 폭발했어요.'],
      ['🐍', '파이썬은?', '파이썬 int는 크기 제한이 거의 없어서 이렇게 넘치지는 않아요. 하지만 int("사랑")처럼 바꿀 수 없는 값은 오류! 자료형 변환은 늘 조심해야 해요.'],
    ],
    video: { title: '영상으로 보기: 아리안 5 폭발', url: 'https://www.youtube.com/watch?v=PK_yguLapgA&t=100s' },
    fun: '아리안 4에서 잘 돌던 코드를 검사 없이 그대로 가져다 쓴 게 문제였어요. "전에 됐으니까 이번에도 되겠지"는 프로그래머의 적!' }],
  5: [{ stage: 'mid', title: '비교하면 True 아니면 False',
    items: [
      ['⚖️', '> < >= <=', '초과(크다), 미만(작다), 이상(크거나 같다), 이하(작거나 같다). = 가 붙으면 그 수도 포함!'],
      ['🟰', '==  !=', '같다(= 두 개!), 다르다'],
      ['🔗', 'and', '둘 다 True일 때만 True'],
      ['🔀', 'or', '하나라도 True면 True'],
    ],
    fun: 'bool()로 바꾸면 0, 빈 문자열 "" 같은 "비어 있는 값"만 False이고 나머지는 전부 True예요. -10도, "사랑"도 True!' }],
  7: [{ stage: 'mid', title: '두 가지 반복문',
    items: [
      ['🔁', 'for', '횟수가 정해져 있을 때. for i in range(5): → i가 0, 1, 2, 3, 4로 5번'],
      ['♾️', 'while', '조건이 참인 동안 계속. while boss_hp > 0: → 보스가 쓰러질 때까지'],
      ['↩️', '들여쓰기', '반복할 줄은 4칸 들여 써요. 들여쓰기를 끝내면 반복이 끝난 뒤 실행돼요.'],
    ],
    fun: '조건이 영원히 True면 무한 반복이 돼요. 웹앱에서는 [■ 멈추기]로 세울 수 있어요.' }],
  8: [{ stage: 'mid', title: '조건문은 갈림길',
    items: [
      ['❓', 'if', '조건이 True면 실행'],
      ['↪️', 'elif', '앞 조건이 False일 때 다음 조건 검사'],
      ['🔚', 'else', '위 조건이 모두 False일 때'],
      ['🛑', 'break', '반복을 즉시 끝내요'],
    ],
    fun: 'if-elif-else는 위에서부터 처음 맞는 하나만 실행해요. if만 여러 개 나열하면 맞는 것을 전부 실행해요.' }],
  9: [{ stage: 'mission', title: '헷갈리는 분리배출',
    items: [
      ['🍗', '치킨 뼈', '음식물이 아니라 종량제 봉투(일반쓰레기). 동물이 못 먹고 퇴비도 안 돼요.'],
      ['🧾', '영수증', '종이처럼 보이지만 감열지라 종량제 봉투로.'],
      ['🍊', '과일 껍질', '귤·바나나 껍질은 음식물. 복숭아씨, 호두 껍데기처럼 딱딱한 것은 종량제 봉투로.'],
      ['🥛', '우유팩', '일반 종이와 섞지 말고 종이팩으로 따로. 헹궈서 펼쳐 말려요.'],
      ['🧴', '페트병', '내용물을 비우고 라벨을 떼고 찌그러뜨려서 뚜껑을 닫아요.'],
    ],
    fun: '지역마다 기준이 조금씩 달라요. 헷갈리면 환경부 "내 손안의 분리배출" 앱에서 찾아볼 수 있어요.' }],
};

// 1일차 1교시 화면 순서
export const ORIENTATION_STEPS = [
  { key: 'title', label: '시작' },
  { key: 'teacher', label: '강사 소개' },
  { key: 'link', label: '단축링크' },
  { key: 'survey', label: '사전설문' },
  { key: 'overview', label: '우리가 만들 것' },
  { key: 'account', label: 'LearnX 로그인' },
  { key: 'go', label: '실습 시작' },
];

export const PARTS = [
  { s: 2, name: '캐릭터 상태창', grammar: 'print, 변수, f-string' },
  { s: 3, name: '매점 영수증 + 데미지 계산기', grammar: '+ - * / // %' },
  { s: 4, name: '캐릭터 생성기 + 버그 잡기', grammar: 'input, int' },
  { s: 5, name: '몬스터 약점 스캐너', grammar: '== > and or' },
  { s: 7, name: '로딩바 + 보스 체력바', grammar: 'for, while' },
  { s: 8, name: '퀴즈 배틀', grammar: 'if, elif, else' },
  { s: 10, name: '쓰레기섬 탈출 게임', grammar: '전부 조립!' },
];

// 강사 진행 단계 (교사용 리모컨으로 넘김)
export const STEP_LABELS = { warm: '시작 퀴즈', learnx: 'LearnX 실습', mid: '중간 퀴즈', mission: '미션', think: '생각·게임', exit: '마무리 퀴즈' };
export function stepsOf(n) {
  if (n === 1) return ORIENTATION_STEPS.map((x) => x.key);
  const s = SESSIONS[n];
  if (!s) return [];
  if (s.steps) return s.steps.map(([k]) => k);
  const has = (st) => (s.quizzes || []).some((q) => q.stage === st);
  return ['warm', 'learnx', 'mid', 'mission', 'think', 'exit'].filter((k) =>
    k === 'learnx' || (k === 'mission' ? (s.mission || s.planning) : k === 'think' ? (s.think || s.game) : has(k)));
}
export function stepLabel(n, key) {
  if (n === 1) return (ORIENTATION_STEPS.find((x) => x.key === key) || {}).label || key;
  const own = (SESSIONS[n]?.steps || []).find(([k]) => k === key);
  return own ? own[1] : (STEP_LABELS[key] || key);
}
// 화면에 보이는 이름: 2일차는 '2교시'처럼 교시로, 1일차는 '3차시'
export function sessLabel(n) { const s = SESSIONS[n]; return s && s.period ? s.period : `${n}차시`; }
export function sessLong(n) { const s = SESSIONS[n]; return s && s.period ? `${(DAYS.find((d) => d.sessions.includes(Number(n))) || {}).label || ''} ${s.period}` : `${n}차시`; }

// 1차시 첫 화면부터 10차시 마지막 단계까지 한 줄로 늘어놓은 순서 (선생님 진행 위치 비교용)
export function allSteps() {
  const out = [];
  Object.keys(SESSIONS).map(Number).sort((a, b) => a - b).forEach((n) => stepsOf(n).forEach((k) => out.push([n, k])));
  return out;
}
export function stepPos(n, k) { return allSteps().findIndex(([m, kk]) => m === Number(n) && kk === k); }
export function dayOfSession(n) { return (DAYS.find((d) => d.sessions.includes(Number(n))) || DAYS[0]).day; }

// 예전 버전 미션 코드 (학생 브라우저에 남아 있으면 새 코드로 바꿔 주기 위해)
export const OLD_STARTERS = {"7": ["for i in range(___):\n    print(\"게임 로딩 중 \" + \"■\" * (i + 1) + \"□\" * (9 - i))\n\nboss_hp = 10\nwhile boss_hp > 0:\n    print(\"페트라곤 HP \" + \"█\" * boss_hp + \"░\" * (10 - boss_hp))\n    input(\"엔터를 눌러 공격!\")\n    boss_hp = ___            # 한 번 때릴 때마다 HP가 줄어야 해요\nprint(\"페트라곤을 쓰러뜨렸다!\")", "import game\nfor i in range(___):\n    print(\"게임 로딩 중 \" + \"■\" * (i + 1) + \"□\" * (9 - i))\n\nboss_hp = 10\ngame.monster(\"페트라곤\", boss_hp)\nwhile boss_hp > 0:\n    print(\"페트라곤 HP \" + \"█\" * boss_hp + \"░\" * (10 - boss_hp))\n    input(\"엔터를 눌러 공격!\")\n    boss_hp = ___            # 한 번 때릴 때마다 HP가 줄어야 해요\n    game.effect(\"hit\", 2)\n    game.boss_hp(boss_hp)\ngame.effect(\"win\")\nprint(\"페트라곤을 쓰러뜨렸다!\")"], "8": ["my_hp = 3\nanswer = input(\"페트라곤의 공격! 치킨 뼈는? (1 음식물 / 2 종량제 봉투): \")\nif answer == \"2\":\n    print(\"반사 성공! 페트라곤에게 30 데미지\")\nelif ___:\n    my_hp = my_hp - 1\n    print(f\"으악! 뼈는 음식물이 아니다. 남은 HP {my_hp}\")\n___:\n    print(\"버튼을 잘못 눌렀다! 턴을 넘긴다\")", "import game\nmy_hp = 3\nboss_hp = 60\ngame.monster(\"페트라곤\", boss_hp)\ngame.my_hp(my_hp)\ngame.say(\"치킨 뼈는 어디에 버릴까?\")\nanswer = input(\"페트라곤의 공격! 치킨 뼈는? (1 음식물 / 2 종량제 봉투 / 3 플라스틱): \")\nif answer == \"2\":\n    boss_hp = boss_hp - 30\n    game.effect(\"hit\", 30)\n    game.boss_hp(boss_hp)\n    print(\"반사 성공! 페트라곤에게 30 데미지\")\nelif ___:\n    my_hp = my_hp - 1\n    game.effect(\"hurt\", 1)\n    game.my_hp(my_hp)\n    print(f\"으악! 뼈는 음식물도 플라스틱도 아니다. 남은 HP {my_hp}\")\n___:\n    game.effect(\"miss\")\n    print(\"버튼을 잘못 눌렀다! 턴을 넘긴다\")"], "10": ["name = input(\"용사 이름: \")\nmy_hp = 3\nboss_hp = 100\nturn = 0\nprint(f\"===== {name}의 쓰레기섬 탈출 =====\")\nwhile boss_hp > 0 and my_hp > 0:\n    turn = turn + 1\n    print(f\"[{turn}턴] 보스 \" + \"█\" * (boss_hp // 10) + f\" {boss_hp}   내 HP \" + \"♥\" * my_hp)\n    if turn % 3 == 1:\n        answer = input(\"보스: 치킨 뼈는 어디에 버릴까? (1 음식물 / 2 종량제 봉투): \")\n        right = \"2\"\n    elif turn % 3 == 2:\n        answer = input(\"보스: 영수증은? (1 종량제 봉투 / 2 종이류): \")\n        right = \"1\"\n    else:\n        answer = input(\"보스: 쓰레기섬은 걸어 다닐 수 있다? (1 O / 2 X): \")\n        right = \"2\"\n    if answer == right:\n        boss_hp = boss_hp - 40\n        print(\"명중! 보스에게 40 데미지!\")\n    else:\n        my_hp = my_hp - 1\n        print(\"틀렸다! 보스의 반격!\")\nif boss_hp <= 0:\n    print(f\"{name}, 쓰레기섬 탈출 성공!\")\nelse:\n    print(\"GAME OVER... 다시 도전?\")\nprint(f\"RESULT|{name}|{turn}턴|남은 HP {my_hp}\")", "import game, random, time\n\nname = input(\"용사 이름: \")\nmy_hp = 5\nboss_hp = 200\nturn = 0\ncombo = 0\nrage = False\ngame.start(f\"{name}의 쓰레기섬 탈출\")\ngame.monster(\"페트라곤\", boss_hp)\ngame.my_hp(my_hp)\nprint(f\"===== {name}의 쓰레기섬 탈출 =====\")\nprint(\"⏱ 7초 안에 맞혀야 공격이 들어간다!\")\n\nwhile boss_hp > 0 and my_hp > 0:\n    turn = turn + 1\n    print(f\"[{turn}턴] 보스 HP {boss_hp}   내 HP \" + \"♥\" * my_hp)\n    q = random.randint(1, 6)\n    if q == 1:\n        question = \"치킨 뼈는? (1 음식물 / 2 종량제 봉투 / 3 플라스틱): \"\n        right = \"2\"\n    elif q == 2:\n        question = \"영수증은? (1 종이류 / 2 플라스틱 / 3 종량제 봉투): \"\n        right = \"3\"\n    elif q == 3:\n        question = \"귤껍질은? (1 음식물 / 2 종량제 봉투 / 3 종이류): \"\n        right = \"1\"\n    elif q == 4:\n        question = \"다 쓴 칫솔은? (1 플라스틱 / 2 종량제 봉투 / 3 캔류): \"\n        right = \"2\"\n    elif q == 5:\n        question = \"우유팩은? (1 일반 종이와 함께 / 2 종량제 봉투 / 3 종이팩 따로): \"\n        right = \"3\"\n    else:\n        question = \"태평양 쓰레기섬은 걸어 다닐 수 있다? (1 O / 2 X): \"\n        right = \"2\"\n    game.say(question.split(\"?\")[0] + \"?\")\n\n    start = time.time()\n    answer = input(question)\n    spent = time.time() - start\n\n    if answer == right and spent <= 7:\n        combo = combo + 1\n        damage = random.randint(20, 35) + combo * 5\n        if random.randint(1, 5) == 1:\n            damage = damage * 2\n            game.effect(\"critical\", damage)\n            print(f\"크리티컬!! {damage} 데미지! ({combo}콤보)\")\n        else:\n            game.effect(\"hit\", damage)\n            print(f\"명중! {damage} 데미지! ({combo}콤보)\")\n        boss_hp = boss_hp - damage\n        game.boss_hp(boss_hp)\n    else:\n        if answer == right:\n            print(f\"정답이지만 너무 느렸다! ({spent:.1f}초)\")\n        else:\n            print(f\"틀렸다! 정답은 {right}번\")\n        combo = 0\n        attack = 1\n        if rage:\n            attack = 2\n        my_hp = my_hp - attack\n        game.effect(\"hurt\", attack)\n        game.my_hp(my_hp)\n        print(f\"보스의 반격! 내 HP -{attack}\")\n\n    if boss_hp > 0 and boss_hp <= 100 and rage == False:\n        rage = True\n        game.say(\"크아아! 분노 모드! 반격이 두 배다!\")\n        print(\"⚠️ 페트라곤이 분노했다! 이제 반격 데미지 2배\")\n\nif boss_hp <= 0:\n    game.effect(\"win\")\n    if turn <= 5 and my_hp >= 4:\n        rank = \"S\"\n    elif turn <= 8:\n        rank = \"A\"\n    else:\n        rank = \"B\"\n    print(f\"{name}, 쓰레기섬 탈출 성공! 랭크 {rank}\")\nelse:\n    game.effect(\"lose\")\n    rank = \"F\"\n    print(\"GAME OVER... 다시 도전?\")\nprint(f\"RESULT|{name}|{rank}랭크 · {turn}턴|남은 HP {my_hp}\")", "import game, random, time\n\nname = input(\"용사 이름: \")\nmy_hp = 5\nboss_hp = 200\nturn = 0\ncombo = 0\nrage = False\ndeck = list(range(1, 11))     # 문제 번호 1~10 카드 묶음\nrandom.shuffle(deck)          # 카드를 섞어 두고 차례대로 뽑으면 중복이 없어요\ngame.start(f\"{name}의 쓰레기섬 탈출\")\ngame.monster(\"페트라곤\", boss_hp)      # ✏️ 몬스터: 페트라곤, 캔고블린, 비닐유령\ngame.my_hp(my_hp)\nprint(f\"===== {name}의 쓰레기섬 탈출 =====\")\nprint(\"⏱ 7초 안에 맞혀야 공격이 들어간다!\")\n\nwhile boss_hp > 0 and my_hp > 0:\n    turn = turn + 1\n    print(f\"[{turn}턴] 보스 HP {boss_hp}   내 HP \" + \"♥\" * my_hp)\n    q = deck[(turn - 1) % 10]    # 섞은 순서대로 한 장씩 (10턴이 넘으면 처음부터 다시)\n    # ✏️ 아래 문제와 정답(right)을 우리 조가 조사한 내용으로 바꿔 보세요\n    if q == 1:\n        question = \"치킨 뼈는? (1 음식물 / 2 종량제 봉투 / 3 플라스틱): \"\n        right = \"2\"\n    elif q == 2:\n        question = \"영수증은? (1 종이류 / 2 플라스틱 / 3 종량제 봉투): \"\n        right = \"3\"\n    elif q == 3:\n        question = \"귤껍질은? (1 음식물 / 2 종량제 봉투 / 3 종이류): \"\n        right = \"1\"\n    elif q == 4:\n        question = \"다 쓴 칫솔은? (1 플라스틱 / 2 종량제 봉투 / 3 캔류): \"\n        right = \"2\"\n    elif q == 5:\n        question = \"우유팩은? (1 일반 종이와 함께 / 2 종량제 봉투 / 3 종이팩 따로): \"\n        right = \"3\"\n    elif q == 6:\n        question = \"달걀 껍데기는? (1 음식물 / 2 종량제 봉투 / 3 종이류): \"\n        right = \"2\"\n    elif q == 7:\n        question = \"기름이 묻은 피자 상자는? (1 종이류 / 2 음식물 / 3 종량제 봉투): \"\n        right = \"3\"\n    elif q == 8:\n        question = \"깨진 유리컵은? (1 신문지에 싸서 종량제 봉투 / 2 유리병류 / 3 플라스틱): \"\n        right = \"1\"\n    elif q == 9:\n        question = \"다 마신 투명 생수병은? (1 라벨째 플라스틱 / 2 라벨 떼고 찌그러뜨려 투명 페트병 / 3 종량제 봉투): \"\n        right = \"2\"\n    else:\n        question = \"태평양 쓰레기섬은 걸어 다닐 수 있다? (1 O / 2 X): \"\n        right = \"2\"\n    game.say(question.split(\"?\")[0] + \"?\")\n\n    start = time.time()\n    answer = input(question)\n    spent = time.time() - start\n\n    if answer == right and spent <= 7:\n        combo = combo + 1\n        damage = random.randint(20, 35) + combo * 5\n        if random.randint(1, 5) == 1:\n            damage = damage * 2\n            game.effect(\"critical\", damage)\n            print(f\"크리티컬!! {damage} 데미지! ({combo}콤보)\")\n        else:\n            game.effect(\"hit\", damage)\n            print(f\"명중! {damage} 데미지! ({combo}콤보)\")\n        boss_hp = boss_hp - damage\n        game.boss_hp(boss_hp)\n    else:\n        if answer == right:\n            print(f\"정답이지만 너무 느렸다! ({spent:.1f}초)\")\n        else:\n            print(f\"틀렸다! 정답은 {right}번\")\n        combo = 0\n        attack = 1\n        if rage:\n            attack = 2\n        my_hp = my_hp - attack\n        game.effect(\"hurt\", attack)\n        game.my_hp(my_hp)\n        print(f\"보스의 반격! 내 HP -{attack}\")\n\n    if boss_hp > 0 and boss_hp <= 100 and rage == False:\n        rage = True\n        game.say(\"크아아! 분노 모드! 반격이 두 배다!\")\n        print(\"⚠️ 페트라곤이 분노했다! 이제 반격 데미지 2배\")\n\nif boss_hp <= 0:\n    game.effect(\"win\")\n    if turn <= 5 and my_hp >= 4:\n        rank = \"S\"\n    elif turn <= 8:\n        rank = \"A\"\n    else:\n        rank = \"B\"\n    print(f\"{name}, 쓰레기섬 탈출 성공! 랭크 {rank}\")\nelse:\n    game.effect(\"lose\")\n    rank = \"F\"\n    print(\"GAME OVER... 다시 도전?\")\nprint(f\"RESULT|{name}|{rank}랭크 · {turn}턴|남은 HP {my_hp}\")"], "2": ["name = \"___\"          # 내 캐릭터 이름\njob = \"분리수거 마스터\"   # 직업도 바꿔 보세요\nlevel = 1\nhp = 100\nweapon = \"___\"        # 내 무기 (예: 찌그러진 텀블러)\nprint(\"+----------------------------+\")\nprint(f\"|  {name}  Lv.{level}\")\n# 여기에 직업, HP, 무기를 출력하는 줄을 써 보세요\n\nprint(\"+----------------------------+\")\nlevel = 2\nprint(f\"띠링! 레벨업! 이제 Lv.{level}\")\nprint(f\"CARD|{name}|{job}|Lv.{level}|HP {hp}|{weapon}\")"], "3": ["ramen = 1500\ncola = 2000\njelly = 1200\ntotal = ___                 # 컵라면 2개 + 콜라 + 젤리\nchange = 10000 - total\nprint(\"====== 애월중 매점 영수증 ======\")\nprint(f\"컵라면 x2      {ramen * 2}원\")\nprint(f\"콜라 x1        {cola}원\")\nprint(f\"젤리 x1        {jelly}원\")\nprint(\"------------------------------\")\nprint(f\"합계           {total}원\")\nprint(f\"거스름돈       {change}원\")\nprint(f\" = 1000원 {___}장 + 동전 {___}원\")   # 몫과 나머지!\n\nattack = 27\ndamage = attack * 2 - 4\nboss_hp = 320\nprint(f\"텀블러 공격! {damage} 데미지!\")\nprint(f\"{boss_hp // damage}번 때려도 보스 HP가 {___} 남는다\")"], "4": ["name = input(\"캐릭터 이름: \")\npower = input(\"공격력 (1~50): \")\nprint(f\"{name} 탄생! 공격력 {power}\")\nprint(f\"레벨업! 공격력이 {power * 2}이(가) 되었다\")\n# 공격력 20을 넣었는데 2020이 나온다면? 버그를 고쳐 보세요!\nprint(f\"CARD|{name}|신입 용사|Lv.2|HP 100|공격력 {power * 2}\")"], "5": ["monster = \"페트라곤\"\nlabel = input(\"라벨을 뜯었나? (y/n): \") == \"y\"\ncrushed = input(\"찌그러뜨렸나? (y/n): \") == \"y\"\nprint(f\"{monster} 약점 공격 성공: {label ___ crushed}\")   # and? or?\npower = int(input(\"내 공격력: \"))\nprint(f\"한 방에 쓰러뜨릴 수 있나? {power ___ 50}\")        # 비교 연산자를 넣어요"], "9": ["분리배출 = True\nprint(\"--- 올바른 분리배출 도우미 가동합니다 ---\")\n\nwhile 분리배출:\n    쓰레기 = input(\"쓰레기 종류 입력 (플라스틱 / 페트병 / 종료): \")\n    if 쓰레기 == \"플라스틱\":\n        print(\"깨끗이 씻어서 버리기!\")\n    elif 쓰레기 == \"페트병\":\n        print(\"라벨 뜯고 찌그러뜨려서 버리기!\")\n    elif 쓰레기 == \"종료\":\n        분리배출 = False\n        print(\"도우미를 종료합니다. 지구를 아껴줘서 고마워요!\")\n    # 새 품목을 elif로 추가하고, 모르는 쓰레기는 else로 안내해 보세요"]};

// 버그 잡기 미션: AI가 짜 준 코드인데 뭔가 이상하다!
export const DEBUG = {
  2: {
    title: "보스 소개 화면이 이상해",
    bugs: 3,
    code: `name = "페트라곤"
hp = 100
attack = 25
print("보스 등장: {name}")
print(f"체력: {HP}")
print("공격력:" attack)`,
    expected: "보스 등장: 페트라곤\n체력: 100\n공격력: 25",
    check: { out: ['보스 등장: 페트라곤', '체력: 100', '공격력: ?25'], outNot: ['\\{name\\}'] },
    hints: ["오류 메시지가 가리키는 줄부터 고쳐요. 쉼표(,)가 빠진 곳은?", "변수 이름은 대문자와 소문자를 구별해요. hp와 HP는 다른 변수!", "{name}이 그대로 보인다면 따옴표 앞에 무엇이 빠졌을까?"],
  },
  3: {
    title: "매점 계산기가 돈을 잘못 계산해",
    bugs: 3,
    code: `price = 1500
count = 3
total = price + count
print(f"합계: {total}원")
money = 5000
print(f"거스름돈: {total - money}원")
print(f"과자 10개를 4명이 나누면 {10 / 4}개씩, {10 // 4}개 남음")`,
    expected: "합계: 4500원\n거스름돈: 500원\n과자 10개를 4명이 나누면 2개씩, 2개 남음",
    check: { out: ['합계: 4500원', '거스름돈: 500원', '2개씩, 2개 남음'] },
    hints: ["1500원짜리 3개면 더하기일까 곱하기일까?", "거스름돈은 (낸 돈 - 합계)", "나누어 주는 개수는 몫(//), 남는 개수는 나머지(%)"],
  },
  4: {
    title: "나이 계산기가 오류를 내",
    bugs: 2,
    code: `age = input("지금 나이: ")
print(f"10년 뒤 나이: {age + 10}")
power = input("공격력: ")
buff = input("버프: ")
print(f"총 공격력: {power + buff}")`,
    expected: "지금 나이: 15\n10년 뒤 나이: 25\n공격력: 20\n버프: 5\n총 공격력: 25   ← 205가 나오면 아직 버그!",
    check: { out: ['10년 뒤 나이: \\d+', '총 공격력: \\d+'], codeMin: { 'int': 3 } },
    hints: ["input()으로 받은 값은 항상 문자열(str)이에요.", "\"20\" + \"5\"는 \"205\". 숫자로 더하려면?", "int(input(\"...\")) 처럼 받자마자 바꿀 수 있어요."],
  },
  5: {
    title: "약점 스캐너가 거짓말을 해",
    bugs: 3,
    code: `hp = 30
weak = "불"
print(f"HP가 30 이상인가? {hp > 30}")
print(f"HP가 딱 30인가? {hp = 30}")
print(f"약점이 물이고 HP가 50 이하면 공격 기회! {weak == '물' or hp <= 50}")`,
    expected: "HP가 30 이상인가? True\nHP가 딱 30인가? True\n약점이 물이고 HP가 50 이하면 공격 기회! False",
    check: { out: ['30 이상인가\\? True', '딱 30인가\\? True', '공격 기회! False'] },
    hints: ["\"같다\"는 = 하나가 아니라 == 두 개!", "\"이상\"은 30도 포함해요. > 와 >= 의 차이는?", "\"~이고\"는 둘 다 맞아야 해요. or 일까 and 일까?"],
  },
  7: {
    title: "쓰레기 줍기 로봇이 멈추지 않아",
    bugs: 3,
    code: `for i in range(1, 5):
    print(f"{i}번째 쓰레기 줍기")
    print("줍기 끝!")

hp = 10
while hp > 0:
    print(f"보스 HP {hp}")
    hp - 3
print("보스 격파!")`,
    expected: "1번째 쓰레기 줍기\n2번째 쓰레기 줍기\n3번째 쓰레기 줍기\n4번째 쓰레기 줍기\n5번째 쓰레기 줍기\n줍기 끝!\n보스 HP 10\n보스 HP 7\n보스 HP 4\n보스 HP 1\n보스 격파!",
    check: { out: ['5번째 쓰레기 줍기', '보스 HP 1\\b', '보스 격파'], outNot: ['6번째', '줍기 끝![\\s\\S]*줍기 끝!', '보스 HP -'] },
    hints: ["range(1, 5)는 1, 2, 3, 4까지만이에요.", "\"줍기 끝!\"이 여러 번 나온다면 들여쓰기를 확인!", "무한 반복이면 [■ 멈추기]. hp - 3 은 계산만 하고 hp를 바꾸지 않아요."],
  },
  8: {
    title: "등급 판정기가 95점을 B라고 해",
    bugs: 3,
    code: `score = 95
if score >= 70:
    print("B등급")
elif score >= 90:
    print("A등급")
else
    print("다시 도전")

answer = "2"
if answer = "2":
    print("정답! 보스에게 반격!")`,
    expected: "A등급\n정답! 보스에게 반격!",
    check: { out: ['A등급', '정답!'], outNot: ['B등급'] },
    hints: ["else 뒤에도 콜론(:)이 필요해요.", "if 안에서 \"같다\"는 ==", "if-elif는 위에서부터 처음 맞는 하나만 실행해요. 95점은 70 이상에도 맞으니 조건 순서를 바꿔 볼까요?"],
  },
};

// 생각해 보기 도움말: 짧은 설명 + 떠올릴 거리(눌러서 하나씩 보기) + 문장 시작
export const THINK_HELP = {
  2: {
    intro: 'AI에게 "게임 만들어 줘"라고 하면 코드가 나와요. 그런데 그 코드가 맞는지, 틀렸다면 어디를 고칠지는 누가 판단할까요?',
    clues: [
      '외국어 번역기가 있어도 영어를 배우는 이유와 비슷할까, 다를까?',
      'AI가 준 코드에 버그가 있으면? 오늘 버그 잡기 미션을 떠올려 봐요.',
      'AI에게 정확하게 시키려면 "변수", "반복" 같은 말을 알아야 하지 않을까?',
    ],
    starter: '그래도 언어를 배워야 하는 이유는 _ 때문이다.',
  },
  3: {
    intro: '나머지(%)는 "똑같이 나누고 남는 것"을 구해요. 예) 사탕 20개를 3명이 똑같이 나누면 몇 개 남을까? → 20 % 3 = 2. 아래 예처럼 내 주변에서 하나 찾아 식을 써 보세요.',
    clues: [
      '모둠 나누기: 우리 반 22명이 4명씩 모둠을 만들면 몇 명이 남을까? → 22 % 4 = ?',
      '시계: 130분은 2시간 하고 몇 분? → 130 % 60 = ?',
      '짝수·홀수: 15 % 2 의 답이 0이면 짝수, 1이면 홀수. 15는?',
      '게임: 3턴마다 보스가 필살기를 써요. 턴 % 3 이 0인 턴에 필살기! 9턴에는 쓸까?',
    ],
    starter: '___ 할 때 나머지를 쓸 수 있다. 식: _ % _ = _',
  },
  4: {
    intro: '어떤 언어든 키보드 입력은 일단 "글자"로 들어와요. 파이썬은 그걸 몰래 숫자로 바꾸지 않고, 바꾸는 일을 우리에게 맡겨요.',
    clues: [
      '나이를 물었는데 누가 "열다섯"이라고 치면? 숫자로 받기로 했다면 어떻게 될까?',
      'input()으로 받은 "3"과 "5"를 더하면 8일까 "35"일까? 실습에서 확인해 봐요.',
      'C·자바는 "정수로 받아!"라고 미리 정할 수 있어요. 그런데 거기에 글자를 치면 오류가 나요. 어느 쪽이 더 안전할까?',
      '옛날 파이썬 2의 input()은 입력을 코드처럼 실행해서 숫자로 바꿔 줬어요. 그런데 입력칸에 명령어를 넣으면 그대로 실행되는 문제가 생겨서, 파이썬 3부터는 무조건 문자열로 받게 바뀌었어요.',
    ],
    starter: '파이썬이 입력을 문자열로 받는 이유는 _ 때문이다.',
  },
  5: {
    intro: '숫자는 더하고, 글자는 이어 붙이고, True/False는 "맞다·아니다"를 나타내요. 할 수 있는 일이 서로 달라요.',
    clues: [
      '"3" + "3"은 "33", 3 + 3은 6. 같은 3인데 왜 결과가 다를까?',
      '이름에 나눗셈을 할 수 있을까? 자료형마다 할 수 있는 연산이 달라요.',
      'print(3 > 2) 를 실행하면 3도 2도 아닌 True가 나와요. "맞다·아니다"만 담는 bool이라는 자료형이 따로 있는 이유는 뭘까?',
    ],
    starter: '자료형을 나누는 이유는 _ 때문이다.',
  },
  7: {
    intro: 'for는 "몇 번 할지 알 때"(5번 반복), while은 "언제 멈출지 조건만 알 때"(체력이 0이 될 때까지) 주로 써요.',
    clues: [
      '줄넘기 100번 하기 vs 지칠 때까지 줄넘기 하기. 어느 게 for, 어느 게 while 같아?',
      'while True를 실행했을 때 무슨 일이 있었지? 컴퓨터와 배터리는 어떻게 될까?',
      '다른 언어에는 do-while(일단 한 번 하고 조건 검사)도 있어요. 엔트리·스크래치의 "계속 반복하기", "~까지 반복하기"는 어느 쪽과 닮았을까?',
      '게임은 사실 "종료 버튼을 누를 때까지" 도는 거대한 반복문이에요.',
    ],
    starter: 'for는 _ 때, while은 _ 때 쓰면 좋다.',
  },
  8: {
    intro: 'if를 여러 개 쓰면 조건을 전부 하나하나 검사해요. if-elif-else는 맞는 것 하나를 찾으면 나머지는 건너뛰어요.',
    clues: [
      '점수 95점: if 점수>=90: A / if 점수>=80: B 로 쓰면 A와 B가 둘 다 나와요. 왜일까?',
      'elif는 "아니면 혹시"라는 뜻. 하나만 골라야 할 때 좋아요.',
      '중첩은 "만약 비가 오면 → 그 안에서 만약 우산이 있으면"처럼 조건 안에 조건이에요.',
    ],
    starter: 'if만 나열하면 _, if-elif-else는 _, 중첩은 _ 할 때 좋다.',
  },
  6: {
    intro: '사람의 말은 뜻이 여러 가지일 수 있지만, 컴퓨터에게 주는 명령은 딱 한 가지 뜻이어야 해요. 그래서 프로그래밍 언어는 짧고 정확한 단어를 골라 써요.',
    clues: [
      '"조금 앞으로 가"는 몇 걸음일까? 컴퓨터는 forward 50 처럼 숫자가 필요해요.',
      '엔트리는 블록 글자가 한국어예요. 그런데 엔트리로 만든 것도 결국 0과 1로 바뀌어 실행돼요.',
      '한글로 코드를 쓰는 언어도 실제로 있어요(예: 한글 글자 모양으로 명령하는 "아희"). 그런데 왜 널리 쓰이지 않았을까?',
      '전 세계 개발자가 같은 코드를 읽고 고치려면 어떤 말이 편할까?',
    ],
    starter: '한국어로 명령하는 언어가 있다면 ___ 점은 좋지만, ___ 점은 어려울 것 같다.',
  },
  9: {
    intro: '보스 = 우리가 해결할 문제, 무기 = 그 문제를 해결하는 올바른 행동이나 지식이에요.',
    clues: [
      '예) 보스 "미세플라스틱 해파리" → 무기 "텀블러 쓰기", "세탁망 쓰기"',
      '예) 보스 "전기 먹는 하마" → 무기 "플러그 뽑기", "계단 이용하기"',
      '틀린 상식(루머)을 고르면 내가 데미지를 입는 방식도 좋아요.',
    ],
    starter: '우리 보스는 _, 무기는 _ 이다.',
  },
  10: {
    intro: 'AI는 그럴듯하지만 틀린 코드를 줄 때가 있어요. 오류 메시지를 읽고, 원인을 찾아 고친 경험을 떠올려 봐요.',
    clues: [
      '오류 메시지에서 몇 번째 줄인지, 어떤 종류(NameError, TypeError…)인지 읽었나요?',
      'int() 변환, 들여쓰기, 따옴표처럼 이번 수업에서 배운 것 중 도움이 된 건?',
      '혼자 못 고쳤다면, 무엇을 더 알면 고칠 수 있었을까?',
    ],
    starter: 'AI 코드가 틀렸을 때 나는 _ 해서 고쳤다. / _ 을 알았다면 고칠 수 있었다.',
  },
};

// ===================== 2일차 (12-07 사용자 요청으로 교시 순서에 맞게 재구성) =====================
// 1교시 6 = 어제 돌아보기·블록 코딩의 뿌리, 2교시 7 = 반복, 3교시 8 = 조건문, 4교시 9 = 조사+프로젝트, 5교시 10 = 출시·리뷰·카훗·시상
// 학생 화면에는 period(교시)로 표시하고, 저장 번호(차시)는 그대로 6~10을 씀

Object.assign(LEARN, {
  6: [
    { stage: 'history', title: 'LOGO 거북이에서 스크래치·엔트리까지',
      intro: '어제 5교시에 파이썬 거북이(turtle)로 정사각형을 그렸죠? 그 거북이는 60년 가까이 된 아주 오래된 친구예요. 블록 코딩도 이 거북이에서 시작됐어요.',
      timeline: [
        ['1967', 'LOGO 탄생', '미국의 월리 퓨어지그, 시모어 페퍼트, 신시아 솔로몬이 어린이도 쓸 수 있는 언어 LOGO를 만들었어요. 이름은 그리스어 "로고스(말, 생각)"에서 왔어요.'],
        ['1970 무렵', '바닥을 기는 거북이 로봇', 'MIT에서 펜이 달린 거북이 로봇에게 FORWARD 100, RIGHT 90 처럼 명령해 종이에 그림을 그렸어요. 나중에 화면 속 거북이가 됐어요.'],
        ['1980', '책 「마인드스톰」', '페퍼트가 "아이들은 컴퓨터에게 무언가를 가르치면서 배운다"는 생각을 책으로 썼어요.'],
        ['1990년대', 'Alice', '3D 캐릭터를 끌어다 놓으며 애니메이션과 이야기를 만드는 교육용 언어.'],
        ['1998', '레고 마인드스톰', '페퍼트의 책 이름을 딴 로봇 키트. 블록을 이어 붙여 로봇을 움직였어요.'],
        ['2007.5', '스크래치', 'MIT 미디어랩(미첼 레스닉 팀)이 공개. 블록끼리만 끼워지니까 오타·문법 오류가 생기지 않아요. (2013년 2.0, 2019년 3.0)'],
        ['2013', '엔트리', '한국에서 만든 블록 코딩. 블록 글자가 한국어라 우리나라 학교에서 많이 써요.'],
      ],
      compare: { title: '정사각형 그리기, 세 가지 언어로', cols: [
        ['LOGO (1967)', 'REPEAT 4 [FORWARD 100 RIGHT 90]'],
        ['엔트리 (블록)', '4 번 반복하기\n  이동 방향으로 100 만큼 움직이기\n  방향을 90° 만큼 회전하기'],
        ['파이썬 turtle', 'for i in range(4):\n    t.forward(100)\n    t.right(90)'],
      ] },
      items: [
        ['🐢', '왜 거북이?', '바닥을 천천히 기어 다니는 둥근 로봇이 거북이를 닮아서! 어제 쓴 파이썬 turtle 모듈도 이 이름을 물려받았어요.'],
        ['🧩', '블록 = 글자 코드', '"10번 반복하기" 블록은 for, "만일 ~라면" 블록은 if. 모양만 다르고 생각하는 방법은 같아요. 오늘 2·3교시에 직접 연결해 봐요.'],
        ['🌏', '사람의 말로 명령', 'FORWARD, RIGHT, REPEAT는 영어권 사람에게는 평소 말 그대로예요. 프로그래밍 언어는 사람이 읽을 수 있게 만든 "중간 언어"랍니다.'],
      ],
      video: { title: '옛날 TV 교육 프로그램으로 LOGO 보기 (Bits and Bytes)', url: 'https://www.youtube.com/watch?v=pGPu2HSSAco' },
      fun: '스크래치와 엔트리 이전에는 LOGO, 레고 마인드스톰, Alice 같은 교육용 언어가 있었어요. 모두 "코딩을 놀이처럼"이라는 페퍼트의 생각을 이어받았어요.' },
    { stage: 'turtle', title: '터틀 아카데미: 거북이에게 영어로 명령하기',
      intro: 'Turtle Academy는 LOGO를 웹에서 바로 해 볼 수 있는 사이트예요. 왼쪽 칸에 명령을 쓰고 Run을 누르면 거북이가 움직여요. (회원가입 없이 Playground에서 하면 돼요)',
      items: [
        ['⬆️', 'forward 100 (fd 100)', '앞으로 100걸음'],
        ['↪️', 'right 90 (rt 90)', '오른쪽으로 90도 돌기'],
        ['↩️', 'left 90 (lt 90)', '왼쪽으로 90도 돌기'],
        ['🔁', 'repeat 4 [fd 100 rt 90]', '[ ] 안을 4번 반복 → 정사각형!'],
        ['✏️', 'penup (pu) / pendown (pd)', '펜 들기(선 없이 이동) / 펜 내리기'],
        ['🧽', 'cs', '화면 지우고 처음으로 (clearscreen)'],
      ],
      challenges: ['repeat 3 [fd 100 rt 120] → 삼각형', 'repeat 5 [fd 100 rt 144] → 별 ⭐', 'repeat 36 [fd 10 rt 10] → 원', 'repeat 12 [repeat 4 [fd 50 rt 90] rt 30] → 꽃 🌸 (반복 속의 반복!)'],
      links: [{ title: '터틀 아카데미 열기', url: 'https://turtleacademy.com/' }],
      fun: '영어를 쓰는 사람에게 "forward 100"은 "앞으로 100 가"라는 평소 말이에요. 우리에게 "앞으로 100 가"를 컴퓨터가 알아듣는 것과 같은 느낌이죠!' },
    { stage: 'translate', title: '사람의 말 → 프로그래밍 언어 → 컴퓨터의 말',
      intro: 'CPU(컴퓨터의 두뇌)는 파이썬도 영어도 못 알아들어요. 오직 0과 1로 된 기계어만 알아요. 그래서 중간에서 "번역"이 일어나요.',
      items: [
        ['🗣️', '① 사람의 말', '"앞으로 100만큼 가"'],
        ['🐢', '② LOGO (영어 명령)', 'forward 100'],
        ['🐍', '③ 파이썬', 't.forward(100)'],
        ['🔢', '④ 바이트코드', 'LOAD_NAME t / LOAD_ATTR forward / LOAD_CONST 100 / CALL … 파이썬 가상 기계가 읽는 명령'],
        ['💡', '⑤ 기계어', '10111000 01100100 00000000 … CPU가 실제로 실행하는 0과 1'],
      ],
      fun: '아래 실행기에서 내 코드를 넣고 ▶ 실행하면, 파이썬이 실제로 만든 바이트코드와 그 0과 1을 볼 수 있어요. 한 줄짜리 코드가 생각보다 많은 명령으로 바뀌어요!' },
    { stage: 'maze', title: 'Blockly Games 미로: 알고리즘 맛보기',
      intro: '알고리즘은 "문제를 해결하는 순서"예요. 미로는 10단계! 뒤로 갈수록 반복과 조건이 필요해요. 블록 개수를 줄이는 것도 도전해 보세요.',
      items: [
        ['1️⃣', '1~2단계: 순서', '앞으로, 왼쪽, 오른쪽 블록을 차례대로. 순서가 바뀌면 벽에 부딪혀요.'],
        ['🔁', '3~5단계: 반복', '"도착할 때까지 반복" 블록 하나로 긴 길을 한 번에. 2교시 while과 같은 생각!'],
        ['❓', '6~9단계: 만약', '"만약 왼쪽에 길이 있으면" 블록. 3교시 if와 같은 생각!'],
        ['🧱', '10단계: 왼손 법칙', '왼손으로 벽을 짚고 계속 따라가면 결국 출구가 나와요. 이걸 블록으로 바꾸면?'],
      ],
      links: [{ title: 'Blockly Games 미로 열기', url: 'https://blockly.games/maze?lang=ko' }],
      fun: '로봇 청소기도 비슷한 알고리즘으로 방을 돌아다녀요. "벽을 만나면 돌고, 아니면 앞으로" 를 계속 반복!' },
  ],
});
LEARN[7] = [...(LEARN[7] || []), { stage: 'practice', title: '반복이란? 같은 일을 여러 번',
  intro: '1부터 100까지 출력하려면 print를 100줄 써야 할까요? 반복 구조를 쓰면 두세 줄이면 돼요. 파이썬 반복문은 for와 while 두 가지예요.',
  items: [
    ['🔁', 'for i in range(5):', 'i가 0, 1, 2, 3, 4로 바뀌면서 5번. range(1, 6)이면 1부터 5까지 (끝 숫자는 빠져요!)'],
    ['♾️', 'while 조건:', '조건이 True인 동안 계속. 조건을 언젠가 False로 만들지 않으면 무한 반복!'],
    ['↩️', '들여쓰기 4칸', '반복할 줄은 4칸 들여 쓰기. 들여쓰기를 끝낸 줄은 반복이 다 끝난 뒤에 한 번 실행돼요.'],
  ] }];
LEARN[8] = [...(LEARN[8] || []), { stage: 'practice', title: '조건문: 갈림길에서 고르기',
  intro: '프로그램도 상황에 따라 다르게 움직여야 해요. "만약 비가 오면 우산, 아니면 모자"처럼요.',
  items: [
    ['❓', 'if 조건:', '조건이 True일 때만 안쪽 줄을 실행'],
    ['↔️', 'else:', '위 조건이 False일 때 실행 (조건을 쓰지 않아요)'],
    ['↪️', 'elif 조건:', '앞 조건이 False일 때 다음 조건을 검사. 위에서부터 처음 맞는 하나만 실행!'],
    ['⚠️', '콜론과 들여쓰기', 'if, elif, else 줄 끝에는 콜론(:), 안쪽 줄은 4칸 들여 쓰기'],
  ],
  fun: '😂 프로그래머 남편 이야기: 아내가 "우유 하나 사 와. 계란 있으면 6개 사 와."라고 했더니, 남편이 우유를 6개 사 왔대요. "계란이 있으면 (우유를) 6개"로 알아들은 거죠. 사람 말은 뜻이 여러 가지일 수 있지만 코드는 하나뿐! 실습 6·7번에서 두 가지 뜻을 직접 코드로 써 봐요.' }];

// 엔트리 블록 ↔ 파이썬 (2·3교시 실습 위에 표시)
export const ENTRY = {
  7: { title: '엔트리 반복 블록 = 파이썬 반복문', rows: [
    { block: '10 번 반복하기', py: 'for i in range(10):\n    명령', note: '횟수가 정해진 반복' },
    { block: '계속 반복하기', py: 'while True:\n    명령', note: '끝없이 반복 (게임의 메인 루프!)' },
    { block: '〈참〉 인 동안 반복하기', py: 'while 조건:\n    명령', note: '조건이 True인 동안 반복' },
    { block: '〈참〉 이 될 때까지 반복하기', py: 'while not 조건:\n    명령', note: '조건이 True가 되면 멈춤. not 은 "아니다"라는 뜻' },
  ],
  diff: { title: '"인 동안"과 "될 때까지"는 뭐가 다를까?',
    lines: ['인 동안 반복하기: 조건이 참이면 계속 돌고, 거짓이 되면 멈춰요.', '될 때까지 반복하기: 반대로 조건이 거짓이면 계속 돌고, 참이 되는 순간 멈춰요.', '그래서 같은 일을 두 블록으로 다 만들 수 있어요. 조건만 반대로 쓰면 돼요! 파이썬에는 while 하나뿐이라, "될 때까지"는 조건을 뒤집어(not, 또는 반대 비교) while로 써요.'],
    ex: [['라면 물이 100도보다 낮은 〈동안〉 기다리기', 'while temp < 100:'], ['라면 물이 100도 이상이 〈될 때까지〉 기다리기', 'while not temp >= 100:   # = while temp < 100:']],
    note: '둘 다 20, 40, 60, 80도에서 기다리고 100도가 되면 멈춰요. 결과는 같고 말하는 방향만 달라요!' } },
  8: { title: '엔트리 만일 블록 = 파이썬 조건문', rows: [
    { block: '만일 〈참〉 (이)라면', py: 'if 조건:\n    명령', note: '조건이 맞을 때만' },
    { block: '만일 〈참〉 (이)라면 … 아니면', py: 'if 조건:\n    명령1\nelse:\n    명령2', note: '둘 중 하나는 꼭 실행' },
    { block: '"아니면" 안에 또 "만일"', py: 'if 조건1:\n    명령1\nelif 조건2:\n    명령2\nelse:\n    명령3', note: '엔트리에는 elif 블록이 없어서 아니면 안에 만일을 넣어요. 파이썬은 elif 한 단어로!' },
    { block: '만일 블록 두 개를 위아래로', py: 'if 조건1:\n    명령1\nif 조건2:\n    명령2', note: '두 조건을 따로따로 검사해서 둘 다 실행될 수도 있어요 (실습 5번에서 확인!)' },
  ],
  diff: { title: 'if만 여러 개 써도 될 때 vs elif를 써야 할 때',
    lines: ['서로 상관없는 일이라 둘 다 일어나도 되면 → if를 따로따로! 엔트리 게임에서 "만일 벽에 닿았다면 튕기기"와 "만일 점수가 10점 이상이라면 게임 끝내기"는 따로 쓴 만일 블록 두 개예요. 벽에 닿으면서 10점이 될 수도 있으니까 둘 다 실행돼야 해요.', '여러 개 중 딱 하나만 골라야 하면 → if-elif-else! 점수 등급(A·B·C), 미세먼지 등급처럼 동시에 둘이 될 수 없는 경우예요.', '프로그래머 남편 이야기도 같아요. "우유 1개 사기"와 "계란이 있으면 계란 6개 사기"는 서로 다른 일이라 따로 명령한 거예요.'],
    ex: [['따로따로 if: 둘 다 실행될 수 있어요', 'if touch_wall:\n    print("튕기기!")\nif score >= 10:\n    print("게임 끝!")'], ['if-elif-else: 하나만 골라요', 'if score >= 90:\n    print("A")\nelif score >= 80:\n    print("B")\nelse:\n    print("C")']],
    note: '질문해 보기: "이 두 조건이 동시에 참일 수 있나? 그때 둘 다 실행돼야 하나?" 그렇다면 if 따로, 아니면 elif!' } },
};

// 웹앱 안 실습 (learnX 대신, 12-07 사용자 요청: 입력 칸이 크고, 바로 채점하고, 문제별로 제출해 강사가 확인)
// tests: 숨은 입력(in)을 넣어 실행한 결과가 out과 같아야 정답 (input()의 안내 문구는 결과에 넣지 않음). used: 입력을 몇 번 받아야 하는지
// code: 코드에 꼭 있어야 하는 것(정규식), codeMsg: 없을 때 안내
export const PRACTICE = {
  7: [
    { id: 'r1', title: '"사랑해" 5번 보내기', concept: 'for · range',
      story: '엄마에게 "사랑해 💌"를 5번 보내는 프로그램. print를 5줄 쓰지 말고 반복문으로!',
      starter: `for i in range(___):      # ✏️ 5번 반복
    print("사랑해 💌")`,
      tests: [{ out: '사랑해 💌\n사랑해 💌\n사랑해 💌\n사랑해 💌\n사랑해 💌' }],
      code: ['\\bfor\\b'], codeMsg: ['for 반복문을 써야 해요.'],
      hints: ["range(숫자) 안의 숫자만큼 반복해요. range(3)이면 0, 1, 2 → 3번!", "\"사랑해\"를 몇 번 보내야 하는지 문제를 다시 읽어 보세요."],
      answer: 'for i in range(5):\n    print("사랑해 💌")' },
    { id: 'r2', title: '엘리베이터 층 표시', concept: 'range(시작, 끝)',
      story: '엘리베이터가 1층부터 5층까지 올라가며 층을 알려 줘요. 반복할 때마다 i 값이 바뀌는 걸 이용해요.',
      starter: `for i in range(1, ___):    # ✏️ 1층부터 5층까지
    print(f"{i}층입니다. 문이 열립니다")`,
      tests: [{ out: '1층입니다. 문이 열립니다\n2층입니다. 문이 열립니다\n3층입니다. 문이 열립니다\n4층입니다. 문이 열립니다\n5층입니다. 문이 열립니다' }],
      code: ['\\bfor\\b'], codeMsg: ['for 반복문을 써야 해요.'],
      hints: ["range(시작, 끝)은 끝 숫자 바로 앞에서 멈춰요. range(1, 4) → 1, 2, 3", "5층까지 나오려면 끝 숫자는 5보다 하나 커야 해요."],
      answer: 'for i in range(1, 6):\n    print(f"{i}층입니다. 문이 열립니다")' },
    { id: 'r3', title: '운동 끝나고 물 마시기', concept: '반복이 끝난 다음 이어서 하기',
      story: '팔굽혀펴기를 3번 하고, 다 끝나면 물을 딱 한 번 마셔요. 그런데 지금 코드는 물을 3번이나 마셔요!',
      starter: `for i in range(3):
    print(f"팔굽혀펴기 {i + 1}회!")
    print("운동 끝! 물 마시기 🥤")   # ✏️ 이 줄은 반복이 다 끝난 뒤 한 번만 나와야 해요`,
      tests: [{ out: '팔굽혀펴기 1회!\n팔굽혀펴기 2회!\n팔굽혀펴기 3회!\n운동 끝! 물 마시기 🥤' }],
      hints: ["파이썬은 들여쓰기(앞의 빈칸)가 같은 줄끼리 for 안에 들어가요.", "\"운동 끝!\" 줄이 for 안에 들어가 있지 않나요? 앞 칸을 for와 맞춰 보세요."],
      answer: 'for i in range(3):\n    print(f"팔굽혀펴기 {i + 1}회!")\nprint("운동 끝! 물 마시기 🥤")' },
    { id: 'r4', title: '라면 물 끓이기', concept: 'while 조건',
      story: '물 온도가 100도보다 낮은 동안 계속 기다려요. 한 번 기다릴 때마다 20도씩 올라가요.',
      starter: `temp = 20
while temp ___ 100:          # ✏️ 100도보다 낮은 동안
    print(f"물 온도 {temp}도... 아직이야")
    temp = temp + ___        # ✏️ 한 번에 몇 도씩 올라갈까?
print("보글보글! 라면 투하 🍜")`,
      tests: [{ out: '물 온도 20도... 아직이야\n물 온도 40도... 아직이야\n물 온도 60도... 아직이야\n물 온도 80도... 아직이야\n보글보글! 라면 투하 🍜' }],
      code: ['\\bwhile\\b'], codeMsg: ['while 반복문을 써야 해요.'],
      hints: ["while 뒤 조건이 참인 동안 계속 돌아요. \"낮다\"를 나타내는 비교 기호는?", "실행 결과의 온도가 20, 40, 60, 80…으로 나와야 해요. 한 번에 몇 도씩 커지나요?", "무한 반복이면 [■ 멈추기]를 누르고 temp가 바뀌는지 확인해요."],
      answer: 'temp = 20\nwhile temp < 100:\n    print(f"물 온도 {temp}도... 아직이야")\n    temp = temp + 20\nprint("보글보글! 라면 투하 🍜")' },
    { id: 'r5', title: '비밀번호 맞힐 때까지', concept: 'while + input',
      story: '비밀번호 1234를 맞힐 때까지 계속 물어보는 금고. 몇 번 틀릴지 모르니까 for보다 while이 어울려요.',
      starter: `pw = ""
while pw ___ "1234":         # ✏️ 비밀번호가 "1234"가 아닌 동안
    pw = input("비밀번호: ")
print("🔓 문이 열렸다!")`,
      tests: [{ in: ['1234'], out: '🔓 문이 열렸다!', used: 1 }, { in: ['0000', '9999', '1234'], out: '🔓 문이 열렸다!', used: 3 }],
      code: ['\\bwhile\\b'], codeMsg: ['while 반복문을 써야 해요.'],
      hints: ["\"같다\"는 ==, 그럼 \"같지 않다\"는? 5차시 관계 연산 표를 떠올려 보세요.", "틀린 비밀번호를 넣으면 다시 물어보고, 1234를 넣으면 멈춰야 해요.", "채점할 때는 0000, 9999, 1234 처럼 여러 번 넣어 봐요."],
      answer: 'pw = ""\nwhile pw != "1234":\n    pw = input("비밀번호: ")\nprint("🔓 문이 열렸다!")' },
    { id: 'r6', title: '[도전] 용돈 저금통', concept: 'for + 누적',
      story: '매주 3000원씩 10주 동안 저금하면? 반복할 때마다 저금통(total)에 돈이 쌓여요.',
      starter: `total = 0
for week in range(1, 11):
    total = ___              # ✏️ 지금까지 모은 돈 + 3000
    print(f"{week}주차 저금통: {total}원")
print(f"🎉 10주 동안 {total}원 모았다!")`,
      tests: [{ out: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((w) => `${w}주차 저금통: ${w * 3000}원`).join('\n') + '\n🎉 10주 동안 30000원 모았다!' }],
      code: ['\\bfor\\b'], codeMsg: ['for 반복문을 써야 해요.'],
      hints: ["변수에 자기 자신을 더해서 다시 넣는 것을 \"누적\"이라고 해요. 예: score = score + 10", "지금까지 모은 돈(total)에 이번 주 3000원을 더하면?"],
      answer: 'total = 0\nfor week in range(1, 11):\n    total = total + 3000\n    print(f"{week}주차 저금통: {total}원")\nprint(f"🎉 10주 동안 {total}원 모았다!")' },
  ],
  8: [
    { id: 'c1', title: '짝수 판별기', concept: 'if',
      story: '숫자를 넣으면 짝수일 때만 "짝수!"라고 알려 줘요. 홀수면 아무 말 없이 검사만 끝내요.',
      starter: `n = int(input("숫자를 입력하세요: "))
if n % 2 == ___:             # ✏️ 2로 나눈 나머지가 얼마면 짝수일까?
    print(f"{n}은(는) 짝수!")
print("검사 끝")`,
      tests: [{ in: ['4'], out: '4은(는) 짝수!\n검사 끝' }, { in: ['7'], out: '검사 끝' }, { in: ['10'], out: '10은(는) 짝수!\n검사 끝' }],
      code: ['\\bif\\b'], codeMsg: ['if를 써야 해요.'],
      hints: ["% 는 나눈 나머지를 구해요. 7 % 2 는 1, 8 % 2 는?", "짝수를 2로 나누면 나머지가 얼마인지 4, 6, 8로 직접 계산해 보세요."],
      answer: 'n = int(input("숫자를 입력하세요: "))\nif n % 2 == 0:\n    print(f"{n}은(는) 짝수!")\nprint("검사 끝")' },
    { id: 'c2', title: '놀이기구 키 제한', concept: 'if - else',
      story: '키가 130cm 이상이면 롤러코스터 탑승 가능, 아니면 내년에!',
      starter: `height = int(input("키는 몇 cm? "))
if height ___ 130:            # ✏️ 130cm 이상이면
    print("탑승 가능! 🎢 꽉 잡으세요")
___:                          # ✏️ 아니면
    print("아쉽지만 내년에 다시 와요 🧸")`,
      tests: [{ in: ['130'], out: '탑승 가능! 🎢 꽉 잡으세요' }, { in: ['129'], out: '아쉽지만 내년에 다시 와요 🧸' }, { in: ['152'], out: '탑승 가능! 🎢 꽉 잡으세요' }],
      code: ['\\belse\\s*:'], codeMsg: ['else: 를 써야 해요.'],
      hints: ["이상(≥)은 그 수를 포함해요. 130cm인 사람도 탈 수 있어야 해요.", "\"아니면\"은 조건을 쓰지 않는 단어 하나예요. 뒤에 콜론(:)을 붙여요."],
      answer: 'height = int(input("키는 몇 cm? "))\nif height >= 130:\n    print("탑승 가능! 🎢 꽉 잡으세요")\nelse:\n    print("아쉽지만 내년에 다시 와요 🧸")' },
    { id: 'c3', title: '등교 준비 시간', concept: 'if - elif - else',
      story: '등교까지 남은 시간에 따라 할 수 있는 게 달라요. 위에서부터 처음 맞는 하나만 실행돼요.',
      starter: `m = int(input("등교까지 남은 시간(분): "))
if m > 10:
    print("샤워하고 출발 🚿")
elif m > 5:
    print("머리만 감고 출발 💇")
elif m > ___:                 # ✏️ 1분보다 많이 남았으면
    print("세수만 하고 출발 💦")
else:
    print("그냥 뛰어! 🏃")`,
      tests: [{ in: ['15'], out: '샤워하고 출발 🚿' }, { in: ['10'], out: '머리만 감고 출발 💇' }, { in: ['3'], out: '세수만 하고 출발 💦' }, { in: ['1'], out: '그냥 뛰어! 🏃' }],
      code: ['\\belif\\b'], codeMsg: ['elif를 써야 해요.'],
      hints: ["위에서부터 차례로 검사하고, 참인 첫 줄만 실행해요.", "주석을 다시 읽어 보세요. \"몇 분보다 많이\" 남았을 때 세수할까요?"],
      answer: 'm = int(input("등교까지 남은 시간(분): "))\nif m > 10:\n    print("샤워하고 출발 🚿")\nelif m > 5:\n    print("머리만 감고 출발 💇")\nelif m > 1:\n    print("세수만 하고 출발 💦")\nelse:\n    print("그냥 뛰어! 🏃")' },
    { id: 'c4', title: '미세먼지 알리미', concept: 'elif 여러 개 + 이하(<=)',
      story: '미세먼지(PM10) 농도로 등급을 알려 줘요. 기준: 0~30 좋음, 31~80 보통, 81~150 나쁨, 151 이상 매우 나쁨.',
      starter: `pm = int(input("오늘 미세먼지 농도(㎍/㎥): "))
if pm <= 30:
    print("좋음 😀 운동장 체육 OK")
elif pm <= ___:              # ✏️ 80 이하면
    print("보통 🙂")
elif pm <= ___:              # ✏️ 150 이하면
    print("나쁨 😷 마스크 챙기기")
else:
    print("매우 나쁨 🚫 실내 체육")`,
      tests: [{ in: ['30'], out: '좋음 😀 운동장 체육 OK' }, { in: ['31'], out: '보통 🙂' }, { in: ['80'], out: '보통 🙂' }, { in: ['81'], out: '나쁨 😷 마스크 챙기기' }, { in: ['150'], out: '나쁨 😷 마스크 챙기기' }, { in: ['151'], out: '매우 나쁨 🚫 실내 체육' }],
      code: ['\\belif\\b'], codeMsg: ['elif를 써야 해요.'],
      hints: ["위에서 30 이하는 이미 걸러졌으니 두 번째 줄에는 31부터 남아요.", "주석에 적힌 \"몇 이하\"를 그대로 빈칸에 옮겨 보세요.", "경계값 80, 81, 150, 151을 직접 넣어 확인해 보세요."],
      answer: 'pm = int(input("오늘 미세먼지 농도(㎍/㎥): "))\nif pm <= 30:\n    print("좋음 😀 운동장 체육 OK")\nelif pm <= 80:\n    print("보통 🙂")\nelif pm <= 150:\n    print("나쁨 😷 마스크 챙기기")\nelse:\n    print("매우 나쁨 🚫 실내 체육")' },
    { id: 'c5', title: 'if 나열 vs elif', concept: '엔트리 "만일" 두 개 vs "아니면" 안에 "만일"',
      story: '95점인데 A와 B가 둘 다 나와요! 엔트리에서 "만일" 블록 두 개를 위아래로 붙인 것과 같은 버그. 점수에 맞는 등급 하나만 나오게 고쳐요.',
      starter: `score = int(input("점수: "))
if score >= 90:
    print("A")
if score >= 80:              # ✏️ 95점이면 A와 B가 둘 다 나와요! 하나만 나오게 고쳐 보세요
    print("B")
else:
    print("C")`,
      tests: [{ in: ['95'], out: 'A' }, { in: ['85'], out: 'B' }, { in: ['50'], out: 'C' }],
      code: ['\\belif\\b'], codeMsg: ['두 번째 if를 elif로 바꿔 보세요.'],
      hints: ["먼저 그대로 실행하고 95를 넣어 보세요. 몇 줄이 나오나요?", "if를 두 번 쓰면 둘 다 검사해요. \"앞 조건이 아닐 때만\" 검사하는 단어는? (7차시 if-○○-else)"],
      answer: 'score = int(input("점수: "))\nif score >= 90:\n    print("A")\nelif score >= 80:\n    print("B")\nelse:\n    print("C")' },
    { id: 'c7', title: '프로그래머 남편 ① 남편의 해석', concept: '말을 코드로 옮기기',
      story: '아내: "우유 하나 사 와. 계란 있으면 6개 사 와." 남편은 우유를 6개 사 왔어요! 남편은 "계란이 있으면 → 우유를 6개"로 알아들은 거예요. 남편의 머릿속을 코드로 써 보세요.',
      starter: `egg = input("마트에 계란 있어? (y/n): ")
milk = 1          # 우유 개수
egg_buy = 0       # 산 계란 개수
# ✏️ 남편의 해석: "계란이 있으면 (우유를) 6개 사 와"
if egg == "___":      # ✏️ 계란이 있다고 대답하면? (y 또는 n)
    ___ = 6           # ✏️ 남편은 무엇을 6개로 바꿨을까? (milk 또는 egg_buy)
print(f"우유를 {___}개 사야겠다.")   # ✏️ 어제 배운 f-string! 중괄호에 우유 개수 변수를 넣어요`,
      tests: [{ in: ['y'], out: '우유를 6개 사야겠다.' }, { in: ['n'], out: '우유를 1개 사야겠다.' }],
      code: ['\\bif\\b'], codeMsg: ['if를 써야 해요.'],
      hints: ["남편은 계란이 \"있다\"고 들었을 때 행동을 바꿨어요. 있다는 y일까요 n일까요?", "남편이 6개로 바꾼 건 계란이 아니에요. 변수 두 개 중 어느 쪽일까요?", "f-string은 중괄호 { } 안에 변수 이름을 쓰면 그 값이 들어가요. 예: f\"{name}님 안녕\""],
      answer: 'egg = input("마트에 계란 있어? (y/n): ")\nmilk = 1\negg_buy = 0\nif egg == "y":\n    milk = 6\nprint(f"우유를 {milk}개 사야겠다.")' },
    { id: 'c8', title: '프로그래머 남편 ② 아내의 뜻으로 고치기', concept: '조건문 고치기',
      story: '이번엔 아내가 말한 진짜 뜻대로! 우유는 계란과 상관없이 늘 1개, 계란이 있으면 계란을 6개 사 와요. 남편 코드의 노란 줄을 고쳐 보세요.',
      starter: `egg = input("마트에 계란 있어? (y/n): ")
milk = 1
egg_buy = 0
if egg == "y":
    milk = 6      # ✏️ 아내의 뜻: 계란이 있으면 "계란을" 6개!
print(f"우유 {___}개, 계란 {___}개를 사야겠다.")   # ✏️ f-string 빈칸에 우유·계란 개수 변수를 넣어요`,
      tests: [{ in: ['y'], out: '우유 1개, 계란 6개를 사야겠다.' }, { in: ['n'], out: '우유 1개, 계란 0개를 사야겠다.' }],
      code: ['\\bif\\b'], codeMsg: ['if를 써야 해요.'],
      hints: ["아내가 6개 사 오라고 한 건 우유가 아니에요. 노란 줄의 변수 이름만 바꿔 보세요.", "출력 빈칸 두 곳에는 우유 개수 변수, 계란 개수 변수가 순서대로 들어가요.", "말이 애매하면 코드도 틀려요. 그래서 프로그래밍 언어는 뜻이 하나뿐이게 만들어졌어요!"],
      answer: 'egg = input("마트에 계란 있어? (y/n): ")\nmilk = 1\negg_buy = 0\nif egg == "y":\n    egg_buy = 6\nprint(f"우유 {milk}개, 계란 {egg_buy}개를 사야겠다.")' },
    { id: 'c6', title: '[도전] 3의 배수 박수', concept: '반복 안에 조건 (중첩)',
      story: '1부터 15까지 세다가 3의 배수에서는 숫자 대신 박수! 엔트리의 "반복하기" 블록 안에 "만일" 블록을 끼운 모양이에요.',
      starter: `for i in range(1, 16):
    if i % 3 == ___:         # ✏️ 3의 배수이면 3으로 나눈 나머지가?
        print("👏")
    else:
        print(i)`,
      tests: [{ out: Array.from({ length: 15 }, (_, k) => ((k + 1) % 3 === 0 ? '👏' : String(k + 1))).join('\n') }],
      code: ['\\bfor\\b', '\\bif\\b'], codeMsg: ['for 반복문을 써야 해요.', 'if를 써야 해요.'],
      hints: ["3의 배수는 3으로 딱 나누어떨어지는 수예요. 6 % 3, 9 % 3 을 계산해 보세요.", "c1 짝수 판별기와 같은 원리예요. 나누어떨어지면 나머지는?"],
      answer: 'for i in range(1, 16):\n    if i % 3 == 0:\n        print("👏")\n    else:\n        print(i)' },
  ],
};

// 1교시 마지막: 블로클리 미로 몇 단계까지 깼나요
POLLS[6] = [{ stage: 'maze', title: '🏁 블로클리 미로, 몇 단계까지 깼나요?', items: [
  { id: 'p_maze', q: '지금까지 깬 단계를 골라 보세요', choices: ['1~3단계', '4~6단계', '7~9단계', '10단계까지 다 깼다!'] },
] }];

// 4교시: 조사의 기술 (12-07 사용자 요청)
export const RESEARCH = {
  lens: {
    image: 'assets/storm.jpg',
    howto: [
      'PC 크롬: 이미지에서 마우스 오른쪽 버튼 → "Google 렌즈로 이미지 검색"',
      '이미지 파일이 있으면: images.google.com → 검색창의 카메라 아이콘 → 이미지 올리기',
      '휴대폰: Google 앱 → 검색창 오른쪽 렌즈 아이콘 → 사진 찍기 또는 앨범에서 고르기',
    ],
    questions: ['이 그림의 제목과 화가는?', '언제 그린 그림일까?', '이 그림에게 무슨 사건이 있었을까?', '그림은 지금 어디에 있을까?'],
    answer: [
      '제목: 「갈릴리 바다의 폭풍」(The Storm on the Sea of Galilee), 화가: 렘브란트 판 레인, 1633년. 렘브란트가 그린 유일한 바다 그림이에요.',
      '1990년 3월 18일 새벽, 경찰복을 입은 두 남자가 미국 보스턴의 이자벨라 스튜어트 가드너 미술관에 들어가 이 그림을 포함한 작품 13점을 훔쳐 갔어요. 역사상 가장 큰 미술품 도난 사건으로 불려요.',
      '미술관은 1000만 달러(약 140억 원)의 현상금을 걸었지만 30년이 넘도록 찾지 못했어요. 지금도 미술관에는 그림이 있던 자리에 빈 액자가 걸려 있어요.',
    ],
    sources: [['가드너 미술관: 도난 사건', 'https://www.gardnermuseum.org/theft'], ['위키백과: 갈릴리 바다의 폭풍', 'https://en.wikipedia.org/wiki/The_Storm_on_the_Sea_of_Galilee']],
  },
  rumors: [
    { icon: '🔥', title: '2019 아마존 화재 사진', claim: '2019년 8월, 아마존 숲이 불타자 프랑스 마크롱 대통령, 배우 레오나르도 디카프리오, 축구 선수 호날두 같은 유명인들이 "지금 불타는 아마존" 사진을 SNS에 올렸어요.',
      keywords: ['Amazon fire photo Macron fact check', '아마존 화재 사진 가짜'],
      truth: '화재는 진짜였지만, 퍼진 사진 중 상당수는 가짜였어요. 마크롱이 올린 사진은 2003년에 세상을 떠난 사진작가가 찍은 오래된 사진이었고, 다른 사진들도 몇 년 전 사진이거나 다른 나라 산불 사진이었어요.',
      lesson: '진짜 사건에 가짜 사진이 붙을 수 있다', sources: [['CTV News 팩트체크', 'https://www.ctvnews.ca/world/the-amazon-wildfires-are-real-but-this-photo-isn-t-1.4561836'], ['Hyperallergic', 'https://hyperallergic.com/514652/those-photos-of-the-amazon-burning-not-all-of-them-are-real/']] },
    { icon: '🐻‍❄️', title: '2017 굶주린 북극곰 영상', claim: '2017년 내셔널지오그래픽이 뼈만 남은 북극곰 영상을 "기후 변화의 모습"이라며 공개했고, 전 세계에서 수억 명이 봤어요.',
      keywords: ['starving polar bear National Geographic went too far', '굶주린 북극곰 영상 내셔널지오그래픽'],
      truth: '영상은 진짜였지만, 이 곰이 기후 변화 때문에 굶주렸다고 단정할 수는 없었어요. 병이나 나이 때문일 수도 있었거든요. 2018년 내셔널지오그래픽은 "너무 나갔다(we went too far)"며 설명이 지나쳤다고 인정했어요.',
      lesson: '진짜 영상도 설명이 과장될 수 있다', sources: [['내셔널지오그래픽 2018 해명', 'https://www.nationalgeographic.com/magazine/article/explore-through-the-lens-starving-polar-bear-photo'], ['PetaPixel', 'https://petapixel.com/2018/07/28/nat-geo-we-went-too-far-in-linking-starving-polar-bear-to-climate-change']] },
    { icon: '🛰️', title: '2020 "우주에서 본 호주 산불" 사진', claim: '2019~2020년 호주 대형 산불 때, 호주 전체가 빨갛게 타오르는 "위성 사진"이 SNS에 퍼졌어요.',
      keywords: ['Australia fire image 3D visualization not photo', '호주 산불 위성 사진 가짜'],
      truth: '사진이 아니라 NASA 자료로 만든 3D 그림(시각화)이었어요. 한 달 동안 불이 난 곳을 한 장에 모두 모아서, 그 순간 호주 전체가 타는 것처럼 보였어요. 만든 사람도 "사진이 아니다"라고 밝혔어요.',
      lesson: '자료를 시각화한 그림이 사진처럼 퍼질 수 있다', sources: [['PolitiFact', 'https://www.politifact.com/factchecks/2020/jan/06/facebook-posts/digital-visualization-australia-fires-misrepresent'], ['Snopes', 'https://www.snopes.com/fact-check/australia-fires-iss-image']] },
  ],
  operators: [
    ['다음 단어를 모두 포함', '플라스틱 재활용', '띄어쓰기로 나열 (기본 검색과 같아요)'],
    ['단어 또는 문구를 정확하게', '"태평양 쓰레기섬"', '큰따옴표 안의 말이 그대로 붙어 있는 것만'],
    ['다음 단어 제외', '미세플라스틱 -쇼핑', '빼기(-) 바로 뒤에 단어. 광고·쇼핑을 걸러요'],
    ['사이트 또는 도메인', 'site:go.kr', '정부 기관(go.kr), 학교(ac.kr), 특정 사이트만'],
    ['파일 형식', 'filetype:pdf', '보고서·안내서 같은 PDF 파일만'],
    ['최종 업데이트', '(고급검색 화면에서 선택)', '지난 1년 등 최신 자료만'],
  ],
  // 검색어 만들기 연습: need 안의 정규식이 모두 들어 있으면 통과
  drills: [
    { id: 's1', task: '"태평양 쓰레기섬"이라는 말이 정확히 들어간 문서만 찾기', need: ['"태평양\\s*쓰레기섬"'], answer: '"태평양 쓰레기섬"' },
    { id: 's2', task: '정부 기관(go.kr) 사이트에 있는 분리배출 자료만 찾기', need: ['분리배출', 'site:\\s*go\\.kr'], answer: '분리배출 site:go.kr' },
    { id: 's3', task: '분리배출 안내서를 PDF 파일로만 찾기', need: ['분리배출', 'filetype:\\s*pdf'], answer: '분리배출 안내 filetype:pdf' },
    { id: 's4', task: '"미세플라스틱 신용카드" 팩트체크를 찾는데, 쇼핑 결과는 빼기', need: ['미세플라스틱', '신용카드', '(^|\\s)-쇼핑'], answer: '미세플라스틱 신용카드 팩트체크 -쇼핑' },
    { id: 's5', task: '[도전] 미국 해양대기청(noaa.gov)의 영어 자료에서 "great pacific garbage patch" 찾기', need: ['"great pacific garbage patch"', 'site:\\s*noaa\\.gov'], answer: '"great pacific garbage patch" site:noaa.gov' },
  ],
};

// 3교시 끝: 처음에 본 완성작(쓰레기섬 탈출) 코드를 배운 문법으로 해부하기 (12-07 사용자 요청)
// from/to: 구역의 첫 줄·끝 줄에 들어 있는 글자 (게임 코드가 바뀌어도 줄 번호를 다시 찾음)
export const ANATOMY = {
  title: '완성작 해부하기: 1일차에 본 "쓰레기섬 탈출"은 어떻게 생겼을까?',
  intro: '1일차 1교시에 미리 해 본 완성 게임, 기억나요? 그 116줄짜리 코드를 이제 다 읽을 수 있어요! 출력·변수·연산·입력·비교·반복·조건이 어디에 숨어 있는지 찾아봐요. 5교시에 여러분이 이 코드를 고쳐서 내 게임으로 출시해요.',
  flow: ['📦 준비: 변수에 값 담기, 이름 입력받기', '🔁 반복: 보스도 나도 살아 있는 동안', '❓ 문제 고르기: if-elif-else 중 하나', '⌨️ 답 입력 + 시간 재기', '⚔️ 판정: 맞으면 공격, 틀리면 반격', '😡 따로 if: 분노 모드 확인', '🏁 반복이 끝나면: 승패와 랭크 출력'],
  parts: [
    { from: '# ===== 🎨 꾸미기 구역', to: 'WIN_MSG =', color: '#fff3c4', tag: '변수 (1일차 2교시)', title: '꾸미기 구역 = 변수 상자들',
      text: '제목, 보스 이름, 체력, 제한 시간이 모두 변수예요. 값만 바꿔도 게임이 달라지는 이유! 대문자 이름은 "게임 내내 바꾸지 않을 설정"이라는 표시로 많이 써요.' },
    { from: 'name = input(', to: 'print(f"⏱', color: '#e3f2ff', tag: '입력 · 연산 · 출력', title: '게임 준비',
      text: 'input()으로 이름을 받고, half = boss_hp // 2 로 체력의 절반(몫)을 계산해 둬요. print(f"...{name}...") 은 f-string 출력. game. 으로 시작하는 줄은 웹앱 게임 화면을 그려요.' },
    { from: 'while boss_hp > 0 and my_hp > 0:', to: 'while boss_hp > 0 and my_hp > 0:', color: '#ffd9d9', tag: '반복 + 조건 + and', title: '게임의 심장: 조건이 붙은 반복',
      text: '"보스 HP가 0보다 크고 그리고 내 HP도 0보다 큰 동안 반복". 엔트리라면 〈보스HP > 0 그리고 내HP > 0〉 인 동안 반복하기, 또는 〈보스HP ≤ 0 또는 내HP ≤ 0〉 이 될 때까지 반복하기! 둘 중 하나라도 쓰러지면 반복이 끝나요. 아래 4칸 들여 쓴 줄이 모두 한 턴이에요.' },
    { from: '    turn = turn + 1', to: 'q = deck[', color: '#e8f7e8', tag: '연산 · 나머지 %', title: '턴 세기와 문제 뽑기',
      text: 'turn = turn + 1 로 턴을 하나씩 늘려요(누적). (turn - 1) % 10 은 나머지라서 0~9를 계속 돌아요. 10턴이 넘으면 처음 문제부터 다시!' },
    { from: '    if q == 1:', to: 'game.say(question', before: true, color: '#efe6ff', tag: 'if - elif - else', title: '문제 고르기: 10개 중 딱 하나',
      text: 'q가 1이면 1번 문제, 2면 2번 문제… 동시에 두 문제가 나올 수 없으니까 elif! 마지막 else는 "나머지 모두"(10번). 5교시에 이 문제들을 우리 조 문제로 바꿔요.' },
    { from: '    start = time.time()', to: '    spent = time.time()', color: '#e3f2ff', tag: '입력 · 연산', title: '답 입력받고 시간 재기',
      text: '입력 전 시각과 입력 후 시각을 빼면 몇 초 걸렸는지 알 수 있어요. spent = 지금 시각 - 시작 시각' },
    { from: '    if answer == right and spent <= LIMIT:', to: 'print(f"보스의 반격!', color: '#ffe8d6', tag: 'if - else + and + 중첩', title: '판정: 맞으면 공격, 아니면 반격',
      text: '정답이고(and) 제한 시간 안이면 공격! 안쪽에 또 if가 있어요(중첩): 5번에 1번 크리티컬, 정답인데 느렸는지, 분노 모드인지. 엔트리의 "만일" 블록 안에 "만일" 블록을 끼운 모양이에요.' },
    { from: '    if boss_hp > 0 and boss_hp <= half and rage == False:', to: 'print(f"⚠️', color: '#ffd9ef', tag: '따로 쓴 if', title: '분노 모드: 판정과 상관없는 독립 조건',
      text: '공격이 맞았든 틀렸든 상관없이 매 턴 따로 검사해요. 그래서 위 판정의 elif가 아니라 따로 쓴 if! (엔트리 "벽에 닿으면 튕기기"와 "10점이면 끝"을 따로 쓴 것과 같아요)' },
    { from: 'if boss_hp <= 0:', to: 'print("GAME OVER', color: '#e8f7e8', tag: '반복이 끝난 다음 + if-elif-else', title: '결과: 들여쓰기가 끝난 곳',
      text: '줄 앞에 칸이 없죠? 반복이 다 끝난 다음 한 번만 실행돼요. 이겼으면 턴 수와 남은 HP로 랭크 S·A·B를 고르고(elif), 졌으면 F.' },
    { from: 'print(f"RESULT|', to: 'print(f"RESULT|', color: '#fff3c4', tag: '출력 (f-string)', title: '결과 카드 줄',
      text: '이 한 줄이 [카드로 만들기]에 쓰이는 결과예요. | 로 칸을 나눠서 이름, 랭크, 턴, HP를 카드에 담아요.' },
  ],
};

// ===================== 12-08 5교시 추가 (사용자 요청) =====================
// ① 시작 코드 퀴즈(시상용): 지금까지 배운 문법을 한 번씩 직접 써 보기. break는 아직 안 배움.
//    채점·제출은 웹앱 실습과 같은 방식(progress.practice), 정답 보기(🆘)는 없음
PRACTICE[10] = [
  { id: 'k1', title: 'print로 인사하기', concept: '출력',
    story: '화면에 안녕 파이썬 을 출력하는 코드를 직접 써 보세요.',
    starter: `# ✏️ 아래에 print 한 줄을 써요
`,
    tests: [{ out: '안녕 파이썬' }],
    code: ['\\bprint\\s*\\('], codeMsg: ['print( )를 써야 해요.'],
    hints: ['글자는 따옴표 안에 넣어서 print( ) 괄호 안에 써요.'],
    answer: 'print("안녕 파이썬")' },
  { id: 'k2', title: '변수와 f-string', concept: '변수 · f-string',
    story: 'name 변수에 든 이름을 써서 용사님 환영해요 를 출력해요. 이름을 직접 쓰지 말고 {name}을 써야 해요!',
    starter: `name = "용사"
# ✏️ f-string으로 "용사님 환영해요" 출력하기
`,
    tests: [{ out: '용사님 환영해요' }],
    code: ['\\{\\s*name\\s*\\}'], codeMsg: ['f-string 안에 {name}을 넣어야 해요.'],
    hints: ['따옴표 앞에 f를 붙이면 { } 안의 변수 값이 들어가요.'],
    answer: 'name = "용사"\nprint(f"{name}님 환영해요")' },
  { id: 'k3', title: '쿠키 나누기', concept: '몫 // · 나머지 %',
    story: '쿠키 17개를 친구 5명이 똑같이 나눠요. 한 명이 받는 개수(몫)와 남는 개수(나머지)를 한 줄씩 출력해요.',
    starter: `cookie = 17
friends = 5
print(cookie ___ friends)    # ✏️ 몫
print(cookie ___ friends)    # ✏️ 나머지`,
    tests: [{ out: '3\n2' }],
    code: ['//', '%'], codeMsg: ['몫 기호를 써 보세요.', '나머지 기호를 써 보세요.'],
    hints: ['3차시 산술 연산: 몫은 슬래시 두 개, 나머지는 퍼센트 기호예요.'],
    answer: 'cookie = 17\nfriends = 5\nprint(cookie // friends)\nprint(cookie % friends)' },
  { id: 'k4', title: '내년 나이', concept: '입력 · int',
    story: '나이를 입력받아 내년 나이를 출력해요. 15를 넣으면 16이 나와야 해요.',
    starter: `age = ___(input("나이: "))   # ✏️ 글자를 정수로 바꾸는 함수
print(age + 1)`,
    tests: [{ in: ['15'], out: '16' }, { in: ['9'], out: '10' }],
    hints: ['input()으로 받은 값은 글자(str)라서 더하기 전에 정수로 바꿔야 해요.'],
    answer: 'age = int(input("나이: "))\nprint(age + 1)' },
  { id: 'k5', title: '누가 더 셀까?', concept: '비교 연산',
    story: '내 공격력 a가 보스 방어력 b보다 큰지 True/False로 출력해요.',
    starter: `a = 7
b = 3
print(a ___ b)    # ✏️ a가 b보다 크다`,
    tests: [{ out: 'True' }],
    code: ['>'], codeMsg: ['"크다" 비교 기호를 써 보세요.'],
    hints: ['5차시 관계 연산 표를 떠올려 보세요.'],
    answer: 'a = 7\nb = 3\nprint(a > b)' },
  { id: 'k6', title: '문 열기 조건', concept: '논리 연산',
    story: 'HP가 0보다 크고, 열쇠도 있어야 문이 열려요. 둘 다 참일 때만 True가 되게 해요.',
    starter: `hp = 5
key = True
print(hp > 0 ___ key)    # ✏️ 둘 다 참이어야 할 때`,
    tests: [{ out: 'True' }],
    code: ['\\band\\b'], codeMsg: ['"그리고"에 해당하는 논리 연산자를 써 보세요.'],
    hints: ['and는 둘 다 참일 때, or는 하나만 참이어도 True예요.'],
    answer: 'hp = 5\nkey = True\nprint(hp > 0 and key)' },
  { id: 'k7', title: '통과일까?', concept: 'if · else',
    story: '점수가 60 이상이면 통과, 아니면 다시 도전 을 출력해요.',
    starter: `score = int(input("점수: "))
if score >= 60:
    print("통과")
___    # ✏️ 아니면
    print("다시 도전")`,
    tests: [{ in: ['70'], out: '통과' }, { in: ['50'], out: '다시 도전' }],
    code: ['\\belse\\b'], codeMsg: ['"아니면"에 해당하는 단어를 써 보세요.'],
    hints: ['"아니면"은 조건을 쓰지 않고, 끝에 콜론(:)을 붙여요.'],
    answer: 'score = int(input("점수: "))\nif score >= 60:\n    print("통과")\nelse:\n    print("다시 도전")' },
  { id: 'k8', title: '체력 상태', concept: 'if · elif · else',
    story: 'HP가 70 이상이면 튼튼, 30 이상이면 조심, 그보다 낮으면 위험 을 출력해요.',
    starter: `hp = int(input("HP: "))
if hp >= 70:
    print("튼튼")
___ hp >= 30:    # ✏️ 앞 조건이 아닐 때 다시 검사
    print("조심")
else:
    print("위험")`,
    tests: [{ in: ['80'], out: '튼튼' }, { in: ['50'], out: '조심' }, { in: ['10'], out: '위험' }],
    code: ['\\belif\\b'], codeMsg: ['if 다음에 조건을 하나 더 검사하는 단어를 써 보세요.'],
    hints: ['if와 else 사이에 들어가는 조건문이에요.'],
    answer: 'hp = int(input("HP: "))\nif hp >= 70:\n    print("튼튼")\nelif hp >= 30:\n    print("조심")\nelse:\n    print("위험")' },
  { id: 'k9', title: '1부터 5까지', concept: 'for · range',
    story: '반복문으로 1, 2, 3, 4, 5를 한 줄씩 출력해요.',
    starter: `for i in range(___):    # ✏️ 1부터 5까지
    print(i)`,
    tests: [{ out: '1\n2\n3\n4\n5' }],
    code: ['\\bfor\\b'], codeMsg: ['for 반복문을 써야 해요.'],
    hints: ['range(시작, 끝)은 끝 숫자 바로 앞에서 멈춰요.'],
    answer: 'for i in range(1, 6):\n    print(i)' },
  { id: 'k10', title: '발사 카운트다운', concept: 'while',
    story: 'n이 0보다 큰 동안 n을 출력하고 1씩 줄여요. 끝나면 발사! 를 출력해요.',
    starter: `n = 3
while n ___ 0:    # ✏️ 0보다 큰 동안
    print(n)
    n = n - 1
print("발사!")`,
    tests: [{ out: '3\n2\n1\n발사!' }],
    code: ['\\bwhile\\b'], codeMsg: ['while 반복문을 써야 해요.'],
    hints: ['조건이 참인 동안 계속 반복해요. "크다" 기호는?'],
    answer: 'n = 3\nwhile n > 0:\n    print(n)\n    n = n - 1\nprint("발사!")' },
  { id: 'k11', title: '[도전] 짝수만 출력', concept: '반복 + 조건',
    story: '1부터 10까지 돌면서 짝수만 출력해요. 반복문 안에 조건문!',
    starter: `for i in range(1, 11):
    if i % 2 == ___:    # ✏️ 짝수는 2로 나눈 나머지가?
        print(i)`,
    tests: [{ out: '2\n4\n6\n8\n10' }],
    code: ['\\bfor\\b', '\\bif\\b'], codeMsg: ['for를 써야 해요.', 'if를 써야 해요.'],
    hints: ['8 % 2, 6 % 2 를 계산해 보세요.'],
    answer: 'for i in range(1, 11):\n    if i % 2 == 0:\n        print(i)' },
];

// ② 생성형 AI로 내 게임 고치기 (5교시 'ai' 단계 알아보기 카드)
LEARN[10] = [
  { stage: 'ai', title: '생성형 AI에게 내 게임 고쳐 달라고 주문하기',
    intro: 'AI는 코드를 빨리 써 주지만, 무엇을 원하는지는 내가 정확히 말해야 해요. 프로그래머 남편 이야기처럼 말이 애매하면 AI도 엉뚱하게 고쳐요!',
    items: [
      ['🎯', '① 하나만, 구체적으로', '"재밌게 해 줘" ✕ → "보스 HP가 절반 아래로 내려가면 보스가 화난 대사를 한 번 말하게 해 줘" ○. 한 번에 한 가지만 부탁해요.'],
      ['📋', '② 내 코드를 함께 주기', '"아래 파이썬 코드를 고쳐 줘" 다음에 내 코드를 통째로 붙여 넣어요. 어디를 바꾸고 싶은지 줄이나 변수 이름(boss_hp, BOSS_TALK)으로 짚어 주면 더 정확해요.'],
      ['🧱', '③ 조건 걸기', '"우리가 배운 print, 변수, input, if, for, while만 써 줘", "game 모듈 줄과 RESULT| 줄은 지우지 마", "바뀐 줄에 주석 달아 줘"처럼 지켜야 할 규칙을 같이 말해요.'],
      ['▶️', '④ 붙여 넣고 바로 실행', '받은 코드를 웹앱에 붙여 넣고 ▶ 실행! 오류가 나면 빨간 오류 메시지를 그대로 복사해서 "이 오류가 났어"라고 다시 물어봐요.'],
      ['🔍', '⑤ 이해하고 쓰기', '바뀐 줄을 찾아서 "이 줄은 왜 있어?"라고 물어보세요. 설명 못 하는 코드는 내 게임이 아니에요. 리뷰할 때 친구가 물어볼 수도 있어요!'],
      ['⚠️', '⑥ 자주 생기는 문제', '들여쓰기가 깨지면 IndentationError → 칸을 맞춰요. 숫자를 input으로 받으면 int( )를 잊지 마요. while이 안 끝나면 ■ 멈추기를 누르고 조건이 바뀌는지 확인해요.'],
      ['🔒', '⑦ 개인정보는 빼고', '내 이름, 학교, 전화번호, 친구 이름은 AI에게 보내지 않아요. 게임 속 이름은 별명으로!'],
    ],
    compare: { title: '주문 예시: 이렇게 바꿔 말해 보세요', cols: [
      ['😕 애매한 주문', '보스 더 세게 해 줘'],
      ['😀 좋은 주문', '아래 코드에서 보스 HP(boss_hp)가\n50 이하가 되면 "크아아! 분노 모드!"를\n한 번만 출력하게 고쳐 줘.\nif와 변수만 쓰고, 바뀐 줄에 주석을 달아 줘.\n\n(여기에 내 코드 붙여 넣기)'],
    ] },
    fun: '주문 아이디어: 보스 대사 바꾸기, 맞히면 랜덤 데미지, 3번 연속 맞히면 콤보 메시지, 문제 하나 추가하기, 승리하면 별 그림 출력하기.' },
];

// ③ 플랜 B: 웹페이지 클리커 게임 (HTML · CSS · JavaScript). 사용자 요청: 클리커 게임과 글자·색깔 바꾸기 정도
export const WEBLAB = {
  html: `<h1 id="title">쓰레기 줍기 클리커</h1>
<p id="msg">버튼을 눌러 쓰레기를 주워요!</p>
<button id="btn">🗑️ 줍기</button>
<p>주운 쓰레기: <b id="count">0</b>개</p>`,
  css: `body {
  background: lightblue;
  text-align: center;
  font-family: sans-serif;
}
h1 {
  color: navy;
}
button {
  background: orange;
  color: white;
  font-size: 30px;
  padding: 15px 30px;
  border: none;
  border-radius: 15px;
}`,
  js: `let count = 0;
const btn = document.getElementById("btn");
const countText = document.getElementById("count");
const msg = document.getElementById("msg");

btn.onclick = function () {
  count = count + 1;
  countText.textContent = count;
  if (count >= 10) {
    msg.textContent = "바다가 깨끗해지고 있어요! 🐢";
  }
};`,
  langs: [
    ['HTML', '무엇이 있는지', '페이지의 뼈대예요. 제목 <h1>, 글 <p>, 버튼 <button>처럼 태그로 내용을 적어요.'],
    ['CSS', '어떻게 보일지', '꾸미기 담당이에요. 색깔(color, background), 글자 크기(font-size), 모서리(border-radius)를 정해요.'],
    ['JavaScript', '어떻게 움직일지', '동작 담당이에요. 버튼을 누르면 숫자를 올리는 것처럼 반응을 만들어요. 이름은 비슷하지만 Java와는 다른 언어예요!'],
  ],
  missions: [
    ['HTML', '제목 글자 바꾸기', '<h1> 안의 글자를 내 게임 이름으로 바꿔요.'],
    ['HTML', '버튼 글자 바꾸기', '🗑️ 줍기 를 다른 이모지와 말로 바꿔요.'],
    ['CSS', '배경색 바꾸기', 'body의 background를 lightgreen, pink, #ffe4b5 같은 색으로 바꿔요.'],
    ['CSS', '버튼 꾸미기', 'button의 background 색과 font-size를 바꿔 보세요.'],
    ['JS', '한 번에 2개씩', 'count = count + 1 을 바꿔서 한 번 누를 때 2개씩 올라가게 해요.'],
    ['JS', '목표 메시지 바꾸기', 'if 안의 숫자(10)와 메시지를 바꿔요. 파이썬 if와 뭐가 다른지 찾아보세요: 괄호 ( ), 중괄호 { }, 세미콜론 ;'],
    ['도전', '색깔도 바뀌게', 'if 안에 document.body.style.background = "gold"; 를 넣으면 목표를 달성했을 때 배경색이 바뀌어요.'],
  ],
  compare: [['파이썬', 'count = count + 1\nif count >= 10:\n    print("성공!")'], ['JavaScript', 'count = count + 1;\nif (count >= 10) {\n  msg.textContent = "성공!";\n}']],
};

// ④ 4교시: 내가 만들 환경 게임 기획서 (사용자 요청 12-08). progress(9)에 저장, 대시보드 '게임 기획서'에 표시
// 키 world·boss·pseudo는 예전 조별 설계 칸과 같은 이름을 그대로 씀
export const GAME_PLAN = {
  fields: [
    ['title', '🎮 게임 제목', '예: 쓰레기섬 탈출'],
    ['world', '🌏 어떤 환경 문제?', '예: 바다에 버려진 플라스틱이 섬처럼 쌓였다'],
    ['hero', '🦸 주인공', '예: 분리배출 용사 (나)'],
    ['boss', '👾 보스·적', '예: 페트병 괴물 페트라곤'],
    ['goal', '🎯 목표', '예: 분리배출 퀴즈를 맞혀 보스 HP를 0으로'],
    ['loop', '🔁 반복: 무엇을 계속 반복할까?', '예: 보스와 내 HP가 남아 있는 동안 문제를 하나씩 낸다 (while)'],
    ['cond', '🔀 조건: 언제 무엇이 달라질까?', '예: 정답이면 보스 HP -30, 틀리면 내 HP -1 (if-else)'],
    ['win', '🏆 이기는 조건', '예: 보스 HP가 0 이하'],
    ['lose', '💀 지는 조건', '예: 내 HP가 0'],
    ['ending', '🎬 엔딩 문구', '예: 섬이 깨끗해졌다! 바다거북이 돌아왔어요 🐢'],
  ],
  example: {
    title: '미세먼지 대탈출',
    world: '학교 앞 공기가 미세먼지로 뿌옇다',
    hero: '마스크 쓴 학생 탐험가',
    boss: '먼지 대마왕 더스티',
    goal: '공기 지키는 습관 퀴즈를 맞혀 먼지 수치를 0으로',
    loop: '먼지 수치가 0보다 크고 내 체력이 남아 있는 동안 퀴즈를 낸다 (while)',
    cond: '맞히면 먼지 수치 -20, 틀리면 체력 -1. 먼지 수치가 50 이하가 되면 "더스티가 약해졌다!" 출력 (if-elif-else)',
    win: '먼지 수치가 0 이하',
    lose: '체력이 0',
    ending: '하늘이 파랗게 개었다! 오늘은 운동장 체육 OK 😀',
  },
  pseudo: `먼지 = 100, 체력 = 3
먼지 > 0 그리고 체력 > 0 인 동안 반복:
    퀴즈 하나 묻기 (input)
    만약 정답이면: 먼지 = 먼지 - 20
    아니면: 체력 = 체력 - 1
    만약 먼지 <= 50 이면: "더스티가 약해졌다!" 출력
만약 먼지 <= 0 이면: 엔딩 문구 출력
아니면: "GAME OVER" 출력`,
};
