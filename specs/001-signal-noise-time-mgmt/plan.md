# Implementation Plan: Signal/Noise Time Management System

**Branch**: `001-signal-noise-time-mgmt` | **Date**: October 28, 2025 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-signal-noise-time-mgmt/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Build a single-user, local-first time management web application using Steve Jobs' signal/noise philosophy. The system enforces a daily limit of 3 "signal" tasks (critical work) while allowing unlimited "noise" tasks (routine work). Key features include task management with signal/noise categorization, goals tracking, impediments management with severity levels, and full offline capability. The application uses browser local storage for persistence with JSON export/import for backup, requires no authentication, and must meet WCAG 2.1 Level AA accessibility standards.

**Technical Approach**: Next.js static export (SSG) for a fully client-side Progressive Web App with no backend dependencies. All state management and persistence handled via browser local storage APIs.

## Technical Context

**Language/Version**: TypeScript 5.3+ / Node.js 20+ LTS  
**Primary Framework**: Next.js 14+ (static export mode, client-side only)  
**State Management**: React Context API + custom hooks (localStorage integration)  
**Storage**: Browser LocalStorage API (5-10MB capacity)  
**Testing**: Jest + React Testing Library (unit), Playwright (E2E)  
**Target Platform**: Modern evergreen browsers (Chrome, Firefox, Edge, Safari) with ES2020+ support  
**UI Library**: Tailwind CSS 3+ (utility-first, accessibility-friendly)  
**Build Output**: Static HTML/CSS/JS (exportable, hostable on any static server)  
**Project Type**: Single-page application (SPA) with client-side routing  
**Performance Goals**: <3s initial load, <2s filtering/viewing operations, <5s data export  
**Constraints**: <1MB initial bundle, WCAG 2.1 AA compliance, 100% offline capable, no network dependencies  
**Scale/Scope**: 1000 tasks, 50 goals, 200 impediments per user (local storage limits)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### I. Simplicity First ✅ PASS
- **Assessment**: Next.js static export mode eliminates server complexity. Client-side only, no API routes, no SSR complexity. LocalStorage for persistence is straightforward. Minimal dependencies (React, Next.js, Tailwind).
- **Justification**: The simplest viable approach for a local-first SPA with no backend needs.

### II. Performance By Default ✅ PASS
- **Assessment**: Static export generates optimized HTML/CSS/JS. Next.js handles code splitting, minification, and asset optimization automatically. Target <3s load aligns with <2s constitutional requirement. LocalStorage operations are synchronous and fast.
- **Commitment**: Will implement lazy loading for non-critical views, image optimization for any assets, and bundle size monitoring.

### III. Accessibility Standards (WCAG 2.1 AA) ✅ PASS
- **Assessment**: Specification explicitly requires WCAG 2.1 Level AA compliance (FR-042 through FR-045). Using semantic HTML, keyboard navigation, ARIA labels, focus indicators, and contrast requirements.
- **Commitment**: Will use accessibility-first component design, automated testing with axe-core, and keyboard navigation testing in all user stories.

### IV. Progressive Enhancement ✅ PASS WITH CAVEAT
- **Assessment**: Core functionality requires JavaScript (React-based SPA, LocalStorage access). However, this is appropriate for a tool that fundamentally requires client-side state management and persistence.
- **Justification**: The feature specification explicitly requires local storage and rich interactivity. A no-JS fallback would not provide meaningful value (no content to "read"). The tool is inherently an application, not content.

### V. Version Control & Reproducibility ✅ PASS
- **Assessment**: All source in Git. Next.js builds are deterministic. Dependencies locked via package-lock.json. Static export output is reproducible from same source.
- **Commitment**: Will maintain locked dependencies, version all configuration, and document build process in quickstart.md.

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
src/
├── app/                          # Next.js 14 app directory
│   ├── layout.tsx               # Root layout with PWA manifest
│   ├── page.tsx                 # Home/Dashboard page (daily signals view)
│   ├── tasks/
│   │   └── page.tsx            # All tasks view with filters
│   ├── goals/
│   │   └── page.tsx            # Goals management
│   ├── impediments/
│   │   └── page.tsx            # Impediments tracking
│   └── globals.css             # Tailwind imports
├── components/
│   ├── tasks/
│   │   ├── TaskList.tsx        # Task list with filtering
│   │   ├── TaskItem.tsx        # Individual task display
│   │   ├── TaskForm.tsx        # Create/edit task form
│   │   └── SignalIndicator.tsx # Visual signal/noise indicator
│   ├── goals/
│   │   ├── GoalList.tsx
│   │   ├── GoalItem.tsx
│   │   └── GoalForm.tsx
│   ├── impediments/
│   │   ├── ImpedimentList.tsx
│   │   ├── ImpedimentItem.tsx
│   │   └── ImpedimentForm.tsx
│   ├── common/
│   │   ├── Modal.tsx           # Accessible modal component
│   │   ├── Button.tsx          # Accessible button component
│   │   └── Select.tsx          # Accessible select component
│   └── layout/
│       ├── Navigation.tsx      # Main navigation
│       └── DailyOverview.tsx   # Dashboard summary widget
├── lib/
│   ├── storage/
│   │   ├── localStorage.ts     # LocalStorage wrapper with type safety
│   │   ├── export.ts           # JSON export functionality
│   │   └── import.ts           # JSON import functionality
│   ├── models/
│   │   ├── Task.ts             # Task type definitions and validation
│   │   ├── Goal.ts             # Goal type definitions
│   │   └── Impediment.ts       # Impediment type definitions
│   ├── hooks/
│   │   ├── useTasks.ts         # Task management hook
│   │   ├── useGoals.ts         # Goals management hook
│   │   ├── useImpediments.ts   # Impediments management hook
│   │   └── useLocalStorage.ts  # Generic localStorage hook
│   ├── validation/
│   │   ├── taskValidation.ts   # Task validation rules (FR-001, FR-004)
│   │   ├── goalValidation.ts   # Goal validation rules
│   │   └── impedimentValidation.ts # Impediment validation
│   └── utils/
│       ├── dateUtils.ts        # Date formatting, day boundaries
│       └── signalLimit.ts      # 3-signal-per-day enforcement logic
├── contexts/
│   └── AppContext.tsx          # Global state (tasks, goals, impediments)
└── types/
    └── index.ts                # Shared TypeScript types

tests/
├── unit/
│   ├── lib/
│   │   ├── storage.test.ts
│   │   ├── validation.test.ts
│   │   └── signalLimit.test.ts
│   └── components/
│       ├── TaskForm.test.tsx
│       └── TaskList.test.tsx
├── integration/
│   ├── taskManagement.test.tsx  # P1 user story tests
│   ├── goals.test.tsx           # P3 user story tests
│   └── impediments.test.tsx     # P4 user story tests
└── e2e/
    ├── dailySignals.spec.ts     # P1 acceptance scenarios
    ├── categorization.spec.ts   # P2 acceptance scenarios
    └── accessibility.spec.ts    # WCAG 2.1 AA compliance tests

public/
├── manifest.json               # PWA manifest
├── sw.js                       # Service worker for offline
└── icons/                      # PWA icons (various sizes)

next.config.js                  # Next.js configuration (output: 'export')
tailwind.config.js              # Tailwind configuration with accessibility
tsconfig.json                   # TypeScript configuration
package.json                    # Dependencies and scripts
.eslintrc.json                  # Linting rules (including jsx-a11y)
```

**Structure Decision**: Chose Next.js App Router structure for modern routing and layouts. Organized by feature domain (tasks, goals, impediments) with shared components in common. Storage layer abstracted in `lib/storage` for testability. Custom hooks provide clean data access patterns. All state management centralized in React Context to avoid prop drilling while maintaining simplicity (no Redux complexity).

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

**Status**: No violations. All constitutional principles satisfied.

The implementation approach maintains simplicity through:
- Single-page application architecture (no microservices, no complex backend)
- Minimal dependencies (React, Next.js, Tailwind, Zod - all standard, well-maintained)
- Direct LocalStorage usage (no ORM, no database abstraction layers)
- Client-side only (no server infrastructure, no API layer)
- Static export deployment (no containerization, no orchestration)
