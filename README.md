# 필름잇다 홈페이지

경민IT고등학교 의료콘텐츠과 영상제작 기능반 필름잇다의 홈페이지입니다.

- 지금 홈페이지: https://filmitda.github.io/ (`index.html` 한 파일)
- 새 홈페이지(시험 중): https://filmitda.github.io/new/ (`new` 폴더)

`main`에 저장하면 잠시 뒤 홈페이지에 반영됩니다.

## 새 홈페이지 구성

| 주소 | 파일 | 내용 |
|---|---|---|
| `/new/` | `new/index.html` | 첫 화면. 네 갈래 입구, 다가오는 일정 |
| `/new/join/` | `new/join/index.html` | 신입생, 중학생 안내와 작품 |
| `/new/join/apply/` | `new/join/apply/index.html`, `assets/apply.js` | 입부원서. 한 화면에 질문 하나씩 |
| `/new/crew/` | `new/crew/index.html` | 재학생 바로가기 |
| `/new/crew/rules/` | `new/crew/rules/index.html` | 기능반 규칙 |
| `/new/crew/camera/` | `new/crew/camera/index.html` | α6600 세팅표 |
| `/new/guide/` | `new/guide/index.html`, `guide.js` | 〈콩나물〉로 배우는 영화 제작 가이드. 읽기 화면과 발표 화면 |
| `/new/guide/roles/` | `new/guide/roles/index.html` | 스태프 역할과 당일 체크리스트 |
| `/new/movie/` | `new/movie/index.html` | 영화 보는 날 |

## 고치는 방법

- 일정, 상영작: 구글 시트 "필름잇다_홈페이지 일정과 영화 보는 날"에 한 줄을 적습니다. 시트 연결은 `assets/sheet.js`에 있습니다.
- 작품과 크레딧: `assets/works.js`에 한 줄을 더합니다. (지금 홈페이지는 `index.html`의 `const W=[`도 함께 고칩니다.)
- 모집 시기: `new/join/index.html`에서 "모집 시기"를 찾아 바로 뒤의 문장을 바꿉니다.
- 색, 글꼴, 머리말 모양: `assets/site.css`
- 사진: `img` 폴더

## 입부원서 받기

원서는 이 저장소에 남지 않습니다. 홈페이지에서 낸 원서를 구글 앱스 스크립트(`script/apply.gs`)가 받아 선생님 구글 드라이브의 "필름잇다 입부원서" 폴더에 정리합니다. 한 사람에 폴더 하나(원서 문서, 올린 파일)와 "입부원서 명단" 시트 한 줄이 생깁니다.

처음 한 번 연결하는 순서

1. PC에서 https://script.google.com 에 들어가 새 프로젝트를 만들고, `script/apply.gs`의 내용을 모두 붙여 넣고 저장합니다.
2. 위쪽 함수 목록에서 `setup`을 골라 실행하고 권한을 허용합니다. 드라이브에 폴더와 시트가 생깁니다.
3. 배포 > 새 배포 > 웹 앱. 실행 계정은 "나", 액세스 권한은 "모든 사용자"로 정하고 배포합니다. "Google 계정이 있는 모든 사용자"나 학교 사용자만 되는 항목을 고르면 홈페이지에서 원서를 보낼 수 없습니다.
4. 나온 주소(`https://script.google.com/.../exec`)를 `assets/apply.js`의 `APPLY_URL`에 넣습니다.

모집을 열고 닫을 때는 "입부원서 명단" 시트의 "설정" 탭에서 열림과 닫힘을 바꿉니다. 코드는 고치지 않습니다.

`script/apply.gs`를 고치면 앱스 스크립트에도 다시 붙여 넣고, 배포 관리에서 지금 배포를 새 버전으로 바꿉니다. 새 배포를 만들면 주소가 달라집니다. 질문을 바꿀 때는 화면(`new/join/apply/index.html`), `assets/apply.js`, `script/apply.gs`를 함께 고칩니다.

## 새 홈페이지로 바꿀 때

`new` 폴더 안의 내용을 최상위로 옮기고 지금의 `index.html`을 대신하면 됩니다. 페이지끼리는 상대 주소로 이어져 있어 링크를 고칠 필요가 없습니다. 예전 주소의 `#crew`, `#apply`, `#w-...`는 새 첫 화면이 알맞은 페이지로 보냅니다.

## 지켜 주세요

이 저장소와 시트는 누구나 볼 수 있습니다. 부원 명단, 연락처, 출결, 지원서는 올리지 않습니다. 사진과 영상은 본인과 보호자의 동의를 받은 것만 올립니다.
