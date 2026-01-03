import React, { useState, useEffect } from 'react';
import { db } from '../services/db';
import { Subject, AttendanceRecord } from '../types';
import { ChevronLeft, ChevronRight, Calendar, Check, X, Clock, Loader2, MessageSquare } from 'lucide-react';

const CalendarView: React.FC = () => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState<string | null>(null);
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [records, setRecords] = useState<AttendanceRecord[]>([]);
    const [loading, setLoading] = useState(true);

    const today = new Date().toISOString().split('T')[0];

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

    // Calendar helpers
    const getDaysInMonth = (date: Date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDayOfWeek = firstDay.getDay();
        return { daysInMonth, startingDayOfWeek };
    };

    const formatDateString = (year: number, month: number, day: number) => {
        return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    };

    const getRecordsForDate = (dateStr: string) => {
        return records.filter(r => r.date === dateStr);
    };

    const getDateAttendanceSummary = (dateStr: string) => {
        const dayRecords = getRecordsForDate(dateStr);
        const present = dayRecords.filter(r => r.status === 'present').length;
        const absent = dayRecords.filter(r => r.status === 'absent').length;
        const noClass = dayRecords.filter(r => r.status === 'no_class').length;
        return { present, absent, noClass, total: dayRecords.length };
    };

    const goToPreviousMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    };

    const goToNextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    };

    const goToToday = () => {
        setCurrentDate(new Date());
        setSelectedDate(today);
    };

    const { daysInMonth, startingDayOfWeek } = getDaysInMonth(currentDate);
    const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    // Build calendar grid
    const calendarDays: (number | null)[] = [];
    for (let i = 0; i < startingDayOfWeek; i++) {
        calendarDays.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
        calendarDays.push(day);
    }

    const selectedDateRecords = selectedDate ? getRecordsForDate(selectedDate) : [];

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-32">
                <Loader2 size={36} className="animate-spin" style={{ color: '#3b82f6' }} />
                <p className="mt-4 text-slate-500">Loading calendar...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <header>
                <div className="flex items-center gap-2 text-sm font-medium mb-2" style={{ color: '#60a5fa' }}>
                    <Calendar size={16} />
                    Attendance Calendar
                </div>
                <h2
                    className="text-4xl font-bold"
                    style={{
                        background: 'linear-gradient(135deg, #fff 0%, #94a3b8 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent'
                    }}
                >
                    View History
                </h2>
                <p className="text-slate-500 mt-2">
                    Select a date to view attendance details
                </p>
            </header>

            {/* Calendar Card */}
            <div className="card p-6" style={{ background: 'rgba(30, 41, 59, 0.6)' }}>
                {/* Month Navigation */}
                <div className="flex items-center justify-between mb-6">
                    <button
                        onClick={goToPreviousMonth}
                        className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                        style={{ color: '#94a3b8' }}
                    >
                        <ChevronLeft size={24} />
                    </button>
                    <div className="flex items-center gap-4">
                        <h3 className="text-xl font-semibold text-white">{monthName}</h3>
                        <button
                            onClick={goToToday}
                            className="text-xs px-3 py-1.5 rounded-lg font-medium transition-all"
                            style={{
                                background: 'rgba(59, 130, 246, 0.15)',
                                color: '#60a5fa',
                                border: '1px solid rgba(59, 130, 246, 0.3)'
                            }}
                        >
                            Today
                        </button>
                    </div>
                    <button
                        onClick={goToNextMonth}
                        className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                        style={{ color: '#94a3b8' }}
                    >
                        <ChevronRight size={24} />
                    </button>
                </div>

                {/* Weekday Headers */}
                <div className="grid grid-cols-7 gap-1 mb-2">
                    {weekDays.map(day => (
                        <div
                            key={day}
                            className="text-center text-xs font-medium uppercase tracking-wider py-2"
                            style={{ color: '#64748b' }}
                        >
                            {day}
                        </div>
                    ))}
                </div>

                {/* Calendar Grid */}
                <div className="grid grid-cols-7 gap-1">
                    {calendarDays.map((day, index) => {
                        if (day === null) {
                            return <div key={`empty-${index}`} className="aspect-square" />;
                        }

                        const dateStr = formatDateString(
                            currentDate.getFullYear(),
                            currentDate.getMonth(),
                            day
                        );
                        const summary = getDateAttendanceSummary(dateStr);
                        const isToday = dateStr === today;
                        const isSelected = dateStr === selectedDate;
                        const hasRecords = summary.total > 0;

                        return (
                            <button
                                key={day}
                                onClick={() => setSelectedDate(dateStr)}
                                className="aspect-square rounded-xl flex flex-col items-center justify-center transition-all relative"
                                style={{
                                    background: isSelected
                                        ? 'linear-gradient(135deg, rgba(59, 130, 246, 0.3) 0%, rgba(139, 92, 246, 0.2) 100%)'
                                        : isToday
                                            ? 'rgba(59, 130, 246, 0.15)'
                                            : 'transparent',
                                    border: isToday ? '1px solid rgba(59, 130, 246, 0.4)' : '1px solid transparent',
                                    color: isSelected || isToday ? '#fff' : '#94a3b8'
                                }}
                                onMouseEnter={(e) => {
                                    if (!isSelected) {
                                        e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    if (!isSelected) {
                                        e.currentTarget.style.background = isToday ? 'rgba(59, 130, 246, 0.15)' : 'transparent';
                                    }
                                }}
                            >
                                <span className="text-sm font-medium">{day}</span>
                                {/* Attendance Indicators */}
                                {hasRecords && (
                                    <div className="flex gap-0.5 mt-1">
                                        {summary.present > 0 && (
                                            <div
                                                className="w-1.5 h-1.5 rounded-full"
                                                style={{ background: '#22c55e' }}
                                                title={`${summary.present} present`}
                                            />
                                        )}
                                        {summary.absent > 0 && (
                                            <div
                                                className="w-1.5 h-1.5 rounded-full"
                                                style={{ background: '#ef4444' }}
                                                title={`${summary.absent} absent`}
                                            />
                                        )}
                                        {summary.noClass > 0 && (
                                            <div
                                                className="w-1.5 h-1.5 rounded-full"
                                                style={{ background: '#a78bfa' }}
                                                title={`${summary.noClass} no class`}
                                            />
                                        )}
                                    </div>
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* Legend */}
                <div className="flex items-center justify-center gap-6 mt-6 pt-4 border-t border-white/10">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                        <div className="w-2 h-2 rounded-full" style={{ background: '#22c55e' }} />
                        Present
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                        <div className="w-2 h-2 rounded-full" style={{ background: '#ef4444' }} />
                        Absent
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                        <div className="w-2 h-2 rounded-full" style={{ background: '#a78bfa' }} />
                        No Class
                    </div>
                </div>
            </div>

            {/* Selected Date Details */}
            {selectedDate && (
                <section className="space-y-4 animate-fade-in">
                    <div className="flex items-center gap-3">
                        <h3 className="text-xl font-semibold text-white">
                            {new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', {
                                weekday: 'long',
                                month: 'long',
                                day: 'numeric',
                                year: 'numeric'
                            })}
                        </h3>
                        {selectedDate === today && (
                            <span className="badge" style={{
                                background: 'rgba(59, 130, 246, 0.15)',
                                color: '#60a5fa',
                                border: '1px solid rgba(59, 130, 246, 0.3)'
                            }}>Today</span>
                        )}
                    </div>

                    {selectedDateRecords.length === 0 ? (
                        <div
                            className="card p-8 text-center"
                            style={{ background: 'rgba(30, 41, 59, 0.4)', border: '1px dashed rgba(255,255,255,0.1)' }}
                        >
                            <Clock size={32} className="mx-auto mb-3" style={{ color: '#64748b' }} />
                            <p className="text-slate-500">No attendance records for this date</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {selectedDateRecords.map(record => {
                                const subject = subjects.find(s => s.id === record.subject_id);
                                if (!subject) return null;

                                return (
                                    <div
                                        key={record.id}
                                        className="card p-4 flex items-center justify-between gap-4"
                                        style={{ background: 'rgba(30, 41, 59, 0.5)' }}
                                    >
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-3 mb-1">
                                                <h4 className="font-medium text-white truncate">{subject.name}</h4>
                                                {record.type && (
                                                    <span
                                                        className="px-1.5 py-0.5 rounded text-[10px] uppercase font-bold tracking-wide border"
                                                        style={{
                                                            borderColor: record.type === 'practical' ? 'rgba(139, 92, 246, 0.3)' : 'rgba(59, 130, 246, 0.3)',
                                                            color: record.type === 'practical' ? '#a78bfa' : '#60a5fa',
                                                            background: record.type === 'practical' ? 'rgba(139, 92, 246, 0.1)' : 'rgba(59, 130, 246, 0.1)'
                                                        }}
                                                    >
                                                        {record.type}
                                                    </span>
                                                )}
                                            </div>
                                            {record.topic && (
                                                <div className="flex items-center gap-2 text-sm text-slate-400">
                                                    <MessageSquare size={14} />
                                                    <span>{record.topic}</span>
                                                </div>
                                            )}
                                        </div>
                                        <div
                                            className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium"
                                            style={{
                                                background: record.status === 'present'
                                                    ? 'rgba(34, 197, 94, 0.15)'
                                                    : record.status === 'no_class'
                                                        ? 'rgba(139, 92, 246, 0.15)'
                                                        : 'rgba(239, 68, 68, 0.15)',
                                                color: record.status === 'present'
                                                    ? '#4ade80'
                                                    : record.status === 'no_class'
                                                        ? '#a78bfa'
                                                        : '#f87171',
                                                border: `1px solid ${record.status === 'present'
                                                    ? 'rgba(34, 197, 94, 0.3)'
                                                    : record.status === 'no_class'
                                                        ? 'rgba(139, 92, 246, 0.3)'
                                                        : 'rgba(239, 68, 68, 0.3)'
                                                    }`
                                            }}
                                        >
                                            {record.status === 'present' ? <Check size={16} /> :
                                                record.status === 'no_class' ? <Calendar size={16} /> : <X size={16} />}
                                            {record.status === 'present' ? 'Present' :
                                                record.status === 'no_class' ? 'No Class' : 'Absent'}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>
            )}
        </div>
    );
};

export default CalendarView;
