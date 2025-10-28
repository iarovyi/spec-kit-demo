# Data Model: Signal/Noise Time Management System

**Date**: October 28, 2025  
**Feature**: Signal/Noise Time Management System  
**Status**: Phase 1 Design

## Overview

This document defines the data entities, relationships, validation rules, and state transitions for the Signal/Noise Time Management System. All data is stored in browser LocalStorage as JSON-serialized objects.

## Core Entities

### Task

Represents a work item that can be categorized as either "signal" (critical) or "noise" (routine).

**Schema**:
```typescript
interface Task {
  id: string;                    // UUID v4
  title: string;                 // Required, 1-200 characters
  description: string | null;    // Optional, max 2000 characters
  assignedDate: string | null;   // ISO date string (YYYY-MM-DD) or null for unscheduled
  categorization: 'signal' | 'noise'; // Required, defaults to 'noise'
  completed: boolean;            // Required, defaults to false
  completedAt: string | null;    // ISO timestamp or null
  createdAt: string;             // ISO timestamp, set on creation
  updatedAt: string;             // ISO timestamp, updated on modification
  linkedGoalId: string | null;   // Foreign key to Goal.id or null
  linkedImpedimentIds: string[]; // Array of foreign keys to Impediment.id
}
```

**Validation Rules** (from FR-001 through FR-011):
- `title`: Required, trimmed, 1-200 characters
- `description`: Optional, max 2000 characters
- `assignedDate`: Must be valid ISO date (YYYY-MM-DD) or null
- `categorization`: Must be 'signal' or 'noise'
- `completed`: Boolean required
- `linkedGoalId`: Must reference existing Goal or be null
- `linkedImpedimentIds`: All IDs must reference existing Impediments

**Business Rules**:
- Maximum 3 tasks with `categorization: 'signal'` per `assignedDate` (FR-004, FR-005)
- Completed tasks (`completed: true`) cannot be marked as signals
- Deleting a task removes references from linked Goals and Impediments

**State Transitions**:
```
[Created] 
  ↓ (assignedDate set)
[Scheduled] ← → [Unscheduled] (assignedDate null)
  ↓ (categorization = 'signal', within daily limit)
[Signal] ← → [Noise] (categorization change)
  ↓ (completed = true)
[Completed]
  ↓ (deleted)
[Deleted]
```

**Indexes** (for efficient queries):
- By `assignedDate` (for daily view, date filtering)
- By `categorization` (for signal/noise filtering)
- By `completed` (for active/completed filtering)
- By `linkedGoalId` (for goal-task relationships)

---

### Goal

Represents a longer-term objective that provides strategic context for tasks.

**Schema**:
```typescript
interface Goal {
  id: string;                    // UUID v4
  title: string;                 // Required, 1-200 characters
  description: string | null;    // Optional, max 2000 characters
  completed: boolean;            // Required, defaults to false
  completedAt: string | null;    // ISO timestamp or null
  createdAt: string;             // ISO timestamp, set on creation
  updatedAt: string;             // ISO timestamp, updated on modification
}
```

**Validation Rules** (from FR-017 through FR-024):
- `title`: Required, trimmed, 1-200 characters
- `description`: Optional, max 2000 characters
- `completed`: Boolean required

**Business Rules**:
- Completed goals remain visible in archive section
- Deleting a goal removes `linkedGoalId` from all associated tasks
- Completed goals show count of associated incomplete tasks (computed, not stored)

**State Transitions**:
```
[Created]
  ↓ (completed = true)
[Completed]
  ↓ (deleted)
[Deleted]
```

**Computed Properties**:
- `incompleteTaskCount`: Number of tasks where `linkedGoalId === this.id` and `completed === false`

---

### Impediment

Represents a blocker or obstacle that prevents progress on work.

**Schema**:
```typescript
interface Impediment {
  id: string;                    // UUID v4
  description: string;           // Required, 1-1000 characters
  severity: 'Low' | 'Medium' | 'High'; // Required
  createdAt: string;             // ISO timestamp, set on creation
  updatedAt: string;             // ISO timestamp, updated on modification
  linkedTaskIds: string[];       // Array of foreign keys to Task.id
  resolved: boolean;             // Required, defaults to false
  resolutionNotes: string | null; // Optional, max 1000 characters
  resolvedAt: string | null;     // ISO timestamp or null
}
```

**Validation Rules** (from FR-025 through FR-033):
- `description`: Required, trimmed, 1-1000 characters
- `severity`: Must be 'Low', 'Medium', or 'High'
- `linkedTaskIds`: All IDs must reference existing Tasks
- `resolved`: Boolean required
- `resolutionNotes`: Optional, max 1000 characters when provided

**Business Rules**:
- Resolving an impediment removes blocked indicator from all linked tasks
- Deleting an impediment removes impediment ID from all linked tasks' `linkedImpedimentIds`
- Active impediments: `resolved === false`
- Severity affects sort order (High > Medium > Low)

**State Transitions**:
```
[Created]
  ↓ (linkedTaskIds modified)
[Linked to Tasks]
  ↓ (resolved = true, resolutionNotes set)
[Resolved]
  ↓ (deleted)
[Deleted]
```

**Indexes** (for efficient queries):
- By `resolved` (for active/archive filtering)
- By `severity` (for sorting)
- By `createdAt` (for chronological sorting)

---

### Daily Signal Allocation (Virtual Entity)

Not stored as a persistent entity but represents the constraint rule enforced by the system.

**Schema** (conceptual):
```typescript
interface DailySignalAllocation {
  date: string;                  // ISO date string (YYYY-MM-DD)
  signalCount: number;           // Count of tasks where assignedDate === date && categorization === 'signal'
  limit: number;                 // Always 3 (const)
}
```

**Validation Rules**:
- `signalCount` must never exceed 3 for any given date
- Computed from Task collection, not stored

**Enforcement**:
- Before marking a task as signal, query: `COUNT(tasks WHERE assignedDate === targetDate AND categorization === 'signal')`
- If count >= 3, reject operation with user-friendly error

---

## Relationships

```
Task ────────┐
  │          │
  │ 1:1      │ M:N
  │          │
  ↓          ↓
 Goal      Impediment
  1          M
  │          ↑
  └──────────┘
    (computed: Goal.incompleteTaskCount)
```

- **Task → Goal**: Many-to-One (optional). Multiple tasks can link to one goal.
- **Task ↔ Impediment**: Many-to-Many. One task can have multiple impediments; one impediment can block multiple tasks.
- **Goal → Task**: One-to-Many (derived). Goals don't store task IDs, relationship derived from Task.linkedGoalId.

---

## LocalStorage Schema

### Keys
```typescript
const STORAGE_KEYS = {
  VERSION: 'signal-noise:version',      // Schema version for migrations
  TASKS: 'signal-noise:tasks',          // Array<Task>
  GOALS: 'signal-noise:goals',          // Array<Goal>
  IMPEDIMENTS: 'signal-noise:impediments', // Array<Impediment>
  METADATA: 'signal-noise:metadata'     // { lastBackup: string, etc. }
} as const;
```

### Storage Format
```typescript
// Example localStorage structure
{
  "signal-noise:version": "1.0.0",
  "signal-noise:tasks": "[{...}, {...}]",  // JSON serialized array
  "signal-noise:goals": "[{...}, {...}]",
  "signal-noise:impediments": "[{...}]",
  "signal-noise:metadata": "{\"lastBackup\": \"2025-10-28T10:00:00Z\"}"
}
```

### Data Integrity
- Version field enables future migrations
- All writes are atomic (single key update)
- Read operations validate against Zod schemas
- Corrupted data triggers user warning and recovery options (restore from backup)

---

## Validation Schemas (Zod)

```typescript
import { z } from 'zod';

// Task Schema
export const TaskSchema = z.object({
  id: z.string().uuid(),
  title: z.string().trim().min(1).max(200),
  description: z.string().max(2000).nullable(),
  assignedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  categorization: z.enum(['signal', 'noise']),
  completed: z.boolean(),
  completedAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  linkedGoalId: z.string().uuid().nullable(),
  linkedImpedimentIds: z.array(z.string().uuid()),
});

// Goal Schema
export const GoalSchema = z.object({
  id: z.string().uuid(),
  title: z.string().trim().min(1).max(200),
  description: z.string().max(2000).nullable(),
  completed: z.boolean(),
  completedAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

// Impediment Schema
export const ImpedimentSchema = z.object({
  id: z.string().uuid(),
  description: z.string().trim().min(1).max(1000),
  severity: z.enum(['Low', 'Medium', 'High']),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  linkedTaskIds: z.array(z.string().uuid()),
  resolved: z.boolean(),
  resolutionNotes: z.string().max(1000).nullable(),
  resolvedAt: z.string().datetime().nullable(),
});

// Type exports
export type Task = z.infer<typeof TaskSchema>;
export type Goal = z.infer<typeof GoalSchema>;
export type Impediment = z.infer<typeof ImpedimentSchema>;
```

---

## Query Patterns

### Common Queries

```typescript
// Get today's signal tasks (FR-012)
function getTodaySignals(tasks: Task[]): Task[] {
  const today = formatDate(new Date()); // YYYY-MM-DD
  return tasks.filter(t => 
    t.assignedDate === today && 
    t.categorization === 'signal' &&
    !t.completed
  );
}

// Check signal limit for date (FR-004, FR-005)
function canMarkAsSignal(tasks: Task[], date: string): boolean {
  const signalCount = tasks.filter(t => 
    t.assignedDate === date && 
    t.categorization === 'signal' &&
    !t.completed
  ).length;
  return signalCount < 3;
}

// Get tasks for goal (FR-023)
function getTasksForGoal(tasks: Task[], goalId: string): Task[] {
  return tasks.filter(t => t.linkedGoalId === goalId);
}

// Get active impediments sorted by severity (FR-032)
function getActiveImpedimentsSorted(impediments: Impediment[]): Impediment[] {
  const severityOrder = { High: 3, Medium: 2, Low: 1 };
  return impediments
    .filter(i => !i.resolved)
    .sort((a, b) => severityOrder[b.severity] - severityOrder[a.severity]);
}

// Get unscheduled tasks (Edge Case clarification)
function getUnscheduledTasks(tasks: Task[]): Task[] {
  return tasks.filter(t => t.assignedDate === null && !t.completed);
}
```

---

## Data Migration Strategy

### Version 1.0.0 (Initial)
- Schema defined above
- No migrations needed

### Future Migrations
```typescript
interface Migration {
  version: string;
  up: (data: any) => any;
  down: (data: any) => any;
}

// Example future migration
const migrations: Migration[] = [
  {
    version: '1.1.0',
    up: (data) => {
      // Example: Add new field to tasks
      data.tasks = data.tasks.map((t: Task) => ({
        ...t,
        priority: t.categorization === 'signal' ? 'high' : 'normal'
      }));
      return data;
    },
    down: (data) => {
      // Rollback
      data.tasks = data.tasks.map((t: any) => {
        const { priority, ...rest } = t;
        return rest;
      });
      return data;
    }
  }
];
```

---

## Export/Import Format

### JSON Export Structure (FR-038)
```json
{
  "version": "1.0.0",
  "exportedAt": "2025-10-28T15:30:00Z",
  "data": {
    "tasks": [...],
    "goals": [...],
    "impediments": [...]
  },
  "metadata": {
    "appVersion": "1.0.0",
    "totalTasks": 42,
    "totalGoals": 5,
    "totalImpediments": 3
  }
}
```

### Import Validation (FR-039)
1. Validate JSON structure
2. Validate schema version compatibility
3. Validate all entities against Zod schemas
4. Check referential integrity (linked IDs exist)
5. Warn on data loss (merge vs replace)
6. Create backup before import

---

## Performance Considerations

### Storage Capacity
- Estimated size per entity:
  - Task: ~500 bytes (avg)
  - Goal: ~400 bytes (avg)
  - Impediment: ~600 bytes (avg)
- Maximum capacity estimate:
  - 1000 tasks: ~500 KB
  - 50 goals: ~20 KB
  - 200 impediments: ~120 KB
  - **Total: ~640 KB** (well under 5MB LocalStorage limit)

### Query Optimization
- Filter in-memory (arrays small enough)
- Avoid nested loops (use Maps for lookups)
- Memoize computed properties (Goal.incompleteTaskCount)
- Batch LocalStorage writes (debounce 300ms)

---

## Referential Integrity

### Cascade Delete Rules
- **Delete Task**: Remove from Goal.incompleteTaskCount (computed), remove from Impediment.linkedTaskIds
- **Delete Goal**: Set Task.linkedGoalId = null for all linked tasks
- **Delete Impediment**: Remove from Task.linkedImpedimentIds for all linked tasks

### Orphan Prevention
- Before deleting Goal: Option to unlink or cascade delete tasks (user choice)
- Before deleting Task: Automatically cleanup references (no user choice needed)
- Periodic integrity check (on app load): Detect and repair orphaned references

---

## Summary

This data model supports all functional requirements (FR-001 through FR-045) with:
- Three core entities (Task, Goal, Impediment)
- Clear validation rules enforced by Zod schemas
- Business logic for signal limit constraint
- Efficient LocalStorage persistence strategy
- Referential integrity with cascade delete rules
- Export/import capability for backup/restore
- Performance optimized for stated scale (1000 tasks, 50 goals, 200 impediments)
