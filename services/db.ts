import { supabase } from './supabase';
import { Subject, AttendanceRecord, Task } from '../types';

// Get current user ID
const getUserId = async (): Promise<string> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');
  return user.id;
};

// Helper to get day of week
const getDayOfWeek = (dateStr: string): string => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[new Date(dateStr).getDay()];
};

export const db = {
  subjects: {
    list: async (): Promise<Subject[]> => {
      const { data, error } = await supabase
        .from('subjects')
        .select('*')
        .eq('archived', false)
        .order('created_at', { ascending: true });

      if (error) throw error;
      return data || [];
    },

    add: async (subject: { name: string; faculty_name?: string; required_percentage: number; total_theory_classes?: number; total_practical_classes?: number; attended_theory_classes?: number; attended_practical_classes?: number }): Promise<Subject> => {
      const user_id = await getUserId();
      const { data, error } = await supabase
        .from('subjects')
        .insert({
          user_id,
          name: subject.name,
          faculty_name: subject.faculty_name || null,
          required_percentage: subject.required_percentage,
          total_theory_classes: subject.total_theory_classes || 0,
          total_practical_classes: subject.total_practical_classes || 0,
          attended_theory_classes: subject.attended_theory_classes || 0,
          attended_practical_classes: subject.attended_practical_classes || 0,
          archived: false
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },

    update: async (id: string, updates: Partial<Subject>): Promise<void> => {
      const { error } = await supabase
        .from('subjects')
        .update(updates)
        .eq('id', id);

      if (error) throw error;
    },

    delete: async (id: string): Promise<void> => {
      const { error } = await supabase
        .from('subjects')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },

    archive: async (id: string): Promise<void> => {
      const { error } = await supabase
        .from('subjects')
        .update({ archived: true })
        .eq('id', id);

      if (error) throw error;
    }
  },

  attendance: {
    list: async (subjectId?: string): Promise<AttendanceRecord[]> => {
      let query = supabase
        .from('attendance')
        .select('*')
        .order('date', { ascending: false });

      if (subjectId) {
        query = query.eq('subject_id', subjectId);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    },

    mark: async (subject_id: string, date: string, status: 'present' | 'absent' | 'no_class', type: 'theory' | 'practical' = 'theory', topic?: string): Promise<AttendanceRecord> => {
      const user_id = await getUserId();

      // Upsert - insert or update if exists
      const { data, error } = await supabase
        .from('attendance')
        .upsert({
          user_id,
          subject_id,
          date,
          day_of_week: getDayOfWeek(date),
          status,
          type,
          topic: topic || null
        }, {
          onConflict: 'subject_id,date,type'
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },

    getByDate: async (date: string): Promise<AttendanceRecord[]> => {
      const { data, error } = await supabase
        .from('attendance')
        .select('*')
        .eq('date', date);

      if (error) throw error;
      return data || [];
    }
  },

  tasks: {
    list: async (): Promise<Task[]> => {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('due_date', { ascending: true });

      if (error) throw error;
      return data || [];
    },

    add: async (task: {
      title: string;
      description?: string;
      due_date: string;
      priority: string;
      subject_id?: string
    }): Promise<Task> => {
      const user_id = await getUserId();
      const { data, error } = await supabase
        .from('tasks')
        .insert({
          user_id,
          title: task.title,
          description: task.description || null,
          due_date: task.due_date,
          priority: task.priority,
          subject_id: task.subject_id || null,
          completed: false
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },

    update: async (id: string, updates: Partial<Task>): Promise<void> => {
      const { error } = await supabase
        .from('tasks')
        .update(updates)
        .eq('id', id);

      if (error) throw error;
    },

    delete: async (id: string): Promise<void> => {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', id);

      if (error) throw error;
    }
  }
};
