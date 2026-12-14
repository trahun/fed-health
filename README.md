# FedHealth Console

A modular React + TypeScript frontend for **monitoring and operating federated learning experiments that predict disease risk** across hospitals. Raw patient records stay inside each hospital; the console visualises only model updates, metrics and privacy budgets.

It was built for *Assignment 1: Design and Implementation of a Modular Frontend Application Architecture* and is themed around the dissertation topic **“Development of a federated learning method for disease prediction”**.

> **Important.** The backend is a mock. All curves, hospitals and risk scores are **synthetic** and exist only to exercise the frontend architecture. The app is a research prototype and must not be used for clinical decisions.

![Architecture](docs/architecture.png)

## What is inside

| Module (`src/features/…`) | What the user can do | Assignment topic it demonstrates |
| --- | --- | --- |
| `auth` | Sign in with three roles, edit profile, protected routes | Authentication, profile management, role-based guards |
| `dashboard` | Federation map, KPIs, convergence of FedAvg / FedProx / SCAFFOLD / proposed method vs. a centralised upper bound, hospital contribution | Dashboard, analytics, data visualisation |
| `experiments` | Create, start and watch federated training runs round by round | Project/task management, polling, async state |
| `nodes` | Include or exclude hospitals from training (optimistic update with rollback), see privacy budget ε | Optimistic updates, error handling |
| `prediction` | Estimate a patient’s risk with the best global model for a disease | Use of the federated model, form validation |
| `notifications` | Live event feed with unread badge | Cross-feature communication |
| `settings` | Theme, notification preferences, “simulate API failures” switch | User settings, persistence |

## Architecture in one paragraph

Feature-based architecture with a strict dependency direction: `app → features → shared`. Every feature is a vertical slice (`api` contract → `model` with Redux Toolkit slice, thunks, selectors and hooks → `containers` that wire hooks to **presenter** components). Features never import each other; they communicate through Redux actions that `src/app/listeners.ts` translates into other features’ actions. Data access is injected: each feature declares the service interface it needs, the store passes one `AppServices` object as the thunk `extra` argument, and `src/mocks` provides an in-memory implementation that can be replaced by a real REST client without touching any feature code. See [`docs/PROJECT_STRUCTURE.md`](docs/PROJECT_STRUCTURE.md).

## Getting started

Requirements: Node.js 18 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
```

Other scripts:

```bash
npm test           # unit + integration tests (Vitest)
npm run typecheck  # strict TypeScript
npm run build      # type check + production build (one chunk per feature)
npm run preview    # serve the production build
```

### Demo accounts

Password for all accounts is `demo`.

| Email | Role | Can do |
| --- | --- | --- |
| `researcher@demo.kz` | Researcher | Create and start experiments, read-only nodes |
| `admin@demo.kz` | Hospital administrator | Include/exclude hospitals, read-only experiments |
| `clinician@demo.kz` | Clinician | Overview and risk prediction only |

### Suggested walkthrough (3 minutes)

1. Sign in as `researcher@demo.kz`, open **Overview**: switch the disease and compare convergence curves.
2. Open **Experiments**, start the queued *CKD · Proposed method* run. Rounds advance every ~1.2 s, the progress bar and chart update live.
3. When it finishes, the bell in the header gets a notification and the **Overview** refreshes by itself (this goes through the listener middleware, not through direct imports).
4. Open **Settings** and enable *Make the mock API fail*. Navigate around: you will see loading, error, retry and “showing last loaded data” states.
5. Sign out, sign in as `admin@demo.kz`, exclude hospitals on **Hospital nodes** until fewer than two remain, then sign in again as the researcher, create a new experiment and start it: the request is rejected with a clear message because a federation needs at least two online hospitals.

## Replacing the mock backend

1. Implement the interfaces in `src/features/*/api/*.api.ts` with `fetch`/axios (for example `ExperimentsApi.list()` → `GET /experiments`).
2. Combine them into an object of type `AppServices` (`src/app/services.ts`).
3. Pass it to `createAppStore(...)` in `src/main.tsx` instead of `createMockServices()`.

To connect the dissertation’s algorithm, expose its training logs through `ExperimentsApi` and replace the synthetic curves in `src/mocks/simulator.ts`. The *Proposed method* option in the UI is a placeholder for it (`ALGORITHMS` in `src/shared/types/domain.ts`).

## Testing

19 tests cover reducers (loading/success/error, monotonic merge, optimistic rollback), validation, the FedAvg helper, the simulator and the cross-feature event flow (an experiment finishing creates a notification and invalidates the dashboard, and respects the notification settings).

## Technology choices

React 18, TypeScript (strict), Redux Toolkit (`createEntityAdapter`, `createAsyncThunk`, listener middleware), React Router 6 with lazy routes, Recharts, Vite, Vitest. Plain CSS with design tokens and a dark theme.
