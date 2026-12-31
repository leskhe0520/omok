# 쪽빛 오목

![쪽빛 오목](store/feature.png)

광고 없이 배우고 두는 오목입니다. 브라우저와 안드로이드에서 돌아가는 오목 게임입니다. 수읽기는 [Rapfi](https://github.com/dhbloo/rapfi) 엔진을 WebAssembly로 빌드해 기기 안에서 합니다. 서버가 필요 없습니다.

- 수읽기가 서로 다른 상대 열 명, 날마다 바뀌는 오늘의 한 수, 도장 18개, 백업과 결과 그림
- 렌주룰(흑 금수), 자유룰, 표준룰 / 15줄, 19줄
- 난이도 10단계, 훈수, 추천 수와 이유 설명, 복기 분석, 기보함(.txt .sgf .psq)
- 실수하면 바로 알려 주는 코치, 실력에 맞춰 바뀌는 난이도, 시계, 3분 도전
- GitHub Pages에서 열면 앱으로 설치하고 인터넷 없이 쓸 수 있음(`web/sw.js`)
- 한국어, 영어, 일본어, 중국어(간체). 처음에는 기기의 언어를 따르고 설정에서 바꿀 수 있음
- 강의 57강과 시험 8개, 문제 460여 개, 실전 해설 6판, 렌주 26주형 사전(갈래 3개씩)
- 오늘의 연습(간격 복습), 내 대국의 실수 문제, 급수와 약점 통계, 소리로 듣기

## 구성

- `docs/index.html`: 엔진까지 담긴 완성본. 더블클릭하거나 GitHub Pages에 올리면 됩니다.
- `web/`: 화면(`page.html`), 게임(`app.js`), 엔진 연결과 난이도(`brain.js`), 기보(`gibo.js`), 강의(`learn.js`), 첫 화면·기록·설정·화면 옮기기(`shell.js`), 상대 얼굴(`faces.js`)
- `web/i18n.js`, `lang/lang.json`: 번역. 한국어 문장이 열쇠이고 값은 [영어, 일본어, 중국어]입니다. 글을 고치거나 더하면 `node lang/keys.js`(acorn 필요)로 빠진 번역을 찾습니다.
- `android/`: 안드로이드 앱. `docs/index.html`을 그대로 담고 파일 저장과 읽어 주기만 돕습니다. 올릴 때마다 GitHub Actions가 앱을 만들어 에뮬레이터에서 켜 봅니다.
- `store/`: 스토어 등록 글(`listing.md`), 판매 절차(`guide.md`), 그림(`python3 store/make.py`)
- `fonts/`: 필요한 글자만 남긴 글꼴(`subset.py`)
- `engine/`: 빌드된 엔진, 진입점(`omok_web.cpp`), 평가 자료(`model260809.bin`), 설정, 빌드 스크립트. Rapfi 소스는 고치지 않고 그대로 씁니다.
- `course/`: 강의 원고(`course.txt`), 문제(`problems.json`), 주형(`openings.json`). `node course/build_course.js`가 글에 적힌 주장과 답을 엔진으로 검사하고 `course.json`을 만듭니다. `mine.js`, `mine2.js`는 엔진 대국에서 새 문제를 뽑고(`--add=`로 더합니다), `vcf.js`는 연속 4 풀이기, `games.js`와 `pickgames.js`는 해설할 판, `branches.js`는 주형 갈래를 만듭니다.
- `art/`: 판과 돌 그림. `python3 art/render_art.py`로 다시 만듭니다.
- `python3 build.py`: 모두 `docs/index.html`로 합칩니다.

설명 문장은 엔진이 읽은 수순과 모양 판정으로 확인된 사실만 씁니다(`app.js`의 `explain`, `reasons`).

## 시험

- `node test/engine.js`: 규칙별 수읽기와 금수 판정
- `node test/levels.js 100`: 이웃한 단계끼리 맞붙여 난이도 순서 확인
- `node test/problems.js`: 모든 문제의 정답 수순을 규칙대로 확인
- `python3 test/learn.py`: 강의의 모든 단계와 문제 갈래별 정답, 오답 확인
- `python3 test/extra.py`: 코치, 시계, 맞춤 난이도, 3분 도전, 인터넷 없이 열기 확인
- `python3 test/layout.py`: 폰, 태블릿, 컴퓨터 등 11가지 화면의 배치와 화면 돌리기 확인
- `python3 test/shell.py`: 첫 안내, 오늘의 한 수, 도장, 백업, 뒤로 가기, 큰 글씨 확인
- `python3 test/lang.py 그림폴더 en,ja,zh`: 언어 자동 선택, 남은 한국어, 잘린 글, 모든 강의 단계 확인
- `python3 test/ui.py`: 실제 브라우저로 대국, 금수, 복기, 기보함 확인 (Playwright 필요)

## 라이선스

GPL-3.0. 엔진: https://github.com/dhbloo/rapfi 커밋 `79f5d56a0ca76c46571ffe7be47328cb5371db19` (GPL-3.0). 강의의 주형 평가: https://en.wikipedia.org/wiki/Renju_opening_pattern. 평가 자료: https://github.com/dhbloo/rapfi-networks (CC0). 엔진을 직접 빌드하는 방법은 `engine/build_web.sh`에 있습니다. 글꼴: IBM Plex Sans KR, 함렛, Shippori Mincho B1, Noto Serif SC를 줄인 것(SIL OFL 1.1, `fonts/OFL-*.txt`).
