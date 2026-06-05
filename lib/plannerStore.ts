"use client";

import { useEffect, useMemo, useState } from "react";
import { isLocalDate, toLocalDateInputValue } from "./date";
import { validateSignalLimit } from "./signalLimit";
import type { DayPlan, Goal, Impediment, PlannerStorageSnapshot, StorageNoticeKind, Task, TaskCategory, TaskStatus } from "./plannerTypes";

const STORAGE_KEY = "signal-noise-planner:v1";
const STORAGE_VERSION = 1;

type PlannerState = PlannerStorageSnapshot;
export type TaskInput = { title: string; notes: string; date: string; category: TaskCategory; status: TaskStatus };
export type TextRecordInput = { title: string; description: string };

const emptySnapshot = (date = toLocalDateInputValue()): PlannerState => ({
  version: STORAGE_VERSION,
  tasks: [],
  goals: [],
  impediments: [],
  lastSelectedDate: date
});

function createId(prefix: string): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

function isTask(value: unknown): value is Task {
  const task = value as Task;
  return Boolean(task)
    && typeof task.id === "string"
    && typeof task.title === "string"
    && typeof task.notes === "string"
    && isLocalDate(task.date)
    && (task.category === "signal" || task.category === "noise")
    && (task.status === "active" || task.status === "completed")
    && typeof task.createdAt === "string"
    && typeof task.updatedAt === "string";
}

function isGoal(value: unknown): value is Goal {
  const goal = value as Goal;
  return Boolean(goal)
    && typeof goal.id === "string"
    && typeof goal.title === "string"
    && typeof goal.description === "string"
    && (goal.status === "active" || goal.status === "completed")
    && typeof goal.createdAt === "string"
    && typeof goal.updatedAt === "string";
}

function isImpediment(value: unknown): value is Impediment {
  const impediment = value as Impediment;
  return Boolean(impediment)
    && typeof impediment.id === "string"
    && typeof impediment.title === "string"
    && typeof impediment.description === "string"
    && (impediment.status === "active" || impediment.status === "resolved")
    && typeof impediment.createdAt === "string"
    && typeof impediment.updatedAt === "string";
}

function parseSnapshot(raw: string | null): { snapshot: PlannerState; notice: StorageNoticeKind } {
  if (!raw) {
    return { snapshot: emptySnapshot(), notice: "cleared" };
  }

  try {
    const parsed = JSON.parse(raw) as PlannerStorageSnapshot;
    if (parsed.version !== STORAGE_VERSION || !Array.isArray(parsed.tasks) || !Array.isArray(parsed.goals) || !Array.isArray(parsed.impediments)) {
      return { snapshot: emptySnapshot(), notice: "invalid" };
    }

    if (!parsed.tasks.every(isTask) || !parsed.goals.every(isGoal) || !parsed.impediments.every(isImpediment)) {
      return { snapshot: emptySnapshot(), notice: "invalid" };
    }

    return {
      snapshot: {
        version: STORAGE_VERSION,
        tasks: parsed.tasks,
        goals: parsed.goals,
        impediments: parsed.impediments,
        lastSelectedDate: parsed.lastSelectedDate && isLocalDate(parsed.lastSelectedDate) ? parsed.lastSelectedDate : toLocalDateInputValue()
      },
      notice: "available"
    };
  } catch {
    return { snapshot: emptySnapshot(), notice: "invalid" };
  }
}

function buildDayPlan(snapshot: PlannerState, date: string): DayPlan {
  const tasksForDay = snapshot.tasks.filter((task) => task.date === date);
  return {
    date,
    activeSignals: tasksForDay.filter((task) => task.status === "active" && task.category === "signal"),
    activeNoise: tasksForDay.filter((task) => task.status === "active" && task.category === "noise"),
    completedTasks: tasksForDay.filter((task) => task.status === "completed")
  };
}

export function usePlannerStore() {
  const [snapshot, setSnapshot] = useState<PlannerState>(() => emptySnapshot());
  const [storageNotice, setStorageNotice] = useState<StorageNoticeKind>("available");
  const [validationMessage, setValidationMessage] = useState("");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const loaded = parseSnapshot(window.localStorage.getItem(STORAGE_KEY));
      setSnapshot(loaded.snapshot);
      setStorageNotice(loaded.notice);
    } catch {
      setSnapshot(emptySnapshot());
      setStorageNotice("unavailable");
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
      if (storageNotice === "failed" || storageNotice === "unavailable") {
        setStorageNotice("available");
      }
    } catch {
      setStorageNotice("failed");
    }
  }, [hydrated, snapshot, storageNotice]);

  const selectedDate = snapshot.lastSelectedDate || toLocalDateInputValue();
  const dayPlan = useMemo(() => buildDayPlan(snapshot, selectedDate), [snapshot, selectedDate]);
  const activeGoals = useMemo(() => snapshot.goals.filter((goal) => goal.status === "active"), [snapshot.goals]);
  const activeImpediments = useMemo(() => snapshot.impediments.filter((impediment) => impediment.status === "active"), [snapshot.impediments]);

  function commit(next: PlannerState) {
    setValidationMessage("");
    setSnapshot(next);
  }

  function guardedTaskUpdate(tasks: Task[], candidate: Task): boolean {
    const limit = validateSignalLimit({
      tasks,
      date: candidate.date,
      candidateId: candidate.id,
      candidateCategory: candidate.category,
      candidateStatus: candidate.status
    });

    if (!limit.allowed) {
      setValidationMessage(limit.message || "The active signal limit has been reached for this day.");
      return false;
    }

    return true;
  }

  return {
    isReady: hydrated,
    snapshot,
    selectedDate,
    dayPlan,
    activeGoals,
    activeImpediments,
    storageNotice,
    validationMessage,
    clearValidation: () => setValidationMessage(""),
    setSelectedDate: (date: string) => {
      if (isLocalDate(date)) {
        commit({ ...snapshot, lastSelectedDate: date });
      }
    },
    addTask: (input: TaskInput) => {
      const trimmedTitle = input.title.trim();
      if (!trimmedTitle) {
        setValidationMessage("Task title is required.");
        return false;
      }

      const timestamp = nowIso();
      const task: Task = {
        id: createId("task"),
        title: trimmedTitle,
        notes: input.notes.trim(),
        date: input.date,
        category: input.category,
        status: input.status,
        createdAt: timestamp,
        updatedAt: timestamp
      };

      if (!guardedTaskUpdate(snapshot.tasks, task)) {
        return false;
      }

      commit({ ...snapshot, tasks: [...snapshot.tasks, task], lastSelectedDate: input.date });
      return true;
    },
    updateTask: (id: string, input: TaskInput) => {
      const current = snapshot.tasks.find((task) => task.id === id);
      const trimmedTitle = input.title.trim();
      if (!current || !trimmedTitle) {
        setValidationMessage("Task title is required.");
        return false;
      }

      const updated: Task = {
        ...current,
        title: trimmedTitle,
        notes: input.notes.trim(),
        date: input.date,
        category: input.category,
        status: input.status,
        updatedAt: nowIso()
      };

      if (!guardedTaskUpdate(snapshot.tasks, updated)) {
        return false;
      }

      commit({ ...snapshot, tasks: snapshot.tasks.map((task) => task.id === id ? updated : task), lastSelectedDate: input.date });
      return true;
    },
    completeTask: (id: string) => {
      commit({ ...snapshot, tasks: snapshot.tasks.map((task) => task.id === id ? { ...task, status: "completed", updatedAt: nowIso() } : task) });
    },
    reopenTask: (id: string) => {
      const current = snapshot.tasks.find((task) => task.id === id);
      if (!current) {
        return false;
      }

      const updated = { ...current, status: "active" as const, updatedAt: nowIso() };
      if (!guardedTaskUpdate(snapshot.tasks, updated)) {
        return false;
      }

      commit({ ...snapshot, tasks: snapshot.tasks.map((task) => task.id === id ? updated : task) });
      return true;
    },
    deleteTask: (id: string) => commit({ ...snapshot, tasks: snapshot.tasks.filter((task) => task.id !== id) }),
    addGoal: (input: TextRecordInput) => {
      const title = input.title.trim();
      if (!title) {
        return false;
      }
      const timestamp = nowIso();
      commit({ ...snapshot, goals: [...snapshot.goals, { id: createId("goal"), title, description: input.description.trim(), status: "active", createdAt: timestamp, updatedAt: timestamp }] });
      return true;
    },
    updateGoal: (id: string, input: TextRecordInput) => {
      const title = input.title.trim();
      if (!title) {
        return false;
      }
      commit({ ...snapshot, goals: snapshot.goals.map((goal) => goal.id === id ? { ...goal, title, description: input.description.trim(), updatedAt: nowIso() } : goal) });
      return true;
    },
    setGoalStatus: (id: string, status: Goal["status"]) => commit({ ...snapshot, goals: snapshot.goals.map((goal) => goal.id === id ? { ...goal, status, updatedAt: nowIso() } : goal) }),
    deleteGoal: (id: string) => commit({ ...snapshot, goals: snapshot.goals.filter((goal) => goal.id !== id) }),
    addImpediment: (input: TextRecordInput) => {
      const title = input.title.trim();
      if (!title) {
        return false;
      }
      const timestamp = nowIso();
      commit({ ...snapshot, impediments: [...snapshot.impediments, { id: createId("impediment"), title, description: input.description.trim(), status: "active", createdAt: timestamp, updatedAt: timestamp }] });
      return true;
    },
    updateImpediment: (id: string, input: TextRecordInput) => {
      const title = input.title.trim();
      if (!title) {
        return false;
      }
      commit({ ...snapshot, impediments: snapshot.impediments.map((impediment) => impediment.id === id ? { ...impediment, title, description: input.description.trim(), updatedAt: nowIso() } : impediment) });
      return true;
    },
    setImpedimentStatus: (id: string, status: Impediment["status"]) => commit({ ...snapshot, impediments: snapshot.impediments.map((impediment) => impediment.id === id ? { ...impediment, status, updatedAt: nowIso() } : impediment) }),
    deleteImpediment: (id: string) => commit({ ...snapshot, impediments: snapshot.impediments.filter((impediment) => impediment.id !== id) })
  };
}