# Active context

## 2026-12-28 — Merchant hotel rate plans

- Pass the selected hotel rate plan through checkout to the hold request so the gateway prices the same plan as the quote.

- 2026-10-20: Added Cursor token-saving rules, ignores and this memory bank.
- The storefront uses the tenant API.

- Shared site mode mounts bus at /bus, hotel at /hotel and launch at /. Preserve Host and paths at the reverse proxy. The gateway supplies branding and enabled services.

- Shared production hosting on 179 and 180 uses standalone containers. Tour catalogues use /tour and gateway-assigned services.

- Local only. Website settings now drive the homepage slideshow, header and footer colors, social links, logo, favicon, contact details and policy pages. Shared-site builds and preview fixtures were tested locally. No production release.

- Local preview changes only. Hide the service bar and retain gateway-based routing. /contact reads merchant contact details, coordinates or address. HTTP session cookies require a local API and STOREFRONT_LOCAL_HTTP=1 in preview builds.

- Shared site uses merchant assignments for launch, bus, boat, stays, tour and entertainment. The root app handles /reserve and account checkout for boat, tour and entertainment. Keep all routes on the tenant host. Local testing only.

- Production 179 and 180 use menu-20261225e and gateway 28210bd. Multi-service menus follow assigned verticals. Uploaded banners override service defaults. Both assets paths verified. Merchant gateway settings now use GatewayConstant. One live platform OTP received.

- 2026-12-25: Upgraded hotel storefront homepage (`Plus_Jakarta_Sans`, `StorefrontBanner`, `Icons.tsx`, `card-elevated`, `section-eyebrow`) with trust metrics strip, upgraded room/facilities/gallery/review/location sections, 3-step stay booking guide, exclusive offers, 4-pillar standard section, and group stays/events concierge CTA band. Guaranteed `#rooms`, `#amenities`, and `#gallery` sections always render (with hospitality defaults when merchant data is empty), polished `/rooms`, and added same-page smooth hash scrolling in `Header.tsx`. Verified with `npm run build`.
- 2026-12-26: Added Bangla support with `SolaimanLipi` (`app/fonts/solaiman_lipi.ttf` from `durpalla-driver`), merchant default language (`default_locale`) + `dp_locale` cookie switcher (`EN | বাংলা`), and EN/BN translations across layout, header, service menu, footer, banner, booking form, homepage, and `/rooms`.
- 2026-12-26: Completed full Bangla (`bn`) localization across all remaining public, booking, checkout, auth-gated account, policy, contact, error, and loading pages/components, plus locale-aware formatters (`taka`, `fmtStay`, `getCopy`, `toRoom`, `toView`, status/fee/policy/powered-by labels) and server-action/API error messages. Verified with `npm run build`.

## 2026-12-25 — Domain origin forwarding & auth input sanitization

- Added `lib/input-sanitize.ts` and wired client-side and server-action input sanitization / SQLi rejection across `components/LoginForm.tsx` and `lib/auth-actions.ts`.
- Updated `lib/storefront.ts` to forward `Origin: https://<host>` for non-local hosts so `apigw`'s `EnforceAuthorizedDomain` middleware validates the active tenant domain on every storefront API call. Typecheck (`npx tsc --noEmit`) passed.
