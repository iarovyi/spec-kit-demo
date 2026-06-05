# Implementation Plan: Signal Noise Planner

**Branch**: `demo2/4_before_plan` | **Date**: 2026-06-05 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-signal-noise-planner/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/plan-template.md` for the execution workflow.

## Summary

 Build a personal static website for daily time management where work is categorized as signal or noise, each day allows at most three active signal tasks, and goals plus impediments provide planning context. Use Next.js with static export and client-side same-device storage so the experience can be hosted as static assets while preserving private local data in the user's browser profile.

## Technical Context

**Language/Version**: TypeScript 5.x with React 19-compatible Next.js 15 App Router

**Primary Dependencies**: Next.js, React, React DOM; optional dev-only Playwright for responsive and keyboard validation

**Storage**: Browser `localStorage` under one versioned application key, with in-memory fallback when storage is unavailable

**Testing**: TypeScript checks, production build/static export validation, Playwright end-to-end checks for task limits, navigation, keyboard access, and responsive viewports

**Target Platform**: Static website served from `out/` and usable in modern evergreen browsers at 360px+ viewport width

**Project Type**: Static-first frontend website with client-side interactivity and no runtime backend

**Performance Goals**: Initial authored scripts, styles, and required media under 200KB before compression; no third-party embeds; today's active signals identifiable within 5 seconds

**Constraints**: No accounts, sharing, cross-device sync, private APIs, required images, analytics, or external embeds; WCAG 2.2 AA semantic, keyboard, contrast, focus, form-label, and non-color-indicator expectations

**Scale/Scope**: Single-person local planning data for tasks, goals, and impediments; four primary experiences: Today, Signals, Goals, Impediments

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

 Static-first delivery: PASS. Next.js will produce static output; all task, goal, and impediment data remains in browser storage with no runtime server, private API, or database.
 Accessible responsive experience: PASS. The plan requires semantic page structure, keyboard-operable CRUD controls, focus/error states, WCAG 2.2 AA contrast, non-color signal/noise indicators, and responsive validation from 360px upward.
 Content and SEO integrity: PASS. Primary navigation labels and matching page titles are Today, Signals, Goals, and Impediments; each route needs concise metadata describing its purpose.
 Performance and asset discipline: PASS. Initial authored scripts, styles, and required media must remain under 200KB before compression; no required third-party embeds or unbounded media are planned.
 Progressive enhancement and maintainability: PASS. Core navigation and empty-state content render as static HTML, while client-side state enhances editing and persistence; source and static export output remain separate.

**Post-Design Recheck**: PASS. `research.md`, `data-model.md`, `contracts/ui-contract.md`, and `quickstart.md` preserve the static-export architecture, same-device storage boundary, accessibility baseline, metadata requirements, and performance budget.

## Project Structure

### Documentation (this feature)

```text
specs/001-signal-noise-planner/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
app/
├── layout.tsx
├── page.tsx                 # Today
├── signals/page.tsx
├── goals/page.tsx
├── impediments/page.tsx
└── globals.css

components/
├── PlannerShell.tsx
├── TaskForm.tsx
├── TaskList.tsx
├── GoalList.tsx
├── ImpedimentList.tsx
└── StorageNotice.tsx

lib/
├── plannerStore.ts
├── plannerTypes.ts
├── signalLimit.ts
└── date.ts

public/
└── favicon and optional static assets copied as-is

tests/
├── e2e/planner.spec.ts
└── unit/signalLimit.test.ts

next.config.ts
package.json
tsconfig.json
playwright.config.ts
```

**Structure Decision**: Use a single Next.js App Router static site at the repository root. Planner-specific domain rules live in `lib/`, reusable UI in `components/`, route metadata and page shells in `app/`, and generated static output in `out/` only during build/export.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No constitution violations identified.
