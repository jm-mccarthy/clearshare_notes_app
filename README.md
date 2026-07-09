# Capability Notebook

Capability Notebook is a local-first MVP notes/tasks/docs app where sharing is modeled as explicit object capabilities instead of broad folder permissions.

## Architecture

- `src/domain/types.ts`: structured records for notebooks, objects, personas, capabilities, and activity events.
- `src/domain/policy.ts`: capability checks used by both UI state and write operations.
- `src/data/seed.ts`: demo data for the Family Emergency Plan notebook.
- `src/data/store.ts`: browser-local IndexedDB persistence with seed fallback.
- `src/App.tsx`: minimal working app shell and screens.
- `src/components/*`: notebook list, object editor, share card/modal, inspector, and activity log.

This MVP intentionally has no backend or real cloud sync. Share operations are simulated locally between personas while retaining records that can later be adapted for encrypted sync.

## Run

```bash
npm install
npm run dev
```

## Security Model

Each note, task, or document is a protected object. A `Capability` record grants one recipient a specific list of powers over one object, with optional expiration, delegation, and revocation state. Owner access is modeled separately as root authority for the demo.

All UI affordances and data writes should call `evaluateCapability` or `assertCan` from `src/domain/policy.ts`.
