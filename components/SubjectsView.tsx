
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { db } from '../services/db';
import { Subject, AttendanceRecord } from '../types';
import { calculateAttendance } from '../utils/calculations';
import SubjectHistoryModal from './SubjectHistoryModal';
import ConfirmModal from './ConfirmModal';
import { Plus, Trash2, AlertTriangle, CheckCircle, Loader2, X, TrendingUp, TrendingDown, BookOpen, Target, Pencil, User, Clock } from 'lucide-react';

const SubjectsView: React.FC = () => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newFaculty, setNewFaculty] = useState('');
  const [newTarget, setNewTarget] = useState(75);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [attendanceType, setAttendanceType] = useState<'theory' | 'practical'>('theory');

  // Edit state
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [editName, setEditName] = useState('');
  const [editFaculty, setEditFaculty] = useState('');
  const [editTarget, setEditTarget] = useState(75);
  const [editTheoryClasses, setEditTheoryClasses] = useState(0);
  const [editPracticalClasses, setEditPracticalClasses] = useState(0);
  const [editTheoryAttended, setEditTheoryAttended] = useState(0);
  const [editPracticalAttended, setEditPracticalAttended] = useState(0);

  // History state
  const [viewingSubject, setViewingSubject] = useState<Subject | null>(null);

  // Delete confirmation state
  const [deleteSubjectId, setDeleteSubjectId] = useState<string | null>(null);
  const subjectToDelete = subjects.find(s => s.id === deleteSubjectId);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [subjectsData, recordsData] = await Promise.all([
        db.subjects.list(),
        db.attendance.list()
      ]);
      setSubjects(subjectsData);
      setRecords(recordsData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    try {
      setSaving(true);
      await db.subjects.add({
        name: newName.trim(),
        faculty_name: newFaculty.trim(),
        required_percentage: newTarget
      });
      setNewName('');
      setNewFaculty('');
      setNewTarget(75);
      setShowAdd(false);
      await loadData();
    } catch (error) {
      console.error('Error adding subject:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await db.subjects.delete(id);
      setDeleteSubjectId(null);
      await loadData();
    } catch (error) {
      console.error('Error deleting subject:', error);
    }
  };

  const handleStartEdit = useCallback((subject: Subject) => {
    setEditingSubject(subject);
    setEditName(subject.name);
    setEditFaculty(subject.faculty_name || '');
    setEditTarget(subject.required_percentage);
    setEditTheoryClasses(subject.total_theory_classes || 0);
    setEditPracticalClasses(subject.total_practical_classes || 0);
    setEditTheoryAttended(subject.attended_theory_classes || 0);
    setEditPracticalAttended(subject.attended_practical_classes || 0);
  }, []);

  const handleCancelEdit = useCallback(() => {
    setEditingSubject(null);
    setEditName('');
    setEditFaculty('');
    setEditTarget(75);
    setEditTheoryClasses(0);
    setEditPracticalClasses(0);
    setEditTheoryAttended(0);
    setEditPracticalAttended(0);
  }, []);

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSubject || !editName.trim()) return;

    try {
      setSaving(true);
      await db.subjects.update(editingSubject.id, {
        name: editName.trim(),
        faculty_name: editFaculty.trim(),
        required_percentage: editTarget,
        total_theory_classes: editTheoryClasses,
        total_practical_classes: editPracticalClasses,
        attended_theory_classes: editTheoryAttended,
        attended_practical_classes: editPracticalAttended
      });
      setEditingSubject(null);
      setEditName('');
      setEditFaculty('');
      setEditTarget(75);
      setEditTheoryClasses(0);
      setEditPracticalClasses(0);
      setEditTheoryAttended(0);
      setEditPracticalAttended(0);
      await loadData();
    } catch (error) {
      console.error('Error updating subject:', error);
    } finally {
      setSaving(false);
    }
  };

  const getStatusGradient = (status: string) => {
    switch (status) {
      case 'Safe': return 'linear-gradient(135deg, rgba(34, 197, 94, 0.1) 0%, transparent 100%)';
      case 'Warning': return 'linear-gradient(135deg, rgba(245, 158, 11, 0.1) 0%, transparent 100%)';
      case 'Danger': return 'linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, transparent 100%)';
      default: return 'none';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Safe': return '#22c55e';
      case 'Warning': return '#f59e0b';
      case 'Danger': return '#ef4444';
      default: return '#94a3b8';
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32">
        <Loader2 size={36} className="animate-spin" style={{ color: '#3b82f6' }} />
        <p className="mt-4 text-slate-500">Loading subjects...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white">Subjects</h2>
          <p className="text-slate-500 mt-1">
            {subjects.length} subject{subjects.length !== 1 ? 's' : ''} tracked
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          {/* Attendance Type Toggle */}
          <div className="flex bg-slate-800/50 p-1 rounded-lg border border-white/10">
            <button
              onClick={() => setAttendanceType('theory')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${attendanceType === 'theory'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
            >
              Theory
            </button>
            <button
              onClick={() => setAttendanceType('practical')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${attendanceType === 'practical'
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-900/20'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
            >
              Practical
            </button>
          </div>
          <button onClick={() => setShowAdd(true)} className="btn-primary">
            <Plus size={20} />
            Add Subject
          </button>
        </div>
      </div>

      {/* Add Form Modal */}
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
                <BookOpen size={20} style={{ color: '#60a5fa' }} />
              </div>
              <h3 className="text-xl font-semibold text-white">Add New Subject</h3>
            </div>
            <button onClick={() => setShowAdd(false)} className="btn-icon">
              <X size={22} />
            </button>
          </div>

          <form onSubmit={handleAdd} className="space-y-6">
            <div>
              <label>Subject Name</label>
              <input
                autoFocus
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Operating Systems, Data Structures"
              />
            </div>
            <div>
              <label>Faculty Name (Optional)</label>
              <input
                type="text"
                value={newFaculty}
                onChange={(e) => setNewFaculty(e.target.value)}
                placeholder="e.g. Prof. Smith"
              />
            </div>
            <div>
              <label>Required Attendance (%)</label>
              <input
                type="number"
                value={newTarget}
                onChange={(e) => setNewTarget(parseInt(e.target.value) || 75)}
                min="0"
                max="100"
              />
              <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                <Target size={12} />
                Most institutions require 75% minimum attendance
              </p>
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <button type="button" onClick={() => setShowAdd(false)} className="btn-secondary" disabled={saving}>
                Cancel
              </button>
              <button type="submit" className="btn-primary" disabled={saving || !newName.trim()}>
                {saving ? <Loader2 size={20} className="animate-spin" /> : <Plus size={20} />}
                Add Subject
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Form Modal */}
      {editingSubject && (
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
                style={{ background: 'rgba(139, 92, 246, 0.2)' }}
              >
                <Pencil size={20} style={{ color: '#a78bfa' }} />
              </div>
              <h3 className="text-xl font-semibold text-white">Edit Subject</h3>
            </div>
            <button onClick={handleCancelEdit} className="btn-icon">
              <X size={22} />
            </button>
          </div>

          <form onSubmit={handleSaveEdit} className="space-y-6">
            <div>
              <label>Subject Name</label>
              <input
                autoFocus
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="e.g. Operating Systems, Data Structures"
              />
            </div>
            <div>
              <label>Faculty Name (Optional)</label>
              <input
                type="text"
                value={editFaculty}
                onChange={(e) => setEditFaculty(e.target.value)}
                placeholder="e.g. Prof. Smith"
              />
            </div>
            <div>
              <label>Required Attendance (%)</label>
              <input
                type="number"
                value={editTarget}
                onChange={(e) => setEditTarget(parseInt(e.target.value) || 75)}
                min="0"
                max="100"
              />
              <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                <Target size={12} />
                Most institutions require 75% minimum attendance
              </p>
            </div>
            {/* Theory Classes Section */}
            <div className="p-4 rounded-xl" style={{ background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
              <h4 className="text-sm font-semibold text-blue-400 mb-3">Theory Classes</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label>Total Conducted</label>
                  <input
                    type="number"
                    value={editTheoryClasses}
                    onChange={(e) => setEditTheoryClasses(parseInt(e.target.value) || 0)}
                    min="0"
                  />
                </div>
                <div>
                  <label>Attended</label>
                  <input
                    type="number"
                    value={editTheoryAttended}
                    onChange={(e) => setEditTheoryAttended(parseInt(e.target.value) || 0)}
                    min="0"
                    max={editTheoryClasses}
                  />
                </div>
              </div>
              <p className="text-xs text-slate-500 mt-2">Set Total to 0 to auto-count from daily records</p>
            </div>

            {/* Practical Classes Section */}
            <div className="p-4 rounded-xl" style={{ background: 'rgba(139, 92, 246, 0.1)', border: '1px solid rgba(139, 92, 246, 0.2)' }}>
              <h4 className="text-sm font-semibold text-purple-400 mb-3">Practical Classes</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label>Total Conducted</label>
                  <input
                    type="number"
                    value={editPracticalClasses}
                    onChange={(e) => setEditPracticalClasses(parseInt(e.target.value) || 0)}
                    min="0"
                  />
                </div>
                <div>
                  <label>Attended</label>
                  <input
                    type="number"
                    value={editPracticalAttended}
                    onChange={(e) => setEditPracticalAttended(parseInt(e.target.value) || 0)}
                    min="0"
                    max={editPracticalClasses}
                  />
                </div>
              </div>
              <p className="text-xs text-slate-500 mt-2">Set Total to 0 to auto-count from daily records</p>
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <button type="button" onClick={handleCancelEdit} className="btn-secondary" disabled={saving}>
                Cancel
              </button>
              <button type="submit" className="btn-primary" disabled={saving || !editName.trim()}>
                {saving ? <Loader2 size={20} className="animate-spin" /> : <CheckCircle size={20} />}
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Empty State */}
      {subjects.length === 0 && !showAdd && (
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
            <BookOpen size={36} style={{ color: '#60a5fa' }} />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">No subjects yet</h3>
          <p className="text-slate-500 mb-8 max-w-sm mx-auto">
            Start tracking your attendance by adding your first subject
          </p>
          <button onClick={() => setShowAdd(true)} className="btn-primary">
            <Plus size={20} />
            Add Your First Subject
          </button>
        </div>
      )}

      {/* Subjects Grid */}
      {subjects.length > 0 && (
        <div className="grid gap-6 md:grid-cols-2">
          {subjects.map((subject, index) => {
            const subRecords = records.filter(r => r.subject_id === subject.id);
            const stats = calculateAttendance(subject, subRecords, attendanceType);
            const isDanger = stats.status === 'Danger';

            return (
              <div
                key={subject.id}
                className="card group relative overflow-hidden animate-fade-in"
                style={{
                  animationDelay: `${index * 60}ms`,
                  background: getStatusGradient(stats.status)
                }}
              >
                {/* Status Bar */}
                <div
                  className="absolute top-0 left-0 right-0 h-1"
                  style={{ background: getStatusColor(stats.status) }}
                />

                <div className="p-6">
                  {/* Header */}
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex-1 min-w-0 pr-4">
                      <h3 className="text-xl font-semibold text-white truncate mb-1">
                        {subject.name}
                      </h3>
                      {subject.faculty_name && (
                        <p className="text-sm text-slate-400 mb-1 flex items-center gap-1.5">
                          <User size={12} />
                          {subject.faculty_name}
                        </p>
                      )}
                      <p className="text-sm text-slate-500">
                        Target: {subject.required_percentage}%
                      </p>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleStartEdit(subject)}
                        className="btn-icon"
                        title="Edit subject"
                      >
                        <Pencil size={18} />
                      </button>
                      <button
                        onClick={() => setViewingSubject(subject)}
                        className="btn-icon"
                        title="View History"
                      >
                        <Clock size={18} />
                      </button>
                      <button
                        onClick={() => setDeleteSubjectId(subject.id)}
                        className="btn-icon"
                        title="Delete subject"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="flex items-end gap-4 mb-6">
                    <div>
                      <p className="text-xs uppercase font-medium text-slate-500 mb-1">Attendance</p>
                      <div className="flex items-baseline gap-1">
                        <span
                          className="text-5xl font-bold"
                          style={{ color: getStatusColor(stats.status) }}
                        >
                          {stats.percentage.toFixed(0)}
                        </span>
                        <span
                          className="text-2xl font-medium"
                          style={{ color: getStatusColor(stats.status) }}
                        >
                          %
                        </span>
                      </div>
                    </div>
                    <div
                      className="flex items-center gap-2 px-3 py-2 rounded-full"
                      style={{ background: 'rgba(255,255,255,0.05)' }}
                    >
                      {isDanger ? (
                        <TrendingDown size={16} style={{ color: '#ef4444' }} />
                      ) : (
                        <TrendingUp size={16} style={{ color: '#22c55e' }} />
                      )}
                      <span className="text-sm text-slate-300">
                        {stats.attended}/{stats.total}
                      </span>
                    </div>
                  </div>

                  {/* Insight */}
                  <div
                    className="flex items-start gap-3 p-4 rounded-xl"
                    style={{
                      background: isDanger ? 'rgba(239, 68, 68, 0.1)' : 'rgba(34, 197, 94, 0.1)',
                      border: `1px solid ${isDanger ? 'rgba(239, 68, 68, 0.2)' : 'rgba(34, 197, 94, 0.2)'}`
                    }}
                  >
                    {isDanger ? (
                      <AlertTriangle size={22} style={{ color: '#ef4444', flexShrink: 0 }} />
                    ) : (
                      <CheckCircle size={22} style={{ color: '#22c55e', flexShrink: 0 }} />
                    )}
                    <div>
                      <p className="font-medium" style={{ color: isDanger ? '#f87171' : '#4ade80' }}>
                        {isDanger ? 'Action Required' : 'On Track'}
                      </p>
                      <p className="text-sm text-slate-400 mt-0.5">
                        {isDanger
                          ? `Attend next ${stats.mustAttend} classes`
                          : `Can miss ${stats.canSkip} more classes`
                        }
                      </p>
                    </div>
                  </div>

                  {/* Badge */}
                  <div className="flex justify-end mt-4">
                    <span className={`badge ${stats.status === 'Safe' ? 'badge-safe' :
                      stats.status === 'Warning' ? 'badge-warning' :
                        'badge-danger'
                      }`}>
                      {stats.status}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {viewingSubject && (
        <SubjectHistoryModal
          subject={viewingSubject}
          onClose={() => setViewingSubject(null)}
        />
      )}
      <ConfirmModal
        isOpen={!!deleteSubjectId}
        title="Delete Subject"
        message={`Are you sure you want to delete "${subjectToDelete?.name}" and all its attendance data? This action cannot be undone.`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        destructive={true}
        onConfirm={() => deleteSubjectId && handleDelete(deleteSubjectId)}
        onCancel={() => setDeleteSubjectId(null)}
      />
    </div>
  );
};

export default SubjectsView;
