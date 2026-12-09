# BP-009 — BusPilot Flow experience specification

Status: design specification, not implemented. Separate branch bp-009/experience; main and production must remain unchanged until verified.

## Evidence and user feedback
- DB Navigator Google Play: https://play.google.com/store/apps/details?hl=de&id=de.hafas.android.db — 2026-04-30 review reports late/missing delay updates and implausible connections. Separate operator feed quality from UI quality.
- RMVgo Google Play: https://play.google.com/store/apps/details?gl=de&hl=de&id=com.cubic.rmvgo — 2026-11-17 review requests future departures first.
- RMVgo iOS: https://apps.apple.com/de/app/rmvgo/id1621720603?see-all=reviews — 2023-01-28 review describes truncated stop names and excessive map space on small screens; update acknowledges improvements.
- myVRN Google Play: https://play.google.com/store/apps/details?gl=de&hl=de&id=com.mdv.VRNCompanion — historical 2018 and 2023 reviews describe slow startup, limited result space, irrelevant modes and lost favorites. Historical issues are not proof of current defects.
- rnv official FAQ: https://www.rnv-online.de/fahrtinfo/startinfo-app/faq-startinfo/ — favorites-first departure monitor and stop-by-stop trip details.
- Transit: https://help.transitapp.com/article/445-how-to-track-departures-on-your-transit-line — explicit scheduled vs real-time and position freshness.
- References are qualitative, not representative sampling. No third-party code or assets copied.

## Design tokens
Primary #087D67; location #2563EB; estimate #B45309; disruption #B91C1C; destination #6D28D9; light surface #F6F8F9; dark surface #111C24. Verify contrast in actual contexts. Never rely on color alone. 44px interactive targets, visible focus, reduced-motion support, German labels, wrapped stop names.

## P0: unified map and route
- Normal street and satellite switch; existing Esri prototype tiles require terms/attribution review before public release; hybrid only with licensed label overlay. Do not equate imagery with live surveillance.
- Separate stop circles, selected origin A, destination B, bus-shaped route-number markers, interchange rings, optional user location. Native accessible controls with descriptive names.
- GPS marker only when feed actually provides verified position; estimated position is amber/dashed and labeled geschätzt; schedule-only position is explicitly labeled or hidden. ETA real-time does not imply GPS. Expired positions removed.
- Decode legGeometry.points with declared precision; validate coordinates/endpoints; if invalid, show a labeled approximate line or no line. Never present straight-line fallback as exact street routing.
- Route casing for contrast on both basemaps; transit solid, walk dashed, completed gray only if journey progress is known, remaining emphasized. Fit selected route to unobscured viewport. Reinstall overlay sources/layers after style change.
- Selected route and selected vehicle linked only by matching trip identity; no guessed association by line number alone.
- Timeline with start, intermediate stops, destination, times, transfer details. Stop click updates map and corresponding departure panel. Route details remain visible with map mode switch.
- Future departures first; hide past trips by default. Cancelled upcoming departures remain explicitly marked. Unknown data distinct from no service.

## P1: mobile experience
- Map-first overview with adjustable bottom sheet (peek, half, full); list-only mode for low-end phones and quick checking. Persist favorite settings with existing storage migration. No login required.
- Independent departure loading before map initialization. No unnecessary board DOM rebuild; only update changed countdown/text. Pause hidden-page polling. No service worker caching of realtime responses.
- Dark/light/system; satellite attribution always legible. User location opt-in only, no history.
- Keep network errors, offline, stale and empty states distinct. Provide refresh and recovery action.

## Acceptance and quality
- Unit tests for geometry precision 5/7, invalid input, route identity, freshness, status, filtering, settings migration.
- Playwright at 320/360/390/412px and desktop; screenshots for street/satellite, selected route, dark mode, favorites and offline states. Mock deterministic fixtures plus separate live API smoke tests.
- axe-core zero WCAG A/AA violations in all tested views; keyboard and reduced motion.
- Verify map style reload retains route and pins, no stale/incorrect bus marker on stop or route change.
- Lighthouse median of three matched runs against RC5; aspirational performance >=90, accessibility >=95, LCP <=2.5s, TBT <=200ms; no claim until measured.
- No production promotion before baseline and new feature gates pass. Keep rollback commit and existing backups.

## Work packages
BP-009A geometry/data truth and unit tests; BP-009B map layers and semantic markers; BP-009C timeline and selection state; BP-009D responsive layout/favorites/theme; BP-009E performance and full visual QA; BP-009F release candidate.
