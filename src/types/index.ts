export interface Profile {
  id: string;
  name: string;
  avatar_url: string;
  bio: string;
  semester: string;
  university: string;
  created_at: string;
}

export interface Subject {
  id: string;
  user_id: string;
  subject_name: string;
  description: string;
  semester: string;
  color: string;
  created_at: string;
}

export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskStatus = 'pending' | 'in-progress' | 'completed';

export interface Task {
  id: string;
  user_id: string;
  subject_id: string | null;
  title: string;
  description: string;
  deadline: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  created_at: string;
  subject?: Subject | null;
}

export interface Schedule {
  id: string;
  user_id: string;
  subject_id: string | null;
  date: string;
  start_time: string;
  end_time: string;
  activity: string;
  created_at: string;
  subject?: Subject | null;
}

export const SUBJECT_COLORS = [
  'emerald',
  'blue',
  'amber',
  'rose',
  'violet',
  'cyan',
  'orange',
  'pink',
  'teal',
  'indigo',
] as const;

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

export const STATUS_LABELS: Record<TaskStatus, string> = {
  pending: 'Pending',
  'in-progress': 'In Progress',
  completed: 'Completed',
};
