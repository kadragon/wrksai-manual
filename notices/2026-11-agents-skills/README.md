# 웍스AI 직원 에이전트·스킬 안내 (2026-12)

웍스AI(gov.wrks.ai) 교직원 안내 자료. 직원 에이전트 4종(공문다듬이·메일다듬이·예산길잡이·규정길잡이)과 나만의 에이전트 만들기(회의록 도우미), 스킬 기능, 나만의 스킬 만들기 사례(교육훈련 결과 보고서)를 다룬다.

| 파일 | 내용 |
|------|------|
| `웍스AI_새기능_안내_청라미.pdf` | 마스코트 청라미를 쓴 친근한 버전 (A4 6쪽) |
| `웍스AI_직원에이전트_스킬_안내.pdf` | 공문 첨부용 기본 버전 (A4 4쪽) |
| `외부AI_개인정보_업무자료_보호_안내.pdf` | 외부 AI 이용 수칙 및 ChatGPT·Claude 학습 설정 (A4 1쪽, 원본 `privacy/index.html`) |
| `웍스AI_새기능_안내_영상.mp4` | 1920×1080, 30fps, 2분 36초, 챕터 8개, 효과음만(배경음악 없음) |
| `공문_초안.txt` | 안내 공문 제목·본문 초안 |
| `guide/` | 청라미 버전 PDF 원본 HTML과 이미지 |
| `guide-formal/` | 기본 버전 PDF 원본 HTML과 이미지 |
| `video/` | Remotion 영상 원본 |

## 다시 만들기

2026-12-12에 첫 화면, 직원 에이전트, 나만의 에이전트 만들기와 스킬 연결, 공식 스킬 목록을 다시 캡처했다. 청라미 버전 HTML은 `../screens/`의 공통 이미지를 참조한다. 슬래시 메뉴와 교육훈련 보고서 실습은 2026-11-30 캡처다. 회의록 도우미는 저장 전까지 진행했으며 결과 표는 설명용 예시다.

PDF (Chrome headless):

```sh
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --no-pdf-header-footer \
  --virtual-time-budget=8000 --print-to-pdf=out.pdf "file://$PWD/guide/index.html"
```

영상 (Pretendard, FFmpeg 필요):

```sh
cd video && npm ci
npx remotion render src/index.jsx WrksGuide out/render.mp4 --crf=20
ffmpeg -i out/render.mp4 -i chapters.ffmeta -map 0:v -map 0:a -map_metadata 1 -map_chapters 1 -c copy -movflags +faststart out/wrks-guide.mp4
```

## 출처·주의

- 청라미·로고: 한국교원대학교 홈페이지 [UI매뉴얼](https://www.knue.ac.kr/www/contents.do?key=389), [마스코트](https://www.knue.ac.kr/www/contents.do?key=1917)에서 받아 배경만 지웠다.
- 화면 캡처는 웍스AI 실제 화면이다. 개인 대화 목록이 보이는 사이드바는 잘라 냈다.
- 영상의 `video/public/ans-*.png`는 2026-12-01 직원 에이전트 4종의 실제 답변 캡처다. 첫 화면·에이전트 만들기·스킬 연결·공식 스킬 목록은 2026-12-12 화면이다. 슬래시 메뉴는 실제 캡처 위에 가상 메모 입력을 재현했다. 회의록 결과 표는 설명용 예시다.
- 영상 챕터는 30fps 기준이다. 장면 길이를 바꾸면 `video/chapters.ffmeta`의 시작·종료 프레임도 맞춘다.
- 효과음(`video/public/sfx/`)은 ffmpeg로 합성해 라이선스 제약이 없다.
- 이 폴더는 GitHub Pages(main) 배포 범위 안에 있다. 커밋·푸시하면 공개된다.
