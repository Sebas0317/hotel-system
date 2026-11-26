# Contributing to EcoBosque PMS

Thank you for considering contributing to **EcoBosque PMS**! Every bug report, documentation fix, design refinement, and feature pull request helps make open-source hotel software better for independent properties.

## Getting Started

1. **Fork** the repository and clone it locally.
2. **Copy** the environment template:
   ```bash
   cp backend/.env.example backend/.env
   ```
3. **Install dependencies**:
   ```bash
   npm --prefix backend install
   npm --prefix frontend install
   ```
4. **Create a feature branch** from `main`:
   ```bash
   git checkout -b feat/short-description
   ```

## Engineering Conventions

- **Backend (`backend/`)**: Strict **CommonJS** (`require`/`module.exports`). Validate all request bodies, wrap async controllers in `try/catch`, and never expose stack traces in API error responses.
- **Frontend (`frontend/`)**: Strict **ESM** (`import`/`export`), functional React components, zero `setState` inside `useEffect` for derived state, and consistent boutique hospitality styling (warm linen `#F7F5F0`, forest `#1F3D2B`, burnished brass `#9A7443`, `Gilda Display` + `Barlow`).
- **Currency & Security**: Prices are integer COP values; guest PINs are 6-digit strings compared via `crypto.timingSafeEqual`.

## Pre-PR Verification Checklist

Before opening a Pull Request, please run:

```bash
# 1. Automated test suites
npm test

# 2. Frontend linter and production build
npm run lint
npm run build

# 3. Code review with Alibaba Open Code Review (optional but recommended)
ocr review --from main
```

## Pull Request Process

- Keep PRs focused on a single bug fix or feature.
- Include before/after screenshots for any UI changes.
- Reference the related issue number in the PR description (e.g., `Closes #42`).
- Make sure all GitHub Actions CI checks pass (`Backend`, `Frontend`, `Semgrep`, `Knip`).
