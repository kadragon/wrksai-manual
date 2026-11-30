# 웍스AI 직원 에이전트·스킬 안내 (2026-11)

2026-11-30 웍스AI(gov.wrks.ai) 화면 기준으로 만든 교직원 안내 자료. 직원 에이전트 4종(공문다듬이·메일다듬이·예산길잡이·규정길잡이)과 스킬 기능, 나만의 스킬 만들기 사례(교육훈련 결과 보고서)를 다룬다.

| 파일 | 내용 |
|------|------|
| `웍스AI_새기능_안내_청라미.pdf` | 마스코트 청라미를 쓴 친근한 버전 (A4 4쪽) |
| `웍스AI_직원에이전트_스킬_안내.pdf` | 공문 첨부용 기본 버전 (A4 4쪽) |
| `웍스AI_새기능_안내_영상.mp4` | 1920×1080, 94초, 효과음만(배경음악 없음) |
| `공문_초안.txt` | 안내 공문 제목·본문 초안 |
| `guide/` | 청라미 버전 PDF 원본 HTML과 이미지 |
| `guide-formal/` | 기본 버전 PDF 원본 HTML과 이미지 |
| `video/` | Remotion 영상 원본 |

## 다시 만들기

PDF (Chrome headless):

```sh
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --no-pdf-header-footer \
  --virtual-time-budget=8000 --print-to-pdf=out.pdf "file://$PWD/guide/index.html"
```

영상 (Pretendard 폰트가 시스템에 설치돼 있어야 한다):

```sh
cd video && npm ci && npx remotion render src/index.jsx WrksGuide out/wrks-guide.mp4 --crf=20
```

## 출처·주의

- 청라미·로고: 한국교원대학교 홈페이지 [UI매뉴얼](https://www.knue.ac.kr/www/contents.do?key=389), [마스코트](https://www.knue.ac.kr/www/contents.do?key=1917)에서 받아 배경만 지웠다.
- 화면 캡처는 웍스AI 실제 화면이다. 개인 대화 목록이 보이는 사이드바는 잘라 냈다.
- 영상의 `video/public/ans-*.png`는 2026-12-01 직원 에이전트 4종의 실제 답변 캡처다. 첫 화면·슬래시 메뉴는 React로 다시 그렸다.
- 효과음(`video/public/sfx/`)은 ffmpeg로 합성해 라이선스 제약이 없다.
- 이 폴더는 GitHub Pages(main) 배포 범위 안에 있다. 커밋·푸시하면 공개된다.
