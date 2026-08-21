# AGENTS.md

교직원 배포용 웍스AI 사용 안내 정적 사이트. 빌드 없음 — `index.html`이 단일 진실 원천이고,
`assets/`의 화면 캡처를 상대경로로 참조한다. 상세는 [README.md](README.md).

## 규칙

- 외부 의존성 없음. 폰트만 CDN(Pretendard=jsDelivr, JetBrains Mono=Google Fonts)이며, 차단 시 Noto Sans KR로 대체된다.
- 스타일은 `index.html` 안 `<style>`의 `:root` 토큰으로만 조정한다. 색은 라이트/다크 양쪽 토큰을 함께 고친다.
- 화면 캡처를 교체하면 본문 설명·기준 일자(헤더 `.meta`, 푸터)도 같이 갱신한다.
- 검증: 로컬에서 `python -m http.server` 로 띄워 눈으로 확인한 뒤 커밋한다.
- 배포는 GitHub Pages(main / root). 단일 파일이 필요하면 `python tools/build-artifact.py`.

1인 로컬 저장소이며 Pages 배포 브랜치가 main이므로 main에 직접 커밋한다.

<!-- commit-guard: allow-main -->
