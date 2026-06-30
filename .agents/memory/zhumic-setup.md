---
name: Zhumic project setup
description: Architecture and key file locations for the Zhumic comic studio app
---

# Zhumic Project

## Architecture
- Frontend: React+Vite at `/` (artifacts/zhumic), port from $PORT env
- API: Express at `/api` (artifacts/api-server), port 8080
- DB: PostgreSQL via Drizzle ORM (lib/db), tables: characters, comics, generations
- API contract: lib/api-spec (OpenAPI) → codegen → lib/api-client-react hooks

## Key files
- DB schema: lib/db/src/schema/index.ts
- API routes: artifacts/api-server/src/routes/{characters,comics,ai}.ts
- All 13 frontend pages in artifacts/zhumic/src/pages/
- CSS theme: artifacts/zhumic/src/index.css (dark purple neon glass-morphism)

## Seeded data
- Characters: Aria (female, purple hair), Ken (male, dark hair), Luna (female, pink hair)
- Comics: Blade of Eternity (shonen/draft), Starfall Academy (shojo/published), Shadows of Tomorrow (seinen/draft)
- Generations: 2 image/background placeholder entries

**Why:** Needed for dashboard stats and gallery to show non-empty states on first load.
