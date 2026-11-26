# EcoBosque Hotel System — Engineering & Agent Guide

## Architecture

- **backend/** — Node.js 20+ / Express 5 REST & WebSocket API (**CommonJS**).
  - `server.js` — entry point; guards `app.listen()` with `process.env.NODE_ENV !== 'test'`
  - `src/routes/` — Express routers with validation & rate-limiting middleware
  - `src/controllers/` — business logic (`roomController`, `consumoController`, `authController`, etc.)
  - `src/data/` — hybrid persistence (`jsonStore.js` / `persistence.js` with file locking & optional Upstash Redis)
  - `src/middleware/` — JWT auth, RBAC, recursive prototype-safe XSS sanitization (`sanitize.js`), security headers
  - `src/utils/` — collision-safe IDs (`${timestamp}-${random}`), 6-digit crypto PINs (`crypto.randomFillSync`), Pino logger, backups
- **frontend/** — React 19 + Vite 8 + Tailwind CSS 3 (**ESM**).
  - `src/App.jsx` — root router, error boundary, session timeout modal
  - `src/components/` — PMS operational screens (`AdminShell`, `RoomsView`, `AdminDashboard`, `LoginScreen`, `PinGate`, `UserView`, `UserCheckout`)
  - `src/ecoweb/` — public boutique hotel landing showcase
  - `src/services/api.js` — centralized fetch wrapper with error normalization & httpOnly cookie credentials

## Visual Design System (Boutique Hospitality PMS)

- **Canvas**: `#F7F5F0` (warm alabaster/linen) · **Surface**: `#FFFFFF` · **Border**: `#E6E2D8`
- **Primary Ink**: `#1C1F1D` · **Secondary Ink**: `#5E645F`
- **Brand Primary**: `#1F3D2B` (deep botanical forest) · **Editorial Accent**: `#9A7443` (burnished brass)
- **Typography**: `Gilda Display` (wordmarks & editorial headings), `Barlow` (operational UI with `tabular-nums`)
- **Rule**: Avoid neon glows, dark glassmorphic orbs, rainbow gradients, and UI emojis. Use crisp Lucide icons and muted organic status tokens from `ESTADO_CFG`.

## Code Quality & Review Tools

1. **Alibaba Open Code Review (`ocr`)** — `npm install -g @alibaba-group/open-code-review`
   ```sh
   ocr doctor
   ocr review --audience agent --format json
   ocr scan
   ```
2. **Semgrep (SAST)** — `semgrep --config=auto . --skip-unknown-extensions`
3. **Knip (Dead Code)** — `npx knip --no-gitignore`
4. **Test Suites**:
   ```sh
   cd backend && npm test
   cd frontend && npm run lint && npm test && npm run build
   ```

## Hard Invariants

- Backend uses strict **CommonJS** (`require`/`module.exports`); Frontend uses strict **ESM**.
- Currency is **COP** (Colombian Pesos) — integers only, formatted with `Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })`.
- PINs are **6-digit strings** generated with rejection sampling over `crypto.randomFillSync` and verified with `crypto.timingSafeEqual`.
- Archived consumptions (`archived: true`) must never be billed or shown on active room stays.
- Never call `setState` inside `useEffect` to sync derived UI state (zero cascading renders).
- Never leave constant binary expressions (`{false && <X />}`) in JSX; use `import.meta.env.VITE_*`.
