
import React, { useState, useEffect } from 'react';
import { db } from '../services/db';
import { Subject, AttendanceRecord, Task } from '../types';
import { calculateAttendance } from '../utils/calculations';
import { Check, X, Plus, Loader2, Calendar, ChevronRight, TrendingUp, Sparkles, BookOpen, CheckSquare, Clock, MessageSquare } from 'lucide-react';

const TodayView: React.FC = () => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [markingId, setMarkingId] = useState<string | null>(null);
  const [attendanceType, setAttendanceType] = useState<'theory' | 'practical'>('theory');
  const [expandedSubjectId, setExpandedSubjectId] = useState<string | null>(null);
  const [topicInputs, setTopicInputs] = useState<Record<string, string>>({});
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [subjectsData, recordsData, tasksData] = await Promise.all([
        db.subjects.list(),
        db.attendance.list(),
        db.tasks.list()
      ]);
      setSubjects(subjectsData);
      setRecords(recordsData);
      setTasks(tasksData.filter(t => !t.completed && t.due_date <= today));
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAttendance = async (subjectId: string, status: 'present' | 'absent' | 'no_class', topic?: string) => {
    try {
      setMarkingId(subjectId);
      await db.attendance.mark(subjectId, today, status, attendanceType, topic);
      setExpandedSubjectId(null);
      setTopicInputs(prev => ({ ...prev, [subjectId]: '' }));
      await loadData();
    } catch (error) {
      console.error('Error marking attendance:', error);
    } finally {
      setMarkingId(null);
    }
  };

  const handlePresentClick = (subjectId: string) => {
    if (expandedSubjectId === subjectId) {
      setExpandedSubjectId(null);
    } else {
      setExpandedSubjectId(subjectId);
    }
  };

  const handleTopicChange = (subjectId: string, value: string) => {
    setTopicInputs(prev => ({ ...prev, [subjectId]: value }));
  };

  const confirmPresent = (subjectId: string) => {
    const topic = topicInputs[subjectId] || '';
    markAttendance(subjectId, 'present', topic.trim() || undefined);
  };

  const getSubjectTodayRecord = (subjectId: string) => {
    return records.find(r =>
      r.subject_id === subjectId &&
      r.date === today &&
      (r.type === attendanceType || (!r.type && attendanceType === 'theory')) // Handle legacy records as theory
    );
  };

  const pendingCount = subjects.filter(s => !getSubjectTodayRecord(s.id)).length;
  const completedCount = subjects.length - pendingCount;

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32">
        <Loader2 size={36} className="animate-spin" style={{ color: '#3b82f6' }} />
        <p className="mt-4 text-slate-500">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Header */}
      <header>
        <div className="flex items-center gap-2 text-sm font-medium mb-2" style={{ color: '#60a5fa' }}>
          <Calendar size={16} />
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </div>
        <h2
          className="text-4xl font-bold"
          style={{
            background: 'linear-gradient(135deg, #fff 0%, #94a3b8 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}
        >
          {getGreeting()}
        </h2>
        {subjects.length > 0 && (
          <p className="text-slate-500 mt-2">
            {pendingCount === 0
              ? `✨ All ${attendanceType} attendance marked for today!`
              : `${pendingCount} ${attendanceType} class${pendingCount !== 1 ? 'es' : ''} pending`
            }
          </p>
        )}
      </header>

      {/* Quick Stats */}
      {subjects.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Subjects', value: subjects.length, icon: BookOpen, color: '#3b82f6' },
            { label: 'Marked Today', value: completedCount, icon: Check, color: '#22c55e' },
            { label: 'Pending', value: pendingCount, icon: Clock, color: pendingCount > 0 ? '#f59e0b' : '#64748b' },
            { label: 'Tasks Due', value: tasks.length, icon: CheckSquare, color: tasks.length > 0 ? '#ef4444' : '#64748b' }
          ].map((stat, i) => (
            <div
              key={i}
              className="card p-5"
              style={{ background: 'rgba(30, 41, 59, 0.5)' }}
            >
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs uppercase font-medium text-slate-500 tracking-wider">
                  {stat.label}
                </p>
                <stat.icon size={18} style={{ color: stat.color }} />
              </div>
              <p className="text-3xl font-bold" style={{ color: stat.color }}>
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Attendance Section */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <h3 className="text-xl font-semibold text-white">Today's Classes</h3>
            {pendingCount > 0 && (
              <span className="badge badge-warning">{pendingCount} pending</span>
            )}
          </div>

          {/* Attendance Type Toggle */}
          <div className="flex bg-slate-800/50 p-1 rounded-lg border border-white/10 self-start">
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
        </div>

        {subjects.length === 0 ? (
          <div
            className="card p-12 text-center"
            style={{ background: 'rgba(30, 41, 59, 0.4)', border: '2px dashed rgba(255,255,255,0.1)' }}
          >
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5"
              style={{
                background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(139, 92, 246, 0.2) 100%)'
              }}
            >
              <Sparkles size={28} style={{ color: '#60a5fa' }} />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Get Started</h3>
            <p className="text-slate-500 mb-6">Add subjects to start tracking attendance</p>
            <div className="flex items-center justify-center gap-2 text-sm font-medium" style={{ color: '#60a5fa' }}>
              Go to Subjects <ChevronRight size={16} />
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {subjects.map((subject, index) => {
              const stats = calculateAttendance(subject, records.filter(r => r.subject_id === subject.id), attendanceType);
              const todayRecord = getSubjectTodayRecord(subject.id);
              const isMarked = !!todayRecord;
              const isMarking = markingId === subject.id;

              return (
                <div
                  key={subject.id}
                  className="card p-5 animate-fade-in"
                  style={{
                    animationDelay: `${index * 40}ms`,
                    opacity: isMarked ? 0.6 : 1,
                    background: isMarked ? 'rgba(30, 41, 59, 0.3)' : 'rgba(30, 41, 59, 0.6)'
                  }}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-semibold text-white truncate">{subject.name}</h4>
                        <span className={`badge ${stats.status === 'Safe' ? 'badge-safe' :
                          stats.status === 'Warning' ? 'badge-warning' :
                            'badge-danger'
                          }`}>
                          {stats.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1.5">
                          <TrendingUp size={14} style={{ color: '#64748b' }} />
                          <span className="text-slate-400">
                            <strong className="text-white">{stats.percentage.toFixed(1)}%</strong>
                          </span>
                        </div>
                        <span className="text-slate-500">{stats.attended}/{stats.total} classes</span>
                      </div>
                    </div>

                    {/* Actions */}
                    {!isMarked ? (
                      <div className="flex gap-2 flex-wrap">
                        <button
                          onClick={() => markAttendance(subject.id, 'no_class')}
                          disabled={isMarking}
                          className="btn-mark"
                          style={{
                            background: 'rgba(139, 92, 246, 0.15)',
                            color: '#a78bfa',
                            border: '1px solid rgba(139, 92, 246, 0.3)'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(139, 92, 246, 0.25)';
                            e.currentTarget.style.transform = 'translateY(-2px)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'rgba(139, 92, 246, 0.15)';
                            e.currentTarget.style.transform = 'translateY(0)';
                          }}
                        >
                          {isMarking ? <Loader2 size={16} className="animate-spin" /> : <Calendar size={16} />}
                          No Class
                        </button>
                        <button
                          onClick={() => markAttendance(subject.id, 'absent')}
                          disabled={isMarking}
                          className="btn-mark btn-absent"
                        >
                          {isMarking ? <Loader2 size={16} className="animate-spin" /> : <X size={16} />}
                          Absent
                        </button>
                        <button
                          onClick={() => handlePresentClick(subject.id)}
                          disabled={isMarking}
                          className="btn-mark btn-present"
                          style={{
                            background: expandedSubjectId === subject.id ? 'rgba(34, 197, 94, 0.3)' : undefined
                          }}
                        >
                          {isMarking ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                          Present
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-end gap-2">
                        <div
                          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium"
                          style={{
                            background: todayRecord.status === 'present'
                              ? 'rgba(34, 197, 94, 0.15)'
                              : todayRecord.status === 'no_class'
                                ? 'rgba(139, 92, 246, 0.15)'
                                : 'rgba(255,255,255,0.05)',
                            color: todayRecord.status === 'present'
                              ? '#4ade80'
                              : todayRecord.status === 'no_class'
                                ? '#a78bfa'
                                : '#94a3b8',
                            border: `1px solid ${todayRecord.status === 'present'
                              ? 'rgba(34, 197, 94, 0.3)'
                              : todayRecord.status === 'no_class'
                                ? 'rgba(139, 92, 246, 0.3)'
                                : 'rgba(255,255,255,0.1)'
                              }`
                          }}
                        >
                          {todayRecord.status === 'present' ? <Check size={16} /> :
                            todayRecord.status === 'no_class' ? <Calendar size={16} /> : <X size={16} />}
                          {todayRecord.status === 'present' ? 'Present' :
                            todayRecord.status === 'no_class' ? 'No Class' : 'Absent'}
                        </div>
                        {todayRecord.status === 'present' && todayRecord.topic && (
                          <div className="flex items-center gap-2 text-xs text-slate-400">
                            <MessageSquare size={12} />
                            <span className="truncate max-w-[200px]">{todayRecord.topic}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Topic Input Section */}
                  {expandedSubjectId === subject.id && !isMarked && (
                    <div
                      className="mt-4 pt-4 border-t border-white/10 animate-fade-in"
                      style={{ animationDuration: '0.2s' }}
                    >
                      <div className="flex items-center gap-2 mb-3">
                        <MessageSquare size={16} style={{ color: '#60a5fa' }} />
                        <label className="text-sm font-medium text-slate-300" style={{ marginBottom: 0 }}>
                          What was taught today?
                        </label>
                      </div>
                      <div className="flex gap-3">
                        <input
                          type="text"
                          value={topicInputs[subject.id] || ''}
                          onChange={(e) => handleTopicChange(subject.id, e.target.value)}
                          placeholder="e.g., Introduction to Arrays, Chapter 5 concepts..."
                          className="flex-1"
                          style={{
                            padding: '12px 16px',
                            fontSize: '14px',
                            background: 'rgba(15, 23, 42, 0.6)',
                            borderRadius: '12px'
                          }}
                        />
                        <button
                          onClick={() => confirmPresent(subject.id)}
                          disabled={isMarking}
                          className="btn-primary"
                          style={{ padding: '12px 20px', borderRadius: '12px' }}
                        >
                          {isMarking ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                          Confirm
                        </button>
                      </div>
                      <p className="text-xs text-slate-500 mt-2">
                        Optional: Add a brief note about today's class topic
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Due Today Section */}
      {(tasks.length > 0 || subjects.length > 0) && (
        <section className="space-y-5">
          <h3 className="text-xl font-semibold text-white">Due Today</h3>

          {tasks.length === 0 ? (
            <div
              className="card p-5 flex items-center gap-4"
              style={{ background: 'rgba(34, 197, 94, 0.1)', border: '1px solid rgba(34, 197, 94, 0.2)' }}
            >
              <Check size={24} style={{ color: '#22c55e' }} />
              <div>
                <p className="font-medium" style={{ color: '#4ade80' }}>All clear!</p>
                <p className="text-sm text-slate-400">No tasks due today</p>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {tasks.map(task => (
                <div key={task.id} className="card p-4 flex gap-4 items-center">
                  <button
                    onClick={async () => {
                      await db.tasks.update(task.id, { completed: true });
                      loadData();
                    }}
                    className="w-6 h-6 rounded-lg flex items-center justify-center transition-all"
                    style={{
                      border: '2px solid rgba(255,255,255,0.2)',
                      background: 'transparent'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = '#3b82f6';
                      e.currentTarget.style.background = 'rgba(59, 130, 246, 0.1)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)';
                      e.currentTarget.style.background = 'transparent';
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium text-white truncate">{task.title}</h4>
                      <span className={`badge ${task.priority === 'High' ? 'badge-danger' :
                        task.priority === 'Medium' ? 'badge-warning' :
                          'badge-accent'
                        }`}>
                        {task.priority}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};

export default TodayView;
