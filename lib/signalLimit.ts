import type { Task } from "./plannerTypes";

export const MAX_ACTIVE_SIGNALS_PER_DAY = 3;

export type SignalLimitInput = {
  tasks: Task[];
  date: string;
  candidateId?: string;
  candidateCategory: Task["category"];
  candidateStatus: Task["status"];
};

export type SignalLimitResult = {
  allowed: boolean;
  activeSignalCount: number;
  remaining: number;
  message?: string;
};

export function countActiveSignals(tasks: Task[], date: string, excludingTaskId?: string): number {
  return tasks.filter((task) => {
    return task.date === date && task.category === "signal" && task.status === "active" && task.id !== excludingTaskId;
  }).length;
}

export function remainingSignalCapacity(tasks: Task[], date: string): number {
  return Math.max(0, MAX_ACTIVE_SIGNALS_PER_DAY - countActiveSignals(tasks, date));
}

export function validateSignalLimit(input: SignalLimitInput): SignalLimitResult {
  const activeSignalCount = countActiveSignals(input.tasks, input.date, input.candidateId);
  const candidateConsumesSignal = input.candidateCategory === "signal" && input.candidateStatus === "active";
  const resultingCount = activeSignalCount + (candidateConsumesSignal ? 1 : 0);
  const remaining = Math.max(0, MAX_ACTIVE_SIGNALS_PER_DAY - resultingCount);

  if (resultingCount > MAX_ACTIVE_SIGNALS_PER_DAY) {
    return {
      allowed: false,
      activeSignalCount,
      remaining: 0,
      message: "This day already has three active signal tasks. Change a signal to noise or complete one before adding another."
    };
  }

  return { allowed: true, activeSignalCount: resultingCount, remaining };
}