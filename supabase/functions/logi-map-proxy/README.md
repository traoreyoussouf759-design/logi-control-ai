# LogiControl AI — map proxy

This Edge Function is intentionally **not deployed automatically**. It provides authenticated server-side proxy endpoints for geocoding and road routing without exposing provider credentials in the browser.

## Required server-side configuration

Set these secrets only in the Supabase project that serves the app:

- `LOGI_GEOCODING_URL`: HTTPS endpoint accepting the geocoding JSON contract and returning `{ "candidates": [{ "id", "label", "lat", "lon", "provider", "confidence?" }] }`.
- `LOGI_ROUTING_URL`: HTTPS endpoint accepting `{ "origin": { "lat", "lon" }, "destination": { "lat", "lon" }, "profile": "driving" }` and returning `{ "distanceMeters": number, "durationSeconds": number, "provider": string }`. It may also return an optional GeoJSON `geometry: { "type": "LineString", "coordinates": [[lon, lat], ...] }`; the browser validates this before drawing the actual road geometry.
- Optional `LOGI_MAP_UPSTREAM_AUTH_HEADER` and `LOGI_MAP_UPSTREAM_AUTH_VALUE`: provider authentication header name and secret value. Never commit the value.
- `LOGI_MAP_ALLOWED_ORIGIN`: exact browser origin allowed by CORS (required for browser requests; do not use `*`). Requests without an `Origin` header still require a valid Supabase user JWT.

The URLs are fixed server configuration, never accepted from a browser request. Only authenticated Supabase users can call the function. The function validates inputs, applies a 10-second upstream timeout, and rejects oversized responses.

## Endpoints

- `POST /functions/v1/logi-map-proxy/geocode`
- `POST /functions/v1/logi-map-proxy/route`

JWT verification is explicitly enabled for this function in `supabase/config.toml` (`verify_jwt = true`). Keep that setting enabled and do not deploy with `--no-verify-jwt`. Before deploying to either connected project, confirm database and Storage backups as agreed with the project owner. No database migration is required for this function.

## Provider contract

The configured provider endpoints must implement the normalized JSON contracts above. A provider-specific adapter can be added server-side later; do not put API keys in `map-ui.js`, `auth.js`, or any browser file.

## Map tiles

The preview uses the standard OpenStreetMap raster tile URL and visible attribution. The public tile service is best-effort, has no SLA, and must not be bulk-downloaded or used for offline prefetch. Before commercial-scale use, choose a tile provider whose service terms and capacity match the expected traffic, and set `LOGI_MAP_CONFIG.tileUrl` to its compatible URL template. See the official [OpenStreetMap tile usage policy](https://operations.osmfoundation.org/policies/tiles/).
