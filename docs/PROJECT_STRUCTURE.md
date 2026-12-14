# Project structure

## Dependency rule

```
app  ──►  features  ──►  shared
 │            ▲
 └──► mocks ──┘ (implements the features' API contracts)
```

* **shared** knows nothing about features or the app (UI primitives, generic hooks, pure helpers, domain enums).
* **features** import only `shared` and themselves. No feature imports another feature, the app layer or the mocks. This is verifiable with a one-line `grep` and is the reason why every feature can be developed, tested and lazy-loaded on its own.
* **app** is the only place that knows all features: routing, permissions, store assembly, cross-feature listeners, persistence.
* **mocks** implement the `*Api` interfaces declared by the features and are injected at the composition root (`src/main.tsx`).

## Inside a feature

| Folder | Responsibility | Example |
| --- | --- | --- |
| `api/` | Data-access **contract** (TypeScript interface, DTO types, the service type the feature needs) | `ExperimentsApi`, `ExperimentsServices` |
| `model/` | State and business logic: Redux slice, async thunks, selectors, validation, use-case hooks | `experimentsSlice.ts`, `validation.ts`, `hooks.ts` |
| `containers/` | Smart components: call hooks, pass data and callbacks down. No styling logic | `ExperimentsPage.tsx` |
| `components/` | Presenters: pure UI driven by props, trivially reusable and testable | `ExperimentsTable.tsx` |
| `pages.ts` | Lazy entry points of the feature’s UI (one bundle chunk per feature) | `lazy(() => import('./containers/…'))` |
| `index.ts` | Public API of the feature for the app layer (reducer, actions, selectors, types) | |

## Cross-cutting patterns

| Concern | Where | How |
| --- | --- | --- |
| Async state | `shared/lib/request.ts`, each slice | One `RequestState` shape (`idle \| loading \| succeeded \| failed`) for every request |
| Loading / error / empty UI | `shared/ui/AsyncBoundary.tsx` | One presenter; background refresh failures keep stale data visible |
| Dependency injection | `shared/lib/asyncThunk.ts`, `app/store.ts` | Thunks receive only the services they declare; tests inject fakes |
| Cross-feature events | `app/listeners.ts` | Listener middleware maps one feature’s action to another’s |
| Predictable updates | `experimentsSlice.ts`, `nodesSlice.ts` | Monotonic merge for polling; optimistic update with rollback |
| Authorisation | `app/permissions.ts`, `auth/containers/Guards.tsx` | Role lists drive navigation and route guards; features only get a `canManage` boolean |
| Persistence | `app/persistence.ts` | Session in `sessionStorage`, settings in `localStorage`; cleared on sign-out |

## Source tree

```
src/
├── app
│   ├── App.tsx
│   ├── AppShell.tsx
│   ├── crossFeature.test.ts
│   ├── listeners.ts
│   ├── permissions.ts
│   ├── persistence.ts
│   ├── rootReducer.ts
│   ├── routes.tsx
│   ├── services.ts
│   └── store.ts
├── features
│   ├── auth
│   │   ├── api
│   │   │   └── auth.api.ts
│   │   ├── components
│   │   │   ├── LoginForm.tsx
│   │   │   └── ProfileCard.tsx
│   │   ├── containers
│   │   │   ├── Guards.tsx
│   │   │   ├── LoginPage.tsx
│   │   │   └── ProfilePage.tsx
│   │   ├── model
│   │   │   ├── authSlice.ts
│   │   │   └── hooks.ts
│   │   ├── index.ts
│   │   └── pages.ts
│   ├── dashboard
│   │   ├── api
│   │   │   └── dashboard.api.ts
│   │   ├── components
│   │   │   ├── ContributionChart.tsx
│   │   │   ├── FederationMap.tsx
│   │   │   └── KpiStrip.tsx
│   │   ├── containers
│   │   │   └── DashboardPage.tsx
│   │   ├── model
│   │   │   ├── dashboardSlice.ts
│   │   │   └── hooks.ts
│   │   ├── index.ts
│   │   └── pages.ts
│   ├── experiments
│   │   ├── api
│   │   │   └── experiments.api.ts
│   │   ├── components
│   │   │   ├── ExperimentDetail.tsx
│   │   │   ├── ExperimentsTable.tsx
│   │   │   ├── NewExperimentForm.tsx
│   │   │   └── StatusBadge.tsx
│   │   ├── containers
│   │   │   ├── ExperimentDetailPage.tsx
│   │   │   └── ExperimentsPage.tsx
│   │   ├── model
│   │   │   ├── experimentsSlice.test.ts
│   │   │   ├── experimentsSlice.ts
│   │   │   ├── hooks.ts
│   │   │   ├── thunks.ts
│   │   │   └── validation.ts
│   │   ├── index.ts
│   │   └── pages.ts
│   ├── nodes
│   │   ├── api
│   │   │   └── nodes.api.ts
│   │   ├── components
│   │   │   └── NodeCard.tsx
│   │   ├── containers
│   │   │   └── NodesPage.tsx
│   │   ├── model
│   │   │   ├── hooks.ts
│   │   │   ├── nodesSlice.test.ts
│   │   │   ├── nodesSlice.ts
│   │   │   └── thunks.ts
│   │   ├── index.ts
│   │   └── pages.ts
│   ├── notifications
│   │   ├── api
│   │   │   └── notifications.api.ts
│   │   ├── components
│   │   │   └── NotificationList.tsx
│   │   ├── containers
│   │   │   ├── NotificationBell.tsx
│   │   │   └── NotificationsPage.tsx
│   │   ├── model
│   │   │   ├── hooks.ts
│   │   │   └── notificationsSlice.ts
│   │   ├── index.ts
│   │   └── pages.ts
│   ├── prediction
│   │   ├── api
│   │   │   └── prediction.api.ts
│   │   ├── components
│   │   │   ├── PatientForm.tsx
│   │   │   └── RiskResult.tsx
│   │   ├── containers
│   │   │   └── PredictionPage.tsx
│   │   ├── model
│   │   │   ├── hooks.ts
│   │   │   ├── predictionSlice.ts
│   │   │   └── validation.ts
│   │   ├── index.ts
│   │   └── pages.ts
│   └── settings
│       ├── components
│       │   └── SettingsForm.tsx
│       ├── containers
│       │   └── SettingsPage.tsx
│       ├── model
│       │   ├── hooks.ts
│       │   └── settingsSlice.ts
│       ├── index.ts
│       └── pages.ts
├── mocks
│   ├── createMockServices.ts
│   ├── experimentRuntime.ts
│   ├── fakeNetwork.ts
│   ├── predictionModel.ts
│   ├── rng.ts
│   ├── seed.ts
│   ├── simulator.test.ts
│   └── simulator.ts
├── shared
│   ├── hooks
│   │   ├── useAppDispatch.ts
│   │   └── usePolling.ts
│   ├── lib
│   │   ├── asyncThunk.ts
│   │   ├── errors.ts
│   │   ├── fedavg.test.ts
│   │   ├── fedavg.ts
│   │   ├── format.ts
│   │   └── request.ts
│   ├── types
│   │   └── domain.ts
│   └── ui
│       ├── AsyncBoundary.tsx
│       ├── MetricLineChart.tsx
│       └── primitives.tsx
├── styles
│   └── global.css
└── main.tsx
```
