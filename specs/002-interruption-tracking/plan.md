# Implementation Plan: Interruption Tracking and Distraction Analysis

**Branch**: `002-interruption-tracking` | **Date**: 2025-10-28 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/002-interruption-tracking/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Add interruption tracking feature to the existing Signal/Noise Time Management System. Users can log interruptions with source categorization and optional notes, view daily distraction metrics via a 30-day chart, analyze interruption sources to identify patterns, and review root causes for systemic improvements. The feature extends the current Next.js static PWA with a new dedicated section for interruption management, using the same localStorage-based persistence and React Context patterns as existing features.

**Technical Approach**: Extend existing Next.js static export architecture with new interruption tracking components, context provider, localStorage persistence layer, and chart visualization. Follow established patterns from tasks/goals/impediments features for consistency.

## Technical Context

**Language/Version**: TypeScript 5.3+ / Node.js 20+ LTS  
**Primary Framework**: Next.js 14+ (static export mode, client-side only) with React 19  
**State Management**: React Context API + custom hooks (localStorage integration)  
**Storage**: Browser LocalStorage API (extending existing storage layer)  
**Testing**: Jest + React Testing Library (unit), Playwright (E2E), @axe-core/playwright (accessibility)  
**Target Platform**: Modern evergreen browsers (Chrome, Firefox, Edge, Safari) with ES2020+ support  
**UI Library**: Tailwind CSS 4 (utility-first, accessibility-friendly)  
**Chart Library**: NEEDS CLARIFICATION - lightweight chart library for daily interruption visualization  
**Build Output**: Static HTML/CSS/JS (exportable, hostable on any static server)  
**Project Type**: Single-page application (SPA) extension - adding new route and components  
**Performance Goals**: <15s to log interruption, <2s chart rendering, <2s source analysis view  
**Constraints**: <1MB total bundle addition, WCAG 2.1 AA compliance, 100% offline capable, no network dependencies  
**Scale/Scope**: 5000 interruptions per user (daily logging for 2+ years with reasonable storage overhead)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### I. Simplicity First ✅ PASS
- **Extends existing patterns**: Uses established React Context, localStorage, and component patterns from tasks/goals/impediments
- **No new dependencies required**: Chart visualization can be built with existing Tailwind + React primitives (bar chart from divs)
- **Justification for chart library decision**: Research phase will evaluate if pure CSS/React implementation meets accessibility and UX requirements vs. lightweight library (<20KB)

### II. Performance By Default ✅ PASS
- **Target metrics**: 
  - Log interruption: <15s (well below 2s page load requirement - user action time)
  - Chart rendering: <2s (meets standard)
  - Source analysis: <2s (meets standard)
- **Bundle impact**: Target <50KB additional bundle (chart visualization primary addition)
- **Lazy loading**: Interruption section loaded on-demand, not in initial bundle

### III. Accessibility Standards (WCAG 2.1 AA) ⚠️ REQUIRES ATTENTION
- **Chart accessibility challenge**: Data visualization must be accessible to screen readers
- **Mitigation plan**: 
  - Provide data table alternative view for chart
  - ARIA labels for all chart elements
  - Keyboard navigation for chart interaction
  - Testing with @axe-core/playwright and manual screen reader validation

### IV. Progressive Enhancement ✅ PASS
- **Core functionality without JavaScript**: N/A - extends existing React SPA (same baseline as other features)
- **Graceful degradation**: Empty states and loading states handled consistently with existing patterns
- **No new failure points**: Uses same localStorage resilience patterns as existing features

### V. Version Control & Reproducibility ✅ PASS
- **Same build process**: No changes to build configuration
- **Existing dependency locking**: package-lock.json maintained
- **Reproducible builds**: Inherits existing Next.js static export guarantees

### Pre-Research Gate Decision: ✅ PROCEED
All gates passed with one attention item (chart accessibility) that will be addressed in design phase.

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
signal-noise-manager/
├── src/
│   ├── app/
│   │   ├── interruptions/          # NEW: Interruption tracking page
│   │   │   └── page.tsx
│   │   ├── tasks/
│   │   ├── goals/
│   │   └── impediments/
│   ├── components/
│   │   ├── interruptions/          # NEW: Interruption components
│   │   │   ├── InterruptionForm.tsx
│   │   │   ├── InterruptionItem.tsx
│   │   │   ├── InterruptionList.tsx
│   │   │   ├── InterruptionChart.tsx
│   │   │   └── InterruptionAnalytics.tsx
│   │   ├── layout/
│   │   │   ├── Navigation.tsx      # MODIFIED: Add interruptions link
│   │   │   └── DailyOverview.tsx   # MODIFIED: Add interruption count
│   │   ├── tasks/
│   │   ├── goals/
│   │   └── impediments/
│   ├── contexts/
│   │   ├── InterruptionContext.tsx # NEW: Interruption state management
│   │   ├── AppContext.tsx
│   │   └── ToastContext.tsx
│   ├── lib/
│   │   ├── hooks/
│   │   │   ├── useInterruptions.ts # NEW: Interruption data hooks
│   │   │   ├── useTasks.ts
│   │   │   ├── useGoals.ts
│   │   │   └── useImpediments.ts
│   │   ├── models/
│   │   │   └── schemas.ts          # MODIFIED: Add interruption schema
│   │   ├── storage/
│   │   │   └── localStorage.ts     # MODIFIED: Add interruption storage
│   │   ├── utils/
│   │   │   ├── chartUtils.ts       # NEW: Chart data aggregation
│   │   │   ├── dateUtils.ts
│   │   │   └── signalLimit.ts
│   │   └── validation/
│   │       └── interruptionValidation.ts # NEW: Interruption validation
│   └── types/
│       └── index.ts                # MODIFIED: Add interruption types
└── tests/
    ├── unit/
    │   ├── components/
    │   │   └── interruptions/      # NEW: Component tests
    │   ├── hooks/
    │   │   └── useInterruptions.test.ts # NEW: Hook tests
    │   └── utils/
    │       └── chartUtils.test.ts  # NEW: Chart utility tests
    ├── integration/
    │   └── interruptions/          # NEW: Integration tests
    │       ├── logging.test.tsx
    │       ├── analytics.test.tsx
    │       └── persistence.test.tsx
    └── e2e/
        └── interruptions/          # NEW: E2E tests
            ├── log-interruption.spec.ts
            ├── view-chart.spec.ts
            └── analyze-sources.spec.ts
```

**Structure Decision**: Extends existing Next.js SPA structure following established patterns. New interruption feature follows same organization as tasks/goals/impediments with dedicated app route, component directory, context provider, hooks, and comprehensive test coverage at all levels.

---

## Post-Design Constitution Check

*Re-evaluation after Phase 1 design completion*

### I. Simplicity First ✅ PASS
- **Final decision**: Pure CSS + React chart implementation (no external library)
- **Zero new dependencies**: Confirmed - no chart library needed
- **Pattern consistency**: All components follow established task/goal/impediment patterns
- **Verdict**: Maintains simplicity principle with full control over implementation

### II. Performance By Default ✅ PASS
- **Bundle impact**: ~30KB estimated (well under 50KB target)
  - New components: ~15KB
  - Chart utilities: ~5KB
  - Context provider: ~10KB
- **Performance validation**: All aggregation functions O(n) complexity suitable for 5000 records
- **Lazy loading confirmed**: Interruption route split into separate chunk
- **Verdict**: Meets all performance standards

### III. Accessibility Standards (WCAG 2.1 AA) ✅ PASS
- **Chart accessibility solution implemented**:
  - Screen reader table alternative (sr-only class)
  - ARIA labels on all interactive elements
  - Keyboard navigation via focusable buttons
  - Color contrast validated in design
- **Testing strategy**: @axe-core/playwright + manual screen reader testing
- **Verdict**: Accessibility requirements fully addressed in design

### IV. Progressive Enhancement ✅ PASS
- **No changes to progressive enhancement posture**: Feature has same JavaScript dependency as existing SPA
- **Graceful degradation**: Empty states for zero interruptions, loading states for async operations
- **Verdict**: Consistent with existing feature set

### V. Version Control & Reproducibility ✅ PASS
- **No build changes**: Uses existing Next.js static export
- **No new dependencies**: package.json unchanged
- **Reproducible**: All design artifacts documented in specs/
- **Verdict**: Full reproducibility maintained

### Final Gate Decision: ✅ APPROVED FOR IMPLEMENTATION
All constitution principles satisfied. Design is ready for Phase 2 (task breakdown) and implementation.

**Key Achievements**:
- Zero new dependencies (chart built in-house)
- Accessibility-first design with table alternative
- Performance validated for target scale
- Pattern consistency with existing features
- Full offline capability maintained

---

*Phase 0 research begins below*
