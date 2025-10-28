'use client';

import { useState } from 'react';
import { DailyOverview } from '@/components/layout/DailyOverview';
import { TaskList } from '@/components/tasks/TaskList';
import { TaskForm, type TaskFormData } from '@/components/tasks/TaskForm';
import { useTasks } from '@/lib/hooks/useTasks';
import { getToday } from '@/lib/utils/dateUtils';
import type { Task } from '@/types';
import Link from 'next/link';

export default function Home() {
  const { tasks, createTask, updateTask, toggleTaskCompletion, deleteTask, getTodayTasks, getUnscheduledTasks } = useTasks();
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  const todayTasks = getTodayTasks();
  const unscheduledTasks = getUnscheduledTasks();

  const handleCreateTask = (data: TaskFormData) => {
    const result = createTask(data);
    if (result.success) {
      setShowForm(false);
      setError(null);
    } else {
      setError(result.error || 'Failed to create task');
    }
  };

  const handleUpdateTask = (data: TaskFormData) => {
    if (!editingTask) return;

    const result = updateTask(editingTask.id, data);
    if (result.success) {
      setEditingTask(undefined);
      setError(null);
    } else {
      setError(result.error || 'Failed to update task');
    }
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setShowForm(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this task?')) {
      deleteTask(id);
    }
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setEditingTask(undefined);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <header className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-2">Signal/Noise Time Manager</h1>
              <p className="text-foreground/70">
                Focus on what matters: Track your 3 daily signal tasks
              </p>
            </div>
            <Link
              href="/tasks"
              className="px-4 py-2 bg-foreground/10 hover:bg-foreground/20 rounded-lg font-medium transition"
            >
              View All Tasks →
            </Link>
          </div>
        </header>

        {/* Daily overview widget */}
        <div className="mb-8">
          <DailyOverview tasks={tasks} />
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-4 p-4 bg-red-100 border border-red-300 rounded-lg text-red-800" role="alert">
            {error}
          </div>
        )}

        {/* Task form */}
        {(showForm || editingTask) && (
          <div className="mb-8 p-6 bg-foreground/5 rounded-lg border-2 border-foreground/10">
            <h2 className="text-xl font-semibold mb-4">
              {editingTask ? 'Edit Task' : 'Create New Task'}
            </h2>
            <TaskForm
              task={editingTask}
              onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
              onCancel={handleCancelForm}
              submitLabel={editingTask ? 'Update Task' : 'Create Task'}
            />
          </div>
        )}

        {/* Add task button */}
        {!showForm && !editingTask && (
          <div className="mb-6">
            <button
              onClick={() => setShowForm(true)}
              className="px-6 py-3 bg-signal text-white rounded-lg font-medium hover:bg-signal-dark transition focus:outline-none focus:ring-3 focus:ring-signal/50"
            >
              + Add Task
            </button>
          </div>
        )}

        {/* Today's tasks */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">Today&apos;s Tasks</h2>
          <TaskList
            tasks={todayTasks}
            onToggleComplete={toggleTaskCompletion}
            onEdit={handleEdit}
            onDelete={handleDelete}
            emptyMessage="No tasks for today. Create your first signal task!"
          />
        </div>

        {/* Unscheduled tasks */}
        {unscheduledTasks.length > 0 && (
          <div>
            <h2 className="text-2xl font-semibold mb-4">Unscheduled Tasks</h2>
            <TaskList
              tasks={unscheduledTasks}
              onToggleComplete={toggleTaskCompletion}
              onEdit={handleEdit}
              onDelete={handleDelete}
              showCompleted={false}
            />
          </div>
        )}
      </div>
    </div>
  );
}
