# UI Contract: Signal Noise Planner

The feature exposes a static website interface rather than a network API. This contract defines routes, visible page metadata, primary user operations, and required outcomes for implementation and validation.

## Global Navigation

Primary navigation labels must be visible and keyboard reachable on every page:

- Today: `/`
- Signals: `/signals`
- Goals: `/goals`
- Impediments: `/impediments`

The current page must be programmatically and visually identifiable without relying on color alone.

## Route: Today (`/`)

**Page title**: `Today | Signal Noise Planner`

**Metadata purpose**: Plan today's work, choose up to three signal tasks, and keep noise visible without competing for focus.

**Required regions**:
- Date selector for the selected day.
- Task capture and edit controls.
- Active signal task list capped at three.
- Active noise task list.
- Completed task review area.
- Active goals and active impediments context area.
- Storage status notice when persistence is unavailable or uncertain.

**Required operations**:
- Create task for selected date, defaulting to noise unless signal is explicitly selected.
- Edit task title, notes, date, category, and status.
- Complete, reopen, and delete tasks.
- Prevent any create, edit, reopen, or move operation that would produce a fourth active signal task for the destination day.

## Route: Signals (`/signals`)

**Page title**: `Signals | Signal Noise Planner`

**Metadata purpose**: Review the selected day's active signal tasks and the remaining signal capacity.

**Required regions**:
- Date selector for the selected day.
- Active signal list.
- Empty state when no signal tasks are selected.
- Capacity indicator showing 0-3 active signals.

**Required operations**:
- Change a signal task to noise.
- Complete, reopen, edit, or delete visible signal tasks while preserving the signal limit.

## Route: Goals (`/goals`)

**Page title**: `Goals | Signal Noise Planner`

**Metadata purpose**: Maintain desired outcomes that guide daily signal choices.

**Required regions**:
- Goal creation and edit controls.
- Active goals list.
- Completed goals list or distinguishable completed status.

**Required operations**:
- Create, edit, complete, reopen, and delete goals.

## Route: Impediments (`/impediments`)

**Page title**: `Impediments | Signal Noise Planner`

**Metadata purpose**: Maintain blockers and friction points that may affect progress.

**Required regions**:
- Impediment creation and edit controls.
- Active impediments list.
- Resolved impediments list or distinguishable resolved status.

**Required operations**:
- Create, edit, resolve, reopen, and delete impediments.

## Accessibility and Responsive Contract

- All primary operations must be reachable and operable with keyboard only.
- Forms must have programmatic labels and clear validation messages.
- Focus states must be visible.
- Signal/noise, active/completed, and active/resolved distinctions must use text or shape in addition to color.
- Layout must work from 360px viewport width upward without horizontal scrolling, hidden primary actions, or overlapping text.
- Long task, goal, and impediment text must wrap without breaking controls or page layout.