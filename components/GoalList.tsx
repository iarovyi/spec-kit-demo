"use client";

import { useState } from "react";
import { usePlannerStore } from "@/lib/plannerStore";
import type { Goal } from "@/lib/plannerTypes";

function GoalForm({ goal, onSave, onCancel }: { goal?: Goal; onSave: (values: { title: string; description: string }) => boolean; onCancel?: () => void }) {
  const [title, setTitle] = useState(goal?.title ?? "");
  const [description, setDescription] = useState(goal?.description ?? "");

  return (
    <form className="form-grid" onSubmit={(event) => {
      event.preventDefault();
      if (onSave({ title, description }) && !goal) {
        setTitle("");
        setDescription("");
      }
    }}>
      <label className="field"><span>Goal title</span><input value={title} onChange={(event) => setTitle(event.target.value)} required /></label>
      <label className="field"><span>Description</span><textarea value={description} onChange={(event) => setDescription(event.target.value)} /></label>
      <div className="actions"><button type="submit">{goal ? "Save goal" : "Add goal"}</button>{onCancel ? <button className="secondary" type="button" onClick={onCancel}>Cancel</button> : null}</div>
    </form>
  );
}

export function GoalList() {
  const planner = usePlannerStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  const active = planner.snapshot.goals.filter((goal) => goal.status === "active");
  const completed = planner.snapshot.goals.filter((goal) => goal.status === "completed");

  if (!planner.isReady) {
    return <section className="section" aria-live="polite">Loading same-device planner...</section>;
  }

  function renderGoal(goal: Goal) {
    return (
      <li className="record-item" data-status={goal.status} key={goal.id}>
        {editingId === goal.id ? <GoalForm goal={goal} onSave={(values) => { const saved = planner.updateGoal(goal.id, values); if (saved) setEditingId(null); return saved; }} onCancel={() => setEditingId(null)} /> : <>
          <p className="record-title">{goal.title}</p>
          {goal.description ? <p className="record-notes">{goal.description}</p> : null}
          <div className="meta-row"><span className={`pill ${goal.status}`}>{goal.status}</span></div>
          <div className="actions"><button className="secondary" type="button" onClick={() => setEditingId(goal.id)}>Edit</button>{goal.status === "active" ? <button className="secondary" type="button" onClick={() => planner.setGoalStatus(goal.id, "completed")}>Complete</button> : <button className="secondary" type="button" onClick={() => planner.setGoalStatus(goal.id, "active")}>Reopen</button>}<button className="danger" type="button" onClick={() => planner.deleteGoal(goal.id)}>Delete</button></div>
        </>}
      </li>
    );
  }

  return <div className="stack"><section className="section"><h2>Create goal</h2><GoalForm onSave={planner.addGoal} /></section><section className="section"><h2>Active goals</h2>{active.length === 0 ? <p className="empty">No active goals yet.</p> : null}<ul className="record-list">{active.map(renderGoal)}</ul></section><section className="section"><h2>Completed goals</h2>{completed.length === 0 ? <p className="empty">Completed goals will appear here.</p> : null}<ul className="record-list">{completed.map(renderGoal)}</ul></section></div>;
}