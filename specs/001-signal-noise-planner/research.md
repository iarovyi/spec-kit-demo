# Phase 0 Research: Signal Noise Planner

## Decision: Use Next.js static export for the website shell

**Rationale**: The user requested Next.js, and the constitution requires static-first delivery. Next.js App Router can provide route-level metadata, semantic page structure, and a production static export through `output: "export"` while keeping the implementation familiar for React UI work.

**Alternatives considered**: Plain HTML/CSS/JavaScript would minimize tooling but would make route metadata, component reuse, and typed state management more ad hoc. A runtime Next.js server would add deployment and privacy complexity without enabling any required feature.

## Decision: Store planner data in same-device browser storage

**Rationale**: The specification requires private same-device persistence only. A versioned `localStorage` key can preserve tasks, goals, and impediments between visits in the same browser profile, while an in-memory fallback keeps the current visit usable if storage is unavailable or full.

**Alternatives considered**: IndexedDB supports larger data but adds complexity that is not needed for one person's planning data. Server storage, accounts, and sync violate the initial privacy and scope boundary.

## Decision: Enforce the signal limit in a shared domain helper

**Rationale**: The rule that no day can have more than three active signal tasks affects creating tasks, changing categories, reopening/completing tasks, and moving tasks between dates. A shared `signalLimit` helper keeps enforcement consistent across UI flows and tests.

**Alternatives considered**: Per-form validation would be easy initially but risks inconsistent behavior across edit and move flows. Storing day aggregates would duplicate state and require reconciliation after every mutation.

## Decision: Model goals and impediments as context-only collections

**Rationale**: The spec explicitly says goals and impediments guide planning but do not require links to tasks. Keeping them independent supports the Today context panel without adding relationship management to the daily workflow.

**Alternatives considered**: Linking tasks to goals or impediments could support richer reporting, but it would add capture friction and is outside the initial release scope.

## Decision: Validate with build, asset budget, and browser-level checks

**Rationale**: The success criteria require static preview/build confidence, keyboard operation, responsive layout at 360px+, and strict prevention of fourth active signal tasks. Playwright can cover the critical user scenarios and viewport checks, while the static build confirms export viability and asset size.

**Alternatives considered**: Unit-only validation would cover the signal rule but miss keyboard, metadata, and responsive behavior. Manual-only validation would be too easy to regress.