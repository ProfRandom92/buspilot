# BusPilot

Mobile-first open-source transit departure board and map. Live predictions via Transitous; vehicle positions estimated from segment times, not GPS. MapLibre GL JS 4.7.1, OSM and optional Esri imagery. Map region currently fixed to Pfungstadt–Eberstadt. No tracking or API keys. Run `node --test test.js`; deploy with Vercel. Source MIT. See THIRD_PARTY.md. Inspired by Bimba, Catenary and Omniviv; no source or assets copied from those apps. This is a 1.0 release candidate, not full journey planning.

BP-004: Positions interpolate by distance along encoded route geometries; fallback is explicitly marked as straight-line estimation. No GPS.

BP-005: Transitous itinerary search with stop selection, leg details, intermediate stops, transfer counts, arrival forecasts and walking alternatives. Exact stops are preferred by setting pre/post transit access time to zero.
