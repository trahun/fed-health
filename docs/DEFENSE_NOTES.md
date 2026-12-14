# Oral defence notes

## 6-minute demo script

| Time | Show | Say |
| --- | --- | --- |
| 0:00 | README + `docs/architecture.png` | The app is a console for federated disease prediction: hospitals are clients, experiments are training runs. Dependency direction is `app → features → shared`. |
| 1:00 | `src/features/experiments` folder | One feature = `api` contract, `model` (slice, thunks, hooks), `containers`, `components`. Containers wire, presenters render. |
| 2:00 | Sign in as researcher, start the queued experiment | Polling every 1.5 s only while something is running; progress and chart update live. |
| 3:00 | Wait for completion → bell badge + dashboard refresh | Experiments and notifications do not import each other. `app/listeners.ts` turns *experiment completed* into a notification and a dashboard invalidation. |
| 4:00 | Settings → simulate API failures, then Hospital nodes | Loading, error, retry and stale-data banner come from one `AsyncBoundary`. Toggling a hospital is optimistic with rollback. |
| 5:00 | `npm test` | 19 tests incl. the cross-feature flow, run against injected mock services. |
| 5:40 | Close | To go to production, implement `AppServices` with REST and wire real training logs. |

## Questions you may get

**Why Redux Toolkit and not only Context?** Training progress is polled and updated frequently, and several screens read the same data. Context re-renders every consumer on any change; Redux selectors re-render only what changed. Entity adapters, thunks and the listener middleware also give a standard, testable way to handle async flows and cross-feature events. Context is kept for rarely changing values (the router and the store provider).

**Why feature-based and not layer-based folders?** Changes to one capability (for example nodes) stay inside one folder, features are lazy-loaded as separate chunks, and a team can own a feature. The dependency rule keeps the slices independent.

**How do features communicate without coupling?** Only through Redux actions. Feature A dispatches an action; the app layer’s listener reacts and dispatches an action that feature B understands. Neither knows the other exists.

**How would you plug in the real federated backend?** Implement the `*Api` interfaces (REST/WebSocket), build an `AppServices` object and pass it to `createAppStore`. Features, tests and UI do not change.

**What about security and privacy?** The UI never receives raw patient records, only aggregated metrics. Role guards are enforced in the router and in the UI but must be repeated on the server. State is wiped on sign-out. Real tokens should live in httpOnly cookies rather than `sessionStorage`; the mock stores a dummy token.

**Are the numbers real?** No. Curves come from a deterministic simulator (`src/mocks/simulator.ts`) so that the dashboard behaves like a federated-learning tool. They illustrate typical effects (non-IID penalty, differential-privacy cost) and are not results of the dissertation.

**What would you do with more time?** WebSocket updates instead of polling, component tests with Testing Library, end-to-end tests (Playwright), internationalisation, and real model-explainability data on the prediction page.
