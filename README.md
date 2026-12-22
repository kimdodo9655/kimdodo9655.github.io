# Private cat chat

이름 대신 계정별 고양이 아이콘을 사용하는 소규모 비공개 채팅입니다.

## Firebase 연결

Firebase 프로젝트 `private-cat-chat`에 연결되어 있습니다. 이메일/비밀번호 로그인, Firestore, Realtime Database와 보안 규칙이 설정되어 있으며 Spark 무료 요금제를 사용합니다.

## 로그인

- 화면에는 이메일을 숨기고 공용 비밀번호만 받습니다.
- Firebase Authentication에는 `room@private-cat-chat.app` 공용 계정 하나만 사용합니다.
- 닉네임과 고양이 식별자는 각 브라우저의 `localStorage`에 저장됩니다.

## 배포와 데이터

GitHub Pages 설정에서 `master` 브랜치의 `/(root)`를 선택합니다. 자정 이후 첫 접속 시 전날 메시지가 정리됩니다.
