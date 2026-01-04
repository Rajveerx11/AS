
import { AttendanceRecord, AttendanceStats, Subject } from '../types';

export const calculateAttendance = (
  subject: Subject,
  records: AttendanceRecord[],
  type?: 'theory' | 'practical'
): AttendanceStats => {
  // Filter by type if specified
  let filteredRecords = records;
  if (type) {
    filteredRecords = records.filter(r => r.type === type || (!r.type && type === 'theory'));
  }

  // Filter out 'no_class' records - they don't count towards attendance
  const countableRecords = filteredRecords.filter(r => r.status !== 'no_class');

  const attendedFromRecords = countableRecords.filter(r => r.status === 'present').length;
  const totalFromRecords = countableRecords.length;

  // Use manual class counts if set (greater than 0), otherwise use record counts
  let total = totalFromRecords;
  let attended = attendedFromRecords;

  if (type === 'theory' && subject.total_theory_classes > 0) {
    total = subject.total_theory_classes;
    attended = subject.attended_theory_classes || 0;
  } else if (type === 'practical' && subject.total_practical_classes > 0) {
    total = subject.total_practical_classes;
    attended = subject.attended_practical_classes || 0;
  }

  const percentage = total === 0 ? 100 : (attended / total) * 100;
  const threshold = subject.required_percentage / 100;

  // S <= (attended / threshold_ratio) - total
  const canSkip = Math.max(0, Math.floor(attended / threshold - total));

  // A >= (threshold_ratio * total - attended) / (1 - threshold_ratio)
  let mustAttend = 0;
  if (percentage < subject.required_percentage) {
    mustAttend = Math.ceil((threshold * total - attended) / (1 - threshold));
  }

  let status: AttendanceStats['status'] = 'Safe';
  if (percentage < subject.required_percentage) {
    status = 'Danger';
  } else if (percentage < subject.required_percentage + 5) {
    status = 'Warning';
  }

  return { total, attended, percentage, canSkip, mustAttend, status };
};
