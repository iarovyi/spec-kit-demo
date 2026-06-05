export type TaskCategory = "signal" | "noise";
export type TaskStatus = "active" | "completed";
export type GoalStatus = "active" | "completed";
export type ImpedimentStatus = "active" | "resolved";

export type Task = {
  id: string;
  title: string;
  notes: string;
  date: string;
  category: TaskCategory;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
};

export type DayPlan = {
  date: string;
  activeSignals: Task[];
  activeNoise: Task[];
  completedTasks: Task[];
};

export type Goal = {
  id: string;
  title: string;
  description: string;
  status: GoalStatus;
  createdAt: string;
  updatedAt: string;
};

export type Impediment = {
  id: string;
  title: string;
  description: string;
  status: ImpedimentStatus;
  createdAt: string;
  updatedAt: string;
};

export type PlannerStorageSnapshot = {
  version: number;
  tasks: Task[];
  goals: Goal[];
  impediments: Impediment[];
  lastSelectedDate?: string;
};

export type StorageNoticeKind = "available" | "unavailable" | "failed" | "cleared" | "invalid";