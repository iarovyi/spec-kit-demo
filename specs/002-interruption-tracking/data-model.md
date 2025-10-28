# Data Model: Interruption Tracking

**Feature**: 002-interruption-tracking  
**Date**: 2025-10-28

## Entities

### Interruption

Represents a single distraction event logged by the user.

**Fields**:

| Field | Type | Required | Description | Validation Rules |
|-------|------|----------|-------------|------------------|
| `id` | string (UUID) | Yes | Unique identifier | UUID v4 format |
| `timestamp` | string (ISO 8601) | Yes | When the interruption occurred | Valid ISO 8601 UTC string, not future date |
| `source` | InterruptionSource (enum) | Yes | Category of interruption | Must be one of predefined enum values |
| `notes` | string | No | Additional context or description | Max 1000 characters |
| `createdAt` | string (ISO 8601) | Yes | When record was created | Valid ISO 8601 UTC string |
| `updatedAt` | string (ISO 8601) | Yes | When record was last modified | Valid ISO 8601 UTC string, >= createdAt |

**TypeScript Definition**:
```typescript
interface Interruption {
  id: string;
  timestamp: string;
  source: InterruptionSource;
  notes: string;
  createdAt: string;
  updatedAt: string;
}
```

**Storage Format** (localStorage JSON):
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "timestamp": "2025-10-28T14:30:00.000Z",
  "source": "phone_call",
  "notes": "Client called about urgent bug in production",
  "createdAt": "2025-10-28T14:30:15.000Z",
  "updatedAt": "2025-10-28T14:30:15.000Z"
}
```

---

### InterruptionSource (Enum)

Predefined categories for interruption types.

**Values**:

| Enum Value | Display Label | Description |
|------------|---------------|-------------|
| `phone_call` | Phone Call | Direct phone interruption |
| `email` | Email | Email notification or checking email |
| `meeting` | Meeting | Scheduled or ad-hoc meeting |
| `colleague` | Colleague | In-person visit or instant message from coworker |
| `notification` | Notification | App notification, alert, or pop-up |
| `personal` | Personal | Personal matter (bathroom, snack, family, etc.) |
| `other` | Other | Custom interruption source |

**TypeScript Definition**:
```typescript
enum InterruptionSource {
  PHONE_CALL = 'phone_call',
  EMAIL = 'email',
  MEETING = 'meeting',
  COLLEAGUE = 'colleague',
  NOTIFICATION = 'notification',
  PERSONAL = 'personal',
  OTHER = 'other',
}
```

---

### DailyData (Derived/Aggregate)

Aggregated count of interruptions per day for chart visualization. Not stored directly - computed from Interruption entities.

**Fields**:

| Field | Type | Description |
|-------|------|-------------|
| `date` | string (YYYY-MM-DD) | Calendar date in user's local timezone |
| `count` | number | Total interruptions on this date |

**TypeScript Definition**:
```typescript
interface DailyData {
  date: string; // Format: "2025-10-28"
  count: number;
}
```

**Example**:
```json
[
  { "date": "2025-10-26", "count": 3 },
  { "date": "2025-10-27", "count": 5 },
  { "date": "2025-10-28", "count": 2 }
]
```

---

### SourceAnalysis (Derived/Aggregate)

Aggregated count of interruptions per source type for analytics view. Not stored directly - computed from Interruption entities.

**Fields**:

| Field | Type | Description |
|-------|------|-------------|
| `source` | InterruptionSource | Interruption source category |
| `count` | number | Total interruptions from this source |
| `percentage` | number | Percentage of total interruptions (optional, computed in UI) |

**TypeScript Definition**:
```typescript
interface SourceAnalysis {
  source: InterruptionSource;
  count: number;
  percentage?: number; // Computed: (count / total) * 100
}
```

**Example**:
```json
[
  { "source": "notification", "count": 45, "percentage": 30 },
  { "source": "colleague", "count": 38, "percentage": 25.3 },
  { "source": "email", "count": 32, "percentage": 21.3 },
  { "source": "meeting", "count": 20, "percentage": 13.3 },
  { "source": "phone_call", "count": 10, "percentage": 6.7 },
  { "source": "personal", "count": 5, "percentage": 3.3 }
]
```

---

## Validation Rules

### Interruption Validation Schema (Zod)

```typescript
import { z } from 'zod';

export const InterruptionSourceSchema = z.enum([
  'phone_call',
  'email',
  'meeting',
  'colleague',
  'notification',
  'personal',
  'other',
]);

export const InterruptionSchema = z.object({
  id: z.string().uuid(),
  timestamp: z.string().datetime().refine(
    (date) => new Date(date) <= new Date(),
    { message: 'Timestamp cannot be in the future' }
  ),
  source: InterruptionSourceSchema,
  notes: z.string().max(1000).default(''),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
}).refine(
  (data) => new Date(data.updatedAt) >= new Date(data.createdAt),
  { message: 'updatedAt must be >= createdAt' }
);

export type Interruption = z.infer<typeof InterruptionSchema>;
export type InterruptionSource = z.infer<typeof InterruptionSourceSchema>;
```

### Create Interruption Input Validation

```typescript
export const CreateInterruptionInputSchema = z.object({
  source: InterruptionSourceSchema,
  notes: z.string().max(1000).default(''),
  timestamp: z.string().datetime().optional(), // Optional for backdating
});

export type CreateInterruptionInput = z.infer<typeof CreateInterruptionInputSchema>;
```

### Update Interruption Input Validation

```typescript
export const UpdateInterruptionInputSchema = z.object({
  source: InterruptionSourceSchema.optional(),
  notes: z.string().max(1000).optional(),
  timestamp: z.string().datetime().optional(), // Allow timestamp update for backdating
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided' }
);

export type UpdateInterruptionInput = z.infer<typeof UpdateInterruptionInputSchema>;
```

---

## State Transitions

Interruption entities have a simple lifecycle:

```
[Create] → ACTIVE → [Update] → ACTIVE → [Delete] → DELETED
                ↑________________|
```

**States**:
1. **ACTIVE**: Normal state - interruption exists and is visible
2. **DELETED**: Removed from system (physically deleted from storage, no soft-delete)

**Transitions**:
- **Create**: User logs new interruption → ACTIVE
- **Update**: User edits source, notes, or timestamp → remains ACTIVE
- **Delete**: User removes interruption → DELETED (permanent removal)

No soft-delete or archive states needed - if user wants to remove an incorrectly logged interruption, permanent deletion is appropriate.

---

## Relationships

Interruptions are independent entities with no foreign key relationships:

- **No user association**: Single-user application, all interruptions belong to the user
- **No task/goal linkage**: Interruptions are tracked independently of what work was interrupted
- **No parent/child relationships**: Each interruption is a discrete event

Future enhancement possibility (out of scope for this feature):
- Link interruptions to active task at time of interruption
- Track "recovery time" after interruption before resuming work

---

## Storage Strategy

### LocalStorage Key Structure

```typescript
const STORAGE_KEY = 'signalNoise:interruptions';

// Storage format
{
  "signalNoise:interruptions": [
    { /* Interruption 1 */ },
    { /* Interruption 2 */ },
    // ...
  ]
}
```

### Size Considerations

**Per interruption average**:
- UUID: 36 bytes
- Timestamps (3x ISO strings): ~75 bytes
- Source enum: ~15 bytes
- Notes (average 100 chars): ~100 bytes
- JSON overhead: ~50 bytes
- **Total per interruption**: ~275 bytes

**Capacity calculation**:
- LocalStorage limit: 5-10MB (browser-dependent)
- Average interruption size: 275 bytes
- **Maximum interruptions**: ~18,000-36,000 (far exceeds 5000 target)

**Backup/Export**:
- 5000 interruptions ≈ 1.37MB JSON
- Export file size: Acceptable for download/import

### CRUD Operations

All operations follow existing localStorage patterns from tasks/goals/impediments:

```typescript
// Read all
function loadInterruptions(): Interruption[] {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
}

// Create
function saveInterruption(interruption: Interruption): void {
  const interruptions = loadInterruptions();
  interruptions.push(interruption);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(interruptions));
}

// Update
function updateInterruption(id: string, updates: Partial<Interruption>): void {
  const interruptions = loadInterruptions();
  const index = interruptions.findIndex(i => i.id === id);
  if (index !== -1) {
    interruptions[index] = { ...interruptions[index], ...updates, updatedAt: new Date().toISOString() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(interruptions));
  }
}

// Delete
function deleteInterruption(id: string): void {
  const interruptions = loadInterruptions();
  const filtered = interruptions.filter(i => i.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
}
```

---

## Migration & Compatibility

**Initial Release**: No migration needed (new feature)

**Future Considerations**:
- If schema changes, use version field in storage key
- Example: `"signalNoise:interruptions:v2"`
- Migration function to convert v1 → v2 on first load

**Export/Import Compatibility**:
- Include schema version in exported JSON
- Validate schema version on import
- Reject or migrate incompatible versions

```json
{
  "version": "1.0",
  "exportedAt": "2025-10-28T15:00:00.000Z",
  "interruptions": [ /* ... */ ]
}
```
