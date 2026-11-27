<div align="center">

# EcoBosque PMS

**Open-source, self-hostable Hotel Property Management System (PMS) & Boutique Guest Portal.**

*Built with Node.js, Express 5, React 19, Vite 8, and Tailwind CSS — zero database required to start, cloud-ready with Upstash Redis.*

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-1F3D2B?logo=vercel&logoColor=white)](https://hotel-system-2c6g.vercel.app)
[![CI](https://github.com/Sebas0317/hotel-system/actions/workflows/ci.yml/badge.svg)](https://github.com/Sebas0317/hotel-system/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-2D5A3D.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-2D5A3D.svg)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-19-3B6285.svg)](https://react.dev)
[![Express](https://img.shields.io/badge/Express-5-1C1F1D.svg)](https://expressjs.com)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-9A7443.svg)](CONTRIBUTING.md)

**[Live Demo](https://hotel-system-2c6g.vercel.app)** · [Quick Start](#-quick-start) · [Architecture](#-architecture) · [Features](#-features) · [Security](#-security-first-design) · [API](#-api-overview) · [Roadmap](#-roadmap)

</div>

---

## Why EcoBosque PMS?

Independent and boutique hotels are usually stuck between two bad options: **paper ledgers + spreadsheets** or **$300+/month legacy SaaS PMS platforms** locked behind proprietary contracts.

**EcoBosque PMS** was engineered in production for **El Bosque Hotel Boutique** (Doradal, Colombia) to give small and mid-sized hotels a clean, fast, security-hardened operating system they fully own:

- **Runs in 60 seconds with zero external DB** — Atomic file-locked JSON persistence out of the box, with a drop-in **Upstash Redis** adapter for serverless/Vercel production deployments.
- **Calm, boutique hospitality UI** — Warm editorial typography (`Gilda Display` + `Barlow`), high-contrast operational room boards, and tabular financial figures designed for 8-hour front-desk shifts.
- **Unified Room Ledger** — Front desk, restaurant, bar, and spa consumptions flow into one live folio with automatic Colombian **COP + 19% IVA** invoicing, PDF receipts, and Excel accounting exports.
- **Guest Self-Service via Cryptographic PIN** — Every check-in issues a 6-digit rejection-sampled PIN (`crypto.randomFillSync`) verified in constant time (`crypto.timingSafeEqual`), letting guests review charges and request check-out without creating an account.
- **Production Security & Automated QA** — httpOnly JWT cookies, RBAC, optional 2FA, 5-tier rate limiting, recursive prototype-safe XSS sanitization, Semgrep SAST, Knip dead-code checks, and [Alibaba Open Code Review (`ocr`)](https://github.com/alibaba/open-code-review).

> 🇪🇸 **¿Hablas español?** EcoBosque PMS es un sistema completo de gestión hotelera open-source pensado para hoteles boutique en Latinoamérica (soporte nativo para pesos colombianos COP, IVA 19%, cabañas, mascotas y facturación en PDF/Excel).

---

## Architecture

```mermaid
flowchart LR
    subgraph Clients["Frontend (React 19 + Vite 8 + Tailwind)"]
        PMS["Front Desk PMS\nRooms · Check-in · POS · Accounting"]
        Guest["Guest PIN Portal\nLive Folio · Self Check-out"]
        Public["Public Showcase\n/landing Boutique Site"]
    end

    subgraph API["Backend API (Node 20 + Express 5 + ws)"]
        Sec["Security Middleware\nHelmet · CORS · 5-Tier Rate Limit\nPrototype-Safe Sanitizer · httpOnly JWT"]
        Ctrl["Domain Controllers\nRooms · Consumos · Reservas\nAuth/2FA · Accounting · Audit"]
        WS["WebSocket Hub\nLive Room & Charge Sync"]
    end

    subgraph Storage["Hybrid Persistence Layer"]
        JSON["Atomic JSON Store\nWrite Queues + Auto Backups"]
        Redis["Upstash Redis\nServerless / Cloud Mode"]
    end

    PMS & Guest & Public --> Sec --> Ctrl
    Ctrl --> WS -. real-time .-> PMS
    Ctrl --> JSON
    Ctrl -. optional .-> Redis
```

---

## Features

| Module | Capabilities |
|---|---|
| **Front Desk & Room Grid** | Floor & cabin grouping, status filters (`disponible`, `reservada`, `ocupada`, `limpieza`, `mantenimiento`, `fuera_servicio`), grid/list views, side-drawer room inspection, live WebSocket sync |
| **Check-In & Check-Out Engine** | Full guest + companion + pet registration, 6-digit crypto PIN issuance, automatic nightly rate + consumption + 19% IVA calculation, cash/card/transfer settlement, consumption archiving per stay |
| **Unified POS Consumptions** | Categorized catalog (`Restaurante`, `Bar`, `Servicios`) with live editable pricing, TOCTOU room-state verification, instant ledger aggregation |
| **Guest PIN Portal** | Passwordless guest access via room number + 6-digit PIN, itemized consumption summary, self-service check-out request with real-time front-desk notification |
| **Administration & Analytics** | Real-time KPI dashboard, interactive occupancy & revenue charts, dynamic rate/product pricing editor, Excel accounting export, paginated audit trail |
| **Access Control & Security** | Role-based permissions (`owner`, `admin`, `operator`, `analyst`, `cliente`), email 2FA, password recovery with httpOnly reset tokens, login IP history & CSV export |
| **Public Hotel Showcase** | Built-in responsive landing page (`/landing`) with room gallery, amenities, and direct booking showcase |

---

## Quick Start

### Prerequisites

- **Node.js** `>= 20.0.0`
- **npm** `>= 10.0.0`

### 1. Clone & Configure

```bash
git clone https://github.com/Sebas0317/hotel-system.git
cd hotel-system

# Create your local backend environment file
cp backend/.env.example backend/.env
```

Generate a strong `JWT_SECRET` and paste it into `backend/.env`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 2. Install Dependencies

```bash
npm --prefix backend install
npm --prefix frontend install
```

### 3. Run Both Servers

Open two terminals (or run in parallel):

```bash
# Terminal 1 — REST & WebSocket API (http://localhost:3001)
npm run dev:backend

# Terminal 2 — React + Vite Frontend (http://localhost:5173)
npm run dev:frontend
```

- **PMS & Guest Portal**: [http://localhost:5173](http://localhost:5173)
- **Public Boutique Website**: [http://localhost:5173/landing](http://localhost:5173/landing)
- **Swagger / OpenAPI Docs**: [http://localhost:3001/api-docs](http://localhost:3001/api-docs)
- **Health Diagnostics**: [http://localhost:3001/health/detailed](http://localhost:3001/health/detailed)

---

## Security-First Design

Security is built into the request pipeline rather than bolted on afterward:

- **Authentication**: Signed HS256 JWTs stored exclusively in `httpOnly`, `SameSite=Strict` cookies (never `localStorage`), bcrypt cost-12 password hashing, email-verified 2FA & password recovery.
- **Guest PIN Hardening**: 6-digit PINs generated via rejection sampling over `crypto.randomFillSync`, compared via `crypto.timingSafeEqual`, with exponential backoff lockout per IP/room.
- **Request Defense**: Helmet CSP/HSTS/XSS headers, strict CORS allowlist, 5-tier rate limiters (`global`, `auth`, `login`, `write`, `pin`), request timeouts, and recursive null-prototype XSS + Prototype Pollution sanitization.
- **Observability**: Structured Pino JSON logs with automatic redaction of `authorization`, `password`, `token`, and `pin` fields, plus an immutable security event audit log.

See [SECURITY.md](SECURITY.md) for our vulnerability disclosure policy.

---

## API Overview

All endpoints are served under `/v1/*` (with unversioned aliases for backward compatibility). Full interactive documentation is available at `/api-docs`.

| Method & Route | Auth | Purpose |
|---|---|---|
| `GET /v1/rooms` | Optional | List rooms (PINs stripped for non-staff) |
| `POST /v1/rooms/checkin` | Staff JWT | Register guest check-in & issue 6-digit PIN |
| `POST /v1/rooms/validar` | Public (Rate-limited) | Validate guest room PIN & issue `roomToken` |
| `POST /v1/rooms/:id/checkout` | Staff JWT | Calculate folio + IVA, settle payment & archive charges |
| `POST /v1/rooms/:id/solicitar-checkout` | Guest `roomToken` | Submit guest self-checkout request |
| `POST /v1/consumos` | Staff JWT | Log restaurant, bar, or spa consumption |
| `GET /v1/consumos/:roomId` | Staff or `roomToken` | Fetch active stay consumptions |
| `PUT /v1/prices` | Admin JWT | Update room tariffs & product catalog |
| `GET /v1/accounting/export` | Admin JWT | Download Excel financial report |
| `GET /v1/health/detailed` | Public | Uptime, memory, and JSON integrity diagnostics |

---

## Testing & Automated Code Quality

EcoBosque enforces a zero-bloat quality gate locally and in GitHub Actions:

```bash
# Run backend (29 Vitest + Supertest specs) & frontend (28 Vitest specs)
npm test

# Lint & production build check
npm run lint
npm run build

# Automated Code Review with Alibaba Open Code Review (https://github.com/alibaba/open-code-review)
npm install -g @alibaba-group/open-code-review
ocr doctor
npm run ocr:review     # Review uncommitted/staged changes
npm run ocr:scan       # Full repository review scan

# Security SAST & dead code analysis
semgrep --config=auto . --skip-unknown-extensions
npx knip --no-gitignore
```

---

## Project Structure

```text
hotel-system/
├── backend/                  # Express 5 REST + WebSocket API (CommonJS)
│   ├── src/
│   │   ├── controllers/      # Rooms, consumos, auth, reservas, accounting, users
│   │   ├── data/             # Atomic JSON store + Upstash Redis persistence
│   │   ├── middleware/       # JWT auth, RBAC, rate limiters, prototype-safe sanitizer
│   │   ├── routes/           # Versioned Express routers
│   │   └── utils/            # Crypto PIN/ID generators, Pino logger, backups, auditor
│   ├── tests/                # Vitest + Supertest integration suite
│   └── server.js             # Entry point (test-safe guarded listen)
├── frontend/                 # React 19 + Vite 8 + Tailwind CSS (ESM)
│   ├── src/
│   │   ├── components/       # PMS views, guest PIN portal, auth screens, UI primitives
│   │   ├── ecoweb/           # Public hotel showcase website
│   │   ├── hooks/            # Data fetching, WebSocket sync, session timeout
│   │   ├── services/         # Normalized API client
│   │   └── utils/            # COP currency formatting, checkout calculator, PDF export
├── api/                      # Vercel serverless adapter
├── scripts/                  # Loop Engineering & repository utilities
└── .github/                  # CI workflows, Issue & PR templates
```

---

## Roadmap

We are evolving EcoBosque from a single-property boutique PMS into a modular open-source Hospitality SaaS:

- [x] Core Front Desk PMS, Room Grid, Check-in/Check-out & POS Consumptions
- [x] 6-digit Cryptographic Guest PIN Portal & Self Check-out
- [x] Hybrid JSON / Upstash Redis Persistence & Automated Backups
- [x] Boutique Hospitality UI Redesign & Automated CI/SAST/OCR Pipeline
- [ ] **Multi-Tenant Property Support** (isolated property workspaces & branding)
- [ ] **Online Payment Gateways** (Stripe & Wompi checkout links for deposits)
- [ ] **Docker Compose** one-command self-hosting stack
- [ ] **Multi-Currency & i18n** (EN / ES / PT localization & configurable tax rules)
- [ ] **Channel Manager Webhooks** (Booking.com / Airbnb iCal sync)

Have an idea or want to help build one of these? Open a [Feature Request](https://github.com/Sebas0317/hotel-system/issues/new?template=feature_request.yml)!

---

## Contributing

Contributions, bug reports, and design improvements are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) and our [Code of Conduct](CODE_OF_CONDUCT.md) before opening a Pull Request.

If you find this project useful for your hotel, portfolio, or open-source work, consider giving it a **Star** ⭐ — it helps other developers and hoteliers discover it!

---

## Author & License

Created by **Juan Sebastián Sandoval** ([@Sebas0317](https://github.com/Sebas0317)) — Bogotá, Colombia.  
Released under the [MIT License](LICENSE).
