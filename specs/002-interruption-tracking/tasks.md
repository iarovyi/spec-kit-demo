# Tasks: Interruption Tracking and Distraction Analysis

**Feature**: 002-interruption-tracking  
**Input**: Design documents from `/specs/002-interruption-tracking/`  
**Prerequisites**: ✅ plan.md, ✅ spec.md, ✅ research.md, ✅ data-model.md, ✅ contracts/

**Tests**: Test tasks are NOT included in this breakdown as the feature specification does not explicitly request TDD approach. Tests will be written alongside implementation per quickstart.md guidance.

**Organization**: Tasks are grouped by user story (P1-P4 from spec.md) to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- All file paths are relative to `signal-noise-manager/` directory

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Add interruption types and validation schemas to existing codebase foundation

- [ ] T001 [P] Add InterruptionSource enum to `src/types/index.ts` (values: phone_call, email, meeting, colleague, notification, personal, other)
- [ ] T002 [P] Add Interruption interface to `src/types/index.ts` (fields: id, timestamp, source, notes, createdAt, updatedAt)
- [ ] T003 [P] Add DailyData interface to `src/types/index.ts` (fields: date string, count number)
- [ ] T004 [P] Add SourceAnalysis interface to `src/types/index.ts` (fields: source, count, percentage optional)
- [ ] T005 [P] Add InterruptionSourceSchema to `src/lib/models/schemas.ts` using Zod enum
- [ ] T006 [P] Add InterruptionSchema to `src/lib/models/schemas.ts` with validation (timestamp not future, updatedAt >= createdAt)
- [ ] T007 [P] Add CreateInterruptionInputSchema to `src/lib/models/schemas.ts` (source required, notes optional max 1000, timestamp optional)
- [ ] T008 [P] Add UpdateInterruptionInputSchema to `src/lib/models/schemas.ts` (all fields optional, at least one required)
- [ ] T009 [P] Add INTERRUPTION_SOURCE_LABELS constant to `src/types/index.ts` mapping enum values to display labels

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core utilities and storage that ALL user stories depend on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T010 Create `src/lib/utils/chartUtils.ts` with aggregateByDay function (takes interruptions array and days number, returns DailyData array)
- [ ] T011 Add aggregateBySource function to `src/lib/utils/chartUtils.ts` (takes interruptions array, returns SourceAnalysis array sorted by count descending)
- [ ] T012 Add loadInterruptions function to `src/lib/storage/localStorage.ts` (key: 'signalNoise:interruptions', returns Interruption array or empty array)
- [ ] T013 Add saveInterruptions function to `src/lib/storage/localStorage.ts` (takes interruptions array, saves to localStorage with error handling)
- [ ] T014 Add clearInterruptions function to `src/lib/storage/localStorage.ts` (removes 'signalNoise:interruptions' key)

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Log Interruption Events (Priority: P1) 🎯 MVP

**Goal**: Users can quickly log interruptions with source and optional notes, see them in a list

**Independent Test**: Log a new interruption with source "Phone Call" and notes "Client emergency", verify it appears in the interruption list with correct timestamp and visual confirmation

### Implementation for User Story 1

- [ ] T015 Create `src/contexts/InterruptionContext.tsx` with InterruptionProvider component and useInterruptions hook
- [ ] T016 Add state management to InterruptionContext (interruptions array, isLoading, error)
- [ ] T017 Add useEffect to InterruptionContext to load interruptions from localStorage on mount
- [ ] T018 Implement createInterruption function in InterruptionContext (validate input, generate UUID, set timestamps, append to array, save to localStorage)
- [ ] T019 Implement updateInterruption function in InterruptionContext (find by id, merge updates, update updatedAt, save to localStorage)
- [ ] T020 Implement deleteInterruption function in InterruptionContext (filter out by id, save to localStorage)
- [ ] T021 Implement getInterruptionById function in InterruptionContext (find in array by id)
- [ ] T022 Add InterruptionProvider to `src/app/layout.tsx` wrapping children (after ToastProvider)
- [ ] T023 [P] [US1] Create `src/lib/hooks/useInterruptions.ts` re-exporting useInterruptions from context
- [ ] T024 [P] [US1] Create `src/components/interruptions/InterruptionForm.tsx` with form state (source dropdown, notes textarea)
- [ ] T025 [US1] Add form submission handler to InterruptionForm calling createInterruption with loading state
- [ ] T026 [US1] Add success/error toast notifications to InterruptionForm using ToastContext
- [ ] T027 [US1] Add form validation and disabled state to InterruptionForm (source required, notes max 1000 chars)
- [ ] T028 [P] [US1] Create `src/components/interruptions/InterruptionItem.tsx` displaying timestamp, source label, notes with edit/delete buttons
- [ ] T029 [US1] Add formatTimestamp utility to InterruptionItem using Intl.DateTimeFormat for local timezone display
- [ ] T030 [US1] Add inline edit mode to InterruptionItem (edit button toggles edit form, update button calls updateInterruption)
- [ ] T031 [US1] Add delete confirmation to InterruptionItem (confirm dialog before calling deleteInterruption)
- [ ] T032 [P] [US1] Create `src/components/interruptions/InterruptionList.tsx` rendering InterruptionItem components in reverse chronological order
- [ ] T033 [US1] Add empty state to InterruptionList when no interruptions exist (friendly message encouraging first log)
- [ ] T034 [US1] Add loading state to InterruptionList while data loads
- [ ] T035 [P] [US1] Create `src/app/interruptions/page.tsx` with main layout (heading, sections with aria-labels)
- [ ] T036 [US1] Add InterruptionForm to interruptions page in "Log New Interruption" section
- [ ] T037 [US1] Add InterruptionList to interruptions page in "Recent Interruptions" section
- [ ] T038 [US1] Add "Interruptions" link to `src/components/layout/Navigation.tsx` (href="/interruptions")
- [ ] T039 [US1] Add today's interruption count to `src/components/layout/DailyOverview.tsx` using useInterruptions hook and date filtering

**Checkpoint**: User Story 1 MVP complete - users can log, view, edit, and delete interruptions

---

## Phase 4: User Story 2 - View Daily Distraction Metrics (Priority: P2)

**Goal**: Users can view a 30-day bar chart showing interruption counts per day and click days to see details

**Independent Test**: Pre-populate 10 interruptions across 5 different days, verify chart displays all days with correct heights, click a bar and verify it shows interruptions for that day

### Implementation for User Story 2

- [ ] T040 [P] [US2] Create `src/lib/hooks/useInterruptionChart.ts` hook with useMemo for dailyData using aggregateByDay
- [ ] T041 [US2] Add selectedDate state to useInterruptionChart with selectDate and clearSelection functions
- [ ] T042 [US2] Add computed values to useInterruptionChart (maxCount, minCount, totalCount, averageCount from dailyData)
- [ ] T043 [US2] Add selectedDateInterruptions computed value to useInterruptionChart filtering interruptions by selected date
- [ ] T044 [P] [US2] Create `src/components/interruptions/InterruptionChart.tsx` using useInterruptionChart hook
- [ ] T045 [US2] Implement bar chart visualization in InterruptionChart using flexbox layout with Tailwind classes
- [ ] T046 [US2] Add button bars to InterruptionChart with dynamic height based on count/maxCount percentage
- [ ] T047 [US2] Add click handlers to chart bars calling selectDate with day's date
- [ ] T048 [US2] Add ARIA labels to chart container (role="img", descriptive aria-label) and each bar button
- [ ] T049 [US2] Add screen reader accessible data table to InterruptionChart with sr-only class (table with caption, headers, all daily data rows)
- [ ] T050 [US2] Add keyboard navigation support to chart bars (focus styles, Enter key handling)
- [ ] T051 [US2] Add hover styles and focus indicators to chart bars meeting WCAG 2.1 AA contrast requirements
- [ ] T052 [US2] Add date labels below chart bars using short date format
- [ ] T053 [US2] Add visual indicator for selected date bar (different color/border)
- [ ] T054 [US2] Add InterruptionList below chart showing selectedDateInterruptions when date selected
- [ ] T055 [US2] Add "Clear Selection" button when date is selected
- [ ] T056 [US2] Add InterruptionChart to interruptions page in "Daily Distraction Metrics" section

**Checkpoint**: User Story 2 complete - users can visualize 30-day patterns and drill into specific days

---

## Phase 5: User Story 3 - Analyze Interruption Sources (Priority: P3)

**Goal**: Users can see breakdown of interruptions by source type ranked by frequency with percentages

**Independent Test**: Create 20 interruptions with mixed sources (5 email, 8 notification, 3 phone, 4 colleague), verify analytics shows correct counts and percentages sorted by frequency

### Implementation for User Story 3

- [ ] T057 [P] [US3] Create `src/lib/hooks/useInterruptionAnalytics.ts` hook with useMemo for sourceData using aggregateBySource
- [ ] T058 [US3] Add selectedSource state to useInterruptionAnalytics with selectSource function
- [ ] T059 [US3] Add filteredInterruptions computed value to useInterruptionAnalytics filtering by selected source
- [ ] T060 [US3] Add computed stats to useInterruptionAnalytics (totalInterruptions, uniqueSources, averagePerSource, topSource)
- [ ] T061 [P] [US3] Create `src/components/interruptions/InterruptionAnalytics.tsx` using useInterruptionAnalytics hook
- [ ] T062 [US3] Add summary stats display to InterruptionAnalytics (total interruptions, top source with count)
- [ ] T063 [US3] Add source breakdown list to InterruptionAnalytics showing each source with count and percentage
- [ ] T064 [US3] Style source items as clickable cards/buttons with hover states
- [ ] T065 [US3] Add click handlers to source items calling selectSource
- [ ] T066 [US3] Add visual indicator for selected source (highlight/border)
- [ ] T067 [US3] Add InterruptionList below source breakdown showing filteredInterruptions when source selected
- [ ] T068 [US3] Add "Clear Filter" button when source is selected
- [ ] T069 [US3] Add percentage bar visualization to source items (colored div with width based on percentage)
- [ ] T070 [US3] Add ARIA labels to source items for screen reader accessibility
- [ ] T071 [US3] Add InterruptionAnalytics to interruptions page in "Source Analysis" section

**Checkpoint**: User Story 3 complete - users can identify and analyze their top distraction sources

---

## Phase 6: User Story 4 - Review Root Cause Patterns (Priority: P4)

**Goal**: Users can filter and search through interruption notes to identify recurring themes and root causes

**Independent Test**: Create 10 interruptions with notes containing common themes ("unclear requirements" appears 3 times, "missing docs" appears 2 times), verify search/filter finds all matching interruptions

### Implementation for User Story 4

- [ ] T072 [US4] Add searchQuery state to InterruptionList component
- [ ] T073 [US4] Add search input field above InterruptionList with controlled value
- [ ] T074 [US4] Implement search filtering logic in InterruptionList (filter interruptions where notes or source label includes search query, case-insensitive)
- [ ] T075 [US4] Add "X results found" message showing filtered count
- [ ] T076 [US4] Add "Clear search" button when search query is active
- [ ] T077 [US4] Add debounced search to avoid filtering on every keystroke (300ms delay)
- [ ] T078 [US4] Add highlight matching text in notes when search is active (wrap matches in <mark> tag)
- [ ] T079 [US4] Enhance InterruptionItem to show full notes in expanded view (initially truncated with "Show more" button)
- [ ] T080 [US4] Add keyboard shortcuts to search input (Escape to clear, Cmd/Ctrl+F to focus)

**Checkpoint**: User Story 4 complete - users can search and analyze notes for root cause patterns

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Final touches, error handling, performance, and accessibility validation

- [ ] T081 [P] Add backdating feature to InterruptionForm (toggle for manual timestamp, date-time picker input)
- [ ] T082 [P] Add validation to backdating preventing future dates
- [ ] T083 [P] Add export functionality to interruptions page (button that calls exportData, downloads JSON file)
- [ ] T084 [P] Add import functionality to interruptions page (file input, parse JSON, call importData with validation)
- [ ] T085 [P] Add "Clear All Data" functionality with confirmation dialog (button in settings/menu)
- [ ] T086 Add error boundary to interruptions page catching and displaying errors gracefully
- [ ] T087 Add loading skeletons to InterruptionList and InterruptionChart for better perceived performance
- [ ] T088 Optimize InterruptionChart re-renders using React.memo on bar components
- [ ] T089 Add error handling for localStorage quota exceeded (show user-friendly message, suggest export/clear)
- [ ] T090 Validate color contrast for all interruption components meets WCAG 2.1 AA (use contrast checker tool)
- [ ] T091 Add focus trap to edit mode in InterruptionItem (Escape to cancel, focus management)
- [ ] T092 Add keyboard shortcuts documentation to interruptions page (help icon with modal showing shortcuts)
- [ ] T093 Test all interruption features with screen reader (NVDA or JAWS) and fix any issues
- [ ] T094 Run Playwright accessibility tests with @axe-core/playwright on all interruption pages
- [ ] T095 Test with 5000 mock interruptions and verify performance targets met (<2s chart render, <2s analytics)
- [ ] T096 Add responsive design for mobile devices (stack chart/analytics vertically, touch-friendly buttons)
- [ ] T097 Add visual polish (shadows, spacing, consistent styling with existing tasks/goals/impediments)
- [ ] T098 Update main README.md with interruption tracking feature documentation
- [ ] T099 Add JSDoc comments to all public functions in interruption modules
- [ ] T100 Final review and testing of all user stories end-to-end

---

## Implementation Strategy

### MVP Scope (Recommended First Deliverable)
Implement **Phase 3 (User Story 1) ONLY** for fastest time to value:
- Core logging functionality
- View interruption list
- Edit and delete interruptions
- Navigation integration

This delivers immediate value and validates the feature before investing in analytics.

### Incremental Delivery Plan
1. **Week 1**: Phase 1-3 (Setup + Foundation + US1) → MVP ready
2. **Week 2**: Phase 4 (US2) → Add visualization
3. **Week 3**: Phase 5 (US3) → Add analytics  
4. **Week 4**: Phase 6-7 (US4 + Polish) → Complete feature

### Parallel Execution Opportunities

**During Phase 1 (Setup)**: All tasks T001-T009 can run in parallel (different type definitions)

**During Phase 2 (Foundation)**: Tasks T010-T011 parallel with T012-T014 (chart utils independent from storage)

**During Phase 3 (US1)**:
- Group A (parallel): T015-T022 (context and provider setup)
- Group B (parallel): T024, T027, T028, T032, T035 (component scaffolds)
- Then: T025-T026, T029-T031, T033-T034, T036-T039 (integrations, sequential)

**During Phase 4 (US2)**:
- Group A (parallel): T040-T043 (hook), T044 (component shell)
- Group B (sequential): T045-T056 (chart implementation and integration)

**During Phase 5 (US3)**:
- Group A (parallel): T057-T060 (hook), T061 (component shell)
- Group B (sequential): T062-T071 (analytics implementation)

**During Phase 6 (US4)**:
- Sequential due to modifications to existing InterruptionList

**During Phase 7 (Polish)**:
- Group A (parallel): T081-T085 (feature additions)
- Group B (parallel): T090-T094 (validation tasks)
- Group C (sequential): T086-T089, T095-T100 (integration and final testing)

---

## Dependencies Between User Stories

```
Phase 1 (Setup)
    ↓
Phase 2 (Foundation)
    ↓
    ├──→ Phase 3 (US1: Log Events) ──→ Required by all other stories
    │        ↓
    │        ├──→ Phase 4 (US2: Chart) ──→ Independent once US1 complete
    │        │        
    │        ├──→ Phase 5 (US3: Analytics) ──→ Independent once US1 complete
    │        │
    │        └──→ Phase 6 (US4: Search) ──→ Modifies US1 components
    │
    └──→ Phase 7 (Polish) ──→ Applies to all stories
```

**Key Insights**:
- US1 is the critical path - all other stories depend on it
- US2 and US3 can be implemented in parallel after US1
- US4 modifies US1 components, so coordinate to avoid conflicts
- Polish phase should wait until at least US1-US3 are complete

---

## Validation Checklist

Before marking feature complete, verify:

- [ ] All 4 user stories independently testable and working
- [ ] All functional requirements (FR-001 through FR-015) implemented
- [ ] All success criteria (SC-001 through SC-007) met and measured
- [ ] Edge cases from spec.md handled gracefully
- [ ] WCAG 2.1 AA compliance validated with automated and manual tests
- [ ] Performance targets met: <15s log, <2s chart, <2s analytics
- [ ] Bundle size <50KB additional (measure with Next.js analyzer)
- [ ] localStorage persistence working across sessions
- [ ] All components responsive on mobile devices
- [ ] Screen reader accessibility tested and working
- [ ] Documentation complete (README, JSDoc comments)

---

## Task Summary

**Total Tasks**: 100  
**By Phase**:
- Phase 1 (Setup): 9 tasks
- Phase 2 (Foundation): 5 tasks  
- Phase 3 (US1 - Log Events): 25 tasks
- Phase 4 (US2 - Chart): 17 tasks
- Phase 5 (US3 - Analytics): 15 tasks
- Phase 6 (US4 - Search): 9 tasks
- Phase 7 (Polish): 20 tasks

**Parallel Opportunities**: 41 tasks marked [P] can run in parallel with others in same phase

**Estimated Timeline**: 4 weeks full-time (160 hours) for complete feature, 1 week for MVP (User Story 1 only)
