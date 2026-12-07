# Testing documentation

> **Last updated:** 3 Dec 2026

## Website + admin (folder `frontend/customer-website`)

| Command | What it checks |
|---|---|
| `npm run typecheck` | TypeScript types |
| `npm run lint` | Code style |
| `npm run build` | Whole site builds (also checks types) |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | Browser tests (Playwright). First time: `npx playwright install chromium` |

### Existing tests (`tests/admin/`)

| Folder | Tests |
|---|---|
| `components/` | ConfirmDialog, DataTable, StatusBadge, TagInput |
| `features/` | analytics, auth-and-permissions, marketing, mockData, pricing, productUtils |
| `e2e/` | admin panel in a real browser (`admin.spec.ts`) |

Shop pages have no automatic tests yet.

## Backend (when built)

| Type | Tool | Example |
|---|---|---|
| Unit | JUnit 5 + Mockito | price calculation |
| API | Spring Boot Test + MockMvc | `GET /api/products` returns JSON, unknown id → 404 |
| Database | Testcontainers (real PostgreSQL in Docker) | variants saved with the right product |

Run: `mvn test` (or in STS: right-click project → Run As › Maven test).

## Manual checks before each release

- [ ] Home, category, product page, cart and checkout on phone and computer
- [ ] Menus open on desktop and mobile
- [ ] Admin: add, edit and hide a product
- [ ] Place a test order and refund it (once payments exist)

## Results log

| Date | What was tested | Result |
|---|---|---|
| | | |
