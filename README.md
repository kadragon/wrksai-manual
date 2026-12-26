# 웍스AI 사용 안내 (한국교원대학교 교직원용)

[웍스AI 사용 안내](https://kadragon.github.io/wrksai-manual/)는 2026년 8월 21일 웍스AI v3.0 화면을 기준으로 작성했습니다. 별도 빌드가 필요 없는 단일 페이지 매뉴얼입니다.

- `index.html`에 매뉴얼 본문과 스타일이 있습니다.
- `assets/`에는 화면 캡처 11장(PNG)이 있습니다.
- [직원 에이전트·스킬 안내 자료](notices/2026-11-agents-skills/README.md)는 별도로 관리합니다.

본문 글꼴은 Pretendard(jsDelivr), 고정폭 글꼴은 JetBrains Mono(Google Fonts)입니다. Pretendard를 불러오지 못하면 본문에 Noto Sans KR(Google Fonts)이나 시스템 글꼴을 씁니다.

## 로컬 확인

브라우저에서 `index.html`을 직접 열거나 저장소 루트에서 다음 명령을 실행한 뒤 [로컬 페이지](http://localhost:8000/)를 엽니다.

```sh
python3 -m http.server 8000
```

## GitHub Pages 배포

`main` 브랜치에 변경 사항을 푸시하면 GitHub Pages가 저장소 루트의 파일을 배포합니다. 저장소의 Settings → Pages에서 Source가 `Deploy from a branch`인지, 배포 위치가 `main`의 `/ (root)`인지 확인할 수 있습니다.

메일에 첨부하거나 오프라인에서 읽을 때는 다음 명령으로 화면 캡처를 HTML에 포함합니다.

```sh
python3 tools/build-artifact.py
```

결과 파일은 Git에서 제외한 `dist/wrks-manual.single.html`입니다. 외부 글꼴은 파일에 포함되지 않습니다. Claude Artifacts용 HTML 조각이 필요하면 `--fragment`를 붙입니다. 출력 경로는 두 경우 모두 같습니다.

## 수정

- `index.html`의 `<body>`에서 본문을, `<style>`의 `:root`에서 디자인 토큰을 수정합니다. 색상을 바꿀 때는 라이트 모드와 다크 모드를 함께 확인하세요.
- 화면 캡처는 `assets/`에 같은 이름으로 저장하고 본문 설명과 상단 `.meta`, 하단의 기준 일자를 함께 갱신합니다.
- 목차를 눌렀을 때 이미지가 뒤늦게 나타나도 본문 위치가 밀리지 않도록 캡처 비율에 맞춰 공간을 미리 확보해 둡니다. 기본 비율은 `--screenshot-ratio`(1440 × 900), `class="wide"`인 이미지는 `--wide-screenshot-ratio`(1920 × 945)를 씁니다. 비율이 달라지면 같은 값을 쓰는 다른 이미지도 확인합니다.

## 확인 필요

대학 계약 조건이 바뀌면 상단의 “개인 결제 없음”, “실시간 사용 현황”의 요금 설명, FAQ의 “개인 비용이 드나요?” 답변을 함께 검토합니다.
