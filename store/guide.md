# 구글 플레이에서 팔기까지

2026년 12월에 확인한 내용입니다. 신고와 세금은 관할 기관이나 세무사에게 확인하세요.

## 1. 먼저 정할 것
- **GPL**: 엔진(Rapfi)이 GPL 3.0이라 이 게임도 GPL입니다. 돈을 받고 팔아도 되지만, 산 사람이 소스를 받아 다시 나누는 것을 막을 수 없고 소스도 계속 공개해야 합니다. (https://www.gnu.org/licenses/gpl-faq.html)
- **웹판**: https://leskhe0520.github.io/omok/ 이 켜져 있으면 누구나 무료로 둘 수 있습니다. 유료로 팔 때 그대로 둘지 정하세요.
- **애플 앱스토어**: GPL과 앱스토어 약관이 부딪친다는 해석이 있어 권하지 않습니다.

## 2. 유료 판매에 필요한 신고
한국 개발자가 유료 앱을 팔려면 Play Console에 사업자 등록 번호, 통신판매업 신고 번호, 신고한 기관 이름을 넣어야 합니다. (https://support.google.com/googleplay/android-developer/answer/6223646?hl=ko)

## 3. 개발자 계정과 비공개 테스트
2023년 11월 13일 뒤에 만든 개인 계정은 테스터 12명이 14일 동안 이어서 참여한 비공개 테스트를 마쳐야 정식 출시를 신청할 수 있습니다.

## 4. 서명 열쇠 만들기
한 번 만들어 평생 씁니다. 잃어버리지 않게 두 곳에 보관하고, 저장소에는 절대 올리지 마세요.

    keytool -genkeypair -v -keystore omok.jks -alias omok -keyalg RSA -keysize 4096 -validity 10000

## 5. 올릴 파일 만들기
Android Studio에서 `android` 폴더를 열고 Build > Generate Signed App Bundle을 고르거나, 아래처럼 만듭니다.

    export OMOK_KEYSTORE=/경로/omok.jks OMOK_STORE_PASSWORD=... OMOK_KEY_ALIAS=omok OMOK_KEY_PASSWORD=...
    cd android && gradle bundleRelease

`app/build/outputs/bundle/release/app-release.aab`를 Play Console에 올립니다. 새 판을 올릴 때마다 `app/build.gradle`의 `versionCode`를 1씩 올리세요.

## 6. 등록 글과 그림
`listing.md`의 글과 이 폴더의 그림을 씁니다. 앱 식별자 `io.github.leskhe0520.omok`은 한 번 출시하면 바꿀 수 없습니다.
