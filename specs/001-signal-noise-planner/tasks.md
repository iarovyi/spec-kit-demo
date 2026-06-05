# Tasks: Signal Noise Planner

**Input**: Design documents from `/specs/001-signal-noise-planner/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/ui-contract.md, quickstart.md

**Tests**: Tests are included because the feature plan and success criteria require TypeScript checks, static export validation, Playwright end-to-end checks, responsive checks, keyboard access checks, and unit coverage for the signal limit rule.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize the static Next.js project, build configuration, and validation tooling.

- [ ] T001 Create `package.json` with Next.js, React, TypeScript, Playwright, and scripts for dev, build, typecheck, and test
- [ ] T002 Create `next.config.ts` with static export configuration and no runtime server requirements
- [ ] T003 [P] Create `tsconfig.json` for TypeScript 5.x and Next.js App Router support
- [ ] T004 [P] Create `.gitignore` entries for `node_modules/`, `.next/`, `out/`, and Playwright artifacts
- [ ] T005 [P] Create `playwright.config.ts` with local web server, desktop viewport, and 360px mobile project settings

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Build shared structure, domain types, persistence, and app shell that all user stories require.

**CRITICAL**: No user story work can begin until this phase is complete.

- [ ] T006 Create `app/layout.tsx` with root metadata defaults, document language, and global shell wiring
- [ ] T007 Create `app/globals.css` with responsive layout tokens, focus states, form states, non-color status indicators, and 360px-safe constraints
- [ ] T008 Create `components/PlannerShell.tsx` with keyboard-reachable navigation for Today, Signals, Goals, and Impediments
- [ ] T009 [P] Create `lib/plannerTypes.ts` with Task, DayPlan, Goal, Impediment, PlannerStorageSnapshot, category, and status types
- [ ] T010 [P] Create `lib/date.ts` with local `YYYY-MM-DD` helpers for selected-day behavior
- [ ] T011 Create `lib/signalLimit.ts` with shared validation for create, edit, move, reopen, and category-change operations
- [ ] T012 Create `lib/plannerStore.ts` with versioned `localStorage` persistence, snapshot validation, and in-memory fallback state
- [ ] T013 Create `components/StorageNotice.tsx` to communicate unavailable, failed, or cleared same-device storage states
- [ ] T014 [P] Create `tests/unit/signalLimit.test.ts` covering active signal count, completed signal exemption, category changes, moves, and reopen behavior
- [ ] T015 Create `tests/e2e/planner.spec.ts` with shared Playwright setup helpers for navigation, keyboard interaction, and local storage isolation

**Checkpoint**: Foundation ready - user story implementation can now begin in priority order or in parallel by story.

---

## Phase 3: User Story 1 - Plan Daily Signals (Priority: P1) MVP

**Goal**: Create daily tasks, identify up to three active signal tasks, and prevent any fourth active signal for the same calendar day.

**Independent Test**: Create several tasks for the same day, mark three as signal, attempt a fourth signal, confirm the action is prevented with an explanation, then change one signal to noise and confirm capacity returns.

### Tests for User Story 1

- [ ] T016 [P] [US1] Add Playwright coverage for creating three signals and preventing a fourth signal in `tests/e2e/planner.spec.ts`
- [ ] T017 [P] [US1] Add Playwright keyboard-only coverage for creating, editing, completing, reopening, deleting, and recategorizing signal tasks in `tests/e2e/planner.spec.ts`

### Implementation for User Story 1

- [ ] T018 [P] [US1] Create `components/TaskForm.tsx` with labeled title, notes, date, category, status, validation message, and submit controls
- [ ] T019 [P] [US1] Create `components/TaskList.tsx` with active signal list, completed task review, edit, complete, reopen, delete, and signal-to-noise actions
- [ ] T020 [US1] Create `app/page.tsx` for Today with selected date, task capture, capped active signal list, completed task review, and storage notice integration
- [ ] T021 [US1] Create `app/signals/page.tsx` with selected date, active signal list, empty state, remaining capacity indicator, and signal task operations
- [ ] T022 [US1] Wire task mutations in `lib/plannerStore.ts` to enforce `lib/signalLimit.ts` for create, edit, move, reopen, and category-change flows
- [ ] T023 [US1] Add route metadata for Today and Signals in `app/page.tsx` and `app/signals/page.tsx` matching `contracts/ui-contract.md`
- [ ] T024 [US1] Add accessible validation and focus handling for the fourth-signal error in `components/TaskForm.tsx`

**Checkpoint**: User Story 1 is fully functional and testable independently as the MVP.

---

## Phase 4: User Story 2 - Manage Noise Work (Priority: P2)

**Goal**: Capture non-signal work as noise by default and keep it visible, editable, completable, reopenable, and deletable without competing with the daily signal list.

**Independent Test**: Create a task without choosing signal, confirm it is noise, edit it, complete it, reopen it, delete it, and confirm the active signal list changes only when category changes are made.

### Tests for User Story 2

- [ ] T025 [P] [US2] Add Playwright coverage for default noise creation, edit, complete, reopen, and delete flows in `tests/e2e/planner.spec.ts`
- [ ] T026 [P] [US2] Add Playwright responsive coverage for separated signal, noise, and completed task regions at 360px and desktop widths in `tests/e2e/planner.spec.ts`

### Implementation for User Story 2

- [ ] T027 [US2] Extend `components/TaskList.tsx` with active noise list, category labels, completed/noise distinctions, and long-text wrapping behavior
- [ ] T028 [US2] Extend `app/page.tsx` with broader selected-day work view containing active signal, active noise, and completed task sections
- [ ] T029 [US2] Ensure `components/TaskForm.tsx` defaults new tasks to noise unless signal is explicitly selected
- [ ] T030 [US2] Add accessible structural separation and non-color indicators for signal, noise, active, and completed task states in `app/globals.css`

**Checkpoint**: User Stories 1 and 2 both work independently and together for daily work management.

---

## Phase 5: User Story 3 - Track Goals and Impediments (Priority: P3)

**Goal**: Maintain goals and impediments as context-only planning collections visible from Today and manageable from dedicated pages.

**Independent Test**: Add, edit, complete, reopen, and delete goals; add, edit, resolve, reopen, and delete impediments; confirm active goals and active impediments appear in Today without requiring links to tasks.

### Tests for User Story 3

- [ ] T031 [P] [US3] Add Playwright coverage for goal create, edit, complete, reopen, delete, and Today context visibility in `tests/e2e/planner.spec.ts`
- [ ] T032 [P] [US3] Add Playwright coverage for impediment create, edit, resolve, reopen, delete, and Today context visibility in `tests/e2e/planner.spec.ts`

### Implementation for User Story 3

- [ ] T033 [P] [US3] Create `components/GoalList.tsx` with goal creation, editing, active/completed grouping, complete, reopen, and delete controls
- [ ] T034 [P] [US3] Create `components/ImpedimentList.tsx` with impediment creation, editing, active/resolved grouping, resolve, reopen, and delete controls
- [ ] T035 [US3] Create `app/goals/page.tsx` with Goals page title, metadata, goal form, active goals, and completed goals
- [ ] T036 [US3] Create `app/impediments/page.tsx` with Impediments page title, metadata, impediment form, active impediments, and resolved impediments
- [ ] T037 [US3] Extend `app/page.tsx` to show active goals and active impediments as planning context without requiring task links
- [ ] T038 [US3] Extend `lib/plannerStore.ts` with goal and impediment mutations, validation, timestamp updates, and persistence in the versioned snapshot
- [ ] T039 [US3] Add non-color active/completed/resolved distinctions and long-text wrapping for goals and impediments in `app/globals.css`

**Checkpoint**: All user stories are independently functional and provide the complete planning experience.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Validate static delivery, accessibility, performance, metadata, persistence failure handling, and documentation.

- [ ] T040 [P] Run TypeScript validation through `package.json` script `typecheck` and fix issues in touched TypeScript files
- [ ] T041 Run unit and Playwright validation through `package.json` script `test` and fix regressions in `tests/unit/signalLimit.test.ts` and `tests/e2e/planner.spec.ts`
- [ ] T042 Run production static export through `package.json` script `build` and confirm output is generated in `out/`
- [ ] T043 [P] Verify page titles, route metadata, navigation labels, and page headings against `specs/001-signal-noise-planner/contracts/ui-contract.md`
- [ ] T044 [P] Verify WCAG 2.2 AA keyboard access, focus visibility, form labels, contrast, and non-color indicators in `app/globals.css` and `components/PlannerShell.tsx`
- [ ] T045 [P] Verify 360px, tablet, and desktop layouts have no horizontal scrolling, hidden primary actions, overlapping text, or broken long text in `tests/e2e/planner.spec.ts`
- [ ] T046 Verify storage unavailable, storage full, invalid snapshot, and cleared storage notices in `components/StorageNotice.tsx` and `lib/plannerStore.ts`
- [ ] T047 Verify initial authored scripts, styles, and required media remain under 200KB before compression using build output referenced by `out/`
- [ ] T048 Update `README.md` with setup, dev, build, static preview, and validation commands from `specs/001-signal-noise-planner/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately.
- **Foundational (Phase 2)**: Depends on Setup completion - blocks all user stories.
- **User Story 1 (Phase 3)**: Depends on Foundational completion - delivers the MVP.
- **User Story 2 (Phase 4)**: Depends on Foundational completion and integrates with Today task components from US1.
- **User Story 3 (Phase 5)**: Depends on Foundational completion and integrates context into Today.
- **Polish (Phase 6)**: Depends on all desired user stories being complete.

### User Story Dependencies

- **US1 - Plan Daily Signals (P1)**: Can start after Phase 2 and has no dependency on US2 or US3.
- **US2 - Manage Noise Work (P2)**: Can start after Phase 2 but reuses task UI and Today page surfaces established by US1 for the smoothest delivery.
- **US3 - Track Goals and Impediments (P3)**: Can start after Phase 2 and can be implemented independently until the final Today context integration.

### Within Each User Story

- Tests should be added before implementation changes for the story and should fail before the story is implemented.
- Domain types and shared store behavior must exist before page and component wiring.
- Components can be built in parallel when they write different files.
- Route pages integrate components after component and store tasks are complete.
- Each story reaches its checkpoint before moving to the next priority unless parallel staffing is available.

## Parallel Opportunities

- T003, T004, and T005 can run in parallel during Setup after T001 is known.
- T009, T010, T014, and T015 can run in parallel during Foundational work after project setup.
- T016 and T017 can run in parallel for US1 test coverage.
- T018 and T019 can run in parallel for US1 component implementation.
- T025 and T026 can run in parallel for US2 test coverage.
- T031 and T032 can run in parallel for US3 test coverage.
- T033 and T034 can run in parallel for US3 component implementation.
- T040, T043, T044, and T045 can run in parallel during Polish after relevant implementation files exist.

## Parallel Example: User Story 1

```bash
Task: "T016 [P] [US1] Add Playwright coverage for creating three signals and preventing a fourth signal in tests/e2e/planner.spec.ts"
Task: "T017 [P] [US1] Add Playwright keyboard-only coverage for creating, editing, completing, reopening, deleting, and recategorizing signal tasks in tests/e2e/planner.spec.ts"
Task: "T018 [P] [US1] Create components/TaskForm.tsx with labeled title, notes, date, category, status, validation message, and submit controls"
Task: "T019 [P] [US1] Create components/TaskList.tsx with active signal list, completed task review, edit, complete, reopen, delete, and signal-to-noise actions"
```

## Parallel Example: User Story 2

```bash
Task: "T025 [P] [US2] Add Playwright coverage for default noise creation, edit, complete, reopen, and delete flows in tests/e2e/planner.spec.ts"
Task: "T026 [P] [US2] Add Playwright responsive coverage for separated signal, noise, and completed task regions at 360px and desktop widths in tests/e2e/planner.spec.ts"
```

## Parallel Example: User Story 3

```bash
Task: "T031 [P] [US3] Add Playwright coverage for goal create, edit, complete, reopen, delete, and Today context visibility in tests/e2e/planner.spec.ts"
Task: "T032 [P] [US3] Add Playwright coverage for impediment create, edit, resolve, reopen, delete, and Today context visibility in tests/e2e/planner.spec.ts"
Task: "T033 [P] [US3] Create components/GoalList.tsx with goal creation, editing, active/completed grouping, complete, reopen, and delete controls"
Task: "T034 [P] [US3] Create components/ImpedimentList.tsx with impediment creation, editing, active/resolved grouping, resolve, reopen, and delete controls"
```

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup.
2. Complete Phase 2: Foundational.
3. Complete Phase 3: User Story 1.
4. Stop and validate the independent US1 signal-limit flow with unit and Playwright checks.
5. Demo or deploy the static export if the MVP is sufficient.

### Incremental Delivery

1. Complete Setup and Foundational work so static export, shell, types, storage, and signal-limit rules exist.
2. Add US1 for daily signal planning and validate independently.
3. Add US2 for noise work management and validate independently.
4. Add US3 for goals and impediments context and validate independently.
5. Complete Polish validation across static export, accessibility, responsive behavior, metadata, storage fallback, and performance budget.

### Parallel Team Strategy

1. Complete Setup and Foundational phases together.
2. Assign US1, US2, and US3 to separate implementers only after Phase 2 is complete.
3. Coordinate shared files `app/page.tsx`, `components/TaskList.tsx`, `lib/plannerStore.ts`, `app/globals.css`, and `tests/e2e/planner.spec.ts` to avoid overlapping edits.
4. Integrate stories in priority order and rerun focused validation after each story checkpoint.

## Independent Test Criteria Summary

- **US1**: Three active signals can be created for one day; a fourth active signal is prevented with an explanation; changing one signal to noise restores capacity.
- **US2**: A task created without explicit signal selection becomes noise; noise tasks can be edited, completed, reopened, and deleted without altering signals unless recategorized.
- **US3**: Goals and impediments can be created, edited, completed/resolved, reopened, and deleted; active goals and impediments appear as Today context without task links.

## Notes

- [P] tasks write different files or can proceed without depending on incomplete tasks in the same phase.
- [US1], [US2], and [US3] labels map directly to the prioritized user stories in `specs/001-signal-noise-planner/spec.md`.
- Keep source files separate from generated static output; do not commit `out/` unless project policy changes.
- Preserve same-device privacy boundaries: no accounts, sync, analytics, private APIs, third-party embeds, or required images.
