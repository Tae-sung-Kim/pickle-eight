# 앱인토스(Apps in Toss) 비게임 미니앱 조사

기준일 2026-12-01. 공식 개발자센터 원문과 커뮤니티 공지를 기준으로 했다. 원문이 열리지 않은 항목은 검색 요약에 기댔고 본문에 표시했다. 확인하지 못한 항목은 "확인 못 함"으로 적었다.

## 한 줄 요약

토스 앱 안에서 도는 미니앱 플랫폼이다. 웹 번들(WebView) 또는 React Native(Granite)로 만든 앱을 콘솔에 올려 검수를 받고 노출한다.

## 1. 기술 방식

- 두 방식이 공식 튜토리얼에 있다. WebView와 React Native(Granite)다. ([WebView](https://developers-apps-in-toss.toss.im/tutorials/webview.html), [RN](https://developers-apps-in-toss.toss.im/tutorials/react-native.html))
- WebView 패키지는 `@apps-in-toss/web-framework`다. 버전은 확인 못 함. TDS 패키지 `@toss/tds-mobile`, `@toss/tds-mobile-ait`, React 18, `@emotion/react` 11을 요구한다. ([AI 튜토리얼](https://developers-apps-in-toss.toss.im/ai-vibe-coding/tutorials/webview.md))
- RN 패키지는 `@apps-in-toss/framework`다. 생성 명령(`npm create granite-app@"^1"`)은 검색 요약 기준이라 원문 확인 필요.
- SSR은 금지다. 공식 체크리스트는 CSR 또는 SSG만 가능하다고 명시한다. Next.js 지원은 문서에 언급이 없고, 정적 export로 조건을 맞출 수 있는지는 확인 못 함. ([체크리스트](https://developers-apps-in-toss.toss.im/checklist/app-nongame.md))
- 빌드 결과물은 `webBundleDir`(예: `dist`)에 둔다. `apps-in-toss.config.ts`의 `appName`은 콘솔 등록값과 같아야 한다.
- 로컬 테스트는 `npm run dev` 후 브라우저에서 하고, 우측 하단 `AIT` 버튼으로 환경을 바꾼다. 샌드박스 앱은 SDK 2.x용이고 인앱 광고와 공유 리워드는 샌드박스에서 안 된다. QR 테스트로 확인한다. ([샌드박스](https://developers-apps-in-toss.toss.im/development/test/sandbox.md))
- SDK 기한이 출처마다 다르다. FAQ는 2026-09-14까지 WebView를 3.x로 올리라고 했고, 커뮤니티 공지는 2026-10-05부터 3.x 미만 신규 등록을 막는다고 했다. 둘 다 기준일 이전이다. RN은 FAQ 기준 2.x만 지원한다. 콘솔에서 확인 필요. ([FAQ](https://developers-apps-in-toss.toss.im/faq.html), [공지](https://techchat-apps-in-toss.toss.im/t/sdk-3-x-10-5/4776))

## 2. 외부 API 호출

- SDK만으로 개발할 수 있다. 자체 서버는 토스 로그인, 토스페이, 스마트 발송 같은 서버 간 기능에만 필요하다. ([FAQ](https://developers-apps-in-toss.toss.im/faq.html))
- CORS: 서버 허용 Origin에 `https://<appName>.apps.tossmini.com`(실서비스)과 `https://<appName>.private-apps.tossmini.com`(QR 테스트)을 넣는다. 3.0~3.1 구간 도메인은 FAQ와 공지가 달라 확인 필요.
- 라이브는 HTTPS와 `wss://`만 허용한다. 미니앱당 분당 3,000건 제한이 있다. 서버 방화벽이 있으면 토스 IP를 열고, 서버 간 통신에는 mTLS가 필요하다.
- iOS는 서드파티 쿠키가 막혀 토큰 인증을 써야 한다. 카카오맵은 쓸 수 없다.
- 토스 도메인 밖 사이트로 이동하거나 그 콘텐츠를 렌더링하면 안 된다. iframe은 지도와 유튜브만 예외다. 기존 웹을 WebView나 iframe으로 띄우는 구조는 불가하다. `eval` 같은 외부 코드 실행도 금지다. ([체크리스트](https://developers-apps-in-toss.toss.im/checklist/app-nongame.md))

## 3. 검수·정책

### 3-1. 비게임 체크리스트와 검수 강화

- 체크리스트를 어기거나 다크패턴이 보이면 검수가 승인되지 않는다. 출시 후 발견돼도 노출이 제한되거나 중단될 수 있다.
- 네비게이션 바는 앱인토스 제공 컴포넌트를 쓰고, 뒤로가기와 닫기는 모든 화면에서 맞아야 한다.
- 진입 직후 광고성 또는 알림 동의 바텀시트를 자동으로 띄우면 안 된다. 뒤로가기를 막는 시트도 금지다.
- 전면 광고는 예상 가능한 시점에만 보여준다. 광고 클릭을 유도하면 안 된다. 리워드는 끝까지 본 뒤 지급한다.
- 위치·알림 권한은 동의 후 요청하고, 거부해도 나머지 기능이 돌아가야 한다.
- 비속어, 은어, 불법·선정적 콘텐츠, 자사 서비스·앱 설치 유도는 금지다. 테마는 라이트 모드로 구현한다. ([문의글](https://techchat-apps-in-toss.toss.im/t/topic/5278))
- 2026년 강화 기준(커뮤니티 공지 요약): 신체·성별, 질병·장애, 재난·죽음 같은 민감 주제가 조롱, 점수화, 처벌 요소와 결합하면 위험 신호다. 민감 주제 서비스는 검수가 최대 1주 더 걸리고, 기준은 기존 미니앱에도 소급된다. 운세 문구가 죽음·질병·외모를 단정하면 걸릴 수 있다는 것은 추정이다. ([공지](https://techchat-apps-in-toss.toss.im/t/topic/4632), [기사](https://www.e-science.co.kr/news/articleView.html?idxno=135499))

### 3-2. TDS(토스 디자인 시스템)

- WebView 튜토리얼 요약은 비게임 WebView 미니앱에 TDS가 필수이고 검수 기준이라고 한다. 공식 FAQ 영문판은 권장이라고 하고, 커뮤니티 운영진은 지금은 필수가 아니라고 답했다. 출처마다 달라 확인 필요. ([디자인 가이드](https://developers-apps-in-toss.toss.im/design/consumer-ux-guide.md))
- 디자인 검수는 토스 UI 가이드 준수를 본다. 로고는 600×600 각진 정사각형이고, 토스 그래픽은 화면 UI에만 쓸 수 있다.

### 3-3. 광고

- 인앱 광고 2.0 ver2는 토스 애즈와 구글 AdMob을 묶은 통합 SDK다. 형식은 전면, 리워드, 배너이고, 광고 단위 ID는 콘솔에서 발급한다. ([인앱 광고](https://developers-apps-in-toss.toss.im/guide/en/monetization/in-app-ad))
- 정산은 워크스페이스 "정보" 탭에 입력하고 심사를 요청한다. 심사는 평균 2~3영업일이다. 수수료 15%는 검색 요약 기준이라 원문 확인 필요. ([개발하기](https://developers-apps-in-toss.toss.im/ads/develop.html))
- 광고 로직 변조와 SDK 외부 API 호출은 금지다. 광고 SDK 패키지명과 버전은 확인 못 함.
- 카카오 애드핏을 토스 안에서 쓸 수 있는지는 공식 문서에 없어 확인 못 함. 애드핏 정책은 등록되지 않은 매체 설치를 문제 삼을 수 있다. 토스 안에서는 토스 애즈만 쓴다고 보는 것이 안전하다. 현재 웹의 애드핏 슬롯(`src/features/ad`)은 그대로 옮길 수 없다. ([애드핏 정책](https://adfit.kakao.com/web/html/use_kakao.html))

### 3-4. 콘텐츠 제한 (운세, 타로, 룰렛, 로또)

- "서비스 오픈 정책" 원문(`intro/guide.html`)은 열리지 않아 확인 못 함. 검색 요약에 따르면 사행성 요소가 있는 콘텐츠와 불법을 조장하는 서비스는 등록할 수 없다.
- 복권은 토스페이 가맹점 기준으로 제한된다. 미니앱 콘텐츠 기준과는 별개다. ([토스페이](https://developers-apps-in-toss.toss.im/tosspay/intro.html))
- 로또 번호 추천과 추첨이 심사에서 거절됐다는 것은 개인 개발자 기록이라 공식 입장이 아니다. ([사례](https://github.com/yulstina/unsu/pull/53))
- 운세와 타로는 허용과 금지 문구를 찾지 못해 확인 못 함. 운세 미니앱 출시 사례도 확인 못 함. 룰렛은 금전이 걸리지 않으면 사행성 문제가 될 가능성이 낮다는 것은 추정이다.

### 3-5. 약관·개인정보

- 토스 로그인을 쓰면 약관 화면 URL을 설정하고 노출해야 한다. 연결을 끊고 재접속하면 약관 화면이 다시 떠야 한다. 토스 로그인 외 자사 로그인은 쓸 수 없다. ([체크리스트](https://developers-apps-in-toss.toss.im/checklist/app-nongame.md))
- 민감 정보는 DB에 암호화한다. 개인정보처리방침 URL 필수 여부는 확인 못 함. 국내 법령 검토는 이번 범위 밖이라 법률 확인 필요.

## 4. 출시 절차

- 사업자 등록은 출시에 필수가 아니다. 인앱 결제, 토스페이, 프로모션, 비즈월렛, 토스 로그인은 사업자가 있어야 쓸 수 있다. ([FAQ](https://developers-apps-in-toss.toss.im/faq.html))
- 인앱 광고는 2026-08-28부터 사업자 등록 유예가 시행되어, 사업자 없이 광고 ID를 발급받아 수익을 낼 수 있다. 누적 예상수익이 5천 원에 도달하면 5영업일 안에 사업자·정산정보를 등록하고 승인받아야 하고, 못 하면 미니앱이 일시적으로 노출되지 않는다. 지원 광고는 전면형·보상형이고, 광고 수익에서 앱인토스 수수료 15%를 뺀다는 안내가 있다(검색 요약 기준, 확인 필요). ([8월 5주 업데이트](https://toss.im/apps-in-toss/blog/update-26-08-27), [사업자 등록하기](https://developers-apps-in-toss.toss.im/prepare/register-business.html))
- 공식 FAQ 본문과 커뮤니티 옛 답변(약 283일 전)은 "사업자 등록 전 광고 불가"로 남아 있어 유예 정책과 어긋난다. 광고 도입 전에 최신 안내를 다시 확인한다.
- 사업자 정보는 콘솔 워크스페이스 파트너 정보에서 등록한다. 사업자 업종과 미니앱 업종이 맞아야 하고, 면세 사업자는 등록할 수 없다. ([콘솔](https://developers-apps-in-toss.toss.im/prepare/console-workspace.html))
- 콘솔 입력: 앱 로고, 앱 이름, `appName`(등록 후 변경 불가), 사용 연령, 고객센터 연락처, 게임/비게임 구분.
- 검수(FAQ): 앱 등록 1~2영업일, 앱 출시 3~5영업일, 재검수 3~5영업일. 커뮤니티는 4단계 평균 2~3일로 다르다. 개발부터 출시까지 비게임은 약 1~3개월이다.
- 절차: 콘솔 정보 → SDK 개발 → 샌드박스 → 번들 업로드 → 토스 앱 QR 테스트 → 출시 요청 → 검수. QR 테스트를 마쳐야 출시 요청이 가능하다.
- 산출물: 로고 600×600, 앱 이름, 설명, 고객센터, 약관 URL(토스 로그인 시). 스크린샷 규격은 확인 못 함.

## 5. 모노레포 제약

- 번들은 정적이어야 하고 토스 도메인에서 렌더링된다. Next.js 서버 렌더링과 서버 라우트는 번들에 못 넣는다. 기존 API는 별도 HTTPS 서버로 두고 Origin을 등록한다. 기존 웹을 통째로 띄우는 구성은 불가다.
- `appName`은 한 번 정하면 바꿀 수 없으니 설정 값을 한 곳에서 관리한다. 공유 스킴은 `intoss://`다.
- 테마는 라이트로 고정되므로 웹의 다크 모드를 그대로 가져가면 안 된다.
- `@toss/tds-mobile` 2.5.1은 React 19를 허용하지 않는다는 커뮤니티 보고가 있다. React 버전을 맞춰야 한다.

## 6. 기획자에게 넘길 열린 질문

1. 운세와 타로가 토스 미니앱에서 허용되는지. 원문 또는 콘솔 사전 문의가 필요하다.
2. 메뉴 룰렛에서 금전 요소를 완전히 뺄지. 로또 기능은 토스 앱 범위에서 뺄지.
3. TDS를 필수로 볼지 권장으로 볼지. SDK 3.x 기한이 지나 신규 등록을 3.x로 할지.
4. 광고 수익을 토스 애즈만으로 갈지. (사업자 등록은 유예 정책으로 먼저 안 해도 되지만, 누적 수익 5천 원 전에 준비해야 한다.)
5. 1차 범위(룰렛, 운세)가 기존 서버 API 호출을 꼭 필요로 하는지.
6. 토스 로그인을 쓸지. 쓰면 약관과 개인정보처리방침 URL이 필요하다.

## 출처

- 공식: [WebView](https://developers-apps-in-toss.toss.im/tutorials/webview.html) · [RN](https://developers-apps-in-toss.toss.im/tutorials/react-native.html) · [AI 튜토리얼](https://developers-apps-in-toss.toss.im/ai-vibe-coding/tutorials/webview.md) · [체크리스트](https://developers-apps-in-toss.toss.im/checklist/app-nongame.md) · [FAQ](https://developers-apps-in-toss.toss.im/faq.html)
- 공식: [샌드박스](https://developers-apps-in-toss.toss.im/development/test/sandbox.md) · [디자인 가이드](https://developers-apps-in-toss.toss.im/design/consumer-ux-guide.md) · [광고 개발하기](https://developers-apps-in-toss.toss.im/ads/develop.html) · [인앱 광고](https://developers-apps-in-toss.toss.im/guide/en/monetization/in-app-ad)
- 공식: [콘솔 등록](https://developers-apps-in-toss.toss.im/prepare/console-workspace.html) · [토스페이](https://developers-apps-in-toss.toss.im/tosspay/intro.html)
- 커뮤니티: [SDK 3.x 공지](https://techchat-apps-in-toss.toss.im/t/sdk-3-x-10-5/4776) · [검수 강화](https://techchat-apps-in-toss.toss.im/t/topic/4632) · [라이트 모드 문의](https://techchat-apps-in-toss.toss.im/t/topic/5278)
- 기타: [기사](https://www.e-science.co.kr/news/articleView.html?idxno=135499) · [애드핏 정책](https://adfit.kakao.com/web/html/use_kakao.html) · [개인 사례](https://github.com/yulstina/unsu/pull/53)
