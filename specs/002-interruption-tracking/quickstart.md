# Quickstart Guide: Interruption Tracking Feature

**Feature**: 002-interruption-tracking  
**Date**: 2025-10-28  
**For**: Developers implementing this feature

## Overview

This guide provides step-by-step instructions for implementing the interruption tracking feature in the Signal/Noise Time Management System. Follow these steps in order to ensure all dependencies are properly established.

---

## Prerequisites

- Existing Signal/Noise Manager codebase on branch `001-signal-noise-time-mgmt`
- Node.js 20+ LTS installed
- Familiarity with Next.js, React, TypeScript, and Tailwind CSS
- Understanding of localStorage API

---

## Implementation Order

### Phase 1: Core Data Layer (Day 1)

#### 1.1 Type Definitions

**File**: `signal-noise-manager/src/types/index.ts`

Add interruption types:
```typescript
// Interruption source enum
export enum InterruptionSource {
  PHONE_CALL = 'phone_call',
  EMAIL = 'email',
  MEETING = 'meeting',
  COLLEAGUE = 'colleague',
  NOTIFICATION = 'notification',
  PERSONAL = 'personal',
  OTHER = 'other',
}

// Main interruption interface
export interface Interruption {
  id: string;
  timestamp: string; // ISO 8601
  source: InterruptionSource;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

// Derived types for analytics
export interface DailyData {
  date: string; // YYYY-MM-DD
  count: number;
}

export interface SourceAnalysis {
  source: InterruptionSource;
  count: number;
  percentage?: number;
}
```

**Test**: `npm run test -- types`

---

#### 1.2 Validation Schemas

**File**: `signal-noise-manager/src/lib/models/schemas.ts`

Add Zod schemas (append to existing file):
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
});

export const CreateInterruptionInputSchema = z.object({
  source: InterruptionSourceSchema,
  notes: z.string().max(1000).default(''),
  timestamp: z.string().datetime().optional(),
});

export const UpdateInterruptionInputSchema = z.object({
  source: InterruptionSourceSchema.optional(),
  notes: z.string().max(1000).optional(),
  timestamp: z.string().datetime().optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided' }
);
```

**Test**: `npm run test -- schemas`

---

#### 1.3 Storage Layer

**File**: `signal-noise-manager/src/lib/storage/localStorage.ts`

Add interruption storage functions (append to existing file):
```typescript
const INTERRUPTIONS_KEY = 'signalNoise:interruptions';

export function loadInterruptions(): Interruption[] {
  try {
    const stored = localStorage.getItem(INTERRUPTIONS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Failed to load interruptions:', error);
    return [];
  }
}

export function saveInterruptions(interruptions: Interruption[]): void {
  try {
    localStorage.setItem(INTERRUPTIONS_KEY, JSON.stringify(interruptions));
  } catch (error) {
    console.error('Failed to save interruptions:', error);
    throw new Error('Storage quota exceeded or unavailable');
  }
}

export function clearInterruptions(): void {
  localStorage.removeItem(INTERRUPTIONS_KEY);
}
```

**Test**: `npm run test -- localStorage`

---

#### 1.4 Utility Functions

**File**: `signal-noise-manager/src/lib/utils/chartUtils.ts` (NEW)

Create chart data aggregation utilities:
```typescript
import { Interruption, DailyData, SourceAnalysis, InterruptionSource } from '@/types';

export function aggregateByDay(
  interruptions: Interruption[],
  days: number = 30
): DailyData[] {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(endDate.getDate() - days);

  // Initialize all days with 0
  const dailyMap = new Map<string, number>();
  for (let i = 0; i < days; i++) {
    const date = new Date(endDate);
    date.setDate(endDate.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    dailyMap.set(dateStr, 0);
  }

  // Count interruptions per day
  interruptions
    .filter(i => new Date(i.timestamp) >= startDate)
    .forEach(i => {
      const date = new Date(i.timestamp).toISOString().split('T')[0];
      dailyMap.set(date, (dailyMap.get(date) || 0) + 1);
    });

  return Array.from(dailyMap.entries())
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function aggregateBySource(
  interruptions: Interruption[]
): SourceAnalysis[] {
  const sourceMap = new Map<InterruptionSource, number>();

  interruptions.forEach(i => {
    sourceMap.set(i.source, (sourceMap.get(i.source) || 0) + 1);
  });

  const total = interruptions.length;
  return Array.from(sourceMap.entries())
    .map(([source, count]) => ({
      source,
      count,
      percentage: total > 0 ? (count / total) * 100 : 0,
    }))
    .sort((a, b) => b.count - a.count);
}
```

**Test**: `npm run test -- chartUtils`

---

### Phase 2: State Management (Day 2)

#### 2.1 Context Provider

**File**: `signal-noise-manager/src/contexts/InterruptionContext.tsx` (NEW)

Create interruption context:
```typescript
'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Interruption, InterruptionSource, DailyData, SourceAnalysis } from '@/types';
import { loadInterruptions, saveInterruptions, clearInterruptions } from '@/lib/storage/localStorage';
import { aggregateByDay, aggregateBySource } from '@/lib/utils/chartUtils';
import { CreateInterruptionInputSchema, UpdateInterruptionInputSchema } from '@/lib/models/schemas';

interface InterruptionContextValue {
  interruptions: Interruption[];
  isLoading: boolean;
  error: string | null;
  createInterruption: (input: CreateInterruptionInput) => Promise<Interruption>;
  updateInterruption: (id: string, updates: UpdateInterruptionInput) => Promise<Interruption>;
  deleteInterruption: (id: string) => Promise<void>;
  getInterruptionById: (id: string) => Interruption | undefined;
  getDailyData: (days: number) => DailyData[];
  getSourceAnalysis: () => SourceAnalysis[];
  exportData: () => string;
  importData: (jsonString: string) => Promise<void>;
  clearAllData: () => Promise<void>;
}

const InterruptionContext = createContext<InterruptionContextValue | undefined>(undefined);

export function InterruptionProvider({ children }: { children: ReactNode }) {
  const [interruptions, setInterruptions] = useState<Interruption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const loaded = loadInterruptions();
      setInterruptions(loaded);
    } catch (err) {
      setError('Failed to load interruptions');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createInterruption = async (input: CreateInterruptionInput): Promise<Interruption> => {
    const validated = CreateInterruptionInputSchema.parse(input);
    const now = new Date().toISOString();
    
    const interruption: Interruption = {
      id: uuidv4(),
      timestamp: validated.timestamp || now,
      source: validated.source,
      notes: validated.notes || '',
      createdAt: now,
      updatedAt: now,
    };

    const updated = [...interruptions, interruption];
    saveInterruptions(updated);
    setInterruptions(updated);
    return interruption;
  };

  // ... implement other methods ...

  const value: InterruptionContextValue = {
    interruptions,
    isLoading,
    error,
    createInterruption,
    updateInterruption,
    deleteInterruption,
    getInterruptionById,
    getDailyData: (days) => aggregateByDay(interruptions, days),
    getSourceAnalysis: () => aggregateBySource(interruptions),
    exportData,
    importData,
    clearAllData,
  };

  return (
    <InterruptionContext.Provider value={value}>
      {children}
    </InterruptionContext.Provider>
  );
}

export function useInterruptions(): InterruptionContextValue {
  const context = useContext(InterruptionContext);
  if (!context) {
    throw new Error('useInterruptions must be used within InterruptionProvider');
  }
  return context;
}
```

**Test**: `npm run test -- InterruptionContext`

---

#### 2.2 Add Provider to App Layout

**File**: `signal-noise-manager/src/app/layout.tsx`

Wrap app with InterruptionProvider:
```typescript
import { InterruptionProvider } from '@/contexts/InterruptionContext';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AppProvider>
          <ToastProvider>
            <InterruptionProvider>
              {/* existing layout content */}
              {children}
            </InterruptionProvider>
          </ToastProvider>
        </AppProvider>
      </body>
    </html>
  );
}
```

---

#### 2.3 Custom Hooks

**File**: `signal-noise-manager/src/lib/hooks/useInterruptions.ts` (NEW)

```typescript
export { useInterruptions } from '@/contexts/InterruptionContext';
```

**File**: `signal-noise-manager/src/lib/hooks/useInterruptionForm.ts` (NEW)

```typescript
// Implement form hook as per contract
```

**File**: `signal-noise-manager/src/lib/hooks/useInterruptionChart.ts` (NEW)

```typescript
// Implement chart hook as per contract
```

---

### Phase 3: UI Components (Day 3-4)

#### 3.1 Interruption Form

**File**: `signal-noise-manager/src/components/interruptions/InterruptionForm.tsx` (NEW)

```typescript
'use client';

import { useState } from 'react';
import { useInterruptions } from '@/lib/hooks/useInterruptions';
import { InterruptionSource } from '@/types';

export function InterruptionForm() {
  const { createInterruption } = useInterruptions();
  const [source, setSource] = useState<InterruptionSource>(InterruptionSource.PHONE_CALL);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      await createInterruption({ source, notes });
      setNotes('');
      // Show success toast
    } catch (error) {
      // Show error toast
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="source" className="block text-sm font-medium">
          Interruption Source
        </label>
        <select
          id="source"
          value={source}
          onChange={(e) => setSource(e.target.value as InterruptionSource)}
          className="mt-1 block w-full rounded-md border-gray-300"
        >
          {Object.entries(INTERRUPTION_SOURCE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="notes" className="block text-sm font-medium">
          Notes (optional)
        </label>
        <textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          maxLength={1000}
          rows={3}
          className="mt-1 block w-full rounded-md border-gray-300"
          placeholder="What was this interruption about?"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
      >
        {isSubmitting ? 'Logging...' : 'Log Interruption'}
      </button>
    </form>
  );
}
```

---

#### 3.2 Interruption List

**File**: `signal-noise-manager/src/components/interruptions/InterruptionList.tsx` (NEW)

Display list of interruptions with InterruptionItem components.

---

#### 3.3 Interruption Chart

**File**: `signal-noise-manager/src/components/interruptions/InterruptionChart.tsx` (NEW)

Implement CSS-based bar chart as designed in research.md.

---

#### 3.4 Source Analytics

**File**: `signal-noise-manager/src/components/interruptions/InterruptionAnalytics.tsx` (NEW)

Display source breakdown with percentages.

---

### Phase 4: Pages & Navigation (Day 5)

#### 4.1 Interruptions Page

**File**: `signal-noise-manager/src/app/interruptions/page.tsx` (NEW)

```typescript
import { InterruptionForm } from '@/components/interruptions/InterruptionForm';
import { InterruptionList } from '@/components/interruptions/InterruptionList';
import { InterruptionChart } from '@/components/interruptions/InterruptionChart';
import { InterruptionAnalytics } from '@/components/interruptions/InterruptionAnalytics';

export default function InterruptionsPage() {
  return (
    <div className="container mx-auto p-4 space-y-8">
      <h1 className="text-3xl font-bold">Interruption Tracking</h1>
      
      <section aria-labelledby="log-section">
        <h2 id="log-section" className="text-2xl font-semibold mb-4">
          Log New Interruption
        </h2>
        <InterruptionForm />
      </section>

      <section aria-labelledby="chart-section">
        <h2 id="chart-section" className="text-2xl font-semibold mb-4">
          Daily Distraction Metrics
        </h2>
        <InterruptionChart />
      </section>

      <section aria-labelledby="analytics-section">
        <h2 id="analytics-section" className="text-2xl font-semibold mb-4">
          Source Analysis
        </h2>
        <InterruptionAnalytics />
      </section>

      <section aria-labelledby="list-section">
        <h2 id="list-section" className="text-2xl font-semibold mb-4">
          Recent Interruptions
        </h2>
        <InterruptionList />
      </section>
    </div>
  );
}
```

---

#### 4.2 Update Navigation

**File**: `signal-noise-manager/src/components/layout/Navigation.tsx`

Add interruptions link:
```typescript
<nav>
  <Link href="/">Dashboard</Link>
  <Link href="/tasks">Tasks</Link>
  <Link href="/goals">Goals</Link>
  <Link href="/impediments">Impediments</Link>
  <Link href="/interruptions">Interruptions</Link> {/* NEW */}
</nav>
```

---

#### 4.3 Update Daily Overview

**File**: `signal-noise-manager/src/components/layout/DailyOverview.tsx`

Add today's interruption count:
```typescript
import { useInterruptions } from '@/lib/hooks/useInterruptions';

export function DailyOverview() {
  const { interruptions } = useInterruptions();
  
  const todayCount = interruptions.filter(i => 
    isToday(new Date(i.timestamp).toISOString().split('T')[0])
  ).length;

  return (
    <div>
      {/* existing stats */}
      <div>
        <span>Today's Interruptions:</span>
        <span className="font-bold">{todayCount}</span>
      </div>
    </div>
  );
}
```

---

### Phase 5: Testing (Day 6-7)

#### 5.1 Unit Tests

Create tests for:
- `chartUtils.test.ts`: Aggregation functions
- `useInterruptions.test.ts`: Hook behavior
- Component tests for each component

**Run**: `npm run test`

---

#### 5.2 Integration Tests

**File**: `signal-noise-manager/tests/integration/interruptions/persistence.test.tsx`

Test localStorage integration and data flow.

**Run**: `npm run test`

---

#### 5.3 E2E Tests

**Files**:
- `tests/e2e/interruptions/log-interruption.spec.ts`
- `tests/e2e/interruptions/view-chart.spec.ts`
- `tests/e2e/interruptions/analyze-sources.spec.ts`

**Run**: `npm run test:e2e`

---

#### 5.4 Accessibility Tests

Use `@axe-core/playwright` in E2E tests to validate WCAG 2.1 AA compliance.

**Run**: `npm run test:e2e`

---

### Phase 6: Documentation & Polish (Day 8)

#### 6.1 Update README

Document new interruption tracking feature in main README.

#### 6.2 Add JSDoc Comments

Ensure all public APIs have JSDoc comments.

#### 6.3 Performance Testing

Validate performance with 5000 mock interruptions:
- Chart render time
- Analytics calculation time
- Form submission time

---

## Verification Checklist

- [ ] All TypeScript types defined and exported
- [ ] Zod schemas validate correctly
- [ ] localStorage CRUD operations work
- [ ] Context provider provides all required methods
- [ ] InterruptionForm logs interruptions successfully
- [ ] InterruptionChart displays 30-day data
- [ ] InterruptionAnalytics shows source breakdown
- [ ] Navigation includes interruptions link
- [ ] Daily overview shows today's count
- [ ] All unit tests pass (100% coverage target)
- [ ] All integration tests pass
- [ ] All E2E tests pass
- [ ] Accessibility audit passes (no violations)
- [ ] Performance targets met (<15s log, <2s chart)
- [ ] Bundle size increase <50KB

---

## Common Issues & Solutions

### Issue: localStorage quota exceeded

**Solution**: Implement cleanup mechanism to archive old interruptions (>1 year) or prompt user to export/clear data.

### Issue: Chart not rendering on first load

**Solution**: Ensure useEffect dependency array includes interruptions array, and check for empty state handling.

### Issue: Timestamp timezone confusion

**Solution**: Verify all timestamps stored as ISO 8601 UTC and displayed using user's local timezone via Intl.DateTimeFormat.

### Issue: Accessibility violations in chart

**Solution**: Ensure ARIA labels on all bars, provide table alternative, and test with screen reader.

---

## Next Steps

After completing implementation:
1. Run full test suite: `npm run test && npm run test:e2e`
2. Manual QA testing with realistic data
3. Accessibility audit with screen reader
4. Performance profiling with 5000 interruptions
5. Code review with team
6. Merge to main branch
7. Deploy to production

---

## Support & References

- **Data Model**: See `data-model.md`
- **API Contracts**: See `contracts/internal-api.md`
- **Research Decisions**: See `research.md`
- **Feature Spec**: See `spec.md`
