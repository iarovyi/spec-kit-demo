import { describe, expect, it } from "vitest";
import { countActiveSignals, validateSignalLimit } from "../../lib/signalLimit";
import type { Task } from "../../lib/plannerTypes";

function task(overrides: Partial<Task>): Task {
  return {
    id: overrides.id || "task-1",
    title: overrides.title || "Task",
    notes: overrides.notes || "",
    date: overrides.date || "2026-06-05",
    category: overrides.category || "signal",
    status: overrides.status || "active",
    createdAt: "2026-06-05T10:00:00.000Z",
    updatedAt: "2026-06-05T10:00:00.000Z"
  };
}

describe("signal limit", () => {
  it("counts only active signals for the selected day", () => {
    const tasks = [
      task({ id: "a" }),
      task({ id: "b", status: "completed" }),
      task({ id: "c", category: "noise" }),
      task({ id: "d", date: "2026-06-06" })
    ];

    expect(countActiveSignals(tasks, "2026-06-05")).toBe(1);
  });

  it("allows the third active signal and blocks the fourth", () => {
    const tasks = [task({ id: "a" }), task({ id: "b" })];
    expect(validateSignalLimit({ tasks, date: "2026-06-05", candidateCategory: "signal", candidateStatus: "active" }).allowed).toBe(true);

    const fullDay = [...tasks, task({ id: "c" })];
    const result = validateSignalLimit({ tasks: fullDay, date: "2026-06-05", candidateCategory: "signal", candidateStatus: "active" });
    expect(result.allowed).toBe(false);
    expect(result.message).toContain("three active signal");
  });

  it("exempts completed signal tasks from the active limit", () => {
    const tasks = [task({ id: "a" }), task({ id: "b" }), task({ id: "c" })];
    const result = validateSignalLimit({ tasks, date: "2026-06-05", candidateCategory: "signal", candidateStatus: "completed" });
    expect(result.allowed).toBe(true);
  });

  it("allows category changes to noise and blocks category changes to a fourth active signal", () => {
    const tasks = [task({ id: "a" }), task({ id: "b" }), task({ id: "c" }), task({ id: "d", category: "noise" })];
    expect(validateSignalLimit({ tasks, date: "2026-06-05", candidateId: "a", candidateCategory: "noise", candidateStatus: "active" }).allowed).toBe(true);
    expect(validateSignalLimit({ tasks, date: "2026-06-05", candidateId: "d", candidateCategory: "signal", candidateStatus: "active" }).allowed).toBe(false);
  });

  it("validates moves and reopens against the destination day", () => {
    const tasks = [task({ id: "a", date: "2026-06-06" }), task({ id: "b", date: "2026-06-06" }), task({ id: "c", date: "2026-06-06" }), task({ id: "d", status: "completed" })];
    expect(validateSignalLimit({ tasks, date: "2026-06-06", candidateId: "d", candidateCategory: "signal", candidateStatus: "active" }).allowed).toBe(false);
    expect(validateSignalLimit({ tasks, date: "2026-06-07", candidateId: "d", candidateCategory: "signal", candidateStatus: "active" }).allowed).toBe(true);
  });
});