# Browser Quality Gate

Runs Chromium at 320/360/390/412px, captures screenshots and axe WCAG A/AA violations, tests routing, favorites and offline behavior, and measures three mobile Lighthouse samples per revision. RC4, RC5 and current are served from exact Git snapshots with identical synthetic transit API fixtures. This isolates UI behavior from live transit variability; live API integration remains a separate check. External map CDN/tile availability can affect scores. Inspect artifacts and compare median LCP/TBT; scores are not a physical-device certification.
