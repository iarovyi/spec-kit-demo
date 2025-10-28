This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

# Signal/Noise Time Manager

A time management application based on Steve Jobs' signal/noise philosophy. Focus on what matters by managing your 3 daily signal tasks.

## Features

### Core Functionality
- ✅ **3-Signal-Per-Day Limit**: Date-specific enforcement (past signals don't block today)
- ✅ **Task Management**: Create, edit, delete, and complete tasks
- ✅ **Signal/Noise Categorization**: Mark tasks as signals (important) or noise (routine)
- ✅ **Goals Management**: Define long-term goals and link tasks to them
- ✅ **Impediments Tracking**: Log blockers with severity levels and link to tasks
- ✅ **Cross-Day Management**: Visual differentiation for past incomplete signals
- ✅ **Data Export/Import**: Backup and restore your data (JSON format)

### Technical Features
- ✅ **PWA Support**: Installable app with offline support via service worker
- ✅ **LocalStorage Persistence**: All data stored locally in the browser
- ✅ **Responsive Design**: Works on desktop and mobile devices
- ✅ **Accessibility**: WCAG 2.1 AA compliant with ARIA labels
- ✅ **Error Boundaries**: Graceful error handling with recovery options
- ✅ **Toast Notifications**: User feedback system for actions
- ✅ **TypeScript**: Full type safety throughout the application
- ✅ **Next.js 16**: Static site generation with Turbopack

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Usage Guide

### Daily Workflow

1. **Start Your Day**: Visit the dashboard to see your daily overview
2. **Create Signal Tasks**: Add up to 3 important tasks per day marked as "Signal"
3. **Add Noise Tasks**: Create routine tasks as needed (no limit)
4. **Track Progress**: Check off tasks as you complete them
5. **Manage Goals**: Link tasks to long-term goals for better focus
6. **Log Impediments**: Record blockers and link them to affected tasks

### Understanding Signals vs Noise

- **Signals** 🔴: High-priority tasks that drive meaningful progress
  - Limited to 3 per day per date
  - Past signals are visually differentiated (orange border with "⏱️ Past" badge)
  - Incomplete past signals don't count against today's limit
  
- **Noise** 🔵: Routine tasks that need to be done but aren't critical
  - No daily limit
  - Important but not urgent
  - Can be completed anytime

### Task Filtering

Use the task filters to view:
- All tasks or signals/noise only
- Tasks from specific dates
- Completed or incomplete tasks
- Tasks linked to specific goals or impediments

### Data Management

**Export Data**:
1. Click your profile/menu in the navigation
2. Select "Export Data"
3. Download the JSON backup file

**Import Data**:
1. Click your profile/menu in the navigation
2. Select "Import Data"
3. Choose a previously exported JSON file
4. Confirm the import (this will replace existing data)

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Architecture

### Project Structure

```text
src/
├── app/                    # Next.js App Router pages
│   ├── goals/             # Goals management page
│   ├── impediments/       # Impediments tracking page
│   ├── tasks/             # All tasks with filters
│   ├── error.tsx          # Error boundary
│   ├── layout.tsx         # Root layout with providers
│   ├── loading.tsx        # Loading state
│   ├── not-found.tsx      # 404 page
│   └── page.tsx           # Dashboard (home)
├── components/            # React components
│   ├── goals/            # Goal-related components
│   ├── impediments/      # Impediment components
│   ├── layout/           # Navigation, SW registration
│   ├── tasks/            # Task components & filters
│   └── ui/               # Reusable UI components
├── contexts/             # React Context providers
│   ├── AppContext.tsx   # Main state management
│   └── ToastContext.tsx # Toast notifications
├── hooks/                # Custom React hooks
│   ├── useGoals.ts      # Goals CRUD operations
│   ├── useImpediments.ts # Impediments operations
│   └── useTasks.ts      # Tasks CRUD operations
├── lib/
│   ├── services/        # Business logic services
│   │   └── storageService.ts  # LocalStorage abstraction
│   ├── types/           # TypeScript type definitions
│   │   └── index.ts     # Task, Goal, Impediment types
│   ├── utils/           # Utility functions
│   │   ├── dateUtils.ts       # Date handling
│   │   ├── signalLimit.ts     # Signal limit enforcement
│   │   └── validation.ts      # Zod schemas
│   └── constants.ts     # App-wide constants
└── styles/
    └── globals.css      # Tailwind CSS v4 configuration
```

### State Management

- **AppContext**: Centralized state for tasks, goals, and impediments
- **ToastContext**: Global toast notification system
- **LocalStorage**: Browser-native persistence with versioning
- **StorageService**: Abstraction layer with error handling and versioning

### Data Models

**Task**:
```typescript
{
  id: string;           // UUID
  title: string;        // Task description
  category: 'signal' | 'noise';
  completed: boolean;
  createdAt: string;    // ISO date
  completedAt?: string; // ISO date
  goalId?: string;      // Optional goal link
}
```

**Goal**:
```typescript
{
  id: string;
  title: string;
  description?: string;
  createdAt: string;
}
```

**Impediment**:
```typescript
{
  id: string;
  title: string;
  description?: string;
  severity: 'low' | 'medium' | 'high';
  resolved: boolean;
  createdAt: string;
  resolvedAt?: string;
  taskId?: string;      // Optional task link
}
```

### PWA Features

- **Service Worker** (`public/sw.js`): Cache-first strategy for offline support
- **Manifest** (`public/manifest.json`): Installability configuration
- **Icons**: SVG icons (192x192, 512x512) with signal emoji
- **Update Notifications**: Auto-detect service worker updates with reload prompt
- **Cached Routes**: /, /tasks, /goals, /impediments, manifest, icons

### Styling

- **Tailwind CSS v4**: CSS-based `@theme` configuration (breaking change from v3)
- **Design Tokens**: Defined in `src/styles/globals.css`
- **Color Scheme**: 
  - Signal (red): #EF4444
  - Noise (blue): #3B82F6
  - Past signals (orange): #F97316
  - Dark mode: Full support with `theme(dark)` variants

## Development

### Prerequisites

- Node.js 20+ LTS
- npm 10+

### Build & Deploy

```bash
# Production build
npm run build

# Preview production build
npm start

# Run tests
npm test

# Lint code
npm run lint

# Type check
npm run type-check
```

### Testing

- **Unit Tests**: Jest for component and utility testing
- **E2E Tests**: Playwright for end-to-end workflows
- **Test Coverage**: Run `npm test -- --coverage`

### Build Output

Static site generation creates optimized HTML/CSS/JS:
- 5 static routes: /, /tasks, /goals, /impediments, /_not-found
- Service worker for offline support
- Optimized assets with content hashing

## Data Privacy

All data is stored locally in your browser's LocalStorage. No data is sent to any server. Export your data regularly to avoid loss if you clear browser data.

## Browser Support

- Chrome/Edge: 90+
- Firefox: 88+
- Safari: 14+

Service Worker requires HTTPS or localhost.

## Learn More About Next.js

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
