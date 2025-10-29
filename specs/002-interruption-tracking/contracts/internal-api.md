# Internal API Contracts: Interruption Tracking

**Feature**: 002-interruption-tracking  
**Date**: 2025-10-28  
**Type**: Client-side API (React Context + Hooks)

## Overview

This document defines the internal API contracts for the interruption tracking feature. Since this is a client-side application with no backend, these contracts describe the React Context API and custom hooks that components will use to interact with interruption data.

---

## Context Provider API

### InterruptionContext

Provides interruption data and operations to all child components.

**Provider Interface**:
```typescript
interface InterruptionContextValue {
  // State
  interruptions: Interruption[];
  isLoading: boolean;
  error: string | null;
  
  // CRUD Operations
  createInterruption: (input: CreateInterruptionInput) => Promise<Interruption>;
  updateInterruption: (id: string, updates: UpdateInterruptionInput) => Promise<Interruption>;
  deleteInterruption: (id: string) => Promise<void>;
  
  // Queries
  getInterruptionById: (id: string) => Interruption | undefined;
  getInterruptionsByDateRange: (startDate: Date, endDate: Date) => Interruption[];
  getInterruptionsBySource: (source: InterruptionSource) => Interruption[];
  
  // Aggregations
  getDailyData: (days: number) => DailyData[];
  getSourceAnalysis: () => SourceAnalysis[];
  getTotalCount: () => number;
  
  // Utility
  exportData: () => string; // JSON string
  importData: (jsonString: string) => Promise<void>;
  clearAllData: () => Promise<void>;
}
```

**Usage Example**:
```typescript
import { useInterruptions } from '@/lib/hooks/useInterruptions';

function InterruptionForm() {
  const { createInterruption, isLoading } = useInterruptions();
  
  const handleSubmit = async (data: CreateInterruptionInput) => {
    await createInterruption(data);
  };
  
  return (
    <form onSubmit={handleSubmit}>
      {/* form fields */}
    </form>
  );
}
```

---

## Hook APIs

### useInterruptions()

Main hook for accessing interruption context.

**Signature**:
```typescript
function useInterruptions(): InterruptionContextValue;
```

**Returns**: Complete InterruptionContextValue interface

**Throws**: Error if used outside InterruptionProvider

**Example**:
```typescript
const { 
  interruptions, 
  createInterruption, 
  deleteInterruption,
  getDailyData 
} = useInterruptions();
```

---

### useInterruptionForm()

Helper hook for managing interruption form state.

**Signature**:
```typescript
interface UseInterruptionFormOptions {
  initialData?: Partial<CreateInterruptionInput>;
  onSuccess?: (interruption: Interruption) => void;
  onError?: (error: Error) => void;
}

function useInterruptionForm(
  options?: UseInterruptionFormOptions
): {
  // Form state
  source: InterruptionSource;
  notes: string;
  timestamp: Date | null;
  
  // Setters
  setSource: (source: InterruptionSource) => void;
  setNotes: (notes: string) => void;
  setTimestamp: (date: Date | null) => void;
  
  // Validation
  errors: Record<string, string>;
  isValid: boolean;
  
  // Actions
  handleSubmit: () => Promise<void>;
  reset: () => void;
  
  // Status
  isSubmitting: boolean;
};
```

**Example**:
```typescript
function InterruptionForm() {
  const {
    source,
    notes,
    setSource,
    setNotes,
    handleSubmit,
    isSubmitting,
    errors
  } = useInterruptionForm({
    onSuccess: () => toast.success('Interruption logged'),
  });
  
  return (
    <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
      {/* form implementation */}
    </form>
  );
}
```

---

### useInterruptionChart()

Hook for chart-specific data and interactions.

**Signature**:
```typescript
interface UseInterruptionChartOptions {
  days?: number; // Default: 30
}

function useInterruptionChart(
  options?: UseInterruptionChartOptions
): {
  // Chart data
  dailyData: DailyData[];
  maxCount: number;
  minCount: number;
  totalCount: number;
  averageCount: number;
  
  // Interactions
  selectedDate: string | null;
  selectDate: (date: string) => void;
  clearSelection: () => void;
  
  // Filtered interruptions for selected date
  selectedDateInterruptions: Interruption[];
  
  // Date range
  startDate: Date;
  endDate: Date;
};
```

**Example**:
```typescript
function InterruptionChart() {
  const {
    dailyData,
    maxCount,
    selectedDate,
    selectDate,
    selectedDateInterruptions
  } = useInterruptionChart({ days: 30 });
  
  return (
    <div>
      {dailyData.map(day => (
        <button
          key={day.date}
          onClick={() => selectDate(day.date)}
          style={{ height: `${(day.count / maxCount) * 100}%` }}
        >
          {day.count}
        </button>
      ))}
      
      {selectedDate && (
        <InterruptionList interruptions={selectedDateInterruptions} />
      )}
    </div>
  );
}
```

---

### useInterruptionAnalytics()

Hook for source-based analytics.

**Signature**:
```typescript
function useInterruptionAnalytics(): {
  // Source analysis
  sourceData: SourceAnalysis[];
  topSource: SourceAnalysis | null;
  
  // Filtering
  selectedSource: InterruptionSource | null;
  selectSource: (source: InterruptionSource | null) => void;
  filteredInterruptions: Interruption[];
  
  // Stats
  totalInterruptions: number;
  uniqueSources: number;
  averagePerSource: number;
};
```

**Example**:
```typescript
function SourceAnalytics() {
  const {
    sourceData,
    topSource,
    selectedSource,
    selectSource,
    filteredInterruptions
  } = useInterruptionAnalytics();
  
  return (
    <div>
      <h3>Top Distraction: {topSource?.source}</h3>
      {sourceData.map(item => (
        <button
          key={item.source}
          onClick={() => selectSource(item.source)}
        >
          {item.source}: {item.count} ({item.percentage}%)
        </button>
      ))}
      
      {selectedSource && (
        <InterruptionList interruptions={filteredInterruptions} />
      )}
    </div>
  );
}
```

---

## CRUD Operations Contract

### Create Interruption

**Function**: `createInterruption(input: CreateInterruptionInput): Promise<Interruption>`

**Input**:
```typescript
{
  source: InterruptionSource; // Required
  notes?: string;              // Optional, max 1000 chars
  timestamp?: string;          // Optional, ISO 8601, defaults to now
}
```

**Process**:
1. Validate input with Zod schema
2. Generate UUID for `id`
3. Set `timestamp` to now if not provided
4. Set `createdAt` and `updatedAt` to now
5. Append to interruptions array
6. Save to localStorage
7. Return created interruption

**Success Response**:
```typescript
{
  id: "550e8400-e29b-41d4-a716-446655440000",
  timestamp: "2025-10-28T14:30:00.000Z",
  source: "phone_call",
  notes: "Client emergency",
  createdAt: "2025-10-28T14:30:00.000Z",
  updatedAt: "2025-10-28T14:30:00.000Z"
}
```

**Errors**:
- `ValidationError`: Invalid input (e.g., timestamp in future, notes too long)
- `StorageError`: localStorage quota exceeded or unavailable

---

### Update Interruption

**Function**: `updateInterruption(id: string, updates: UpdateInterruptionInput): Promise<Interruption>`

**Input**:
```typescript
{
  source?: InterruptionSource;
  notes?: string;
  timestamp?: string; // ISO 8601
}
```

**Process**:
1. Validate updates with Zod schema
2. Find interruption by id
3. Apply updates (partial merge)
4. Update `updatedAt` to now
5. Save to localStorage
6. Return updated interruption

**Success Response**: Updated Interruption object

**Errors**:
- `NotFoundError`: Interruption with given id not found
- `ValidationError`: Invalid update data
- `StorageError`: localStorage save failed

---

### Delete Interruption

**Function**: `deleteInterruption(id: string): Promise<void>`

**Process**:
1. Find interruption by id
2. Remove from array
3. Save updated array to localStorage

**Success Response**: void (no return value)

**Errors**:
- `NotFoundError`: Interruption with given id not found
- `StorageError`: localStorage save failed

---

### Get Interruption By ID

**Function**: `getInterruptionById(id: string): Interruption | undefined`

**Process**:
1. Search interruptions array for matching id
2. Return interruption or undefined

**Success Response**: Interruption object or undefined

**Errors**: None (returns undefined if not found)

---

### Get Interruptions By Date Range

**Function**: `getInterruptionsByDateRange(startDate: Date, endDate: Date): Interruption[]`

**Process**:
1. Filter interruptions where timestamp >= startDate AND timestamp <= endDate
2. Convert ISO strings to Date for comparison
3. Sort by timestamp descending (most recent first)

**Success Response**: Array of Interruption objects (may be empty)

**Errors**: None

---

### Get Interruptions By Source

**Function**: `getInterruptionsBySource(source: InterruptionSource): Interruption[]`

**Process**:
1. Filter interruptions where source matches
2. Sort by timestamp descending

**Success Response**: Array of Interruption objects (may be empty)

**Errors**: None

---

## Aggregation Operations Contract

### Get Daily Data

**Function**: `getDailyData(days: number = 30): DailyData[]`

**Process**:
1. Calculate date range: today minus `days`
2. Initialize all days in range with count = 0
3. Iterate through interruptions in range
4. Convert timestamp to local date string (YYYY-MM-DD)
5. Increment count for corresponding date
6. Return array sorted by date ascending

**Success Response**:
```typescript
[
  { date: "2025-09-28", count: 3 },
  { date: "2025-09-29", count: 5 },
  // ... 30 days total
]
```

**Performance**: O(n) where n = total interruptions (filtered to date range)

**Errors**: None (returns empty array if no data)

---

### Get Source Analysis

**Function**: `getSourceAnalysis(): SourceAnalysis[]`

**Process**:
1. Group interruptions by source
2. Count interruptions per source
3. Calculate percentage of total
4. Sort by count descending (highest first)
5. Return array

**Success Response**:
```typescript
[
  { source: "notification", count: 45, percentage: 30 },
  { source: "colleague", count: 38, percentage: 25.3 },
  { source: "email", count: 32, percentage: 21.3 },
  // ...
]
```

**Performance**: O(n) where n = total interruptions

**Errors**: None (returns empty array if no data)

---

### Get Total Count

**Function**: `getTotalCount(): number`

**Process**: Return length of interruptions array

**Success Response**: number (0 or greater)

**Errors**: None

---

## Utility Operations Contract

### Export Data

**Function**: `exportData(): string`

**Process**:
1. Create export object with version and timestamp
2. Include all interruptions
3. Stringify to JSON
4. Return string

**Success Response**:
```json
{
  "version": "1.0",
  "exportedAt": "2025-10-28T15:00:00.000Z",
  "interruptions": [ /* all interruptions */ ]
}
```

**Errors**: None

---

### Import Data

**Function**: `importData(jsonString: string): Promise<void>`

**Process**:
1. Parse JSON string
2. Validate version compatibility
3. Validate each interruption with Zod schema
4. Merge with existing data (skip duplicates by id)
5. Save to localStorage

**Success Response**: void

**Errors**:
- `ValidationError`: Invalid JSON or schema mismatch
- `VersionError`: Incompatible export version
- `StorageError`: localStorage save failed

---

### Clear All Data

**Function**: `clearAllData(): Promise<void>`

**Process**:
1. Confirm action (caller should handle confirmation UI)
2. Remove interruptions key from localStorage
3. Reset context state to empty array

**Success Response**: void

**Errors**:
- `StorageError`: localStorage access failed

---

## Error Handling Contract

All errors follow consistent structure:

```typescript
class InterruptionError extends Error {
  constructor(
    public code: string,
    public message: string,
    public details?: any
  ) {
    super(message);
    this.name = 'InterruptionError';
  }
}
```

**Error Codes**:
- `VALIDATION_ERROR`: Input validation failed
- `NOT_FOUND`: Interruption not found
- `STORAGE_ERROR`: localStorage operation failed
- `VERSION_ERROR`: Import version incompatible
- `UNKNOWN_ERROR`: Unexpected error

**Error Response Example**:
```typescript
{
  code: "VALIDATION_ERROR",
  message: "Timestamp cannot be in the future",
  details: {
    field: "timestamp",
    value: "2026-01-01T00:00:00.000Z"
  }
}
```

---

## Testing Contracts

### Mock Data Factory

Provide factory functions for generating test data:

```typescript
// Test utilities
export function createMockInterruption(
  overrides?: Partial<Interruption>
): Interruption;

export function createMockInterruptions(
  count: number,
  dateRange?: { start: Date; end: Date }
): Interruption[];

export function createMockDailyData(days: number): DailyData[];
```

### Test Scenarios

1. **Create with all fields**: Verify all fields stored correctly
2. **Create with minimal fields**: Verify defaults applied
3. **Update partial fields**: Verify only specified fields change
4. **Delete interruption**: Verify removal and no side effects
5. **Query by date range**: Verify correct filtering
6. **Aggregate by day**: Verify counts and date grouping
7. **Aggregate by source**: Verify counts and sorting
8. **Export/Import**: Verify round-trip data integrity
9. **Storage quota exceeded**: Verify graceful error handling
10. **Concurrent operations**: Verify data consistency

---

## Performance Guarantees

| Operation | Time Complexity | Target Time | Max Data Size |
|-----------|----------------|-------------|---------------|
| Create | O(1) amortized | <10ms | 5000 interruptions |
| Update | O(n) | <20ms | 5000 interruptions |
| Delete | O(n) | <20ms | 5000 interruptions |
| Get by ID | O(n) | <5ms | 5000 interruptions |
| Filter by date | O(n) | <50ms | 5000 interruptions |
| Aggregate daily | O(n) | <50ms | 5000 interruptions |
| Aggregate source | O(n) | <50ms | 5000 interruptions |
| Export | O(n) | <100ms | 5000 interruptions |
| Import | O(n*m) | <500ms | 5000 interruptions |

**Note**: Times measured on mid-range devices. Actual performance will vary by device capability.
