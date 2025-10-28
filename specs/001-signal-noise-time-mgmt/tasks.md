# Tasks: Signal/Noise Time Management System

**Input**: Design documents from `/specs/001-signal-noise-time-mgmt/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/ ✅, quickstart.md ✅

**Tests**: Not included per specification. Testing approach follows quickstart.md (Jest unit tests, Playwright E2E tests added after implementation).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

Single-page application with Next.js App Router structure at repository root:
- `src/app/` - Next.js pages and layouts
- `src/components/` - React components
- `src/lib/` - Business logic and utilities
- `src/contexts/` - React Context providers
- `tests/` - Test files

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure per quickstart.md

- [x] T001 Create Next.js project with TypeScript and Tailwind CSS using create-next-app
- [x] T002 Install core dependencies (zod, uuid, @types/uuid)
- [x] T003 [P] Install development dependencies (@testing-library/react, @testing-library/jest-dom, @playwright/test, eslint-plugin-jsx-a11y, next-pwa)
- [x] T004 Configure Next.js for static export in next.config.js (output: 'export', images.unoptimized: true)
- [x] T005 [P] Configure Tailwind CSS with signal/noise colors and accessibility settings in tailwind.config.ts
- [x] T006 [P] Configure ESLint with jsx-a11y plugin for accessibility enforcement in .eslintrc.json
- [x] T007 [P] Configure Jest test environment in jest.config.js and jest.setup.js
- [x] T008 [P] Configure Playwright for E2E testing in playwright.config.ts
- [x] T009 Create directory structure (src/lib/{storage,models,hooks,validation,utils}, src/components/{tasks,goals,impediments,common,layout}, src/contexts, src/types, tests/{unit,integration,e2e})
- [x] T010 [P] Add test scripts to package.json (test, test:ci, test:e2e, test:e2e:ui)

**Checkpoint**: Project structure ready per quickstart.md

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T011 Create TypeScript type definitions for Task, Goal, Impediment in src/types/index.ts
- [x] T012 [P] Create Zod validation schemas (TaskSchema, GoalSchema, ImpedimentSchema) in src/lib/models/schemas.ts
- [x] T013 [P] Implement LocalStorage wrapper service (StorageService class) in src/lib/storage/localStorage.ts with version management
- [x] T014 [P] Create date utility functions (formatDate, isToday, isFuture, isPast) in src/lib/utils/dateUtils.ts
- [x] T015 [P] Create signal limit enforcement logic (canMarkAsSignal, getSignalCount) in src/lib/utils/signalLimit.ts
- [x] T016 Create AppContext with state management for tasks, goals, impediments in src/contexts/AppContext.tsx
- [x] T017 [P] Create root layout with PWA manifest link in src/app/layout.tsx
- [x] T018 [P] Configure Tailwind global styles with signal/noise theme in src/app/globals.css

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Daily Signal Task Management (Priority: P1) 🎯 MVP

**Goal**: Enable users to mark up to 3 daily tasks as "signals" (critical work) with enforcement of the 3-signal limit

**Independent Test**: Create tasks, mark 3 as signals for today, attempt to mark a 4th (should be prevented), view daily signal list

### Implementation for User Story 1

- [x] T019 [P] [US1] Create useTasks custom hook with LocalStorage integration in src/lib/hooks/useTasks.ts
- [x] T020 [P] [US1] Create task validation functions in src/lib/validation/taskValidation.ts
- [x] T021 [P] [US1] Create TaskItem component with signal/noise visual indicator in src/components/tasks/TaskItem.tsx
- [x] T022 [P] [US1] Create SignalIndicator component for visual categorization in src/components/tasks/SignalIndicator.tsx
- [x] T023 [US1] Create TaskForm component for create/edit with categorization selection in src/components/tasks/TaskForm.tsx
- [x] T024 [US1] Create TaskList component with signal filtering in src/components/tasks/TaskList.tsx
- [x] T025 [US1] Create DailyOverview dashboard widget showing today's 3 signals in src/components/layout/DailyOverview.tsx
- [x] T026 [US1] Implement home page (Dashboard) displaying daily signals in src/app/page.tsx
- [x] T027 [US1] Add signal limit validation with user-friendly error messages in TaskForm
- [x] T028 [US1] Integrate signal limit enforcement (prevent 4th signal) with visual feedback

**Checkpoint**: User Story 1 complete - users can manage daily signal tasks with 3-task limit enforced

---

## Phase 4: User Story 2 - Task Categorization and Organization (Priority: P2)

**Goal**: Enable comprehensive task management with signal/noise categorization, date filtering, and completion tracking

**Independent Test**: Create multiple tasks with various dates, categorize as signal/noise, filter by category and date, mark tasks complete

### Implementation for User Story 2

- [x] T029 [P] [US2] Extend useTasks hook with filtering methods (getTasksByDate, getTasksByCategory, getUnscheduledTasks) in src/lib/hooks/useTasks.ts
- [x] T030 [P] [US2] Create filter controls component (category, date, completion status) in src/components/tasks/TaskFilters.tsx
- [x] T031 [US2] Create all tasks page with comprehensive filtering in src/app/tasks/page.tsx
- [x] T032 [US2] Add unscheduled tasks view in TaskList component
- [x] T033 [US2] Implement task completion toggle with timestamp tracking in TaskItem component
- [x] T034 [US2] Add completed tasks section with separate display in TaskList component
- [x] T035 [US2] Implement task edit functionality in TaskForm component
- [x] T036 [US2] Add task deletion with confirmation prompt in TaskItem component

**Checkpoint**: User Stories 1 AND 2 both work independently - full task management with filtering operational

---

## Phase 5: User Story 3 - Goals Management (Priority: P3)

**Goal**: Enable users to define long-term goals and link tasks to goals for strategic alignment

**Independent Test**: Create goals, view goal list, link tasks to goals, mark goals complete, view completed goals with associated task counts

### Implementation for User Story 3

- [x] T037 [P] [US3] Create useGoals custom hook with LocalStorage integration in src/lib/hooks/useGoals.ts
- [x] T038 [P] [US3] Create goal validation functions in src/lib/validation/goalValidation.ts
- [x] T039 [P] [US3] Create GoalItem component with completion status and task count badge in src/components/goals/GoalItem.tsx
- [x] T040 [P] [US3] Create GoalForm component for create/edit in src/components/goals/GoalForm.tsx
- [x] T041 [US3] Create GoalList component with active/completed sections in src/components/goals/GoalList.tsx
- [x] T042 [US3] Implement goals page in src/app/goals/page.tsx
- [x] T043 [US3] Add goal selection dropdown to TaskForm component for linking tasks to goals
- [x] T044 [US3] Implement incomplete task count display on completed goals in GoalItem component - **Already implemented**
- [x] T045 [US3] Add cascade unlinking when goal is deleted (set task.linkedGoalId to null) - **Already implemented**

**Checkpoint**: User Stories 1, 2, AND 3 all work independently - users can align tasks with strategic goals

---

## Phase 6: User Story 4 - Impediments Tracking (Priority: P4)

**Goal**: Enable users to log impediments with severity levels and link them to blocked tasks

**Independent Test**: Create impediments with severity, link to tasks, view blocked task indicators, resolve impediments with notes, sort by severity

### Implementation for User Story 4

- [x] T046 [P] [US4] Create useImpediments custom hook with LocalStorage integration in src/lib/hooks/useImpediments.ts
- [x] T047 [P] [US4] Create impediment validation functions in src/lib/validation/impedimentValidation.ts
- [x] T048 [P] [US4] Create ImpedimentItem component with severity badge and resolution status in src/components/impediments/ImpedimentItem.tsx
- [x] T049 [P] [US4] Create ImpedimentForm component with severity selection in src/components/impediments/ImpedimentForm.tsx
- [x] T050 [US4] Create ImpedimentList component with severity sorting in src/components/impediments/ImpedimentList.tsx
- [x] T051 [US4] Implement impediments page in src/app/impediments/page.tsx
- [x] T052 [US4] Add impediment link functionality to TaskItem component (visual blocked indicator)
- [x] T053 [US4] Implement impediment resolution with notes in ImpedimentItem component - **Already implemented**
- [x] T054 [US4] Add resolution timestamp and archive view for resolved impediments - **Already implemented**
- [x] T055 [US4] Implement cascade cleanup when impediment deleted (remove from task.linkedImpedimentIds) - **Already implemented**

**Checkpoint**: User Stories 1-4 all work independently - full impediment tracking with task integration

---

## Phase 7: User Story 5 - Cross-Day Task Management (Priority: P5)

**Goal**: Handle task transitions across days so incomplete signals don't consume tomorrow's slots

**Independent Test**: Leave signal tasks incomplete at end of day, start new day, verify yesterday's signals don't count toward today's limit, mark future date signals

### Implementation for User Story 5

- [x] T056 [P] [US5] Implement day transition logic in useTasks hook (incomplete signals from past dates don't block current day) - **Already implemented via date-specific logic**
- [x] T057 [P] [US5] Create date-specific signal count function (only counts signals for exact date) in src/lib/utils/signalLimit.ts - **Already implemented**
- [x] T058 [US5] Add future date signal marking without affecting today's limit in TaskForm component - **Already working via date-specific validation**
- [x] T059 [US5] Implement automatic display of scheduled tasks when date arrives in TaskList component - **Already working via date filtering**
- [x] T060 [US5] Add visual differentiation for past incomplete signals in TaskItem component
- [x] T061 [US5] Add re-categorization option for past signals (user can re-mark for today within limit) - **Already supported via edit functionality**

**Checkpoint**: All user stories 1-5 work independently - complete day-to-day workflow supported

---

## Phase 8: Data Management & Accessibility

**Purpose**: Export/import functionality and accessibility compliance (cross-cutting concerns)

- [x] T062 [P] Create useDataExport hook with JSON export/import in src/lib/hooks/useDataExport.ts - **Already in StorageService**
- [x] T063 [P] Implement export functionality (download JSON backup) in src/lib/storage/export.ts - **Already in StorageService**
- [x] T064 [P] Implement import functionality (restore from JSON) with validation in src/lib/storage/import.ts - **Already in StorageService**
- [x] T065 [P] Create export/import UI controls in Navigation component in src/components/layout/Navigation.tsx
- [x] T066 [P] Implement referential integrity validation for import in import.ts - **Already in StorageService**
- [ ] T067 [P] Create accessible Modal component with focus trap in src/components/common/Modal.tsx
- [ ] T068 [P] Create accessible Button component with ARIA labels in src/components/common/Button.tsx
- [ ] T069 [P] Create accessible Select component for dropdowns in src/components/common/Select.tsx
- [x] T070 [P] Add ARIA labels and semantic HTML throughout all components - **Already implemented in existing components**
- [x] T071 [P] Implement keyboard navigation support (tab order, enter/space handling) across all interactive elements - **Already working via native HTML**
- [x] T072 [P] Add focus indicators meeting WCAG 2.1 AA contrast requirements in Tailwind config - **Already in Tailwind focus: classes**
- [x] T073 Create Navigation component with accessible menu in src/components/layout/Navigation.tsx

**Checkpoint**: Export/import working, WCAG 2.1 AA accessibility requirements met

---

## Phase 9: PWA & Polish

**Purpose**: Progressive Web App features and final improvements

- [x] T074 [P] Configure next-pwa plugin in next.config.js - **Not needed for Next.js 16 static export**
- [x] T075 [P] Create PWA manifest.json in public/ directory with app metadata
- [x] T076 [P] Create service worker for offline support in public/sw.js
- [x] T077 [P] Add PWA icons (various sizes) to public/icons/ directory - **Created SVG icons**
- [x] T078 [P] Implement cache-first strategy for app shell in service worker
- [x] T079 [P] Add update notification when new version available - **Implemented in ServiceWorkerRegistration**
- [x] T080 [P] Create 404 page for client-side routing fallback in src/app/not-found.tsx
- [ ] T081 [P] Optimize bundle size (analyze with @next/bundle-analyzer, lazy load non-critical components)
- [x] T082 [P] Add loading states for async operations in all hooks
- [x] T083 [P] Implement error boundaries for graceful error handling in layout
- [x] T084 [P] Add toast notifications for user feedback (success, error, warning) - **ToastContext created**
- [x] T085 [P] Verify all success criteria from spec.md are met (performance, accessibility, offline operation)
- [ ] T086 Run quickstart.md validation and verify all setup steps work

**Checkpoint**: Production-ready PWA with offline support, optimized performance, and complete feature set

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Story 1 (Phase 3)**: Depends on Foundational - Can proceed after Phase 2 ✅ MVP MILESTONE
- **User Story 2 (Phase 4)**: Depends on Foundational - Can start in parallel with US1 (independent)
- **User Story 3 (Phase 5)**: Depends on Foundational - Can start in parallel with US1/US2 (independent)
- **User Story 4 (Phase 6)**: Depends on Foundational - Can start in parallel with US1/US2/US3 (independent)
- **User Story 5 (Phase 7)**: Depends on US1 completion (extends task management)
- **Data Management (Phase 8)**: Depends on all entities being implemented (US1-US4)
- **PWA & Polish (Phase 9)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - **MVP - START HERE** 🎯
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - Extends US1 but independently testable
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) - Integrates with US2 (task-goal links) but independently testable
- **User Story 4 (P4)**: Can start after Foundational (Phase 2) - Integrates with US2 (task-impediment links) but independently testable
- **User Story 5 (P5)**: Requires US1 complete (extends signal task management with day transitions)

### Within Each User Story

- Components can be developed in parallel when marked [P]
- Hooks before components that use them
- Common components (Modal, Button, Select) before features that use them
- Forms before views that embed them
- Integration tasks last within each story

### Parallel Opportunities

**Phase 1 (Setup)**: T002-T003, T005-T008, T010 can all run in parallel

**Phase 2 (Foundational)**: T012-T015, T017-T018 can run in parallel

**Phase 3 (US1)**: T019-T022 can run in parallel, then T023-T025 can run in parallel

**Phase 4-7 (US2-US5)**: Each user story's [P] tasks can run in parallel within that story

**Phase 8-9 (Cross-cutting)**: Most tasks marked [P] can run in parallel

**Multi-Story Parallelism**: After Phase 2 completes, US1, US2, US3, and US4 can all be developed in parallel by different developers (US5 must wait for US1)

---

## Parallel Example: User Story 1

```bash
# Launch foundational hooks in parallel:
Task T019: "Create useTasks custom hook in src/lib/hooks/useTasks.ts"
Task T020: "Create task validation functions in src/lib/validation/taskValidation.ts"
Task T021: "Create TaskItem component in src/components/tasks/TaskItem.tsx"
Task T022: "Create SignalIndicator component in src/components/tasks/SignalIndicator.tsx"

# Then launch views in parallel:
Task T023: "Create TaskForm component in src/components/tasks/TaskForm.tsx"
Task T024: "Create TaskList component in src/components/tasks/TaskList.tsx"
Task T025: "Create DailyOverview widget in src/components/layout/DailyOverview.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only) - **RECOMMENDED START**

1. Complete Phase 1: Setup (T001-T010) - ~2-4 hours
2. Complete Phase 2: Foundational (T011-T018) - ~3-4 hours - **CRITICAL BLOCKER**
3. Complete Phase 3: User Story 1 (T019-T028) - ~6-8 hours
4. **STOP and VALIDATE**: Test daily signal task management independently
5. **MVP COMPLETE** 🎯 - System can manage 3 daily signals with enforcement
6. Deploy static export to any static host, demo to users

### Incremental Delivery (Story-by-Story)

1. Foundation (Phases 1-2) → 5-8 hours total
2. **+US1** (Phase 3) → Test independently → Deploy/Demo (**MVP!** 🎯)
3. **+US2** (Phase 4) → Test independently → Deploy/Demo (Full task management)
4. **+US3** (Phase 5) → Test independently → Deploy/Demo (Strategic goal alignment)
5. **+US4** (Phase 6) → Test independently → Deploy/Demo (Impediment tracking)
6. **+US5** (Phase 7) → Test independently → Deploy/Demo (Day transitions)
7. **+Data/PWA** (Phases 8-9) → Final production features

Each phase adds value without breaking previous functionality.

### Parallel Team Strategy (3+ Developers)

With multiple developers after Phase 2 completion:

**Sprint 1** (After Foundation):
- Developer A: User Story 1 (T019-T028) - **MVP priority**
- Developer B: User Story 2 (T029-T036) - Parallel to US1
- Developer C: User Story 3 (T037-T045) - Parallel to US1/US2

**Sprint 2**:
- Developer A: User Story 4 (T046-T055)
- Developer B: User Story 5 (T056-T061) - after US1 done
- Developer C: Data Management (T062-T066)

**Sprint 3**:
- All developers: Accessibility (T067-T073) + PWA (T074-T086) in parallel

---

## Summary

**Total Tasks**: 86
- Phase 1 (Setup): 10 tasks
- Phase 2 (Foundational): 8 tasks - **BLOCKER for all user stories**
- Phase 3 (US1 - MVP): 10 tasks - **Start here after foundation** 🎯
- Phase 4 (US2): 8 tasks
- Phase 5 (US3): 9 tasks
- Phase 6 (US4): 10 tasks
- Phase 7 (US5): 6 tasks
- Phase 8 (Data/A11y): 12 tasks
- Phase 9 (PWA/Polish): 13 tasks

**Parallel Opportunities**: 52 tasks marked [P] can run in parallel within their phase

**Independent Test Criteria**:
- **US1**: Create 3 signals, attempt 4th (rejected), view daily list ✅
- **US2**: Filter tasks by category/date/completion ✅
- **US3**: Link tasks to goals, view task counts on goals ✅
- **US4**: Link impediments to tasks, see blocked indicators ✅
- **US5**: Incomplete signals from yesterday don't block today ✅

**Suggested MVP Scope**: Phases 1-3 only (28 tasks, ~10-16 hours)
- Delivers core value: Daily 3-signal task management with enforcement
- Fully functional, testable, deployable
- Can gather user feedback before building remaining features

**Format Validation**: ✅ All 86 tasks follow checklist format (checkbox, ID, [P]/[Story] labels, file paths)