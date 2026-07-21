# 유튜브 조회수 트래커

GitHub Actions가 주기적으로(기본 30분마다) YouTube Data API로 조회수를 가져와
`data/history.json`에 기록하고, GitHub Pages로 배포된 `index.html`이 그 기록을 보여줍니다.
한국 시간(KST) 자정을 기준으로 날짜를 나눠 전날 대비 증가량을 계산합니다.

## 파일 구성
- `index.html` — 결과를 보여주는 웹페이지 (GitHub Pages로 배포됨)
- `videos.json` — 추적할 영상 목록 (직접 수정)
- `data/history.json` — 자동으로 쌓이는 기록 (직접 건드릴 필요 없음)
- `.github/workflows/track.yml` — 주기적으로 조회수를 가져오는 자동화 워크플로
- `scripts/fetch.mjs` — 실제로 YouTube API를 호출하는 스크립트

## 영상 추가/삭제하는 법
GitHub 저장소에서 `videos.json` 파일을 열고 연필(✎) 아이콘으로 편집합니다.

```json
[
  { "id": "영상ID", "label": "별칭(선택)" }
]
```

영상 ID는 `https://www.youtube.com/watch?v=여기부분` 또는 `https://youtu.be/여기부분`의 11자리 값입니다.
