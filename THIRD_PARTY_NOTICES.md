# Third-Party Notices

This project depends on the following third-party software. Their licenses permit commercial use under the terms below. This document is informational; please refer to each package’s LICENSE for the full text.

- Next.js — MIT License — https://github.com/vercel/next.js
- React / React DOM — MIT License — https://github.com/facebook/react
- TypeScript — Apache-2.0 — https://github.com/microsoft/TypeScript
- Tailwind CSS — MIT License — https://github.com/tailwindlabs/tailwindcss
- shadcn/ui (Radix UI components wrapping) — MIT License — https://ui.shadcn.com/
- Radix UI (Dialog/Select/Slider/Switch/Tooltip/etc.) — MIT License — https://www.radix-ui.com/
- @tanstack/react-query — MIT License — https://github.com/TanStack/query
- React Hook Form — MIT License — https://github.com/react-hook-form/react-hook-form
- Zod — MIT License — https://github.com/colinhacks/zod
- Zustand — MIT License — https://github.com/pmndrs/zustand
- Supabase JS (@supabase/supabase-js) — MIT License — https://github.com/supabase/supabase-js
- Vercel Web Analytics (@vercel/analytics) — MIT License — https://github.com/vercel/analytics
- tw-animate-css — MIT License — https://github.com/Wombosvideo/tw-animate-css
- Axios — MIT License — https://github.com/axios/axios
- Framer Motion — MIT License — https://github.com/framer/motion
- Lucide React — ISC License — https://github.com/lucide-icons/lucide
- clsx — MIT License — https://github.com/lukeed/clsx
- class-variance-authority — Apache-2.0 — https://github.com/joe-bell/cva
- tailwind-merge — MIT License — https://github.com/dcastil/tailwind-merge
- html-to-image — MIT License — https://github.com/bubkoo/html-to-image
- sonner — MIT License — https://github.com/emilkowalski/sonner
- swagger-ui-react — Apache-2.0 — https://github.com/swagger-api/swagger-ui

Dev dependencies (selection):

- Biome (@biomejs/biome) — MIT License
- PostCSS — MIT License
- @types/\* — MIT License
- Playwright (@playwright/test) — Apache-2.0
- Vitest (vitest) — MIT License (development only)

Fonts (loaded from CDN at runtime):

- Pretendard — SIL Open Font License 1.1 — https://github.com/orioncactus/pretendard

Original artwork and content (Tarot):

- Tarot card artwork (78 card faces and the card back) is original work drawn as inline SVG code in `apps/web/src/features/tarot/shared/components/` (created 2026-11, authored in this repository). No third-party tarot deck images, scans, icon sets, stock images or AI image-generation tools were used. The artwork does not reproduce any existing deck's composition.
- Card interpretation text, position guides, topic reading sentences, three-card story sentences, FAQ and guide copy are original text written for this project (authored by an AI assistant under the project owner's direction, without reference to third-party interpretation texts; reviewed by the project owner). Authorship, dates and review status are logged in `docs/tarot/copy-log.md`, which also records a sampled web-search check for matching sentences (not an exhaustive check).
- No new dependencies, fonts or icon sets were added for the Tarot feature. Lucide React icons are used only for general UI (buttons, menu), never for card artwork.
- This service is not affiliated with, endorsed by or sponsored by any tarot deck publisher, author or trademark holder.

Original content and data (Fortune):

- Fortune copy (personal daily reading, zodiac, star-sign, saju ten-god pools, common advice/caution pools, guides, FAQ and notices) is original text written for this project (authored by an AI assistant under the project owner's direction, without reference to third-party fortune texts; reviewed by the project owner). Authorship, dates and review status are logged in `docs/fortune/copy-log.md`, which also records a sampled web-search check for matching sentences (not an exhaustive check).
- Calendar tables (`packages/core/src/shared/constants/lunar-table.constant.ts`, `packages/core/src/fortune/constants/calendar/solar-term-table.constant.ts`) were generated from the Korea Astronomy and Space Science Institute (KASI) public data (Special Day Information for the 24 solar terms and Lunar/Solar Calendar Information) provided via data.go.kr. Queried 2026-11-05. The usage scope shown on the portal is "제한 없음" (no restriction), as confirmed by the project owner. No legal review of the terms has been obtained. Record: `docs/fortune/calendar-verification.md`. The public holiday table (`apps/web/src/features/calendar/constants/calendar-holiday-table.constant.ts`, 2027-2028) was generated from the KASI Special Day Information operation `SpcdeInfoService/getRestDeInfo` (data.go.kr dataset 15012690). Queried 2026-12-22. The portal shows no Korea Open Government License (공공누리) type, so the type is unconfirmed; the same accepted risk as the solar term table applies. The source is credited on the `/calendar/[year]` page. The no-son days calendar (`/no-son-days`) reuses the same lunar table (`packages/core/src/shared/constants/lunar-table.constant.ts`) and adds no new data source. The lunar/solar converter (`/lunar-converter`) and the age calculator (`/age-calculator`) reuse the same table and add no new data source. The zodiac calculator (`/tti-calculator`), star-sign calculator (`/star-sign-calculator`) and date calculator (`/date-calculator`) use the same tables and add no new data source.
- No new dependencies, fonts or icon sets were added for the Fortune feature.
- This service is not affiliated with, endorsed by or sponsored by KASI or any fortune-telling service.

Public data (What to eat, weather option):

- Weather classification uses the Korea Meteorological Administration (KMA) short-term forecast and ultra-short-term observation service (data.go.kr dataset 15084084, "기상청_단기예보 조회서비스"), provided under KOGL Type 1 (attribution required, commercial use allowed). Source shown in the result: "기상청 단기예보(공공데이터포털, 공공누리 제1유형)" with a link to https://www.weather.go.kr/w/index.do. The dataset creation year and author name were not found on the portal page and are unconfirmed. Record: `docs/meal-weather/source-check.md`. Only a weather class (snow, rain, hot, cold, normal) is derived; raw values are not stored or shown.
- No new dependencies, fonts or icon sets were added for the weather option (Lucide React icons for general UI only).

Notes:

- Apache-2.0 packages: class-variance-authority (client bundle), TypeScript and Playwright (development only).
- Pretendard is used unmodified under SIL OFL 1.1, which permits commercial use. The font may not be sold by itself.
- Pretendard is also rendered into the fixed OG image PNG files in `apps/web/public/og/` (text only; the font file is not distributed).
- This project does not embed or redistribute ad network SDKs; they are loaded from vendor CDNs at runtime subject to vendor terms.
