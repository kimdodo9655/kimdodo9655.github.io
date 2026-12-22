# Private cat chat

이름 대신 계정별 고양이 아이콘을 사용하는 소규모 비공개 채팅입니다.

## Firebase 연결

Firebase 프로젝트 `private-cat-chat`에 연결되어 있습니다. Google 로그인, Firestore, Realtime Database와 보안 규칙이 설정되어 있으며 Spark 무료 요금제를 사용합니다.

## 사용자 초대

첫 로그인 뒤 대기 화면에 표시되는 UID를 다음 두 곳에 추가합니다.

- Firestore: `allowedUsers/{UID}` 문서에 `active: true`
- Realtime Database: `/allowedUsers/{UID}: true`

## 배포와 데이터

GitHub Pages 설정에서 `master` 브랜치의 `/(root)`를 선택합니다. 자정 이후 첫 접속 시 전날 메시지가 정리됩니다. 이미지 파일까지 자동 삭제하려면 별도의 예약 Cloud Function이 필요합니다.
