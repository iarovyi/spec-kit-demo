# Internal API Contracts: Signal/Noise Time Management System

**Date**: October 28, 2025  
**Type**: Client-Side Internal API (React Hooks)  
**Context**: Local-first application with no backend

## Overview

Since this is a client-side only application, these contracts define the internal API surface exposed through React custom hooks. These hooks encapsulate all business logic and LocalStorage operations.

## Task Management API

### useTasks()

Primary hook for task management operations.

#### Return Type
```typescript
interface UseTasksReturn {
  // State
  tasks: Task[];
  loading: boolean;
  error: Error | null;
  
  // Queries
  getTodaySignals: () => Task[];
  getTasksByDate: (date: string) => Task[];
  getTasksByCategory: (category: 'signal' | 'noise') => Task[];
  getUnscheduledTasks: () => Task[];
  getTaskById: (id: string) => Task | undefined;
  
  // Commands
  createTask: (input: CreateTaskInput) => Promise<Task>;
  updateTask: (id: string, updates: UpdateTaskInput) => Promise<Task>;
  deleteTask: (id: string) => Promise<void>;
  toggleComplete: (id: string) => Promise<Task>;
  markAsSignal: (id: string, date: string) => Promise<Task | SignalLimitError>;
  markAsNoise: (id: string) => Promise<Task>;
  
  // Validation
  canMarkAsSignal: (date: string) => boolean;
  getSignalCount: (date: string) => number;
}
```

#### Input Types
```typescript
interface CreateTaskInput {
  title: string;              // 1-200 chars, required
  description?: string;       // max 2000 chars, optional
  assignedDate?: string | null; // ISO date YYYY-MM-DD
  categorization?: 'signal' | 'noise'; // defaults to 'noise'
  linkedGoalId?: string | null;
}

interface UpdateTaskInput {
  title?: string;
  description?: string | null;
  assignedDate?: string | null;
  categorization?: 'signal' | 'noise';
  linkedGoalId?: string | null;
  linkedImpedimentIds?: string[];
}
```

#### Error Types
```typescript
interface SignalLimitError {
  code: 'SIGNAL_LIMIT_EXCEEDED';
  message: 'Cannot mark more than 3 tasks as signals for this date';
  date: string;
  currentSignals: Task[];
}

interface ValidationError {
  code: 'VALIDATION_ERROR';
  message: string;
  field: string;
  constraint: string;
}
```

#### Operations

**createTask(input: CreateTaskInput): Promise<Task>**
- **Preconditions**: 
  - title must be 1-200 characters
  - description max 2000 characters if provided
  - assignedDate must be valid ISO date or null
  - linkedGoalId must reference existing goal or be null
- **Side Effects**: 
  - Generates UUID for new task
  - Sets createdAt, updatedAt timestamps
  - Writes to LocalStorage
- **Returns**: Created task object
- **Errors**: ValidationError if inputs invalid

**markAsSignal(id: string, date: string): Promise<Task | SignalLimitError>**
- **Preconditions**:
  - Task must exist and not be completed
  - Signal count for date < 3
- **Side Effects**:
  - Updates task.categorization = 'signal'
  - Sets task.assignedDate = date if null
  - Updates task.updatedAt timestamp
  - Writes to LocalStorage
- **Returns**: Updated task or SignalLimitError
- **Business Rules**: Enforces FR-004, FR-005

**toggleComplete(id: string): Promise<Task>**
- **Preconditions**: Task must exist
- **Side Effects**:
  - Toggles task.completed boolean
  - Sets/unsets task.completedAt timestamp
  - If completing a signal task, frees up signal slot
  - Updates task.updatedAt timestamp
  - Writes to LocalStorage
- **Returns**: Updated task
- **Business Rules**: Completed tasks cannot be signals

---

## Goal Management API

### useGoals()

Primary hook for goal management operations.

#### Return Type
```typescript
interface UseGoalsReturn {
  // State
  goals: Goal[];
  loading: boolean;
  error: Error | null;
  
  // Queries
  getActiveGoals: () => Goal[];
  getCompletedGoals: () => Goal[];
  getGoalById: (id: string) => Goal | undefined;
  getIncompleteTaskCount: (goalId: string) => number;
  
  // Commands
  createGoal: (input: CreateGoalInput) => Promise<Goal>;
  updateGoal: (id: string, updates: UpdateGoalInput) => Promise<Goal>;
  deleteGoal: (id: string) => Promise<void>;
  toggleComplete: (id: string) => Promise<Goal>;
}
```

#### Input Types
```typescript
interface CreateGoalInput {
  title: string;              // 1-200 chars, required
  description?: string;       // max 2000 chars, optional
}

interface UpdateGoalInput {
  title?: string;
  description?: string | null;
}
```

#### Operations

**createGoal(input: CreateGoalInput): Promise<Goal>**
- **Preconditions**: title must be 1-200 characters
- **Side Effects**: 
  - Generates UUID
  - Sets createdAt, updatedAt timestamps
  - Writes to LocalStorage
- **Returns**: Created goal object
- **Errors**: ValidationError if title invalid

**deleteGoal(id: string): Promise<void>**
- **Preconditions**: Goal must exist
- **Side Effects**:
  - Removes goal from storage
  - Sets linkedGoalId = null for all tasks referencing this goal
  - Writes to LocalStorage
- **Returns**: void
- **Business Rules**: Cascade unlink from tasks (FR-022)

**getIncompleteTaskCount(goalId: string): number**
- **Computation**: Count tasks where linkedGoalId === goalId && completed === false
- **Used For**: Display badge on completed goals with unfinished tasks
- **Business Rules**: Per edge case clarification

---

## Impediment Management API

### useImpediments()

Primary hook for impediment management operations.

#### Return Type
```typescript
interface UseImpedimentsReturn {
  // State
  impediments: Impediment[];
  loading: boolean;
  error: Error | null;
  
  // Queries
  getActiveImpediments: () => Impediment[];
  getResolvedImpediments: () => Impediment[];
  getImpedimentById: (id: string) => Impediment | undefined;
  getImpedimentsSortedBy: (sort: 'date' | 'severity') => Impediment[];
  
  // Commands
  createImpediment: (input: CreateImpedimentInput) => Promise<Impediment>;
  updateImpediment: (id: string, updates: UpdateImpedimentInput) => Promise<Impediment>;
  deleteImpediment: (id: string) => Promise<void>;
  resolveImpediment: (id: string, notes?: string) => Promise<Impediment>;
  linkToTask: (impedimentId: string, taskId: string) => Promise<Impediment>;
  unlinkFromTask: (impedimentId: string, taskId: string) => Promise<Impediment>;
}
```

#### Input Types
```typescript
interface CreateImpedimentInput {
  description: string;        // 1-1000 chars, required
  severity: 'Low' | 'Medium' | 'High'; // required
  linkedTaskIds?: string[];   // optional
}

interface UpdateImpedimentInput {
  description?: string;
  severity?: 'Low' | 'Medium' | 'High';
  linkedTaskIds?: string[];
}
```

#### Operations

**createImpediment(input: CreateImpedimentInput): Promise<Impediment>**
- **Preconditions**: 
  - description 1-1000 characters
  - severity must be valid enum value
  - linkedTaskIds must reference existing tasks
- **Side Effects**: 
  - Generates UUID
  - Sets createdAt, updatedAt timestamps
  - Updates linkedImpedimentIds on linked tasks
  - Writes to LocalStorage
- **Returns**: Created impediment object

**resolveImpediment(id: string, notes?: string): Promise<Impediment>**
- **Preconditions**: Impediment must exist and not already resolved
- **Side Effects**:
  - Sets resolved = true
  - Sets resolvedAt timestamp
  - Sets resolutionNotes if provided
  - Removes blocked indicator from all linked tasks
  - Writes to LocalStorage
- **Returns**: Updated impediment
- **Business Rules**: Resolution affects all linked tasks (edge case clarification)

**linkToTask(impedimentId: string, taskId: string): Promise<Impediment>**
- **Preconditions**: Both entities must exist
- **Side Effects**:
  - Adds taskId to impediment.linkedTaskIds
  - Adds impedimentId to task.linkedImpedimentIds
  - Writes to LocalStorage (both entities)
- **Returns**: Updated impediment
- **Business Rules**: Many-to-many relationship

---

## Data Export/Import API

### useDataExport()

Hook for backup and restore functionality.

#### Return Type
```typescript
interface UseDataExportReturn {
  exportData: () => Promise<string>; // Returns JSON string
  importData: (json: string) => Promise<ImportResult>;
  downloadBackup: () => Promise<void>; // Triggers browser download
}

interface ImportResult {
  success: boolean;
  imported: {
    tasks: number;
    goals: number;
    impediments: number;
  };
  errors: string[];
  warnings: string[];
}
```

#### Operations

**exportData(): Promise<string>**
- **Side Effects**: None (read-only)
- **Returns**: JSON-serialized export per data-model.md format
- **Performance**: Must complete in <5s (SC-012)

**importData(json: string): Promise<ImportResult>**
- **Preconditions**: JSON must be valid export format
- **Side Effects**:
  - Creates backup of current data before import
  - Validates all entities
  - Writes to LocalStorage
- **Returns**: Import summary with counts and any errors
- **Business Rules**: 
  - Validates referential integrity
  - Handles merge vs replace (user choice)
  - Preserves existing data if validation fails

---

## LocalStorage API

### useLocalStorage() (Low-level)

Generic hook for LocalStorage access with validation.

#### Return Type
```typescript
interface UseLocalStorageReturn<T> {
  value: T | null;
  setValue: (value: T) => Promise<void>;
  removeValue: () => Promise<void>;
  loading: boolean;
  error: Error | null;
}
```

**Not typically used directly** - wrapped by useTasks, useGoals, useImpediments.

---

## Error Handling

All hooks follow consistent error handling pattern:

```typescript
interface HookState<T> {
  data: T;
  loading: boolean;
  error: Error | null;
}
```

### Error Types
- **ValidationError**: Input validation failed
- **StorageError**: LocalStorage operation failed (quota, permissions)
- **ReferentialIntegrityError**: Linked entity doesn't exist
- **BusinessRuleError**: Violates business logic (e.g., signal limit)

### Error Recovery
- LocalStorage errors show user-friendly message with recovery options
- Validation errors show field-level feedback
- Business rule errors explain constraint and suggest alternatives
- Corrupted data triggers restore from backup prompt

---

## Performance Contracts

All operations must meet these performance targets:

- **Read operations** (queries): <50ms
- **Write operations** (commands): <100ms
- **Filtering operations**: <2s (SC-010)
- **Export operation**: <5s (SC-012)
- **Import operation**: <10s

Measured via Performance API, enforced in tests.

---

## Testing Contracts

Each hook operation must have:
1. **Unit test**: Logic in isolation with mocked localStorage
2. **Integration test**: Full flow with real localStorage (jsdom)
3. **E2E test**: User-facing scenarios in Playwright

Example test structure:
```typescript
describe('useTasks.markAsSignal', () => {
  it('marks task as signal when under limit', () => {...});
  it('rejects when limit reached', () => {...});
  it('updates localStorage atomically', () => {...});
  it('enforces completion constraint', () => {...});
});
```

---

## Summary

These internal API contracts define:
- **3 primary hooks** (useTasks, useGoals, useImpediments) for entity management
- **1 utility hook** (useDataExport) for backup/restore
- **Consistent patterns** for queries, commands, errors
- **Type safety** via TypeScript interfaces
- **Performance guarantees** aligned with success criteria
- **Business rules** enforcement per functional requirements

All operations map directly to functional requirements (FR-001 through FR-045) and user stories (P1-P5).
