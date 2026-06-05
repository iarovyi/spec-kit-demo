# Quickstart: Signal Noise Planner

## Prerequisites

- Node.js LTS installed locally.
- npm available from the terminal.
- A modern browser for static preview and keyboard review.

## Setup

From the repository root:

```powershell
npm install
```

## Run Locally

Start the development server:

```powershell
npm run dev
```

Open the local URL printed by Next.js and verify these primary routes exist:

- `/` for Today
- `/signals` for Signals
- `/goals` for Goals
- `/impediments` for Impediments

## Build Static Output

Create the production static export:

```powershell
npm run build
```

Expected outcome:

- Build succeeds without requiring a runtime server, database, account, private API, third-party embed, or image asset.
- Static output is generated in `out/`.
- Initial authored scripts, styles, and required media remain under 200KB before compression.

## Validate Core Scenarios

### Daily Signal Limit

1. Open Today.
2. Create three active tasks for today's date and mark each as signal.
3. Attempt to create or change a fourth active task to signal for the same date.

Expected outcome: the fourth signal action is prevented with an explanation that the daily signal limit has been reached.

### Noise Management

1. Create a task without explicitly choosing signal.
2. Confirm it appears as noise.
3. Edit, complete, reopen, and delete the noise task.

Expected outcome: noise work remains visible and manageable without changing the active signal list unless its category is changed.

### Goals and Impediments Context

1. Create one active goal and one active impediment.
2. Return to Today.
3. Mark the goal complete and the impediment resolved from their dedicated pages.

Expected outcome: active goals and impediments are visible from the planning experience, and completed/resolved records remain distinguishable from active ones.

### Same-Device Persistence

1. Add a task, goal, and impediment.
2. Reload the page in the same browser profile.

Expected outcome: records remain available. If browser storage is blocked, full, or cleared, the interface explains that changes may not persist and keeps the current visit usable when possible.

## Accessibility and Responsive Review

Validate with keyboard only:

- Reach and operate primary navigation.
- Create, edit, complete/resolve, reopen, and delete tasks, goals, and impediments.
- Trigger and understand the fourth-signal validation message.

Validate layout at minimum widths:

- 360px mobile viewport.
- Common tablet and desktop widths.

Expected outcome: no horizontal scrolling, hidden primary actions, overlapping text, unlabeled form controls, contrast failures, or color-only state distinctions.