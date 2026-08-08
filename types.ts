
export interface UserProfile {
  id: string;
  nickname: string;
  subject: string;
  degree: string;
  avatar_url?: string;
  status?: string;
}

export interface SubjectItem {
  id: string;
  name: string;
  code?: string;
  color?: string;
  icon?: string;
  created_at: string;
}

export interface SavedNote {
  id: string;
  subject_id: string;
  subject_name: string;
  topic: string;
  summary: string;
  keyPoints: string[];
  formulas: string[];
  photos?: string[];
  created_at: string;
}

export interface TimetableSlot {
  id: string;
  timeSlot: string;
  subjectName: string;
  activity: string;
  completed: boolean;
}

export interface DailyTimetable {
  id: string;
  date: string; // e.g. "2026-08-07"
  title: string;
  slots: TimetableSlot[];
  notes?: string;
  created_at: string;
}

export interface TodoItem {
  id: string;
  user_id: string;
  task: string;
  time_table: string;
  is_completed: boolean;
  created_at: string;
}

export interface NoteAnalysis {
  summary: string;
  keyPoints: string[];
  formulas: string[];
}

export enum Page {
  AUTH = 'AUTH',
  ONBOARDING = 'ONBOARDING',
  DASHBOARD = 'DASHBOARD',
  SUBJECT_DETAIL = 'SUBJECT_DETAIL',
  TIMETABLE = 'TIMETABLE',
  CONNECTIONS = 'CONNECTIONS',
  CHAT = 'CHAT'
}
