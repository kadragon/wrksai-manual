# 웍스AI 사용 안내 (한국교원대학교 교직원용)

교직원 배포용 단일 페이지 매뉴얼. 정적 HTML 하나 + 스크린샷으로 구성되어 빌드 과정이 없다.

```
index.html      매뉴얼 본문 (CSS 인라인, 폰트는 Google Fonts)
assets/*.png    화면 캡처 11장
```

기준: 웍스AI v3.0 · 2026-08-21 화면.

## 로컬 확인

브라우저로 `index.html`을 열면 끝. 서버가 필요하면:

```sh
python -m http.server 8000
```

## GitHub Pages 배포

```sh
gh repo create <owner>/<repo> --public --source=. --push
gh api -X POST repos/<owner>/<repo>/pages -f 'source[branch]=main' -f 'source[path]=/'
```

웹 UI로 할 경우: 저장소 → Settings → Pages → Source `Deploy from a branch` → `main` / `/ (root)`.
공개 주소는 `https://<owner>.github.io/<repo>/`.

## 수정

- 본문·문구: `index.html`의 `<body>` 부분만 고치면 된다. 디자인 토큰은 `<style>` 상단 `:root`에 모여 있다.
- 화면 캡처 교체: `assets/`의 같은 파일명으로 덮어쓴다.
- 화면이 개편되면 상단 `.meta`의 기준 일자와 푸터 문구도 함께 갱신할 것.

## 확인 필요

- 푸터·메일 안내의 **학내 문의처**가 비어 있다. 담당 부서·연락처를 채울 것.
- "개인 결제 없음"은 기관 계약 전제. 계약 조건과 다르면 해당 문구(헤더 칩, FAQ 2번)를 수정할 것.
