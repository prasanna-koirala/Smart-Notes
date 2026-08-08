import { SubjectItem, SavedNote, DailyTimetable } from '../types';
import { supabase, hasDatabaseConnection } from './supabase';

const SUBJECTS_KEY = 'smart_notes_subjects_v1';
const NOTES_KEY = 'smart_notes_saved_notes_v1';
const TIMETABLES_KEY = 'smart_notes_timetables_v1';

// --- SUBJECTS STORAGE ---
export const getStoredSubjects = (): SubjectItem[] => {
  try {
    const raw = localStorage.getItem(SUBJECTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    console.warn('Failed to parse local subjects:', e);
  }
  return [];
};

export const saveSubject = (name: string, code?: string, color?: string): SubjectItem => {
  const subjects = getStoredSubjects();
  const colors = [
    'from-emerald-500 to-teal-600',
    'from-blue-500 to-indigo-600',
    'from-purple-500 to-violet-600',
    'from-amber-500 to-orange-600',
    'from-rose-500 to-pink-600',
    'from-cyan-500 to-blue-600'
  ];
  const selectedColor = color || colors[subjects.length % colors.length];

  const newSubject: SubjectItem = {
    id: `subj-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    name: name.trim(),
    code: code?.trim() || name.substring(0, 4).toUpperCase(),
    color: selectedColor,
    created_at: new Date().toISOString()
  };

  const updated = [newSubject, ...subjects];
  localStorage.setItem(SUBJECTS_KEY, JSON.stringify(updated));
  return newSubject;
};

export const deleteStoredSubject = (id: string): SubjectItem[] => {
  const subjects = getStoredSubjects();
  const updated = subjects.filter(s => s.id !== id);
  localStorage.setItem(SUBJECTS_KEY, JSON.stringify(updated));

  // Also remove notes associated with this subject
  const notes = getStoredNotes();
  const updatedNotes = notes.filter(n => n.subject_id !== id);
  localStorage.setItem(NOTES_KEY, JSON.stringify(updatedNotes));

  return updated;
};

// --- NOTES STORAGE ---
export const getStoredNotes = (): SavedNote[] => {
  try {
    const raw = localStorage.getItem(NOTES_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn('Failed to parse local notes:', e);
  }
  return [];
};

export const saveNoteForSubject = (note: Omit<SavedNote, 'id' | 'created_at'>): SavedNote => {
  const notes = getStoredNotes();
  const newNote: SavedNote = {
    ...note,
    id: `note-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    created_at: new Date().toISOString()
  };
  const updated = [newNote, ...notes];
  localStorage.setItem(NOTES_KEY, JSON.stringify(updated));
  return newNote;
};

export const deleteNoteFromStorage = (noteId: string): SavedNote[] => {
  const notes = getStoredNotes();
  const updated = notes.filter(n => n.id !== noteId);
  localStorage.setItem(NOTES_KEY, JSON.stringify(updated));
  return updated;
};

export const getNotesBySubject = (subjectId: string): SavedNote[] => {
  const notes = getStoredNotes();
  return notes.filter(n => n.subject_id === subjectId);
};

// --- TIMETABLES STORAGE ---
export const getStoredTimetables = (): DailyTimetable[] => {
  try {
    const raw = localStorage.getItem(TIMETABLES_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn('Failed to parse local timetables:', e);
  }
  return [];
};

export const saveDailyTimetable = (timetable: Omit<DailyTimetable, 'id' | 'created_at'>): DailyTimetable => {
  const timetables = getStoredTimetables();
  // Check if timetable for this date already exists, update or insert
  const existingIdx = timetables.findIndex(t => t.date === timetable.date);
  
  const newEntry: DailyTimetable = {
    ...timetable,
    id: existingIdx >= 0 ? timetables[existingIdx].id : `tt-${Date.now()}`,
    created_at: existingIdx >= 0 ? timetables[existingIdx].created_at : new Date().toISOString()
  };

  let updated: DailyTimetable[];
  if (existingIdx >= 0) {
    updated = [...timetables];
    updated[existingIdx] = newEntry;
  } else {
    updated = [newEntry, ...timetables];
  }

  // Sort by date descending
  updated.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  localStorage.setItem(TIMETABLES_KEY, JSON.stringify(updated));
  return newEntry;
};

export const deleteTimetable = (id: string): DailyTimetable[] => {
  const timetables = getStoredTimetables();
  const updated = timetables.filter(t => t.id !== id);
  localStorage.setItem(TIMETABLES_KEY, JSON.stringify(updated));
  return updated;
};
