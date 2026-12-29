# Code Step By Step — React CI/CD Pipeline with GitHub Actions & Vercel

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://github-actions-practice-alpha.vercel.app/)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite 8](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Vitest](https://img.shields.io/badge/Vitest-5-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)
[![GitHub Actions](https://img.shields.io/badge/GitHub%20Actions-CI%2FCD-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)](.github/workflows/ci-cd.yml)

An interactive **React 19 + Vite 8** CI/CD dashboard web application backed by an automated **GitHub Actions CI/CD pipeline** that enforces parallel linting, unit testing, dependency security auditing, artifact-based production builds, and zero-touch deployment to **Vercel**.

> **Live App:** [https://github-actions-practice-alpha.vercel.app/](https://github-actions-practice-alpha.vercel.app/)

---

## Live Application Preview

![Code Step By Step Dashboard Preview](./images/app-preview.jpg)

*Interactive CI/CD dashboard featuring a live pipeline simulator, clickable stage command inspector, release readiness checklist, and dark/light theme toggle.*

---

## Key Features

- **Interactive Workflow Simulator:** Step through a 5-stage pipeline (`Setup Node 24 → ESLint Check → Vitest Suite → Vite Build → Upload Artifact`) with live progress tracking and run metrics.
- **Stage Command Inspector:** Click any pipeline stage to inspect its exact command, duration, and purpose.
- **Release Readiness Checklist:** Track pre-release verification items interactively.
- **Dark & Light Theme Support:** Instant theme switching built with clean CSS custom properties.
- **Automated CI/CD to Vercel:** Every push and pull request is validated by **3 parallel CI gates** before building and deploying the exact verified artifact to Vercel Production.

---

## CI/CD Pipeline Architecture

![React CI/CD Pipeline Architecture](./images/ci-cd-architecture.jpg)

All automation lives in [`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml):

```text
git push (main) / pull_request (main) / workflow_dispatch
   │
   ▼
Concurrency Guard (cancels outdated PR runs; never cancels main deploys)
   │
   ├── 1. Lint (ESLint)             → npm ci && npm run lint
   ├── 2. Test (Vitest)             → npm ci && npm run test
   └── 3. Security Audit            → npm audit --omit=dev --audit-level=high
                                      + full report uploaded as artifact (7d)
   │
   ▼ (all 3 parallel gates must pass)
4. Build Production Bundle
   └── npm ci && npm run build → uploads dist/ as "react-build" artifact (7d)
   │
   ▼ (runs ONLY on push to main or manual dispatch — PRs stop here)
5. Deploy to Vercel (Production)
   └── downloads "react-build" artifact (no rebuild!)
       → vercel deploy dist --prod --yes
       → publishes live URL to GitHub Environment & Job Summary
```

### What Happens on Each Event

| Trigger | Parallel CI Gates (`lint`, `test`, `security-audit`) | `build` + Artifact Upload | `deploy` to Vercel Production |
| ------- | :--------------------------------------------------: | :-----------------------: | :---------------------------: |
| **Pull Request → `main`** | Runs | Runs | Skipped (safe PR validation) |
| **Push to `main`** | Runs | Runs | Deploys verified `dist/` artifact |
| **Manual (`workflow_dispatch`)** | Runs | Runs | Deploys verified `dist/` artifact |

### Pipeline Best Practices Included

- **Least-Privilege Permissions:** Workflow uses `permissions: contents: read` by default.
- **Smart Concurrency Control:** Automatically cancels superseded PR runs to save runner minutes while protecting in-flight `main` deployments.
- **Build Once, Deploy the Exact Artifact:** The `deploy` job downloads the `react-build` artifact created by `build` instead of rebuilding from scratch.
- **Dependency Security Gate:** Blocks production deploys if high/critical vulnerabilities exist in runtime dependencies (`npm audit --omit=dev --audit-level=high`) and archives the full audit report for review.
- **GitHub Environment & Job Summary:** Records the deployment under the `production` environment and prints the live Vercel URL and short commit SHA directly in the Actions Summary.
- **Job Timeouts:** Every job enforces `timeout-minutes: 10` to prevent hung runners.

---

## Tech Stack

| Category | Technology |
| -------- | ---------- |
| Frontend | React 19, Vite 8 |
| Linting | ESLint 10 (`@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`) |
| Testing | Vitest 5, React Testing Library, `@testing-library/jest-dom`, `jsdom` |
| CI/CD | GitHub Actions (Node.js 24, `npm` caching, Artifacts, Environments) |
| Hosting | Vercel (deployed via Vercel CLI) |

---

## Quick Start (Run Locally)

### Prerequisites
- **Node.js 20+** (Node.js 24 recommended to match CI)
- **npm**

### 1. Install dependencies
```bash
npm ci
```

### 2. Start the development server
```bash
npm run dev
```

### Available Scripts

| Command | Description |
| ------- | ----------- |
| `npm run dev` | Start Vite dev server with HMR |
| `npm run lint` | Run ESLint across the codebase |
| `npm run test` | Run Vitest unit & component tests once |
| `npm run build` | Build optimized production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |

---

## Deployment Setup Guide (GitHub Actions → Vercel)

If you fork this project and want automatic deployments to your own Vercel account:

### Step 1: Link Your Project to Vercel
Run the following once locally (requires [Vercel CLI](https://vercel.com/docs/cli)):

```bash
npm install -g vercel
vercel login
vercel link
```

This creates a `.vercel/project.json` file containing:
- `orgId` → your **`VERCEL_ORG_ID`**
- `projectId` → your **`VERCEL_PROJECT_ID`**

### Step 2: Create a Vercel Access Token
1. Open [Vercel Account Settings → Tokens](https://vercel.com/account/tokens).
2. Create a new token (e.g., `github-actions-deploy`) and copy its value → your **`VERCEL_TOKEN`**.

### Step 3: Add GitHub Repository Secrets
In your GitHub repository, navigate to **Settings → Secrets and variables → Actions → New repository secret** and add:

| Secret Name | Description |
| ----------- | ----------- |
| `VERCEL_TOKEN` | Personal access token generated in Vercel |
| `VERCEL_ORG_ID` | `orgId` from `.vercel/project.json` |
| `VERCEL_PROJECT_ID` | `projectId` from `.vercel/project.json` |

### Step 4: Push to `main`
```bash
git push origin main
```

Open the **Actions** tab in GitHub to watch all 5 stages run and click the live deployment URL in the **Summary** tab.

---

## Project Structure

```text
project-03-vercel-deploy/
├── .github/
│   └── workflows/
│       └── ci-cd.yml          # Improved 5-stage GitHub Actions CI/CD workflow
├── images/
│   ├── app-preview.jpg        # Live deployed application screenshot
│   └── ci-cd-architecture.jpg # Visual CI/CD pipeline architecture diagram
├── public/                    # Static assets (favicon, icons)
├── src/
│   ├── App.jsx                # Interactive CI/CD dashboard UI
│   ├── App.css                # Dark/light theme styles & layout
│   ├── App.test.jsx           # Vitest + React Testing Library test suite
│   ├── index.css              # Base global styles
│   └── main.jsx               # React entry point
├── eslint.config.js           # ESLint flat configuration
├── vite.config.js             # Vite & Vitest (jsdom) configuration
├── index.html                 # HTML entry document
├── package.json               # Dependencies & npm scripts
└── README.md                  # Project documentation
```

---

## Troubleshooting

| Problem | Cause & Fix |
| ------- | ----------- |
| **Vercel deploy fails with `Error: No existing credentials found`** | Verify `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID` are set in **Settings → Secrets and variables → Actions**. |
| **ESLint fails in CI** | Run `npm run lint` locally and fix any unused variables or React Hooks warnings before pushing. |
| **Vitest fails in CI** | Run `npm run test` locally to verify all 4 component tests in `src/App.test.jsx` pass. |
| **Deploy job is skipped on a Pull Request** | Expected behavior — production deployments only run on `push` to `main` or manual `workflow_dispatch`. |
