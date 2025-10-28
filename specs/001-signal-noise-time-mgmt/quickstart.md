# Quick Start Guide: Signal/Noise Time Management System

**Feature**: Signal/Noise Time Management System  
**Tech Stack**: Next.js 14+, TypeScript, Tailwind CSS, LocalStorage  
**Last Updated**: October 28, 2025

## Prerequisites

- **Node.js**: 20.x LTS or later
- **npm**: 10.x or later (comes with Node.js)
- **Git**: For version control
- **Modern Browser**: Chrome 90+, Firefox 88+, Edge 90+, or Safari 14+

## Initial Setup

### 1. Create Next.js Project

```bash
# Create new Next.js app with TypeScript and Tailwind
npx create-next-app@latest signal-noise-manager \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --import-alias "@/*"

cd signal-noise-manager
```

### 2. Install Dependencies

```bash
# Core dependencies
npm install zod uuid

# Development dependencies
npm install --save-dev \
  @types/uuid \
  @testing-library/react \
  @testing-library/jest-dom \
  @playwright/test \
  eslint-plugin-jsx-a11y \
  @axe-core/playwright \
  next-pwa

# Optional: Bundle analyzer
npm install --save-dev @next/bundle-analyzer
```

### 3. Configure Next.js for Static Export

Edit `next.config.js`:

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',  // Enable static export
  images: {
    unoptimized: true  // Required for static export
  },
  eslint: {
    dirs: ['src']
  }
}

module.exports = nextConfig
```

### 4. Configure Tailwind for Accessibility

Edit `tailwind.config.ts`:

```typescript
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        signal: {
          DEFAULT: '#EF4444',  // Red for critical work
          light: '#FCA5A5',
          dark: '#991B1B'
        },
        noise: {
          DEFAULT: '#6B7280',  // Gray for routine work
          light: '#D1D5DB',
          dark: '#374151'
        }
      },
      // Ensure focus indicators are visible
      ringWidth: {
        DEFAULT: '3px'
      },
      ringColor: {
        DEFAULT: '#3B82F6'
      }
    },
  },
  plugins: [
    require('@tailwindcss/forms')  // Accessible form styles
  ],
}
export default config
```

### 5. Configure ESLint for Accessibility

Edit `.eslintrc.json`:

```json
{
  "extends": [
    "next/core-web-vitals",
    "plugin:jsx-a11y/recommended"
  ],
  "plugins": ["jsx-a11y"],
  "rules": {
    "jsx-a11y/anchor-is-valid": "error",
    "jsx-a11y/aria-props": "error",
    "jsx-a11y/aria-proptypes": "error",
    "jsx-a11y/aria-unsupported-elements": "error",
    "jsx-a11y/role-has-required-aria-props": "error",
    "jsx-a11y/role-supports-aria-props": "error"
  }
}
```

### 6. Configure TypeScript

`tsconfig.json` should already be created. Verify these settings:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "jsx": "preserve",
    "module": "esnext",
    "moduleResolution": "bundler",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "incremental": true,
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

## Project Structure Setup

### 7. Create Directory Structure

```bash
# Create main directories
mkdir -p src/lib/{storage,models,hooks,validation,utils}
mkdir -p src/components/{tasks,goals,impediments,common,layout}
mkdir -p src/contexts
mkdir -p src/types
mkdir -p tests/{unit,integration,e2e}
mkdir -p public/icons
```

### 8. Create Core Type Definitions

Create `src/types/index.ts`:

```typescript
export interface Task {
  id: string;
  title: string;
  description: string | null;
  assignedDate: string | null;
  categorization: 'signal' | 'noise';
  completed: boolean;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  linkedGoalId: string | null;
  linkedImpedimentIds: string[];
}

export interface Goal {
  id: string;
  title: string;
  description: string | null;
  completed: boolean;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Impediment {
  id: string;
  description: string;
  severity: 'Low' | 'Medium' | 'High';
  createdAt: string;
  updatedAt: string;
  linkedTaskIds: string[];
  resolved: boolean;
  resolutionNotes: string | null;
  resolvedAt: string | null;
}
```

### 9. Create Zod Schemas

Create `src/lib/models/schemas.ts`:

```typescript
import { z } from 'zod';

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

export const GoalSchema = z.object({
  id: z.string().uuid(),
  title: z.string().trim().min(1).max(200),
  description: z.string().max(2000).nullable(),
  completed: z.boolean(),
  completedAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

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

export type Task = z.infer<typeof TaskSchema>;
export type Goal = z.infer<typeof GoalSchema>;
export type Impediment = z.infer<typeof ImpedimentSchema>;
```

### 10. Create LocalStorage Wrapper

Create `src/lib/storage/localStorage.ts`:

```typescript
import { TaskSchema, GoalSchema, ImpedimentSchema } from '../models/schemas';
import type { Task, Goal, Impediment } from '@/types';

const STORAGE_KEYS = {
  VERSION: 'signal-noise:version',
  TASKS: 'signal-noise:tasks',
  GOALS: 'signal-noise:goals',
  IMPEDIMENTS: 'signal-noise:impediments',
} as const;

const CURRENT_VERSION = '1.0.0';

export class StorageService {
  private static validateVersion(): void {
    const version = localStorage.getItem(STORAGE_KEYS.VERSION);
    if (!version) {
      localStorage.setItem(STORAGE_KEYS.VERSION, CURRENT_VERSION);
    }
    // TODO: Add migration logic here for future versions
  }

  static getTasks(): Task[] {
    this.validateVersion();
    const data = localStorage.getItem(STORAGE_KEYS.TASKS);
    if (!data) return [];
    try {
      const parsed = JSON.parse(data);
      return TaskSchema.array().parse(parsed);
    } catch (error) {
      console.error('Failed to parse tasks:', error);
      return [];
    }
  }

  static saveTasks(tasks: Task[]): void {
    const validated = TaskSchema.array().parse(tasks);
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(validated));
  }

  static getGoals(): Goal[] {
    this.validateVersion();
    const data = localStorage.getItem(STORAGE_KEYS.GOALS);
    if (!data) return [];
    try {
      const parsed = JSON.parse(data);
      return GoalSchema.array().parse(parsed);
    } catch (error) {
      console.error('Failed to parse goals:', error);
      return [];
    }
  }

  static saveGoals(goals: Goal[]): void {
    const validated = GoalSchema.array().parse(goals);
    localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(validated));
  }

  static getImpediments(): Impediment[] {
    this.validateVersion();
    const data = localStorage.getItem(STORAGE_KEYS.IMPEDIMENTS);
    if (!data) return [];
    try {
      const parsed = JSON.parse(data);
      return ImpedimentSchema.array().parse(parsed);
    } catch (error) {
      console.error('Failed to parse impediments:', error);
      return [];
    }
  }

  static saveImpediments(impediments: Impediment[]): void {
    const validated = ImpedimentSchema.array().parse(impediments);
    localStorage.setItem(STORAGE_KEYS.IMPEDIMENTS, JSON.stringify(validated));
  }

  static clear(): void {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  }
}
```

## Development Workflow

### 11. Start Development Server

```bash
npm run dev
```

Visit `http://localhost:3000`

### 12. Run Linting

```bash
npm run lint
```

### 13. Build for Production

```bash
npm run build
```

Output will be in `out/` directory as static files.

### 14. Preview Production Build

```bash
# Install a static server
npm install -g serve

# Serve the build
serve out
```

## Testing Setup

### 15. Configure Jest

Create `jest.config.js`:

```javascript
const nextJest = require('next/jest')

const createJestConfig = nextJest({
  dir: './',
})

const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testEnvironment: 'jest-environment-jsdom',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  collectCoverageFrom: [
    'src/**/*.{js,jsx,ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/*.stories.{js,jsx,ts,tsx}',
  ],
}

module.exports = createJestConfig(customJestConfig)
```

Create `jest.setup.js`:

```javascript
import '@testing-library/jest-dom'
```

### 16. Configure Playwright

```bash
npx playwright install
```

Create `playwright.config.ts`:

```typescript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
});
```

### 17. Add Test Scripts

Edit `package.json`:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "test": "jest --watch",
    "test:ci": "jest --ci --coverage",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui"
  }
}
```

## Common Commands

```bash
# Development
npm run dev              # Start dev server
npm run lint             # Run ESLint
npm run build            # Build for production

# Testing
npm run test             # Run unit tests (watch mode)
npm run test:ci          # Run unit tests once with coverage
npm run test:e2e         # Run E2E tests
npm run test:e2e:ui      # Run E2E tests with UI

# Production
npm run build            # Build static export
serve out                # Serve production build locally
```

## Troubleshooting

### LocalStorage Not Working

**Issue**: Data not persisting  
**Solution**: Check browser privacy settings. LocalStorage requires enabled cookies.

### Build Errors with Images

**Issue**: Image optimization error during build  
**Solution**: Ensure `images: { unoptimized: true }` is in `next.config.js`

### Accessibility Warnings

**Issue**: ESLint jsx-a11y errors  
**Solution**: Fix accessibility issues or justify suppression with comment

### TypeScript Errors

**Issue**: Type errors in components  
**Solution**: Run `npm run build` to see full type check output

## Next Steps

1. **Implement User Story P1**: Daily Signal Task Management
   - Create TaskList component
   - Implement useTasks hook
   - Build TaskForm for creation
   - Add signal limit enforcement

2. **Add Routing**: Set up app directory pages
   - `/` - Dashboard (today's signals)
   - `/tasks` - All tasks view
   - `/goals` - Goals management
   - `/impediments` - Impediments tracking

3. **Implement Testing**: Start with P1 acceptance scenarios
   - Unit tests for useTasks
   - Integration tests for task creation
   - E2E tests for signal limit

4. **Progressive Enhancement**: Add PWA features
   - Service worker
   - Offline support
   - Install prompt

## Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Zod Validation](https://zod.dev)
- [Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [Playwright](https://playwright.dev)
- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)

## Support

- Spec: `specs/001-signal-noise-time-mgmt/spec.md`
- Data Model: `specs/001-signal-noise-time-mgmt/data-model.md`
- API Contracts: `specs/001-signal-noise-time-mgmt/contracts/internal-api.md`
- Research: `specs/001-signal-noise-time-mgmt/research.md`
