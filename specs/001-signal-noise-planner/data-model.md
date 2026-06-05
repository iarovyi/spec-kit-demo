# Data Model: Signal Noise Planner

## Task

Represents one piece of work assigned to a calendar day.

**Fields**:
- `id`: Unique stable identifier generated on creation.
- `title`: Required user-facing task text.
- `notes`: Optional supporting details.
- `date`: Required calendar date in local `YYYY-MM-DD` format.
- `category`: Required enum, either `signal` or `noise`.
- `status`: Required enum, either `active` or `completed`.
- `createdAt`: ISO timestamp for creation.
- `updatedAt`: ISO timestamp for last mutation.

**Validation rules**:
- Title must contain non-whitespace text.
- Category is always exactly one of `signal` or `noise`; new tasks default to `noise` unless explicitly marked as `signal`.
- No calendar day may contain more than three active tasks with category `signal`.
- Completing a task removes it from active work counts but preserves its category for review.
- Moving a task to another date must satisfy the destination date's active signal limit.

**State transitions**:
- `active` -> `completed` when the user completes the task.
- `completed` -> `active` when the user reopens the task, subject to the signal limit if category is `signal`.
- `noise` -> `signal` only when the selected day has fewer than three active signal tasks or the task is completed.
- `signal` -> `noise` always allowed.

## Day Plan

Represents the selected calendar day and its visible work collections.

**Fields**:
- `date`: Selected local calendar date.
- `activeSignals`: Active tasks for `date` with category `signal`.
- `activeNoise`: Active tasks for `date` with category `noise`.
- `completedTasks`: Completed tasks for `date`, preserving category labels.

**Validation rules**:
- `activeSignals.length` must be between 0 and 3.
- Active signal and noise lists must be visually and structurally separated.
- Empty day and empty signal states must invite capture or selection without hiding navigation.

## Goal

Represents a desired outcome that informs priority choices.

**Fields**:
- `id`: Unique stable identifier generated on creation.
- `title`: Required goal text.
- `description`: Optional details.
- `status`: Required enum, either `active` or `completed`.
- `createdAt`: ISO timestamp for creation.
- `updatedAt`: ISO timestamp for last mutation.

**Validation rules**:
- Title must contain non-whitespace text.
- Duplicate titles are allowed.
- Active goals appear as planning context in the Today experience.

**State transitions**:
- `active` -> `completed` when the user marks the goal complete.
- `completed` -> `active` when the user reopens the goal.

## Impediment

Represents a blocker or friction point that may affect progress.

**Fields**:
- `id`: Unique stable identifier generated on creation.
- `title`: Required impediment text.
- `description`: Optional details.
- `status`: Required enum, either `active` or `resolved`.
- `createdAt`: ISO timestamp for creation.
- `updatedAt`: ISO timestamp for last mutation.

**Validation rules**:
- Title must contain non-whitespace text.
- Duplicate titles are allowed.
- Active impediments appear as planning context in the Today experience.
- Resolved impediments remain distinguishable from active blockers.

**State transitions**:
- `active` -> `resolved` when the user resolves the impediment.
- `resolved` -> `active` when the user reopens the impediment.

## Planner Storage Snapshot

The serialized same-device state saved under one versioned browser storage key.

**Fields**:
- `version`: Storage schema version number.
- `tasks`: Array of `Task` records.
- `goals`: Array of `Goal` records.
- `impediments`: Array of `Impediment` records.
- `lastSelectedDate`: Optional local `YYYY-MM-DD` date for restoring the planning view.

**Validation rules**:
- Invalid or unknown snapshots must not crash the app; the user should receive a storage notice and continue with an empty or in-memory plan when possible.
- Storage failures must be communicated so the user understands whether changes will persist after the current visit.