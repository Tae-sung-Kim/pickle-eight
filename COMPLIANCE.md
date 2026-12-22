# Compliance Checklist (Production)

Last updated: 2026-11-28

This document summarizes legal/commercial and operational compliance items for Pickle-eight prior to production deployment.

## 1) Cookies, Consent, Privacy

- Share feature: no new collected item, storage key or cookie (see section 11, Share).
- State: Implemented.
  - Global `ConsentProvider` manages `pending | unknown | accepted | declined` with persistence in `localStorage` (`pending` means the stored value has not been read yet).
  - Ads are opt-out (changed 2026-12-20): the AdFit script loads when consent is `unknown` or `accepted`, and never when it is `declined` or `pending`. The banner tells first-time visitors that the ad provider may use cookies and offers "거부"; closing it (×) keeps ads on. Vercel Web Analytics is cookieless and runs regardless of consent.
  - `CookieSettingsButton` in footer allows reopening consent banner.
  - Dream (`/dream/*`): works regardless of cookie consent state. The only input is the topic search text, kept in React state only (never sent to a server, never stored in localStorage, sessionStorage, cookies or URLs, never included in analytics/alert events). No browser storage key is used. Crisis wording detection runs in the browser only and is never reported anywhere.
  - What-to-eat, 뭐 먹지 (`/meal`; the old `/lunch/today` and `/lunch` redirect permanently with 301): works regardless of cookie consent state. One optional text input is accepted: a neighborhood name (up to 20 characters; Korean, English, digits, spaces, middle dot and hyphen only; docs/meal-location). The neighborhood name, the selected meal, filters and the draw result are kept in React state only (never sent to a server, never stored in localStorage, sessionStorage, cookies or URLs, never included in analytics/alert events). No browser storage key is used and no location permission is requested. The map links open Kakao Map, Naver Map and Google Maps in a new tab. The query is the menu name, or the neighborhood name plus the menu name when a valid neighborhood name is entered. When the user clicks the roulette link under the result, the result menu name and the up-to-two alternative menu names (no neighborhood name, no personal data) are handed to the roulette screen through a temporary in-memory variable: it is read once and cleared on arrival, is lost on reload, and is never sent to a server, never stored in localStorage, sessionStorage, cookies or URLs, and never included in analytics events.
  - Tarot (`/tarot/*`): works regardless of consent state. The optional question text is kept in React state only (never sent to a server, never stored in localStorage, sessionStorage, cookies or URLs, never included in analytics/alert events). The only value stored is today's card in one localStorage key (`<site>_tarot_daily_v1`: date, card number, orientation); stale or corrupted values are deleted on the next visit. Crisis/expert-topic keyword detection runs in the browser only and is never reported anywhere.
  - Fortune (`/fortune/*`): works regardless of cookie consent state. Birth date/time input is kept in React state only (never sent to a server, never stored in localStorage, cookies or URLs, never included in analytics/alert events). The only stored value is the fortune use-consent flag in one sessionStorage key (`<site>_fortune_consent_v1`: version and agreed-at time), which disappears when the browser tab/session ends. Fortune content (copy pools, calendar tables) is loaded only after the user agrees, except the one-line zodiac preview on `/fortune/today` (12 zodiac signs, no input, shown without consent and rendered in the server HTML, decided 2026-12-22, docs/fortune-preview); the hub (`/fortune`) and the server-rendered guide/FAQ/notices are not gated. Screen-to-screen handoff (docs/screen-handoff): when the user clicks a link from the zodiac/star-sign calculators and lists, the daily luck card, dream topics or the compatibility notice for people born in January–February to the fortune or compatibility screens, only the zodiac or star-sign key (or the meal key) and a January–February flag are placed in a temporary in-memory variable. Birth dates and times are never handed over. The value is read once and cleared on arrival, is lost on reload, and is never sent to a server, never stored in localStorage, sessionStorage, cookies or URLs, and never included in analytics events.
  - Compatibility (`/fortune/compatibility/*`): works regardless of cookie consent state. Two people's birth dates are kept in React memory only; one consent record (`<site>_fortune_compatibility_consent_v1`, three fields) is the only stored value, separate from the fortune consent.
- Actions:
  - Confirm Privacy Policy and Terms list third parties (Firebase, analytics, ad networks if used) and data usage.
  - Provide contact email and effective date.

## 2) Age Gate (Lottery)

- State: Implemented.
  - AgeGate shows on `/lotto/*` routes. Verification is kept in sessionStorage (`<site>_age_gate_verified_sess_v1`) per `apps/web/src/providers/age-gate.provider.tsx`; there is no 30-day TTL in the current code.
  - Mode is controlled by `NEXT_PUBLIC_AGE_GATE_MODE` (`always | session | ttl`). When unset, development defaults to `always` and other environments to `session`.
  - Fortune (`/fortune/*`) does not use AgeGate. It uses its own use-consent gate with a minimum age of 14 (see section 11).
  - Compatibility (`/fortune/compatibility/*`) also uses its own use-consent gate with a minimum age of 14 that applies to both people.
- Actions:
  - Verify copy and jurisdictional messaging where applicable.

## 3) Data Source and Sync (Lotto)

- State: Implemented per design.
  - External API not called on user routes. Server cron syncs via `POST /api/lotto/sync` (requires `x-cron-secret`).
  - Data stored in Firestore `lotto_draws`. Read via internal API `/api/lotto/draws`.
- Scheduling (Preference B):
  - Sat 21:30 KST, Sun 03:00 KST (backup) via Vercel Cron.
- Actions:
  - Review upstream TOS and robots rules periodically.
  - Maintain rate limiting/backoff for sync and export APIs.

## 4) Advertising and Monetization

- State: Implemented.
  - Reward ads and display ads are supported; credit system issues rewards only on completed views and only with user consent.
  - Error states must be surfaced when ads are unavailable or pending approval.
  - Ad labels displayed consistently.
- `ads.txt`:
  - Ensure only active networks (e.g., the ones currently enabled in the product) and correct publisher IDs are listed.
- Actions:
  - Upon any network approval changes, update UI copy and `ads.txt` accordingly.

## 5) Analytics and Telemetry

- State: Implemented and consent-gated.
  - `AnalyticsClientComponent` runs only when consent is `accepted`.
  - Telegram notification is also consent-gated.
- Actions:
  - Confirm anonymization and retention settings match policy.

## 6) Security Headers and CSP

- State: Implemented.
  - `Content-Security-Policy` set in `next.config.ts`.
  - `Reporting-Endpoints` and `Content-Security-Policy-Report-Only` added; reports handled at `/api/csp-report`.
- Actions:
  - Monitor CSP reports for a few days and tighten domains (reduce wildcards).
  - Consider adding `report-to` JSON structure if needed by older UAs.

## 7) Robots and SEO

- State: Implemented.
  - Programmatic robots via `apps/web/src/app/robots.ts` with rules:
    - Allow: `/`
    - Disallow: `/api/`, `/api/lotto/sync`
  - Sitemap and host emitted from `NEXT_PUBLIC_SITE_URL`.
- Actions:
  - Remove `public/robots.txt` to avoid confusion; `robots.ts` is source of truth.
  - Confirm JSON-LD (WebSite, BreadcrumbList, ItemList) on major pages.
  - Fortune: the hub and the three feature pages are indexable (no `noindex`) and listed in the sitemap once the menu group is released (`comingSoon` removed). The fortune copy itself is not in the server HTML (it is loaded after consent), except the one-line zodiac preview on `/fortune/today`, which is server-rendered for search exposure (2026-12-22); the server HTML has the guide, FAQ, notices and calculation basis. `/fortune/saju` is published with the menu release (indexable, in the sitemap).
  - Compatibility: the hub and the two pages are indexable and listed in the sitemap. Personal results and same-pair copy are not in the server HTML.
  - No-son days (`/no-son-days`, `/no-son-days/2026` to `/no-son-days/2049`): the hub and the 24 year pages are indexable and listed in the sitemap. Years outside the range return 404.

## 8) Licenses and Notices

- State: Implemented.
  - Project license: MIT (`LICENSE`).
  - Third-party notices: `THIRD_PARTY_NOTICES.md`.
  - Dependency summary: `DEPENDENCY_LICENSES.md` (+ instructions to regenerate full report).
- Actions:
  - For Apache-2.0 deps (Firebase SDKs), include NOTICE obligations if redistributing.

## 9) Environment Variables

- Required:
  - `NEXT_PUBLIC_SITE_URL`
  - `DEVICE_COOKIE_SECRET` (prod required; used by middleware rate-limit/AID)
  - `CRON_SECRET` (for `/api/lotto/sync`)
  - Firebase config vars (client + Admin SDK)
- Optional:
  - `NEXT_PUBLIC_ADFIT_UNIT_ID` or other ad network keys
  - `NEXT_PUBLIC_CREDIT_*` (policy tuning)
  - `LOTTO_DELAY_MS` (artificial delay for `/api/lotto/draws`)
  - `DATA_GO_KR_API_KEY` (server only, never `NEXT_PUBLIC_`; required for the meal weather option, which falls back to no weather when missing; also used at development time only by `scripts/fortune-calendar/holidays.mjs` to generate the public holiday table, never at runtime)

## 10) Operational Runbook

- Monitoring:
  - Enable CSP reporting dashboard (logs from `/api/csp-report`).
  - Track cron success and sync counts.
- Backups:
  - Keep Firestore export scripts/plan (if required).
- Public holiday table (`/calendar/[year]`): when a temporary holiday or an election day is announced in the Official Gazette, rerun `scripts/fortune-calendar/holidays.mjs` (`--probe` first), review any difference from the rule-based check, commit the regenerated table and redeploy.

## 11) Disclaimers

- Non-affiliation notice for lottery organizations.
- Responsible use guidance and age restrictions stated on relevant pages.
- Tarot (`/tarot/daily`, `/tarot/three-card`):
  - Entertainment/self-reflection notice shown directly under the h1 on every tarot page (always visible, never collapsed) and a short notice below the result area. Wording: "본 타로 서비스는 오락 및 엔터테인먼트 목적으로 제공되며, 전문적인 법률·의학·재정적 조언을 대신할 수 없습니다."
  - Results are not presented as predictions or guarantees. Forbidden phrasing (guarantee/accuracy claims, deterministic future statements, trademark names of third-party decks) is listed in `apps/web/src/features/tarot/constants/tarot-copy-rule.constant.ts` and checked by `apps/web/e2e/tarot-copy.spec.ts`.
  - Non-affiliation: no affiliation with any tarot deck publisher or author. Card artwork is original (inline SVG, no external deck images or icon sets); interpretation text is original (authorship log: `docs/tarot/copy-log.md`).
  - Crisis guidance: five counseling hotlines are always displayed in the result area: suicide prevention 109, mental health crisis 1577-0199, Korea Lifeline 1588-9191 (national representative number), youth 1388, women's emergency 1366 (all stated as 24h). When crisis wording is detected in the question, 109, 1577-0199 and 1588-9191 are shown before the result. Re-verify every number and operating hour before release. Last verified: 2026-11-05 (web search only); re-confirmed by the project owner on 2026-11-06 and 2026-11-16.
  - No server-side storage of tarot input; only today's card (date, card number, orientation) is stored in the browser and is deleted on the next visit after the day changes.
  - No paid or credit features. Revenue is AdFit display ads only; ads never gate results.
  - Topic selection (v2): the chosen topic only changes which original reading sentences are shown; the card draw is random and independent of the topic. The topic notice states this directly under the topic chips on both tarot pages.
  - Question input (v2): text typed in the question field is not used for card selection or interpretation; it is used only to check whether crisis guidance is needed. It is not sent to a server or stored.
  - Three-card story (v2): the flow story is original text that links the three card meanings, shown as a reference only and never as a prediction or guarantee. A fixed notice is shown below the story (`TAROT_STORY_NOTICE`, allowed as an exception sentence in `tarot-copy-rule.constant.ts`). The word "상담" is not used in the three-card h1, description or intro.
  - No legal review has been obtained for tarot content (accepted risk, see `docs/tarot/plan.md`).
- Fortune (`/fortune`, `/fortune/today`, `/fortune/tti`, `/fortune/star-sign`, `/fortune/saju`):
  - Saju (`/fortune/saju`): the calculation basis (late-night hour rule, 23:00 start, no daylight-saving or standard-time correction, supported range 1920-01-01 to 2028-12-31) is shown in the server HTML and linked from the input steps; the daylight-saving/standard-time notice is shown for the affected years. Birth date and time stay in browser memory only. Wording: `packages/core/src/fortune/constants/fortune-saju-notice.constant.ts`. Copy review of the saju pools is batched before release (`docs/fortune/copy-log.md`).
  - Entertainment/self-reflection notice shown near the top of every fortune page and a short notice below the result area. Wording is fixed in `packages/core/src/fortune/constants/fortune-notice.constant.ts`.
  - Results are not presented as predictions or guarantees. Forbidden phrasing (guarantee/accuracy claims, deterministic future statements, health/medical terms, third-party service names) and the rule for the word "사주" (allowed only in whitelisted sentences, with its gloss on first mention) live in `packages/core/src/fortune/constants/fortune-copy-rule.constant.ts` and are checked by `apps/web/e2e/fortune-copy.spec.ts`.
  - Lotto link: lucky numbers (1 to 10, one or two) may link to the lotto generator (`/lotto/generator`, no query). The notice states there is no relation to winning and no change in probability.
  - Use-consent gate: users must agree before any fortune content is shown; without agreement the service is not provided. Exception (2026-12-22): the one-line preview of the 12 zodiac signs at the top of `/fortune/today` is shown outside the gate, with no age check because there is no input; the birth-date flow still uses the gate. Users under 14 are blocked; users 14 and over see a responsibility notice. Supported birth dates are 1920-01-01 to 2028-12-31 (24 solar term data from KASI is provided up to 2028; follow-up F-1, due 2028-12-01).
  - Crisis guidance: the same five hotlines as tarot (shared constants in `apps/web/src/constants/crisis-phone.constant.ts`), shown below every result area and on the hub. Display: touch devices show a tappable `tel:` link, mouse-and-keyboard devices show plain text (CSS media query only). Re-verify every number and operating hour before release. Last verified: 2026-11-05 (web search only); re-confirmed by the project owner on 2026-11-06 and 2026-11-16.
  - Birth date is never sent to a server or stored; only the consent flag is stored in sessionStorage. No paid or credit features. Revenue is AdFit display ads only.
  - Original copy, authorship log and a sampled web-search similarity check: `docs/fortune/copy-log.md`. Calendar data source: KASI public data (see `THIRD_PARTY_NOTICES.md`, `docs/fortune/calendar-verification.md`).
  - **No legal review has been obtained for the fortune feature; the operator accepts the risk (decided 2026-11-05).** The use-consent gate is the minimum safeguard: it lowers risk but does not remove it. Accepted-risk items: handling of users under 14 and Feb 29 birthdays, consent gate and sessionStorage handling, responsibility notice wording, the lotto link wording, existing full-liability wording in the Terms (chapter 15), legal-basis wording in the Privacy Policy (chapter 4), the age gap in Terms chapter 2, and interpretation of the KASI terms ("usage scope: no restriction" as confirmed by the owner), and exposing the zodiac one-line preview without consent or age check (decided 2026-12-22, widens the accepted risk). Non-legal pre-release checks remain: crisis hotline numbers, AdFit policy, final notice wording, final Privacy/Terms check, manual screen-reader check.
- Compatibility (`/fortune/compatibility`, `/fortune/compatibility/tti`, `/fortune/compatibility/star-sign`): a sub-feature of the fortune group.
  - Two people's birth dates (and an optional birth time) are kept in React memory only and discarded after judging; never sent to a server and never stored. Only a consent record (`<site>_fortune_compatibility_consent_v1`, three fields in sessionStorage) is stored, separate from the fortune consent.
  - Use-consent gate (minimum age 14 for both people, the same age rule as fortune; the age screen does not reveal which person is under 14). The gate has four confirmation items, including an item that the user has told the other person and obtained their consent as the data subject. Wording: `docs/compatibility/fixed-copy-draft.md` (approved 2026-11-24).
  - Results are three grades (good match, neutral, needs adjustment) from service-defined rules, with no score. Relation rules follow public traditional tables (`docs/research/compatibility.md` 5.1 and 5.2); the wonjin pairs differ between sources and the guide says so. Standing disclaimer adds "not scientifically verified". One result notice, no hotline numbers.
  - Forbidden phrasing (marriage, breakup, pregnancy, divorce, cheating, destined partner, 100, and similar) is blocked by `fortune-compatibility-copy-rule.constant.ts` and `apps/web/unit/fortune/compatibility-copy.test.ts`. There is no lotto link, no relationship-type selection, and no name, blood-type or MBTI compatibility.
  - Copy for 78 + 78 combinations is AI-written and PM-reviewed (`docs/archive/compatibility/copy-log.md`). No web similarity check was done.
  - **No legal review has been obtained for compatibility; the operator accepts the risk (2026-11-24).** Accepted-risk items: whether entering another person's birth date is personal-data processing, the Personal Information Protection Act Article 22-2 and the limit of checking the other person's age, the Fair Labeling and Advertising Act Article 3 (exaggeration), rights ownership of AI-written copy, and AdFit placement under results (the owner judged it acceptable).
- Dream interpretation (`/dream`, `/dream/<slug>`):
  - Entertainment/self-reflection notice shown directly under the h1 on the hub and every detail page (always visible, never collapsed), plus a short notice below the content. Wording is fixed in the dream feature constants (see `docs/dream/plan.md`, legal section). Wording is not presented as prediction or guarantee; the notice states that readings are folk interpretations, not scientifically proven, and that decisions are the user's own.
  - No input is collected. The search text is kept in React state only: never sent to a server, never stored in localStorage, sessionStorage, cookies or URLs, never included in analytics/alert events or console output. No new browser storage key is added. Site-wide Vercel Web Analytics records page paths only (a detail page path includes the topic slug); this is covered by the existing Privacy Policy wording.
  - Lotto separation policy: the dream feature is not linked to lotto. No lucky numbers, no "winning dream" wording, no links to `/lotto/*`, and no lotto-related terms in copy or metadata. This is checked by the copy-rule string checks (AC-17, AC-18, AC-26).
  - Crisis guidance: the same five hotlines as tarot and fortune (shared constants in `apps/web/src/constants/crisis-phone.constant.ts`) are shown at the bottom of the hub and every detail page. Crisis wording typed in the search box is detected in the browser only (`apps/web/src/lib/crisis-signal.ts`) and is never reported anywhere. Death-related topics carry an extra note that the dream does not mean an actual death. Re-verify every number and operating hour before release. Last verified: (fill in at release).
  - Content source policy: all interpretation sentences are original text written for this service, based on widely shared folk interpretation notions. No sentences are copied, translated or reordered from classical texts, other sites or modern dream books; classical texts and the National Library of Korea digital materials are not quoted; topic name lists were used as reference only and not transferred wholesale. No external images, stock images or external icon sets. No ranking or user-count claims. Authorship log and similarity check: `docs/dream/copy-log.md`.
  - Non-affiliation: no affiliation with any dream-interpretation book, site or organization.
  - No paid or credit features. Revenue is AdFit display ads only (4 or fewer per page); ads never gate or cover content. AdFit may screen "dream interpretation" content as gambling-related; confirm before release.
  - **No legal review has been obtained for the dream feature; the operator accepts the risk (decided 2026-11-19).** Accepted-risk items: ownership of AI-written copy, wording of the notices, copyright status of topic name lists, the Terms and Privacy Policy wording for the dream feature. Non-legal pre-release checks remain: crisis hotline numbers and hours, AdFit screening, final notice wording, forbidden-wording string checks, lotto-related bill status (reported October 2025, passage unconfirmed).

- What-to-eat, 뭐 먹지 (`/meal`): lunch, dinner, breakfast/brunch.
  - Meals: exactly three (lunch, dinner, breakfast/brunch). There is no late-night or drinking-snack meal (the late-night items are a dinner-only category, see below). Menu names, copy, FAQ, metadata and Terms sentences contain no drinking-related words, and string checks block them. Menus that are strongly associated with drinking (the list in `MEAL_ALCOHOL_ASSOCIATED_MENU_NAMES`) are excluded from the breakfast/brunch list only. By the owner's decision on 2026-11-23, they are allowed in the dinner list as late-evening meals, because eating a late meal does not imply drinking; no screen, notice, FAQ, metadata or Terms sentence mentions drinking or drinking snacks. They are grouped in a dinner-only category labeled "야식" (late-night, off by default, exclusive selection, 48 menus; the label is the one exception to the forbidden-word check via `MEAL_ALLOWED_CATEGORY_LABELS`). There is no separate late-night meal. In the lunch list, four menus with a strong drinking-snack image (fried chicken, fried snacks, kkanpunggi, malaxiangguo) were removed on 2026-11-23 and one noodle menu was added.
  - Entertainment notice shown directly under the h1 (always visible, never collapsed); a random-pick and no-reward notice always visible below the roulette area; a short notice below the result. Wording is fixed in `packages/core/src/meal/constants/meal-notice.constant.ts`. The notice states that the result is random, not a recommendation or an evaluation, and that menu and business information is not promised.
  - Random pick, no recommendation: menus are drawn at random among the selected filters (category, broth), excluding the previous pick when two or more candidates remain. With the weather option on (default on, only after a weather region is chosen), menus tagged for the day's weather get a small weight increase (x3), so probabilities differ slightly; the result stays an entertainment random draw. The wording is "오락용 무작위 뽑기", never a recommendation. Results are never presented as recommendations, rankings or reviews. Forbidden phrasing is listed in `packages/core/src/meal/constants/meal-copy-rule.constant.ts` (check-only, not imported by screen code) and checked by `apps/web/unit/meal/meal-copy.test.ts`.
  - No reward policy: no cash, goods, points, coupons or prizes are tied to a result. The always-visible notice states: "룰렛 결과는 금전, 상품, 포인트, 경품 등 어떤 보상과도 무관한 오락입니다." No paid or credit features, no ticket or entry mechanics.
  - External map links: Kakao Map (`map.kakao.com`), Naver Map (`map.naver.com`) and Google Maps (`www.google.com`) web search URLs, opened in a new tab (`target="_blank"`, `rel="noopener noreferrer nofollow"`). The query is the menu name, or the neighborhood name typed by the user plus the menu name (only after the input rule check passes; it goes only into the user's own map search, never to our server). No device location, no other user data. No logos, no app deep links, no map API or API key, no affiliate parameters. A notice next to the links states that these are external sites run by Kakao, Naver and Google (Google Maps is run by Google, with no affiliation), that their own terms and policies apply after the move, and that search results and business information follow those services. The Terms (chapter 9) state non-affiliation.
  - No location and no personal data: no location permission is requested (`Permissions-Policy: geolocation=()` stays site-wide, see section 6). The optional neighborhood name input is not collected or stored (see section above). Selected filters, the draw result and the animation state stay in React state only: never sent to a server, never stored in localStorage, sessionStorage, cookies or URLs, never included in analytics/alert events or console output. No new browser storage key is added. No analytics events for draws or map link clicks (default plan). Site-wide Vercel Web Analytics records page paths only; the page path carries no filter value, and this is covered by the existing Privacy Policy wording.
  - Weather option (docs/meal-weather): server-only `DATA_GO_KR_API_KEY` is used at runtime for `GET /api/meal/weather` (1-hour in-memory cache, per-IP 30/min limit, `Cache-Control: no-store`, no `console` output). No location permission is requested; the user picks a province. Region grid values are provisional (computed with the KMA conversion formula) and MUST be checked against the official KMA grid file before release; the dataset creation year shown in the KOGL notice is unconfirmed and MUST be checked before release. Accepted-risk items added 2026-11-28 (no legal review): whether a selected province is personal information, whether location-information rules apply, KMA/data.go.kr terms (article 14) for an ad-supported site, hosting access logs, and the Terms/Privacy wording for the weather option.
  - Advertising: revenue is AdFit display ads only. No restaurant ads, affiliate links, delivery or reservation links, or menu sales links. Ads never gate or cover the roulette or the result.
  - Content source: the menu list and all copy are original text written for this service. Public data is used only for the weather option (Korea Meteorological Administration short-term forecast via data.go.kr, dataset 15084084, KOGL Type 1; source shown in the result with an "may differ from reality" notice; the weather-region value is sent to our server only to fetch the weather, is not stored or logged by the app, and the hosting request log may keep the query string). No restaurant dataset, no external images or food photos, no external icon sets. No ranking, rating or user-count claims. Authorship logs: `docs/archive/lunch/copy-log.md` and `docs/archive/menu-meals/copy-log.md`.
  - No legal review has been obtained for the meal roulette feature; the operator accepts the risk (default decision recorded 2026-11-19; extended to the dinner and breakfast/brunch meals on 2026-11-23, to be confirmed by the owner). Added accepted-risk items: judgment of drinking-associated dinner menus (the owner decided to include them in the dinner list; the owner confirmed the AdFit policy on 2026-11-23, and if screening objects, the dinner additions listed in `docs/archive/menu-meals/copy-log.md` can be removed), the blocking rule for hangover-type wording, whether food labeling and advertising rules apply to breakfast menus and copy, whether Google Maps Platform terms (3.2.2) apply to plain search links, and how the Terms effective-date change is handled. Accepted-risk items added 2026-11-24 for the neighborhood name input (docs/meal-location): whether a neighborhood name the user types is personal information, whether location-information rules apply to typed text, whether map terms allow user-typed text in search links, and whether the ad script on the same page can read the input. Accepted-risk items: applicability of location-information rules (no location is requested), applicability of gambling-related rules (no reward is tied to a result), food labeling and advertising rules (menu names only, no health, nutrition or taste claims), policies on map search links and mobile or in-app browser behavior, and the Terms and Privacy Policy wording for the meal roulette. Non-legal pre-release checks remain: final notice wording, forbidden-wording string checks, map link behavior on mobile (Q17), AdFit screening and the current AdFit policy text, the 301 response from `/lunch/today` and `/lunch`, and exclusion of the old addresses from the sitemap.
- Lucky draw (`/lucky-draw`, `/lucky-draw/ladder`, `/lucky-draw/roulette`, `/lucky-draw/lots`):
  - Always-visible notice directly under the h1 and a short notice below the result area. Wording is fixed in `apps/web/src/features/lucky-draw/constants/lucky-draw-notice.constant.ts`.
  - Randomness: only `crypto.getRandomValues` with rejection sampling is used, with no `Math.random` fallback. Shuffling uses Fisher-Yates. The ladder shuffles the bottom result slots so assignment is uniform. There are no per-slot weights. Checked by `apps/web/unit/lucky-draw/`.
  - No reward: no entry fee, prize, points or goods are tied to a result. Forbidden wording is listed in `lucky-draw-copy-rule.constant.ts` and checked by `apps/web/unit/lucky-draw/lucky-draw-copy.test.ts`.
  - Lotto separation: no lotto links or lotto-related words in copy or metadata.
  - Input: typed names and items stay in React state only. Never sent to a server, never stored in localStorage, sessionStorage, cookies or URLs, never included in analytics events or console output. No new browser storage key is added. No location is requested. The roulette input can arrive pre-filled with menu names handed over once from `/meal` through an in-memory variable (see the `/meal` entry above); the user can edit or clear it, and nothing about it is sent or stored.
  - Advertising: AdFit display ads only. No ads inside the result button or the result area.
  - Terms: chapter 10 covers the lucky draw; the later chapters moved down by one (old 10-19 are now 11-20). With the no-son days chapter added as chapter 11 (2026-11-25), they moved down once more (now 12-21). The Terms (chapter 15) reference in the fortune item above reflects this.
  - **No legal review has been obtained for the lucky draw feature; the operator accepts the risk (decided 2026-11-23).** Accepted-risk items: interpretation of gambling-related rules (no reward is tied to a result), copyright of the screen layout, children's names typed as input, the wording of Terms chapter 10, and no age gate. Non-legal pre-release checks remain: notice wording, forbidden-wording string checks, AdFit screening of the word "뽑기", sitemap registration, and removing the coming-soon flag.
- No-son days (`/no-son-days`, `/no-son-days/<2026-2049>`; docs/no-son-days):
  - Always-visible notice directly under the h1 and a short notice at the bottom. Wording is fixed in `apps/web/src/features/no-son-days/constants/no-son-days-notice.constant.ts`. It states that "no-son day" is a folk custom based on the last digit of the lunar day, not scientifically verified, a reference result calculated from the lunar table that may differ from other calendars, and that the user decides. No result is guaranteed. Forbidden wording is checked by `apps/web/unit/no-son-days/no-son-days-copy.test.ts`.
  - No input and no storage: there is no input field. Nothing is sent to a server or stored in localStorage, sessionStorage or cookies. No new browser storage key. The fortune use-consent gate does not apply because there is no personal input. No hotline numbers.
  - Calculation basis: the lunar table from KASI public data (see `THIRD_PARTY_NOTICES.md`), converted in `packages/core/src/shared/lib/lunar-calendar.ts`. Dates are shown from the table calculation only. Differences from other sources are kept in `docs/archive/no-son-days/verification.md`, not on screen. No holidays, directions or auspicious-day selection. No affiliate or business links.
  - Advertising: AdFit display ads only; every page has two site-wide ads (the top banner and a bottom banner above the footer, separate AdFit units; the bottom unit was made site-wide on 2026-11-25). No ads inside the calendar or the status area.
  - Terms: chapter 11. Privacy Policy: one paragraph in chapter 1.
  - **No legal review has been obtained for the no-son days feature; the operator accepts the risk (decided 2026-11-25).** Accepted-risk items: folk-custom wording and the Fair Labeling and Advertising Act, AdFit screening of fortune-like content, placing two site-wide ads on every page, including the Terms and Privacy Policy pages, and the KASI terms (same scope as the fortune feature). Non-legal pre-release checks remain: AdFit policy, keyword search volume, KASI comparison run (USER-1), the Terms effective date.

- Year calendar public holidays (`/calendar/<year>`; docs/public-holidays):
  - The holiday table (2027-2028) is generated at development time from KASI Special Day Information (`getRestDeInfo`) by `scripts/fortune-calendar/holidays.mjs` and checked against a rule-based substitute-holiday calculation. No API call at runtime; no input and no storage.
  - Four notices are shown with the table (`CALENDAR_HOLIDAY_NOTICES` in `apps/web/src/features/calendar/constants/calendar-view.constant.ts`): the basis is the Regulation on Holidays of Government Offices and that year's Official Gazette; temporary holidays and election days follow separate government announcements and are added after announcement; the statutory text at the National Law Information Center prevails if interpretations differ; source credit to KASI via data.go.kr.
  - Ambiguous substitute holidays (for example Labor Day) follow the API response. No labor-law interpretation (pay, days off, duty to work) is given, and no article numbers are shown.
  - **No legal review has been obtained; the operator accepts the KASI terms risk on the same basis as the solar term table (decided 2026-12-22).** The KOGL (공공누리) type is not shown on the portal and is unconfirmed. Update procedure: see section 10.
- Share (2nd phase, docs/share-phase2: `/fortune/today`, `/fortune/tti`, `/fortune/star-sign`, `/fortune/new-year/[year]/tti/[slug]` and `/fortune/new-year/[year]/star-sign/[slug]` (added 2026-12-08, docs/share-og; the card carries the year, zodiac or star sign name, one-line summary and a notice, no input), `/lotto/generator`, and `/tarot/daily`, `/tarot/three-card` added 2026-11-26, docs/share-tarot): same browser-only rules as the 1st phase. Tarot cards carry the self-drawn SVG card art, name, upright/reversed label, first sentence of the summary and a notice; no question text. The share button is hidden for restored daily cards and for results drawn from a crisis-signal question. Fortune cards carry the feature name, one-line summary, lucky items and a notice; no birth date or entered name. The zodiac or star sign name may appear (derived value, legal review accepted as risk). Lotto cards carry generated numbers (max 6 games, "외 n개" for the rest) and a gambling notice. 
- Share (1st phase: `/meal`, `/lucky-draw/ladder`, `/lucky-draw/roulette`, `/lucky-draw/lots`, `/fortune/compatibility/tti`, `/fortune/compatibility/star-sign`; docs/share):
  - No Kakao SDK, app key or messenger trademark is used. The share button label is "공유하기". Sharing uses the browser's Web Share API on mobile; desktop shows link copy, image save and image copy (image copy only where supported). Kakao Talk Android in-app browsers show an inline guide, and no external browser is forced.
  - The share image and link are generated in the user's browser only (existing `html-to-image`, `downloadjs`, no new library). Nothing is sent to a server, stored in localStorage, sessionStorage or cookies, put in a URL, or recorded in analytics. There is no per-result link.
  - Card content rule: only the result (menu, relation grade, draw result) and the feature address and notice line. Birth dates, questions, the other person's information and the neighborhood name never enter a card; this is enforced by the card input types and by `apps/web/unit/share/share-card-content.test.ts` and `share-scope.test.ts`.
  - Ladder and roulette cards may contain names the user typed. A preview is shown before sharing, names are masked by default, and the user can turn masking off (docs/share design chapter 6, AC-17).
  - Share copy lives in `apps/web/src/constants/share.constant.ts` and each feature's `*-share.constant.ts`; the existing copy-rule tests cover them (meal, lucky draw, compatibility).
  - OG images are fixed per-group PNG files in `public/og/` (`/api/og-image` was removed). Lotto wording appears only in the lotto image; other groups carry no lotto, lottery or winning wording (2026-12-08).
  - No legal review has been obtained; the operator accepts the risk (decided 2026-11-24). Accepted-risk items: gambling-related interpretation of draw result images, children's names in ladder and roulette images, whether sign and grade cards are derived from birth dates (compatibility), the card notice wording, whether the web font embed in images is allowed, and ad platform policy for pages with share images. Non-legal pre-release checks: real-device checks (iOS Safari blank image, Kakao Talk Android and iOS, Naver, Instagram in-app), font embed timing, roulette tag area at the worst case, and the Terms and Privacy effective date.

All items above should be reviewed before each release. Keep this file updated with changes in dependencies, ad networks, or data sources.
