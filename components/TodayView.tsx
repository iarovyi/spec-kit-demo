"use client";

import { remainingSignalCapacity } from "@/lib/signalLimit";
import { formatReadableDate } from "@/lib/date";
import { usePlannerStore } from "@/lib/plannerStore";
import { StorageNotice } from "./StorageNotice";
import { TaskForm } from "./TaskForm";
import { TaskList } from "./TaskList";

export function TodayView() {
  const planner = usePlannerStore();
  const capacity = remainingSignalCapacity(planner.snapshot.tasks, planner.selectedDate);

  if (!planner.isReady) {
    return <section className="section" aria-live="polite">Loading same-device planner...</section>;
  }

  return (
    <div className="stack">
      <StorageNotice kind={planner.storageNotice} />
      <section className="section">
        <div className="section-header">
          <h2>Selected day</h2>
          <span className="capacity">{capacity} signal slot{capacity === 1 ? "" : "s"} open</span>
        </div>
        <label className="field">
          <span>Selected date</span>
          <input type="date" value={planner.selectedDate} onChange={(event) => planner.setSelectedDate(event.target.value)} />
        </label>
        <p>{formatReadableDate(planner.selectedDate)}</p>
      </section>
      <div className="grid-two">
        <section className="section">
          <div className="section-header">
            <h2>Capture work</h2>
            <span className="pill noise">Default noise</span>
          </div>
          <TaskForm selectedDate={planner.selectedDate} validationMessage={planner.validationMessage} onSubmit={(values) => planner.addTask(values)} />
        </section>
        <div className="stack">
          <TaskList title="Active signals" tasks={planner.dayPlan.activeSignals} emptyMessage="No active signal tasks for this day yet." selectedDate={planner.selectedDate} validationMessage={planner.validationMessage} onUpdate={planner.updateTask} onComplete={planner.completeTask} onReopen={planner.reopenTask} onDelete={planner.deleteTask} />
          <TaskList title="Active noise" tasks={planner.dayPlan.activeNoise} emptyMessage="No noise tasks captured for this day yet." selectedDate={planner.selectedDate} validationMessage={planner.validationMessage} onUpdate={planner.updateTask} onComplete={planner.completeTask} onReopen={planner.reopenTask} onDelete={planner.deleteTask} />
          <TaskList title="Completed review" tasks={planner.dayPlan.completedTasks} emptyMessage="Completed tasks will remain here for review." selectedDate={planner.selectedDate} validationMessage={planner.validationMessage} onUpdate={planner.updateTask} onComplete={planner.completeTask} onReopen={planner.reopenTask} onDelete={planner.deleteTask} />
        </div>
      </div>
      <section className="section">
        <div className="section-header">
          <h2>Planning context</h2>
          <span className="capacity">{planner.activeGoals.length} goals / {planner.activeImpediments.length} impediments</span>
        </div>
        <div className="grid-two">
          <div className="stack">
            <h3>Active goals</h3>
            {planner.activeGoals.length === 0 ? <p className="empty">No active goals yet.</p> : null}
            <ul className="record-list">
              {planner.activeGoals.map((goal) => <li className="record-item" data-status="active" key={goal.id}><p className="record-title">{goal.title}</p>{goal.description ? <p className="record-notes">{goal.description}</p> : null}</li>)}
            </ul>
          </div>
          <div className="stack">
            <h3>Active impediments</h3>
            {planner.activeImpediments.length === 0 ? <p className="empty">No active impediments yet.</p> : null}
            <ul className="record-list">
              {planner.activeImpediments.map((impediment) => <li className="record-item" data-status="active" key={impediment.id}><p className="record-title">{impediment.title}</p>{impediment.description ? <p className="record-notes">{impediment.description}</p> : null}</li>)}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}