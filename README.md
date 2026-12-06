# 파이썬 환경 지킴이 웹앱 (애월중)

디지털새싹 "파이썬 환경 지킴이" 수업에서 LearnX와 함께 쓰는 수업용 웹앱입니다.

- 학생 화면: `index.html` (1일차 1교시 오리엔테이션, 차시별 퀴즈·미션, 파이썬 실행기, 카드 갤러리, 친구 게임 플레이)
- 교사용: `teacher.html` (현재 차시·알림, 강사 소개, 설문 링크, 학생코드·계정 넣기, 게시물 관리)
- 대시보드: `dashboard.html` (차시별 진행, 충격 사실 투표, 게임 별점, 루머 판결, 생각 답변)

주소: https://maggiojeju.github.io/sustainable/

## 개인정보

학생 이름·학생코드·LearnX 계정은 이 저장소에 넣지 않습니다. 교사용 화면에서 붙여넣으면 Firebase(Firestore)에만 저장됩니다.

## 처음 설정 (Firebase 콘솔)

1. Authentication > 로그인 방법: **익명**과 **Google**을 사용 설정
2. Authentication > 설정 > 승인된 도메인: `maggiojeju.github.io` 추가
3. Firestore Database 만들기 (프로덕션 모드, 서울 asia-northeast3 권장)
4. Firestore > 규칙: `firestore.rules` 내용을 붙여넣고 `TEACHER_EMAIL`을 선생님 구글 주소로 바꾼 뒤 게시
5. `teacher.html`에서 Google 로그인 → 학생코드 표, 계정 표 붙여넣기 → 강사 소개 입력

## 파이썬 실행

브라우저용 파이썬(Pyodide 0.27.8, jsDelivr CDN)을 Web Worker에서 실행합니다. `input()`은 화면 아래 입력 칸으로 받고, 무한 반복은 [멈추기]로 세우거나 출력 3,000줄에서 자동으로 멈춥니다.

## 테스트용 주소 옵션

- `?offline` : Firebase 없이 이 기기에만 저장
- `?pyodide=<주소>` : Pyodide를 다른 곳에서 불러오기

## 퀴즈 출처

Python FAQ, PEP 3111, CBS News(강남스타일 조회수), 아리안 5 조사 보고서, 스미스소니언(1947 버그 일지), Korea Times(콜린스 2025 올해의 단어), Apple Infinite Loop campus, Scientific American/IEA(데이터센터 전력), NOAA(쓰레기 패치), OECD(플라스틱 재활용 9%), Full Fact(신용카드 미세플라스틱), CBC(2050 플라스틱 vs 물고기), 서울시 분리배출 가이드
