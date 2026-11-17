# Auth implementation evidence — 17/11/2026

## Automated checks

- `npm run typecheck`: pass.
- `npm run lint`: pass.
- `npm run format:check`: pass.
- `npm run build:frontend`: pass; Expo web export includes Auth routes and local illustration/logo assets.
- `npm run build:backend`: pass.

## Backend boundary smoke check

- `GET http://localhost:3100/health` returned `200` with `{ "status": "ok" }`.
- `GET http://localhost:3100/v1/auth/me` without `Authorization: Bearer <token>` returned `401`.

## Local preview

- Expo web preview started successfully at `http://localhost:8083/auth/login` and returned HTTP `200`.

## Responsive implementation review

- Mobile remains a single-column Auth canvas at 360–430px; brand hero is fixed while the white form sheet scrolls independently.
- Tablet and desktop from 700px use a neutral page background with a centered, equal-size two-card composition. The left card contains the nature artwork with the brand directly over the image; the right card contains a centered form column capped at 400px. The pair scales with the viewport while remaining within readable size bounds.
- Brand remains fixed at the top of the large-screen card while only form content scrolls.
- Parent and Child desktop use a 248px sidebar with non-stretched navigation rows; main content is centered and capped at 1120px.

## Remaining evidence before AUTH-01 can be closed

- Capture and review each Auth screen at 360, 393 and 430px.
- Exercise confirmation and recovery links against the configured Supabase redirect allow-list.
- Confirm production email templates and Google OAuth provider configuration in Supabase Dashboard.
