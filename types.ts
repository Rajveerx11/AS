
export type Priority = 'Low' | 'Medium' | 'High';
export type AttendanceStatus = 'present' | 'absent' | 'no_class';

export interface Subject {
  id: string;
  user_id: string;
  name: string;
  faculty_name?: string;
  required_percentage: number;
  total_theory_classes: number;
  total_practical_classes: number;
  attended_theory_classes: number;
  attended_practical_classes: number;
  archived: boolean;
  created_at: string;
}

export interface AttendanceRecord {
  id: string;
  user_id: string;
  subject_id: string;
  date: string; // YYYY-MM-DD
  day_of_week: string;
  status: AttendanceStatus;
  type: 'theory' | 'practical';
  topic?: string;
  created_at?: string;
}

export interface Task {
  id: string;
  user_id: string;
  subject_id?: string | null;
  title: string;
  description?: string | null;
  due_date: string;
  priority: Priority;
  completed: boolean;
  created_at: string;
}

export interface AttendanceStats {
  total: number;
  attended: number;
  percentage: number;
  canSkip: number;
  mustAttend: number;
  status: 'Safe' | 'Warning' | 'Danger';
}

export interface User {
  id: string;
  email: string;
}
