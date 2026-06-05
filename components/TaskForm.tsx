"use client";

import { useEffect, useRef, useState } from "react";
import type { Task, TaskCategory, TaskStatus } from "@/lib/plannerTypes";

type TaskFormValues = {
  title: string;
  notes: string;
  date: string;
  category: TaskCategory;
  status: TaskStatus;
};

type TaskFormProps = {
  selectedDate: string;
  task?: Task;
  defaultCategory?: TaskCategory;
  validationMessage?: string;
  submitLabel?: string;
  onSubmit: (values: TaskFormValues) => boolean;
  onCancel?: () => void;
};

function valuesFromTask(task: Task | undefined, selectedDate: string, defaultCategory: TaskCategory): TaskFormValues {
  return {
    title: task?.title ?? "",
    notes: task?.notes ?? "",
    date: task?.date ?? selectedDate,
    category: task?.category ?? defaultCategory,
    status: task?.status ?? "active"
  };
}

export function TaskForm({ selectedDate, task, defaultCategory = "noise", validationMessage = "", submitLabel = "Add task", onSubmit, onCancel }: TaskFormProps) {
  const [values, setValues] = useState(() => valuesFromTask(task, selectedDate, defaultCategory));
  const [localError, setLocalError] = useState("");
  const errorRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    setValues(valuesFromTask(task, selectedDate, defaultCategory));
  }, [defaultCategory, selectedDate, task]);

  useEffect(() => {
    if (validationMessage) {
      errorRef.current?.focus();
    }
  }, [validationMessage]);

  const message = validationMessage || localError;

  return (
    <form className="form-grid" onSubmit={(event) => {
      event.preventDefault();
      if (!values.title.trim()) {
        setLocalError("Task title is required.");
        errorRef.current?.focus();
        return;
      }
      setLocalError("");
      const saved = onSubmit(values);
      if (saved && !task) {
        setValues(valuesFromTask(undefined, selectedDate, defaultCategory));
      }
    }}>
      <label className="field">
        <span>Task title</span>
        <input value={values.title} onChange={(event) => setValues({ ...values, title: event.target.value })} maxLength={160} required />
      </label>
      <label className="field">
        <span>Notes</span>
        <textarea value={values.notes} onChange={(event) => setValues({ ...values, notes: event.target.value })} maxLength={700} />
      </label>
      <label className="field">
        <span>Date</span>
        <input type="date" value={values.date} onChange={(event) => setValues({ ...values, date: event.target.value })} required />
      </label>
      <label className="field">
        <span>Category</span>
        <select value={values.category} onChange={(event) => setValues({ ...values, category: event.target.value as TaskCategory })}>
          <option value="noise">Noise</option>
          <option value="signal">Signal</option>
        </select>
      </label>
      <label className="field">
        <span>Status</span>
        <select value={values.status} onChange={(event) => setValues({ ...values, status: event.target.value as TaskStatus })}>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
        </select>
      </label>
      {message ? <p className="validation" role="alert" tabIndex={-1} ref={errorRef}>{message}</p> : null}
      <div className="actions">
        <button type="submit">{submitLabel}</button>
        {onCancel ? <button className="secondary" type="button" onClick={onCancel}>Cancel</button> : null}
      </div>
    </form>
  );
}