# Feature Specification: Signal Noise Planner

**Feature Branch**: `001-signal-noise-planner`

**Created**: 2026-06-05

**Status**: Draft

**Input**: User description: "I want to build a website for my personal time management that follows ideas of Steve Jobs time management. All work can be categorized as noice or signal. Everyday there should be no more then 3 tasks of type signal because it represent most critical work that I should focus on. All other work is categorized as noise. Website should allow to manage work, categorize it, view signals. I should also be able to manage a list of impediments and goals."

## Clarifications

### Session 2026-06-05

- Q: How should personal planning data persist and what privacy boundary applies? → A: Same-device private storage only.
- Q: What primary navigation and static content metadata must be specified? → A: Today, Signals, Goals, Impediments.
- Q: How should goals and impediments relate to daily tasks? → A: Context only, no required linking.
- Q: What responsive and accessibility baseline should acceptance tests enforce? → A: WCAG 2.2 AA, 360px+.
- Q: What performance and dependency constraints should guide the static website? → A: No embeds; 200KB initial assets.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Plan Daily Signals (Priority: P1)

As a person managing personal work, I want to create tasks for a day and identify up to three signal tasks so I can focus on the most critical work without overcrowding my attention.

**Why this priority**: The core value of the product is enforcing a small, intentional set of daily priorities.

**Independent Test**: Can be fully tested by creating several tasks for the same day, marking three as signal, attempting to mark a fourth as signal, and confirming the daily focus remains limited to three signal tasks.

**Acceptance Scenarios**:

1. **Given** a day with fewer than three signal tasks, **When** the user marks a task as signal, **Then** the task appears in that day's signal list.
2. **Given** a day already has three signal tasks, **When** the user attempts to mark another task as signal for that day, **Then** the system prevents the change and explains that the daily signal limit has been reached.
3. **Given** a task is marked as signal, **When** the user changes it to noise, **Then** the task is removed from the signal list and the day can accept another signal task.

---

### User Story 2 - Manage Noise Work (Priority: P2)

As a person with many lower-priority obligations, I want all non-signal work to be captured as noise so it remains visible without competing with my critical work.

**Why this priority**: Capturing noise prevents forgotten obligations while keeping the primary focus list small.

**Independent Test**: Can be fully tested by creating, editing, completing, and deleting noise tasks without affecting the signal list except when category changes are made.

**Acceptance Scenarios**:

1. **Given** the user creates a task without choosing signal, **When** the task is saved, **Then** it is categorized as noise by default.
2. **Given** existing noise tasks, **When** the user views the work list for a day, **Then** signal tasks are visually and structurally separated from noise tasks.
3. **Given** a noise task is no longer relevant, **When** the user deletes or completes it, **Then** it no longer appears as active work.

---

### User Story 3 - Track Goals and Impediments (Priority: P3)

As a person reflecting on priorities, I want to maintain goals and impediments so I can connect daily signals to broader outcomes and notice blockers that reduce progress.

**Why this priority**: Goals and impediments provide context for choosing signal work, but the daily signal workflow remains useful without them.

**Independent Test**: Can be fully tested by adding, editing, viewing, resolving, and deleting goals and impediments separately from task management.

**Acceptance Scenarios**:

1. **Given** the user has a goal, **When** they view the goals list, **Then** the goal is visible with its current status.
2. **Given** the user has an impediment, **When** they mark it resolved, **Then** it no longer appears in the active impediments list but remains distinguishable from active blockers.
3. **Given** the user is choosing daily signal tasks, **When** goals and impediments exist, **Then** the user can review them while deciding what deserves signal status.

### Edge Cases

- A day with no tasks shows an empty state that invites the user to add work.
- A day with no signal tasks shows that no critical work has been selected yet.
- A task moved from one day to another follows the signal limit for the destination day.
- A completed task remains categorized as signal or noise for review but does not appear as active work.
- Duplicate task, goal, or impediment names are allowed when dates or context make them distinct.
- Very long task, goal, or impediment text remains readable without breaking mobile or desktop layouts.
- If same-device storage is unavailable, full, or cleared, the website explains that changes cannot be preserved and keeps core planning views usable for the current visit when possible.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow the user to create, view, edit, complete, and delete work tasks.
- **FR-002**: System MUST require every task to belong to exactly one category: signal or noise.
- **FR-003**: System MUST categorize newly created tasks as noise unless the user explicitly marks them as signal.
- **FR-004**: System MUST limit each calendar day to no more than three active signal tasks.
- **FR-005**: System MUST prevent any action that would create more than three active signal tasks on the same day.
- **FR-006**: System MUST provide a dedicated view of signal tasks for the selected day.
- **FR-007**: System MUST provide a broader work view that includes both signal and noise tasks for the selected day.
- **FR-008**: System MUST allow the user to change a task between signal and noise while preserving the daily signal limit.
- **FR-009**: System MUST allow the user to assign tasks to a calendar day.
- **FR-010**: System MUST allow the user to maintain a list of goals, including creating, viewing, editing, marking status, and deleting goals.
- **FR-011**: System MUST allow the user to maintain a list of impediments, including creating, viewing, editing, resolving, reopening, and deleting impediments.
- **FR-012**: System MUST make active goals and active impediments visible from the primary planning experience as decision-making context without requiring tasks to be linked to goals or impediments.
- **FR-013**: System MUST clearly distinguish active, completed, and resolved items.
- **FR-014**: System MUST preserve the user's task, goal, and impediment information between visits on the same device and browser profile only; accounts, sharing, and cross-device synchronization are outside scope.
- **FR-015**: System MUST provide primary navigation labels for Today, Signals, Goals, and Impediments, with each experience having a matching page title and concise metadata describing its purpose.
- **FR-016**: System MUST support mobile and desktop layouts from 360px viewport width upward without overlapping text, hidden primary actions, or horizontal scrolling.
- **FR-017**: System MUST meet WCAG 2.2 AA expectations for semantic structure, keyboard access, contrast, focus states, form labels, and non-color category indicators.
- **FR-018**: System MUST avoid required third-party embeds, keep initial authored assets under 200KB before compression, and use no images unless they have explicit dimensions, responsive constraints, and descriptive alternatives.
- **FR-019**: System MUST communicate when same-device storage is unavailable or cleared so the user understands whether changes will be retained after the current visit.

### Key Entities

- **Task**: A piece of work assigned to one calendar day, categorized as signal or noise, with a unique identifier, title, optional notes, status of active or completed, and creation/update history.
- **Day Plan**: The selected calendar day and its active signal and noise tasks, including the rule that active signal tasks cannot exceed three.
- **Goal**: A desired outcome that guides priority choices, with a unique identifier, title, optional description, and status of active or completed.
- **Impediment**: A blocker or friction point that may affect progress, with a unique identifier, title, optional description, and status of active or resolved.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The user can create a task, assign it to today, and categorize it as signal or noise in under 30 seconds.
- **SC-002**: The system prevents a fourth active signal task for the same day in 100% of attempted limit-violation scenarios.
- **SC-003**: The user can identify today's active signal tasks within 5 seconds of opening the website.
- **SC-004**: The user can complete the primary daily planning flow with no more than three signal tasks in under 2 minutes.
- **SC-005**: At least 90% of task, goal, and impediment management actions are understandable without external instructions during usability review.
- **SC-006**: The website remains usable on common mobile and desktop viewport sizes without overlapping text, hidden primary actions, or horizontal scrolling.
- **SC-007**: Keyboard-only review confirms the user can reach and operate all primary navigation, task, goal, and impediment actions without a pointer.
- **SC-008**: A production build or static preview confirms initial authored scripts, styles, and required media stay under 200KB before compression and require no third-party embeds to render the primary planning experience.

## Assumptions

- The website is for one person's personal time management rather than team collaboration.
- Signal means critical focus work for a specific day; noise means all other captured work.
- The signal limit applies to active tasks for each individual calendar day, not to completed historical tasks.
- Goals and impediments are personal planning aids and do not require sharing, permissions, or approval workflows.
- Information is expected to persist for return visits on the same device; cross-device synchronization is outside the initial scope.
- The experience should favor quick capture, clear prioritization, and minimal daily decision fatigue over complex project management features.
- Goals and impediments guide selection of daily signals but do not need direct relationships to individual tasks for the initial release.