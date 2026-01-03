
import React, { useState, useEffect } from 'react';
import { db } from '../services/db';
import { Task, Subject, Priority } from '../types';
import { Plus, Calendar, CheckCircle2, Circle, Trash2, Loader2, X, Clock, Tag, ListTodo } from 'lucide-react';

const TasksView: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('pending');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    due_date: new Date().toISOString().split('T')[0],
    priority: 'Medium' as Priority,
    subject_id: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [tasksData, subjectsData] = await Promise.all([
        db.tasks.list(),
        db.subjects.list()
      ]);
      setTasks(tasksData);
      setSubjects(subjectsData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;

    try {
      setSaving(true);
      await db.tasks.add({
        ...newTask,
        title: newTask.title.trim(),
        description: newTask.description.trim() || undefined,
        subject_id: newTask.subject_id || undefined
      });
      setNewTask({
        title: '',
        description: '',
        due_date: new Date().toISOString().split('T')[0],
        priority: 'Medium',
        subject_id: ''
      });
      setShowAdd(false);
      await loadData();
    } catch (error) {
      console.error('Error adding task:', error);
    } finally {
      setSaving(false);
    }
  };

  const toggleComplete = async (id: string, current: boolean) => {
    try {
      await db.tasks.update(id, { completed: !current });
      await loadData();
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await db.tasks.delete(id);
      await loadData();
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const filteredTasks = tasks.filter(t => {
    if (filter === 'pending') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  }).sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime());

  const pendingCount = tasks.filter(t => !t.completed).length;
  const completedCount = tasks.filter(t => t.completed).length;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32">
        <Loader2 size={36} className="animate-spin" style={{ color: '#3b82f6' }} />
        <p className="mt-4 text-slate-500">Loading tasks...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-start flex-wrap gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white">Tasks</h2>
          <p className="text-slate-500 mt-1">
            {pendingCount} pending · {completedCount} completed
          </p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary">
          <Plus size={20} />
          New Task
        </button>
      </div>

      {/* Filter Tabs */}
      <div
        className="flex flex-wrap sm:inline-flex items-center gap-2 p-2 rounded-2xl"
        style={{ background: 'rgba(30, 41, 59, 0.6)', border: '1px solid rgba(255,255,255,0.1)' }}
      >
        {([
          { key: 'pending', label: 'Pending', count: pendingCount },
          { key: 'all', label: 'All', count: tasks.length },
          { key: 'completed', label: 'Completed', count: completedCount }
        ] as const).map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className="flex-1 sm:flex-none px-6 py-3 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-3"
            style={{
              background: filter === f.key ? 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)' : 'transparent',
              color: filter === f.key ? 'white' : '#94a3b8',
              boxShadow: filter === f.key ? '0 4px 16px rgba(59, 130, 246, 0.3)' : 'none'
            }}
          >
            {f.label}
            <span
              className="text-xs px-2.5 py-0.5 rounded-full font-bold"
              style={{
                background: filter === f.key ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.1)',
                color: filter === f.key ? 'white' : '#64748b'
              }}
            >
              {f.count}
            </span>
          </button>
        ))}
      </div>

      {/* Add Form */}
      {showAdd && (
        <div
          className="card p-8 animate-fade-in"
          style={{
            background: 'linear-gradient(180deg, rgba(30, 41, 59, 0.9) 0%, rgba(15, 23, 42, 0.95) 100%)',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
          }}
        >
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: 'rgba(59, 130, 246, 0.2)' }}
              >
                <ListTodo size={20} style={{ color: '#60a5fa' }} />
              </div>
              <h3 className="text-xl font-semibold text-white">Create New Task</h3>
            </div>
            <button onClick={() => setShowAdd(false)} className="btn-icon">
              <X size={22} />
            </button>
          </div>

          <form onSubmit={handleAddTask} className="space-y-6">
            <div>
              <label>Task Title</label>
              <input
                autoFocus
                required
                type="text"
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                placeholder="What needs to be done?"
              />
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label>Subject</label>
                <select
                  value={newTask.subject_id}
                  onChange={(e) => setNewTask({ ...newTask, subject_id: e.target.value })}
                >
                  <option value="">General</option>
                  {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label>Due Date</label>
                <input
                  type="date"
                  value={newTask.due_date}
                  onChange={(e) => setNewTask({ ...newTask, due_date: e.target.value })}
                />
              </div>
              <div>
                <label>Priority</label>
                <select
                  value={newTask.priority}
                  onChange={(e) => setNewTask({ ...newTask, priority: e.target.value as Priority })}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>

            <div>
              <label>Description (Optional)</label>
              <textarea
                rows={3}
                value={newTask.description}
                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                placeholder="Add more details..."
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <button type="button" onClick={() => setShowAdd(false)} className="btn-secondary" disabled={saving}>
                Cancel
              </button>
              <button type="submit" className="btn-primary" disabled={saving || !newTask.title.trim()}>
                {saving ? <Loader2 size={20} className="animate-spin" /> : <Plus size={20} />}
                Create Task
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Empty State */}
      {filteredTasks.length === 0 && (
        <div
          className="card p-16 text-center"
          style={{ background: 'rgba(30, 41, 59, 0.4)', border: '2px dashed rgba(255,255,255,0.1)' }}
        >
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6"
            style={{
              background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(139, 92, 246, 0.2) 100%)'
            }}
          >
            <CheckCircle2 size={36} style={{ color: '#60a5fa' }} />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">
            {filter === 'completed' ? 'No completed tasks' : filter === 'pending' ? 'All caught up!' : 'No tasks yet'}
          </h3>
          <p className="text-slate-500 mb-8">
            {filter === 'pending' ? 'Great job completing all your tasks!' : 'Create a task to get started'}
          </p>
          {filter !== 'completed' && (
            <button onClick={() => setShowAdd(true)} className="btn-primary">
              <Plus size={20} />
              Create Task
            </button>
          )}
        </div>
      )}

      {/* Tasks List */}
      {filteredTasks.length > 0 && (
        <div className="space-y-3">
          {filteredTasks.map((task, index) => {
            const subject = subjects.find(s => s.id === task.subject_id);
            const isOverdue = !task.completed && new Date(task.due_date).setHours(0, 0, 0, 0) < new Date().setHours(0, 0, 0, 0);
            const isToday = task.due_date === new Date().toISOString().split('T')[0];

            return (
              <div
                key={task.id}
                className="card p-5 group animate-fade-in"
                style={{
                  animationDelay: `${index * 40}ms`,
                  opacity: task.completed ? 0.5 : 1,
                  background: isOverdue ? 'linear-gradient(90deg, rgba(239, 68, 68, 0.1) 0%, transparent 30%)' : undefined,
                  borderLeftColor: isOverdue ? '#ef4444' : isToday ? '#f59e0b' : undefined,
                  borderLeftWidth: isOverdue || isToday ? '3px' : undefined
                }}
              >
                <div className="flex gap-4 items-start">
                  {/* Checkbox */}
                  <button
                    onClick={() => toggleComplete(task.id, task.completed)}
                    className="mt-0.5 transition-all"
                    style={{ color: task.completed ? '#22c55e' : '#64748b' }}
                  >
                    {task.completed ? <CheckCircle2 size={26} /> : <Circle size={26} />}
                  </button>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <h4
                        className={`font-medium ${task.completed ? 'line-through' : ''}`}
                        style={{ color: task.completed ? '#64748b' : '#f8fafc' }}
                      >
                        {task.title}
                      </h4>
                      <span className={`badge ${task.priority === 'High' ? 'badge-danger' :
                        task.priority === 'Medium' ? 'badge-warning' :
                          'badge-accent'
                        }`}>
                        {task.priority}
                      </span>
                    </div>

                    {task.description && (
                      <p className="text-sm text-slate-500 mb-3 line-clamp-2">
                        {task.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-4">
                      <div
                        className="flex items-center gap-1.5 text-sm"
                        style={{ color: isOverdue ? '#f87171' : '#64748b' }}
                      >
                        <Clock size={14} />
                        <span>
                          {isToday ? 'Today' : new Date(task.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                        {isOverdue && <span className="font-medium">· Overdue</span>}
                      </div>

                      {subject && (
                        <div className="flex items-center gap-1.5 text-sm" style={{ color: '#60a5fa' }}>
                          <Tag size={14} />
                          <span>{subject.name}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Delete */}
                  <button
                    onClick={() => handleDelete(task.id)}
                    className="btn-icon opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TasksView;
