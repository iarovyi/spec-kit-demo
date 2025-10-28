# Research & Technology Decisions: Signal/Noise Time Management System

**Date**: October 28, 2025  
**Feature**: Signal/Noise Time Management System  
**Context**: Single-user, local-first, offline-capable time management web application

## Framework Selection

### Decision: Next.js 14+ (Static Export Mode)

**Rationale**:
- Static export (`output: 'export'`) produces pure HTML/CSS/JS with no server dependency
- App Router provides modern file-based routing and layout composition
- Built-in optimizations (code splitting, tree shaking, minification) aligned with performance requirements
- TypeScript support is first-class and well-documented
- Large ecosystem and mature tooling for testing and accessibility
- Automatic static optimization for client-side only apps

**Alternatives Considered**:
1. **Create React App (CRA)**: Deprecated by React team, less maintained, heavier bundle sizes
2. **Vite + React**: Excellent dev experience but requires more manual configuration for production optimization, PWA setup, and routing
3. **Vanilla HTML/CSS/JS**: Would meet simplicity principle but sacrifice developer productivity and type safety for a moderately complex state management scenario

**Best Practices for Next.js Static Export**:
- Use `'use client'` directive for all interactive components
- Configure `output: 'export'` in next.config.js
- Avoid server-side features (API routes, server components with data fetching)
- Use static image optimization or external CDN for assets
- Implement custom 404 page for client-side routing fallbacks

## State Management

### Decision: React Context API + Custom Hooks

**Rationale**:
- Sufficient for single-user, moderate complexity (3 entity types, no complex relationships)
- Zero additional dependencies (aligns with Simplicity First principle)
- Custom hooks (`useTasks`, `useGoals`, `useImpediments`) provide clean API abstraction
- LocalStorage synchronization can be encapsulated in hooks
- Testable in isolation

**Alternatives Considered**:
1. **Redux Toolkit**: Overkill for local-only state with no async operations beyond localStorage
2. **Zustand**: Lighter than Redux but still adds dependency for marginal benefit
3. **Jotai/Recoil**: Atomic state management adds complexity without clear benefit for this scale

**Best Practices**:
- Single AppContext for tasks, goals, impediments
- Separate custom hooks for each entity type to avoid bloated context
- Use `useReducer` for complex state transitions (signal limit enforcement)
- Memoize context values to prevent unnecessary re-renders
- Implement optimistic UI updates with LocalStorage sync

## LocalStorage Strategy

### Decision: Direct LocalStorage API with JSON Serialization

**Rationale**:
- Native browser API, zero dependencies
- Synchronous access suitable for <2s operation requirement
- 5-10MB capacity sufficient for stated scale (1000 tasks, 50 goals, 200 impediments)
- Simple JSON serialization for backup/restore functionality

**Alternatives Considered**:
1. **IndexedDB**: Asynchronous complexity unnecessary for data volumes; localStorage simpler
2. **localForage**: Abstraction library adds dependency without clear benefit
3. **Web SQL**: Deprecated standard, should not be used

**Best Practices**:
- Namespace keys (e.g., `signal-noise:tasks`, `signal-noise:goals`)
- Implement versioning for data migration (`signal-noise:version`)
- Validate data on read (handle corruption gracefully)
- Use TypeScript types with runtime validation (zod or custom validators)
- Implement storage quota monitoring (warn user near 5MB limit)
- Batch writes to minimize localStorage API calls
- Handle storage exceptions (QuotaExceededError, SecurityError)

## CSS Framework

### Decision: Tailwind CSS 3+

**Rationale**:
- Utility-first approach reduces custom CSS complexity
- Excellent accessibility support (focus rings, screen reader utilities)
- Purge unused styles keeps bundle small
- Design system consistency without heavy component library
- WCAG color contrast utilities built-in

**Alternatives Considered**:
1. **CSS Modules**: More manual work, harder to ensure accessibility patterns
2. **Styled Components**: Runtime CSS-in-JS adds bundle weight
3. **Bootstrap**: Heavier framework, harder to customize for signal/noise visual philosophy

**Best Practices**:
- Configure content paths for aggressive purging
- Use semantic color names in theme (not generic blue-500)
- Leverage @layer for custom utilities
- Use focus-visible for keyboard navigation indicators
- Implement dark mode support with prefers-color-scheme

## Testing Strategy

### Decision: Jest + React Testing Library (Unit/Integration), Playwright (E2E)

**Rationale**:
- Jest is Next.js recommended test runner with excellent TS support
- React Testing Library enforces accessibility-first testing patterns
- Playwright provides reliable cross-browser E2E testing
- All tools have strong Next.js community support

**Alternatives Considered**:
1. **Cypress**: Good but Playwright has better parallelization and modern API
2. **Vitest**: Fast but less mature Next.js integration than Jest
3. **Testing Library + Vitest**: Could work but Jest is better documented for Next.js

**Best Practices**:
- Test user stories as integration tests (render full feature, interact, assert)
- Use Testing Library queries by role/label (enforces accessibility)
- Mock localStorage for unit tests, use real storage for integration
- Run axe-core accessibility tests in Playwright E2E suite
- Test keyboard navigation paths explicitly
- Implement visual regression tests for critical UI states

## PWA Implementation

### Decision: next-pwa Plugin + Manual Service Worker

**Rationale**:
- next-pwa automates manifest generation and service worker setup
- Full offline support required by specification (SC-013)
- Installable PWA improves user experience for daily tool

**Alternatives Considered**:
1. **Manual PWA setup**: More control but significantly more boilerplate
2. **Workbox directly**: next-pwa wraps Workbox with Next.js-specific optimizations

**Best Practices**:
- Cache-first strategy for app shell (HTML, CSS, JS)
- Network-only for no network dependencies (N/A - fully local)
- Implement update notification when new version available
- Precache all routes during install
- Handle cache invalidation on app updates

## Accessibility Testing

### Decision: eslint-plugin-jsx-a11y + axe-core + Manual Keyboard Testing

**Rationale**:
- eslint-plugin-jsx-a11y catches issues during development
- axe-core provides automated WCAG validation in tests
- Manual testing required for keyboard navigation UX

**Best Practices**:
- Enable all jsx-a11y rules in ESLint (error level)
- Run axe in Playwright tests on every page
- Document keyboard shortcuts in app
- Test with actual screen reader (NVDA/JAWS/VoiceOver)
- Implement skip links for main content
- Ensure focus management in modals/dialogs

## Date Handling

### Decision: Native JavaScript Date + Intl.DateTimeFormat

**Rationale**:
- No need for date-fns or moment.js for simple use case
- Intl API provides localization if needed later
- Simpler codebase (Simplicity First principle)

**Alternatives Considered**:
1. **date-fns**: Lightweight but still a dependency for basic date operations
2. **Luxon/Day.js**: More features than needed

**Best Practices**:
- Store dates as ISO strings (YYYY-MM-DD) for consistency
- Use local timezone (per clarification: "local browser date/time")
- Implement date comparison utilities (isToday, isFuture, isPast)
- Handle day boundaries explicitly (00:00:00 to 23:59:59)

## Bundle Size Optimization

### Decision: Next.js Built-in Optimization + Manual Code Splitting

**Rationale**:
- Next.js automatic code splitting per route
- Dynamic imports for modals/heavy components
- Tree shaking eliminates unused code

**Best Practices**:
- Use dynamic imports for non-critical components (modals, export/import UI)
- Analyze bundle with `@next/bundle-analyzer`
- Set performance budget: <1MB initial load (per constraint)
- Lazy load routes not needed for P1 user story (goals, impediments)
- Minimize icon libraries (use SVG sprites or Heroicons tree-shaking)

## Data Validation

### Decision: Zod Schema Validation

**Rationale**:
- TypeScript-first schema validation library
- Runtime validation for LocalStorage data integrity
- Generates TypeScript types from schemas (single source of truth)
- Excellent error messages for debugging

**Alternatives Considered**:
1. **Yup**: Similar features but Zod has better TS integration
2. **Custom validation**: More code to maintain, error-prone
3. **io-ts**: More functional but steeper learning curve

**Best Practices**:
- Define schemas for Task, Goal, Impediment entities
- Validate on LocalStorage read (handle corruption)
- Validate on form submission (user input)
- Use discriminated unions for categorization (signal/noise) and severity (Low/Medium/High)
- Export types from schemas (`z.infer<typeof TaskSchema>`)

## Performance Monitoring

### Decision: Web Vitals API + Custom Performance Marks

**Rationale**:
- Native Web Vitals API for LCP, FID, CLS measurement
- Custom marks for app-specific metrics (task creation time, filter response time)
- No external analytics needed (local-only tool)

**Best Practices**:
- Log performance metrics to console in development
- Implement performance budgets in tests
- Monitor LocalStorage operation times
- Track component render times in development
- Use React Profiler for optimization

## Summary of Technical Stack

| Category | Technology | Justification |
|----------|------------|---------------|
| Framework | Next.js 14+ (static export) | Optimized static builds, modern DX, aligned with constitution |
| Language | TypeScript 5.3+ | Type safety reduces bugs, enables confident refactoring |
| State | React Context + Hooks | Simple, no dependencies, sufficient for scale |
| Storage | LocalStorage API | Native, synchronous, meets requirements |
| Styling | Tailwind CSS 3+ | Utility-first, accessibility support, small bundle |
| Testing | Jest + RTL + Playwright | Comprehensive coverage, accessibility-first |
| Validation | Zod | Runtime safety, TypeScript integration |
| PWA | next-pwa | Offline support, installability |
| Accessibility | jsx-a11y + axe-core | Automated + manual testing |

**Total Dependencies**: ~15 (framework, testing, tooling) - aligns with Simplicity First principle by avoiding unnecessary abstractions.
