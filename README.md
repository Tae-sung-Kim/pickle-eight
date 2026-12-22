# 운빨연구소

운세, 타로, 궁합, 꿈 해몽, 손 없는 날, 뭐 먹지, 운빨 뽑기, 로또 도구를 한곳에 모은 오락·참고용 Next.js 웹 애플리케이션입니다. 결과는 모두 오락 목적이며 어떤 결과도 보장하지 않습니다.

> **패키지 매니저**: pnpm 사용 (`pnpm install`). Node.js 24 LTS 기준입니다 (`.nvmrc`, `engines`).

## 기능

- 오늘의 운빨 카드(`/daily-luck`): 한국 시간 날짜, 손 없는 날 여부, 오늘의 타로(당일 저장 카드 복원), 띠·별자리 운세와 행운 색·숫자, 시간대별(아침·점심·저녁) 오늘의 메뉴 후보 3개(대표 1 + 대안 2, 서로 다른 카테고리, 날짜로 고정)를 한 장 카드로 묶고 이미지로 공유합니다. 홈(`/`)에는 날짜, 앞으로 7일 손 없는 날, 오늘의 메뉴 요약 카드가 있습니다. 새 입력과 서버 저장은 없습니다.
- 뭐 먹지(`/meal`): 점심·저녁·아침 메뉴 돌림판(결과 아래 다른 후보 최대 2개), 카테고리·국물 조건, 지도 검색 링크(동네 이름은 서버로 보내지 않음), 날씨 반영(시·도 선택, 기상청 단기예보, 확률만 조금 조정), 결과 이미지 공유.
- 운빨 뽑기(`/lucky-draw`): 사다리 타기, 돌림판, 제비뽑기. 입력한 이름은 서버로 보내지 않습니다.
- 궁합(`/fortune/compatibility`): 띠 궁합, 별자리 궁합. 상대방 생년월일은 브라우저에서만 쓰고 저장하지 않습니다.
- 손 없는 날 달력(`/no-son-days`, 2026~2049년): 음력 끝자리 9·0일 기준의 민간 풍습 달력입니다.
- 꿈 해몽(`/dream`): 직접 작성한 해몽 사전.
- 결과 이미지 공유: 뭐 먹지, 운빨 뽑기, 궁합, 운세, 타로, 로또 생성기, 오늘의 운빨 카드. 이미지는 브라우저에서 만들고 서버에 기록하지 않습니다.
- 긴 안내(FAQ·이용 안내)는 접어 두되 본문은 서버 HTML에 그대로 둡니다.
- 로또 번호 생성기 (일반 / 고급 조건 생성)
- 회차별 당첨 결과 조회, 당첨 번호 채점
- 통계 분석 (빈도, 핫/콜드, 지연 번호)
- 시뮬레이터 (다회 추첨 등수 분포)
- 나의 번호: 생성한 번호 저장, 저장 이후 추첨 회차와 자동 당첨 체크(회차별 등수) (브라우저 localStorage에 저장, 로그인 없음)
- 타로: 오늘의 타로(원카드, 하루 1장 고정), 3장 타로(과거·현재·미래). 카드 그림과 해석 문구는 모두 자체 제작이며, 질문은 서버나 브라우저에 저장하지 않습니다(오늘의 카드 날짜·번호·방향만 localStorage에 저장). 오락·자기 성찰 목적이며 결과를 보장하지 않습니다.
- 운세: 허브(`/fortune`), 오늘의 운세(`/fortune/today`), 띠별 운세(`/fortune/tti`), 별자리 운세(`/fortune/star-sign`), 사주(`/fortune/saju`, 생년월일·시간으로 연·월·일·시 기둥과 오늘의 일진을 보여 주는 만세력 방식, 브라우저 계산). 생년월일과 태어난 시간은 브라우저 메모리에서만 쓰고 서버로 보내거나 저장하지 않습니다. 이용 동의는 sessionStorage에만 저장합니다. 문구는 모두 직접 작성했고, 오락·자기 성찰 목적이며 결과를 보장하지 않습니다.
- 쿠키 동의 / 연령 확인 / 광고(AdFit) 슬롯

로또 번호는 Web Crypto(`getRandomValues`) 기반 무작위이며, AI 예측이나 당첨을 보장하지 않습니다. 자세한 내용은 [COMPLIANCE.md](COMPLIANCE.md)를 참고하세요.

## 기술 스택

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS 4, shadcn/ui (Radix UI), lucide-react, framer-motion, tw-animate-css
- TanStack Query v5, Zustand, react-hook-form, zod
- 데이터베이스: Supabase (Postgres)
- 린트 / 포맷: Biome
- E2E 테스트: Playwright (`pnpm e2e`, 모바일 smoke는 `pnpm e2e:mobile`)
- 단위 테스트: Vitest (`pnpm test`, `apps/web/unit/` 폴더)
- 코드리뷰: 푸시 전에 `/code-review`를 직접 실행한다. 커밋·푸시 훅으로 강제하지 않는다.

## 시작하기

```bash
pnpm install
cp apps/web/.env.example apps/web/.env.local   # 값 채우기
pnpm dev
```

### 환경변수

| 이름                               | 설명                                                       |
| ---------------------------------- | ---------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_NAME`            | 사이트 이름                                                |
| `NEXT_PUBLIC_SITE_ENG_NAME`        | 사이트 영어 이름                                           |
| `NEXT_PUBLIC_SITE_URL`             | 사이트 절대 URL                                            |
| `NEXT_PUBLIC_ADFIT_UNIT_ID`        | 카카오 AdFit 상단 배너 유닛 ID (없으면 광고 미노출)        |
| `NEXT_PUBLIC_ADFIT_UNIT_ID_BOTTOM` | 카카오 AdFit 하단 배너(320x100) 유닛 ID (없으면 하단 광고 미노출) |
| `NEXT_PUBLIC_ADFIT_DISABLED`       | `true`면 광고 영역 전체 숨김 (로컬 개발용)                 |
| `NEXT_PUBLIC_LOTTO_MIN_LOADING_MS` | 로딩 최소 표시 시간(ms)                                    |
| `SITEMAP_SKIP_FETCH`               | `1`이면 sitemap 생성 시 회차 목록 조회 생략                |
| `SUPABASE_URL`                     | Supabase 프로젝트 URL (서버 전용)                          |
| `SUPABASE_SERVICE_ROLE_KEY`        | Supabase service role 키 (서버 전용, 클라이언트 노출 금지) |
| `CRON_SECRET`                      | `/api/lotto/sync` 인증 비밀값                              |
| `DATA_GO_KR_API_KEY`               | 운세 달력 표·공휴일 표 생성 스크립트(개발 시점)와 뭐 먹지 날씨 조회(`/api/meal/weather`)에서 서버 런타임으로 사용. 서버 전용, `NEXT_PUBLIC_` 아님 |

### 스크립트

| 명령                          | 설명                   |
| ----------------------------- | ---------------------- |
| `pnpm dev`                    | 개발 서버              |
| `pnpm build` / `pnpm start`   | 프로덕션 빌드 / 실행   |
| `pnpm typecheck`              | TypeScript 검사        |
| `pnpm lint` / `pnpm lint:fix` | Biome 검사 / 자동 수정 |
| `pnpm format`                 | Biome 포맷             |

## 데이터베이스 (Supabase)

스키마는 [supabase/migrations/0001_lotto.sql](supabase/migrations/0001_lotto.sql)에 있습니다.

- `lotto_draws`: 회차별 당첨 정보
- `lotto_stats`: 핫/콜드 통계 캐시 (6시간 TTL)
두 테이블 모두 RLS가 켜져 있고 공개 읽기만 허용합니다. 쓰기는 서버에서 service role로만 합니다.

## 로또 데이터 동기화

사용자 요청 경로에서는 외부 로또 사이트를 직접 호출하지 않습니다. 서버 크론이 외부 데이터를 가져와 Supabase에 저장하고, API는 저장된 데이터만 제공합니다. 이는 상업적 이용 시 외부 서비스 약관 위반 소지를 줄이기 위한 설계입니다.

- `GET|POST /api/lotto/sync` : 최신 회차 1건 동기화
- `?forward` : 저장된 마지막 회차 다음부터 발행된 회차를 순서대로 동기화
- `?from=&to=` : 지정 범위 회차 동기화 (한 번에 200회차까지, 넘으면 400)
- 인증: `Authorization: Bearer ${CRON_SECRET}` 또는 `x-cron-secret: ${CRON_SECRET}` 헤더 필요 (개발 환경 제외)
- 스케줄: [vercel.json](vercel.json)의 cron 설정 (토요일 추첨 이후 UTC 12:00, 16:00)

## 운세 달력 데이터

운세 기능의 음력 변환과 절기(입춘, 중기) 판정은 런타임에 외부 API를 부르지 않고 미리 만들어 둔 표를 씁니다.

- 표 위치: 음력 표 `packages/core/src/shared/constants/lunar-table.constant.ts`, 절기 표 `packages/core/src/fortune/constants/calendar/solar-term-table.constant.ts`
- 출처: 한국천문연구원(KASI) 공공데이터포털 특일 정보(24절기)와 음양력 정보
- 지원 범위: 출생일 1920-01-01 ~ 2028-12-31. 절기 표는 1920~2028년, 음력 표는 1919~2049년입니다. 2029년 이후 출생은 후속 작업 F-1(기한 2028-12-01)에서 다룹니다.
- 다시 만드는 방법: `apps/web/.env`에 `DATA_GO_KR_API_KEY`를 넣고 `node --env-file=apps/web/.env scripts/fortune-calendar/generate.mjs`로 표를 만든 뒤 `node --env-file=apps/web/.env scripts/fortune-calendar/verify.mjs`로 대조합니다. 키는 저장소에 적지 않습니다.
- 공휴일 표(2027~2028, `/calendar/[year]`): `apps/web/src/features/calendar/constants/calendar-holiday-table.constant.ts`. 출처는 KASI 특일 정보 `SpcdeInfoService/getRestDeInfo`이고 런타임 호출은 없습니다. 임시공휴일·선거일이 공고되면 다시 만듭니다. 확인만: `node --env-file=apps/web/.env scripts/fortune-calendar/holidays.mjs --probe`, 생성: 같은 명령을 플래그 없이, 규칙 계산과 차이를 받아들일 때: `--accept-diff`.
- 검증 기록: [docs/fortune/calendar-verification.md](docs/fortune/calendar-verification.md)

## API

| 경로                            | 설명                                                |
| ------------------------------- | --------------------------------------------------- |
| `GET /api/meal/weather`         | 뭐 먹지 날씨 분류 (`region` 필수, 기상청 단기예보, 서버 메모리 1시간 캐시, IP 기준 분당 30회, 응답은 `condition`과 `forecastDate`만) |
| `GET /api/lotto/draws`          | `latest=1` 또는 `drwNo=` 또는 `from=&to=`           |
| `GET /api/lotto/export`         | CSV 내보내기 (`from`, `to` 선택, IP 기준 분당 제한) |
| `GET /api/lotto/stats/hot-cold` | 핫/콜드 통계                                        |
| `GET` / `POST /api/lotto/sync` | 크론 동기화 |
| `GET /api-docs`, `GET /openapi.json` | Swagger UI와 OpenAPI 명세 (개발 환경 전용, 운영은 404). 명세 조각은 `apps/web/src/features/api-docs/specs/*.openapi.json`에 추가 |

## 배포

Vercel 배포를 기준으로 합니다. 환경변수를 Vercel 프로젝트에 등록하고, 크론은 `vercel.json`을 따릅니다.

## 문서

- [COMPLIANCE.md](COMPLIANCE.md): 로또 기능 관련 준수 사항
- [DEPENDENCY_LICENSES.md](DEPENDENCY_LICENSES.md), [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md): 의존성 라이선스

## 라이선스

[LICENSE](LICENSE) 참고.
