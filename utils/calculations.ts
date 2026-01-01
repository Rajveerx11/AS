
import { AttendanceRecord, AttendanceStats, Subject } from '../types';

export const calculateAttendance = (
  subject: Subject,
  records: AttendanceRecord[]
): AttendanceStats => {
  // Filter out 'no_class' records - they don't count towards attendance
  const countableRecords = records.filter(r => r.status !== 'no_class');

  const total = countableRecords.length;
  const attended = countableRecords.filter(r => r.status === 'present').length;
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
