"use client";

import { remainingSignalCapacity } from "@/lib/signalLimit";
import { usePlannerStore } from "@/lib/plannerStore";
import { TaskList } from "./TaskList";

export function SignalsView() {
  const planner = usePlannerStore();
  const capacity = remainingSignalCapacity(planner.snapshot.tasks, planner.selectedDate);

  if (!planner.isReady) {
    return <section className="section" aria-live="polite">Loading same-device planner...</section>;
  }

  return (
    <div className="stack">
      <section className="section">
        <div className="section-header">
          <h2>Signal day</h2>
          <span className="capacity">{planner.dayPlan.activeSignals.length}/3 active signals, {capacity} open</span>
        </div>
        <label className="field">
          <span>Selected date</span>
          <input type="date" value={planner.selectedDate} onChange={(event) => planner.setSelectedDate(event.target.value)} />
        </label>
      </section>
      <TaskList title="Active signal tasks" tasks={planner.dayPlan.activeSignals} emptyMessage="No signal tasks are selected for this day." selectedDate={planner.selectedDate} validationMessage={planner.validationMessage} onUpdate={planner.updateTask} onComplete={planner.completeTask} onReopen={planner.reopenTask} onDelete={planner.deleteTask} />
    </div>
  );
}