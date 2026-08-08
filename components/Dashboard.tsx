import React, { useState, useEffect } from 'react';
import { UserProfile, SubjectItem, SavedNote } from '../types';
import { Settings, LogOut, Camera, Plus, Sparkles, BookOpen, Bookmark, Users, ChevronRight, Trash2, Watch, Calculator, Search } from 'lucide-react';
import { getStoredSubjects, saveSubject, deleteStoredSubject, getStoredNotes } from '../services/storageService';

interface DashboardProps {
  profile: UserProfile;
  onLogout: () => void;
  setProfile: (p: UserProfile) => void;
  onGoToConnections: () => void;
  onSelectSubject: (subject: SubjectItem) => void;
  onGoToTimetable: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  profile, 
  onLogout, 
  setProfile, 
  onGoToConnections,
  onSelectSubject,
  onGoToTimetable
}) => {
  const [showSettings, setShowSettings] = useState(false);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [allNotes, setAllNotes] = useState<SavedNote[]>([]);
  
  // New Subject Input Modal / Form state
  const [showAddSubject, setShowAddSubject] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newSubjectCode, setNewSubjectCode] = useState('');

  useEffect(() => {
    // Load subjects and saved notes from storage
    const loadedSubjects = getStoredSubjects();
    setSubjects(loadedSubjects);

    const loadedNotes = getStoredNotes();
    setAllNotes(loadedNotes);
  }, [profile.id]);

  const handleAddSubjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjectName.trim()) return;

    const created = saveSubject(newSubjectName.trim(), newSubjectCode.trim());
    setSubjects(prev => [created, ...prev]);
    setNewSubjectName('');
    setNewSubjectCode('');
    setShowAddSubject(false);

    // Automatically navigate into the newly created subject workspace!
    onSelectSubject(created);
  };

  const handleDeleteSubject = (e: React.MouseEvent, id: string, name: string) => {
    e.stopPropagation();
    if (confirm(`Are you sure you want to delete "${name}"? All associated notes for this subject will also be removed.`)) {
      const updated = deleteStoredSubject(id);
      setSubjects(updated);
      setAllNotes(getStoredNotes());
    }
  };

  const getNotesCountForSubject = (subjectId: string) => {
    return allNotes.filter(n => n.subject_id === subjectId).length;
  };

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-6 duration-700">
      
      {/* Profile Header */}
      <div className="flex flex-col md:flex-row items-center justify-between bg-emerald-900 text-white rounded-[3rem] p-10 shadow-2xl relative overflow-hidden group border border-emerald-800">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full -mr-32 -mt-32 blur-3xl pointer-events-none group-hover:bg-emerald-500/20 transition-all duration-1000" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-400/5 rounded-full -ml-32 -mb-32 blur-2xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
          <div className="relative">
            <div className="w-32 h-32 rounded-[2.5rem] border-4 border-emerald-400/50 overflow-hidden bg-emerald-800 flex items-center justify-center shadow-2xl transform rotate-3 hover:rotate-0 transition-transform duration-500">
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <span className="text-4xl font-black text-emerald-300">{profile.nickname?.[0]?.toUpperCase() || '?'}</span>
              )}
            </div>
            <label className="absolute -bottom-2 -right-2 p-3 bg-emerald-500 text-emerald-900 rounded-2xl cursor-pointer hover:bg-emerald-400 transition-all shadow-xl hover:scale-110">
              <Camera size={20} />
              <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                const file = e.target.files?.[0];
                if(file) {
                   const reader = new FileReader();
                   reader.onload = (ev) => setProfile({...profile, avatar_url: ev.target?.result as string});
                   reader.readAsDataURL(file);
                }
              }} />
            </label>
          </div>
          <div className="text-center md:text-left space-y-1">
            <h2 className="text-4xl font-black tracking-tight">{profile.nickname}</h2>
            <p className="text-emerald-300 font-bold flex items-center gap-2 justify-center md:justify-start">
              <Users size={16} /> {profile.degree} • {profile.subject}
            </p>
          </div>
        </div>

        <div className="mt-8 md:mt-0 flex gap-4 relative z-10">
          {/* Quick Catchy Watch Button in Header */}
          <button 
            onClick={onGoToTimetable}
            className="p-4 bg-amber-400 text-emerald-950 hover:bg-amber-300 rounded-2xl transition-all shadow-xl font-black flex items-center gap-2 hover:scale-105"
            title="Open Time Table"
          >
            <Watch size={24} className="animate-pulse" />
            <span className="hidden sm:inline">Time Table</span>
          </button>

          <button 
            onClick={() => setShowSettings(!showSettings)}
            className="p-4 bg-white/10 hover:bg-white/20 rounded-2xl transition-all border border-white/10 backdrop-blur-md"
          >
            <Settings size={28} />
          </button>
        </div>

        {showSettings && (
          <div className="absolute top-[80%] right-10 mt-4 w-72 bg-white rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-emerald-50 p-6 z-50 text-slate-800 animate-in zoom-in-95 fade-in duration-300">
            <div className="space-y-2">
                <button 
                  onClick={onGoToTimetable}
                  className="w-full text-left px-4 py-3 hover:bg-emerald-50 rounded-2xl transition-all flex items-center gap-3 font-bold text-emerald-900"
                >
                  <Watch size={20} className="text-amber-500" /> Study Time Table
                </button>
                <div className="h-[1px] bg-emerald-50 my-2 mx-2" />
                <button 
                  onClick={onLogout}
                  className="w-full text-left px-4 py-3 hover:bg-red-50 text-red-600 rounded-2xl transition-all flex items-center gap-3 font-bold"
                >
                  <LogOut size={20} /> Logout Account
                </button>
            </div>
          </div>
        )}
      </div>

      {/* SUBJECTS MANAGEMENT SECTION */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-3xl font-black text-emerald-950 flex items-center gap-3">
              <BookOpen className="text-emerald-600" size={32} /> Your Study Subjects
            </h3>
            <p className="text-slate-600 font-medium text-sm mt-1">
              Set up your subject names to post bulky notes, extract formulas, add photo notes, and save summaries separately for each subject.
            </p>
          </div>

          <button
            onClick={() => setShowAddSubject(true)}
            className="px-8 py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black text-base shadow-xl flex items-center gap-2 transition-all hover:scale-105"
          >
            <Plus size={22} /> Set New Subject Name
          </button>
        </div>

        {/* Modal / Inline Form for Setting Subject Name */}
        {showAddSubject && (
          <div className="bg-white p-8 rounded-[2.5rem] border-2 border-emerald-300 shadow-2xl space-y-4 animate-in zoom-in-95 duration-300">
            <div className="flex justify-between items-center border-b border-emerald-100 pb-3">
              <h4 className="text-xl font-black text-emerald-900 flex items-center gap-2">
                <Plus size={20} className="text-emerald-600" /> Set New Subject Name
              </h4>
              <button 
                onClick={() => setShowAddSubject(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-sm"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleAddSubjectSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-black uppercase tracking-wider text-emerald-700">Subject Name *</label>
                  <input
                    type="text"
                    value={newSubjectName}
                    onChange={(e) => setNewSubjectName(e.target.value)}
                    placeholder="e.g. Organic Chemistry, Quantum Physics, Mathematics"
                    className="w-full px-5 py-3.5 bg-emerald-50/50 border border-emerald-200 rounded-2xl font-bold text-slate-800 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-black uppercase tracking-wider text-emerald-700">Subject Code (Optional)</label>
                  <input
                    type="text"
                    value={newSubjectCode}
                    onChange={(e) => setNewSubjectCode(e.target.value)}
                    placeholder="e.g. CHEM-202, MATH-101"
                    className="w-full px-5 py-3.5 bg-emerald-50/50 border border-emerald-200 rounded-2xl font-bold text-slate-800 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddSubject(false)}
                  className="px-6 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl text-sm hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newSubjectName.trim()}
                  className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl text-sm shadow-lg transition-all disabled:opacity-50"
                >
                  Save Subject & Enter Workspace →
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Subjects Grid */}
        {subjects.length === 0 ? (
          <div className="bg-white/90 rounded-[2.5rem] p-12 border-2 border-dashed border-emerald-200 text-center space-y-4 shadow-sm">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-3xl mx-auto flex items-center justify-center font-black text-2xl">
              <BookOpen size={32} />
            </div>
            <h4 className="text-2xl font-black text-emerald-950">No Subjects Added Yet</h4>
            <p className="text-slate-600 font-medium text-sm max-w-md mx-auto">
              Click the button below to add your subject name (e.g. Microprocessor, Mathematics, Physics, Chemistry).
            </p>
            <button
              onClick={() => setShowAddSubject(true)}
              className="px-8 py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black text-base shadow-lg transition-all hover:scale-105 inline-flex items-center gap-2"
            >
              <Plus size={22} /> Set New Subject Name
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {subjects.map(subject => {
              const notesCount = getNotesCountForSubject(subject.id);
              return (
                <div 
                  key={subject.id}
                  onClick={() => onSelectSubject(subject)}
                  className={`group relative bg-white rounded-[2.5rem] p-8 border border-emerald-100 shadow-xl hover:shadow-2xl transition-all duration-300 cursor-pointer transform hover:-translate-y-2 overflow-hidden flex flex-col justify-between min-h-[220px]`}
                >
                  {/* Decorative background gradient accent */}
                  <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${subject.color || 'from-emerald-400 to-teal-500'} opacity-10 rounded-full blur-2xl group-hover:opacity-25 transition-opacity`} />

                  <div>
                    <div className="flex justify-between items-start gap-2 mb-4">
                      <span className="text-xs font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full font-mono">
                        {subject.code || 'SUBJECT'}
                      </span>
                      <button 
                        onClick={(e) => handleDeleteSubject(e, subject.id, subject.name)}
                        className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                        title="Delete Subject"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>

                    <h4 className="text-2xl font-black text-emerald-950 group-hover:text-emerald-600 transition-colors tracking-tight">
                      {subject.name}
                    </h4>
                    <p className="text-xs font-medium text-slate-500 mt-2">
                      Click to enter workspace for bulky notes, formula extraction & photo notes.
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-6 border-t border-emerald-50 mt-4">
                    <span className="text-xs font-black text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-100">
                      {notesCount} Saved {notesCount === 1 ? 'Note' : 'Notes'}
                    </span>

                    <span className="text-emerald-600 font-black text-sm flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      Enter Subject <ChevronRight size={18} />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* QUICK STATS & RECENT NOTES */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        
        {/* Saved Notes Overview */}
        <div className="bg-white/80 backdrop-blur-md rounded-[2.5rem] p-8 border border-emerald-100 shadow-xl space-y-6">
          <div className="flex items-center justify-between border-b border-emerald-100 pb-4">
            <h3 className="text-2xl font-black text-emerald-900 flex items-center gap-3">
              <Bookmark className="text-amber-500" size={26} /> All Saved Subject Notes
            </h3>
            <span className="text-xs font-bold bg-amber-100 text-amber-900 px-3 py-1 rounded-full">
              {allNotes.length} Total
            </span>
          </div>

          <div className="space-y-4 max-h-[380px] overflow-y-auto pr-2 custom-scrollbar">
            {allNotes.length === 0 ? (
              <div className="text-center py-12 text-slate-400 font-medium italic">
                No notes saved yet. Select a subject above, paste your bulky notes, and save them for future study!
              </div>
            ) : (
              allNotes.slice(0, 5).map(note => (
                <div 
                  key={note.id}
                  className="p-5 bg-emerald-50/40 border border-emerald-100 rounded-2xl shadow-sm hover:shadow-md transition-all cursor-pointer group"
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-[10px] font-black uppercase text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                      {note.subject_name || 'General'}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400">
                      {new Date(note.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <h5 className="font-black text-slate-900 text-base group-hover:text-emerald-600 transition-colors">
                    {note.topic}
                  </h5>
                  <p className="text-xs text-slate-600 line-clamp-2 mt-1 leading-relaxed">
                    {note.summary}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Catchy Time Table Promo Card */}
        <div className="bg-gradient-to-br from-emerald-900 via-teal-900 to-emerald-950 text-white rounded-[2.5rem] p-8 shadow-xl flex flex-col justify-between space-y-6 relative overflow-hidden border border-emerald-800">
          <div className="absolute top-0 right-0 w-64 h-64 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />

          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-amber-400 text-emerald-950 rounded-2xl shadow-[0_0_20px_rgba(251,191,36,0.4)]">
                <Watch size={32} />
              </div>
              <div>
                <span className="text-xs font-black uppercase tracking-widest text-amber-300">Schedule & Daily Routine</span>
                <h3 className="text-3xl font-black tracking-tight text-white">Daily Study Time Table</h3>
              </div>
            </div>

            <p className="text-emerald-100 text-sm leading-relaxed font-medium">
              Maintain your daily study routine date by date. Set target study hours, mark completed tasks, and view historical study logs saved automatically for every single day.
            </p>
          </div>

          <button 
            onClick={onGoToTimetable}
            className="w-full py-5 bg-amber-400 hover:bg-amber-300 text-emerald-950 font-black text-lg rounded-2xl shadow-xl transition-all flex items-center justify-center gap-3 hover:scale-[1.02]"
          >
            <Watch size={22} /> Open Time Table Page <ChevronRight size={20} />
          </button>
        </div>

      </div>

      {/* Massive Global Connection Button */}
      <div className="pt-10 pb-6 flex justify-center">
        <button 
          onClick={onGoToConnections}
          className="group relative px-20 py-7 bg-emerald-900 hover:bg-emerald-950 text-white rounded-[3rem] font-black text-2xl shadow-[0_30px_60px_-15px_rgba(6,78,59,0.4)] transition-all transform hover:-translate-y-2 flex items-center gap-6 overflow-hidden border-b-8 border-emerald-950"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-400/20 via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
          <div className="p-3 bg-emerald-800 rounded-2xl group-hover:rotate-12 transition-transform">
            <Users size={32} className="text-emerald-400" />
          </div>
          STUDY CONNECTIONS
          <ChevronRight className="group-hover:translate-x-3 transition-transform" size={28} />
        </button>
      </div>

    </div>
  );
};

export default Dashboard;
