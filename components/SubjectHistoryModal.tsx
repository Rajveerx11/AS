import React, { useState, useEffect } from 'react';
import { Subject, AttendanceRecord } from '../types';
import { db } from '../services/db';
import { calculateAttendance } from '../utils/calculations';
import { X, Calendar, Check, AlertTriangle, Clock, TrendingUp, TrendingDown, User, Book, Search } from 'lucide-react';

interface SubjectHistoryModalProps {
    subject: Subject;
    onClose: () => void;
}

const SubjectHistoryModal: React.FC<SubjectHistoryModalProps> = ({ subject, onClose }) => {
    const [records, setRecords] = useState<AttendanceRecord[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadHistory();
    }, [subject.id]);

    const loadHistory = async () => {
        try {
            setLoading(true);
            const data = await db.attendance.list(subject.id);
            setRecords(data);
        } catch (error) {
            console.error('Error loading history:', error);
        } finally {
            setLoading(false);
        }
    };

    const stats = calculateAttendance(subject, records);
    const isDanger = stats.status === 'Danger';

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'present': return '#4ade80';
            case 'absent': return '#f87171';
            case 'no_class': return '#a78bfa';
            default: return '#94a3b8';
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'present': return 'rgba(34, 197, 94, 0.15)';
            case 'absent': return 'rgba(239, 68, 68, 0.15)';
            case 'no_class': return 'rgba(139, 92, 246, 0.15)';
            default: return 'rgba(148, 163, 184, 0.1)';
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm animate-fade-in"
                onClick={onClose}
            />

            {/* Modal Content */}
            <div
                className="relative w-full max-w-2xl bg-slate-900 rounded-2xl sm:rounded-3xl border border-white/10 shadow-2xl overflow-hidden animate-scale-in flex flex-col max-h-[90vh]"
                style={{
                    background: 'linear-gradient(180deg, rgba(30, 41, 59, 0.95) 0%, rgba(15, 23, 42, 0.98) 100%)'
                }}
            >
                <div className="p-4 sm:p-6 border-b border-white/10 flex justify-between items-start shrink-0 gap-3">
                    <div className="min-w-0 flex-1">
                        <h2 className="text-xl sm:text-2xl font-bold text-white mb-1 truncate">{subject.name}</h2>
                        <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs sm:text-sm text-slate-400">
                            {subject.faculty_name && (
                                <div className="flex items-center gap-1.5">
                                    <User size={14} className="text-blue-400" />
                                    <span>{subject.faculty_name}</span>
                                </div>
                            )}
                            <div className="flex items-center gap-1.5">
                                <Clock size={14} className="text-slate-500" />
                                <span>Target: {subject.required_percentage}%</span>
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-white/5 rounded-full transition-colors text-slate-400 hover:text-white"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Stats Summary */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 p-4 sm:p-6 shrink-0 bg-white/5 mx-4 sm:mx-6 mt-4 sm:mt-6 rounded-xl sm:rounded-2xl border border-white/5">
                    <div className="text-center sm:text-center py-2 sm:py-0">
                        <p className="text-xs uppercase font-medium text-slate-500 tracking-wider mb-1">Attendance</p>
                        <p className={`text-2xl sm:text-3xl font-bold ${isDanger ? 'text-red-400' : 'text-green-400'}`}>
                            {stats.percentage.toFixed(1)}%
                        </p>
                    </div>
                    <div className="text-center border-t sm:border-t-0 sm:border-l border-white/10 py-2 sm:py-0">
                        <p className="text-xs uppercase font-medium text-slate-500 tracking-wider mb-1">Attended</p>
                        <p className="text-2xl sm:text-3xl font-bold text-white">
                            {stats.attended} <span className="text-sm text-slate-500 font-normal">/ {stats.total}</span>
                        </p>
                    </div>
                    <div className="text-center border-t sm:border-t-0 sm:border-l border-white/10 py-2 sm:py-0">
                        <p className="text-xs uppercase font-medium text-slate-500 tracking-wider mb-1">Status</p>
                        <div className="flex items-center justify-center gap-1">
                            {isDanger ? <TrendingDown size={20} className="text-red-400" /> : <TrendingUp size={20} className="text-green-400" />}
                            <span className={`text-lg font-bold ${isDanger ? 'text-red-400' : 'text-green-400'}`}>
                                {stats.status}
                            </span>
                        </div>
                    </div>
                </div>

                {/* History List */}
                <div className="p-4 sm:p-6 overflow-y-auto custom-scrollbar flex-1">
                    <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">History Log</h3>

                    {loading ? (
                        <div className="flex justify-center py-10">
                            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
                        </div>
                    ) : records.length === 0 ? (
                        <div className="text-center py-12 text-slate-500">
                            <Calendar size={48} className="mx-auto mb-3 opacity-20" />
                            <p>No attendance records found</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {records.map((record, index) => (
                                <div
                                    key={record.id}
                                    className="flex flex-col sm:flex-row sm:items-center justify-between p-3 sm:p-4 rounded-xl transition-all hover:bg-white/5 border border-transparent hover:border-white/5 group gap-3"
                                    style={{ background: 'rgba(255,255,255,0.02)' }}
                                >
                                    <div className="flex items-center gap-4">
                                        <div
                                            className="w-10 h-10 rounded-lg flex items-center justify-center text-lg font-bold border border-white/5"
                                            style={{
                                                background: 'rgba(30, 41, 59, 0.5)',
                                                color: '#94a3b8'
                                            }}
                                        >
                                            {new Date(record.date).getDate()}
                                        </div>
                                        <div>
                                            <p className="text-white font-medium">
                                                {new Date(record.date).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                                            </p>
                                            <div className="flex items-center gap-3 text-sm">
                                                <span className="text-slate-500">{record.day_of_week}</span>
                                                {record.type && (
                                                    <span className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-bold tracking-wide border ${record.type === 'practical' ? 'border-purple-500/30 text-purple-400 bg-purple-500/10' : 'border-blue-500/30 text-blue-400 bg-blue-500/10'
                                                        }`}>
                                                        {record.type}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div
                                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg border"
                                        style={{
                                            background: getStatusBadge(record.status),
                                            borderColor: `${getStatusColor(record.status)}30`,
                                            color: getStatusColor(record.status)
                                        }}
                                    >
                                        {record.status === 'present' ? <Check size={16} /> :
                                            record.status === 'absent' ? <X size={16} /> : <Calendar size={16} />}
                                        <span className="capitalize font-medium text-sm">
                                            {record.status.replace('_', ' ')}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SubjectHistoryModal;
