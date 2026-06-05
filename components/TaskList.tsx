"use client";

import { useState } from "react";
import { TaskForm } from "./TaskForm";
import type { Task } from "@/lib/plannerTypes";
import type { TaskInput } from "@/lib/plannerStore";

type TaskListProps = {
  title: string;
  tasks: Task[];
  emptyMessage: string;
  selectedDate: string;
  validationMessage?: string;
  onUpdate: (id: string, values: TaskInput) => boolean;
  onComplete: (id: string) => void;
  onReopen: (id: string) => boolean;
  onDelete: (id: string) => void;
};

export function TaskList({ title, tasks, emptyMessage, selectedDate, validationMessage, onUpdate, onComplete, onReopen, onDelete }: TaskListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);

  return (
    <section className="section" aria-labelledby={`${title.replace(/\s+/g, "-").toLowerCase()}-heading`}>
      <div className="section-header">
        <h2 id={`${title.replace(/\s+/g, "-").toLowerCase()}-heading`}>{title}</h2>
        <span className="capacity">{tasks.length} item{tasks.length === 1 ? "" : "s"}</span>
      </div>
      {tasks.length === 0 ? <p className="empty">{emptyMessage}</p> : null}
      <ul className="task-list">
        {tasks.map((task) => (
          <li key={task.id} className="record-item" data-category={task.category} data-status={task.status}>
            {editingId === task.id ? (
              <TaskForm
                selectedDate={selectedDate}
                task={task}
                validationMessage={validationMessage}
                submitLabel="Save task"
                onSubmit={(values) => {
                  const saved = onUpdate(task.id, values);
                  if (saved) setEditingId(null);
                  return saved;
                }}
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <>
                <p className="record-title">{task.title}</p>
                {task.notes ? <p className="record-notes">{task.notes}</p> : null}
                <div className="meta-row">
                  <span className={`pill ${task.category}`}>{task.category}</span>
                  <span className={`pill ${task.status}`}>{task.status}</span>
                  <span>{task.date}</span>
                </div>
                <div className="actions">
                  <button className="secondary" type="button" onClick={() => setEditingId(task.id)}>Edit</button>
                  {task.status === "active" ? <button className="secondary" type="button" onClick={() => onComplete(task.id)}>Complete</button> : <button className="secondary" type="button" onClick={() => onReopen(task.id)}>Reopen</button>}
                  {task.category === "signal" ? <button className="secondary" type="button" onClick={() => onUpdate(task.id, { ...task, category: "noise" })}>Change to noise</button> : <button className="secondary" type="button" onClick={() => onUpdate(task.id, { ...task, category: "signal" })}>Mark signal</button>}
                  <button className="danger" type="button" onClick={() => onDelete(task.id)}>Delete</button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}