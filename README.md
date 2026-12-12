# CUBELAND (큐브랜드)

브라우저용 복셀 샌드박스 게임. 외부 라이브러리 없이 WebGL2로 작성되었습니다.

- PC: WASD 이동, 마우스 시점, 좌클릭 부수기, 우클릭 놓기, Space 점프/수영, Shift 달리기, F 비행, 1-9·0/휠 블록 선택
- 모바일: 왼쪽 조이스틱 이동, 화면 드래그로 시점, 부수기/놓기/점프/비행 버튼
- 절차적 지형(언덕·산·바다·나무), 낮/밤, 앰비언트 오클루전, 자동 저장
- 흐르는 물: 아래로 떨어지고 평지에서 최대 7칸 퍼지며, 수원을 막으면 마름 (핫바 0번 = 물)

## 실행

- 그냥 해보기: `index.html`을 브라우저로 열기 (PWA 기능은 꺼진 상태로 실행됨)
- 앱으로 설치(PWA): 폴더 전체를 HTTPS로 호스팅 (예: GitHub Pages, Netlify)한 뒤 접속

## PWA 설치 방법

| 브라우저 | 방법 |
|---|---|
| iPhone / iPad Safari | 공유 버튼 → 홈 화면에 추가 (iOS 16.4+는 다른 브라우저의 공유 메뉴에서도 가능) |
| macOS Safari 17+ | 파일 → Dock에 추가 |
| Firefox (Android) | ⋮ 메뉴 → 설치 / 홈 화면에 추가 |
| Chrome / Edge / Samsung Internet | 메뉴의 "앱으로 설치" 버튼 |

첫 접속 후에는 서비스 워커가 파일을 저장해 오프라인에서도 실행됩니다.
`index.html` 등 캐시되는 파일을 바꾸면 `sw.js`의 `VERSION` 값을 올려 주세요.

## 파일

- `index.html` 게임 전체
- `manifest.webmanifest`, `sw.js`, `icons/` PWA 설치·오프라인용
