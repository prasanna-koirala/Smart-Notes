import React, { useState, useEffect } from 'react';
import { DailyTimetable, TimetableSlot, SubjectItem } from '../types';
import { Watch, Clock, Calendar, Plus, Trash2, CheckCircle2, Circle, ArrowLeft, Save, Sparkles, BookOpen, Check, AlertCircle } from 'lucide-react';
import { getStoredTimetables, saveDailyTimetable, deleteTimetable, getStoredSubjects } from '../services/storageService';

interface TimeTablePageProps {
  onBack: () => void;
}

const TimeTablePage: React.FC<TimeTablePageProps> = ({ onBack }) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [title, setTitle] = useState<string>(`Study Plan - ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`);
  const [notes, setNotes] = useState<string>('');
  
  const [slots, setSlots] = useState<TimetableSlot[]>([
    { id: '1', timeSlot: '08:00 AM - 09:30 AM', subjectName: 'Mathematics', activity: 'Revise Integration formulas & practice 10 problems', completed: false },
    { id: '2', timeSlot: '10:00 AM - 11:30 AM', subjectName: 'Physics', activity: 'Read Electromagnetism chapter & summarize notes', completed: false },
    { id: '3', timeSlot: '02:00 PM - 03:30 PM', subjectName: 'Chemistry', activity: 'Organic Chemistry reaction mechanisms', completed: false }
  ]);

  // Form input for new slot
  const [newTime, setNewTime] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [newActivity, setNewActivity] = useState('');

  const [subjectsList, setSubjectsList] = useState<SubjectItem[]>([]);
  const [timetablesHistory, setTimetablesHistory] = useState<DailyTimetable[]>([]);
  const [activeHistoryDate, setActiveHistoryDate] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    const loadedSubjects = getStoredSubjects();
    setSubjectsList(loadedSubjects);
    if (loadedSubjects.length > 0) {
      setNewSubject(loadedSubjects[0].name);
    }

    const loadedTimetables = getStoredTimetables();
    setTimetablesHistory(loadedTimetables);

    // If today's timetable already exists in history, load it
    const todayEntry = loadedTimetables.find(t => t.date === todayStr);
    if (todayEntry) {
      setTitle(todayEntry.title || `Study Plan - ${todayStr}`);
      setSlots(todayEntry.slots || []);
      setNotes(todayEntry.notes || '');
    }
  }, []);

  const handleDateChange = (date: string) => {
    setSelectedDate(date);
    const formattedDate = new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    
    // Check if entry exists for this selected date
    const existing = timetablesHistory.find(t => t.date === date);
    if (existing) {
      setTitle(existing.title || `Study Plan - ${formattedDate}`);
      setSlots(existing.slots || []);
      setNotes(existing.notes || '');
    } else {
      setTitle(`Study Plan - ${formattedDate}`);
      setSlots([
        { id: '1', timeSlot: '09:00 AM - 10:30 AM', subjectName: subjectsList[0]?.name || 'General Study', activity: 'Morning deep study session', completed: false },
        { id: '2', timeSlot: '02:00 PM - 03:30 PM', subjectName: subjectsList[1]?.name || 'Revision', activity: 'Afternoon practice questions & formula review', completed: false }
      ]);
      setNotes('');
    }
  };

  const handleAddSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newActivity.trim()) return;

    const slot: TimetableSlot = {
      id: `slot-${Date.now()}`,
      timeSlot: newTime.trim() || 'Custom Time',
      subjectName: newSubject.trim() || 'General',
      activity: newActivity.trim(),
      completed: false
    };

    setSlots(prev => [...prev, slot]);
    setNewTime('');
    setNewActivity('');
  };

  const toggleSlotCompletion = (slotId: string) => {
    setSlots(slots.map(s => s.id === slotId ? { ...s, completed: !s.completed } : s));
  };

  const handleDeleteSlot = (slotId: string) => {
    setSlots(slots.filter(s => s.id !== slotId));
  };

  const handleSaveTimetable = () => {
    if (!selectedDate) return;
    const entry = saveDailyTimetable({
      date: selectedDate,
      title,
      slots,
      notes
    });

    const updated = getStoredTimetables();
    setTimetablesHistory(updated);

    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleDeleteTimetableHistory = (id: string, dateStr: string) => {
    if (confirm(`Delete time table for ${dateStr}?`)) {
      const updated = deleteTimetable(id);
      setTimetablesHistory(updated);
      if (activeHistoryDate === dateStr) {
        setActiveHistoryDate(null);
      }
    }
  };

  const loadPastTimetable = (tt: DailyTimetable) => {
    setSelectedDate(tt.date);
    setTitle(tt.title);
    setSlots(tt.slots);
    setNotes(tt.notes || '');
    setActiveHistoryDate(tt.date);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-500 max-w-6xl mx-auto">
      {/* Catchy Watch Top Bar Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-emerald-950 text-white rounded-[3rem] p-8 md:p-10 shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 border border-emerald-700/30">
        <div className="absolute -top-12 -right-12 w-64 h-64 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex items-center gap-6 relative z-10">
          <button 
            onClick={onBack}
            className="p-4 bg-white/10 hover:bg-white/20 text-emerald-200 rounded-2xl transition-all border border-white/10 backdrop-blur-md flex items-center gap-2 font-bold group hover:-translate-x-1"
          >
            <ArrowLeft size={22} className="group-hover:-translate-x-1 transition-transform" /> Back
          </button>

          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="p-4 bg-emerald-500 text-emerald-950 rounded-2xl shadow-[0_0_25px_rgba(16,185,129,0.5)] animate-pulse">
                <Watch size={38} className="transform hover:rotate-45 transition-transform" />
              </div>
              <span className="absolute -top-2 -right-2 bg-amber-400 text-emerald-950 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider shadow">
                Daily
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-3xl md:text-4xl font-black tracking-tight text-white">Study Time Table</h2>
                <Sparkles size={20} className="text-amber-300 animate-bounce" />
              </div>
              <p className="text-emerald-300 font-medium text-sm mt-1">
                Plan your daily routine, set custom time slots, and keep track for future reference
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/10 relative z-10">
          <Clock size={20} className="text-amber-400" />
          <span className="font-mono text-lg font-bold text-emerald-100">
            {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>

      {/* Main Timetable Creator & Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Columns: Active Time Table Editor */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white/90 backdrop-blur-md rounded-[2.5rem] p-8 border border-emerald-100 shadow-xl space-y-6">
            
            {/* Header Controls: Date & Title */}
            <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between border-b border-emerald-100 pb-6">
              <div className="flex-1 space-y-1">
                <label className="text-xs font-black uppercase tracking-wider text-emerald-600 flex items-center gap-1.5">
                  <Calendar size={14} /> Schedule Date
                </label>
                <input 
                  type="date"
                  value={selectedDate}
                  onChange={(e) => handleDateChange(e.target.value)}
                  className="w-full px-5 py-3 bg-emerald-50/70 border border-emerald-200 rounded-2xl font-bold text-emerald-900 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
                />
              </div>

              <div className="flex-1 space-y-1">
                <label className="text-xs font-black uppercase tracking-wider text-emerald-600">
                  Time Table Title
                </label>
                <input 
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Daily Exam Prep Plan"
                  className="w-full px-5 py-3 bg-emerald-50/70 border border-emerald-200 rounded-2xl font-bold text-emerald-900 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
                />
              </div>
            </div>

            {/* Add Slot Form */}
            <form onSubmit={handleAddSlot} className="bg-emerald-50/50 p-6 rounded-3xl border border-emerald-100 space-y-4">
              <h4 className="font-black text-emerald-900 flex items-center gap-2 text-base">
                <Plus size={18} className="text-emerald-600" /> Add New Time Slot
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-500 block mb-1">Time Slot</label>
                  <input 
                    type="text"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    placeholder="e.g. 08:00 AM - 09:30 AM"
                    className="w-full px-4 py-2.5 bg-white border border-emerald-100 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-500 block mb-1">Subject Name</label>
                  <select
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                    className="w-full px-4 py-2.5 bg-white border border-emerald-100 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-500"
                  >
                    {subjectsList.map(s => (
                      <option key={s.id} value={s.name}>{s.name}</option>
                    ))}
                    <option value="General Study">General Study</option>
                    <option value="Revision & Tests">Revision & Tests</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-500 block mb-1">Activity / Goal</label>
                  <input 
                    type="text"
                    value={newActivity}
                    onChange={(e) => setNewActivity(e.target.value)}
                    placeholder="e.g. Solved 15 practice problems"
                    className="w-full px-4 py-2.5 bg-white border border-emerald-100 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={!newActivity.trim()}
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm shadow-md transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  <Plus size={16} /> Add Slot
                </button>
              </div>
            </form>

            {/* Time Slots List */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="font-black text-emerald-900 text-lg flex items-center gap-2">
                  <Clock size={20} className="text-emerald-600" /> Planned Slots ({slots.length})
                </h4>
                <span className="text-xs font-bold text-emerald-600 bg-emerald-100 px-3 py-1 rounded-full">
                  {slots.filter(s => s.completed).length}/{slots.length} Completed
                </span>
              </div>

              {slots.length === 0 ? (
                <div className="text-center py-12 bg-emerald-50/30 rounded-3xl border border-dashed border-emerald-200 text-slate-400 font-medium">
                  No time slots added for this date yet. Use the form above to add study hours!
                </div>
              ) : (
                <div className="space-y-3">
                  {slots.map((slot, index) => (
                    <div 
                      key={slot.id || index}
                      className={`p-5 rounded-2xl border transition-all flex items-start gap-4 ${
                        slot.completed 
                          ? 'bg-slate-50/80 border-slate-200 opacity-70' 
                          : 'bg-white border-emerald-100 shadow-sm hover:shadow-md'
                      }`}
                    >
                      <button 
                        onClick={() => toggleSlotCompletion(slot.id)}
                        className="mt-1 text-emerald-600 hover:scale-110 transition-transform flex-shrink-0"
                      >
                        {slot.completed ? <CheckCircle2 size={24} className="text-emerald-600 fill-emerald-100" /> : <Circle size={24} className="text-slate-300" />}
                      </button>

                      <div className="flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold bg-emerald-100 text-emerald-900 px-2.5 py-1 rounded-lg">
                            {slot.timeSlot}
                          </span>
                          <span className="text-xs font-black uppercase tracking-wider bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg">
                            {slot.subjectName}
                          </span>
                        </div>
                        <p className={`font-semibold text-base ${slot.completed ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                          {slot.activity}
                        </p>
                      </div>

                      <button 
                        onClick={() => handleDeleteSlot(slot.id)}
                        className="text-slate-300 hover:text-red-500 p-2 transition-colors rounded-xl hover:bg-red-50"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Notes Section */}
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-wider text-emerald-600 block">
                Additional Notes or Study Goals for this Day
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Focus on weak calculus topics today. Drink enough water!"
                className="w-full p-4 bg-emerald-50/30 border border-emerald-100 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                rows={2}
              />
            </div>

            {/* Save Button */}
            <div className="flex items-center justify-between pt-4 border-t border-emerald-100">
              {saveSuccess && (
                <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm bg-emerald-50 px-4 py-2 rounded-xl animate-in fade-in">
                  <Check size={18} /> Time table saved successfully for {selectedDate}!
                </div>
              )}
              <div className="ml-auto">
                <button 
                  onClick={handleSaveTimetable}
                  className="px-10 py-4 bg-emerald-800 hover:bg-emerald-900 text-white font-black text-lg rounded-2xl shadow-xl flex items-center gap-3 transition-all hover:scale-105"
                >
                  <Save size={22} /> Save Time Table
                </button>
              </div>
            </div>

          </div>
        </div>

        {/* Right 1 Column: Daily History & Saved Time Tables */}
        <div className="space-y-6">
          <div className="bg-white/90 backdrop-blur-md rounded-[2.5rem] p-6 border border-emerald-100 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-emerald-100 pb-4">
              <h3 className="font-black text-emerald-900 text-xl flex items-center gap-2">
                <Calendar className="text-amber-500" size={22} /> Saved Daily Schedules
              </h3>
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                {timetablesHistory.length} Days
              </span>
            </div>

            {timetablesHistory.length === 0 ? (
              <div className="text-center py-10 text-slate-400 font-medium italic text-sm">
                No past timetables saved yet. Save your schedule today to keep a history for each day!
              </div>
            ) : (
              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1 custom-scrollbar">
                {timetablesHistory.map(tt => (
                  <div 
                    key={tt.id}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer group ${
                      selectedDate === tt.date 
                        ? 'bg-emerald-50/90 border-emerald-400 shadow-md ring-2 ring-emerald-400/20' 
                        : 'bg-white border-slate-100 hover:border-emerald-200 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div onClick={() => loadPastTimetable(tt)} className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black uppercase text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-md font-mono">
                            {tt.date}
                          </span>
                          {tt.date === todayStr && (
                            <span className="text-[10px] font-black uppercase bg-amber-400 text-emerald-950 px-2 py-0.5 rounded-full">
                              Today
                            </span>
                          )}
                        </div>
                        <h5 className="font-bold text-slate-800 text-sm mt-1 group-hover:text-emerald-700 transition-colors">
                          {tt.title}
                        </h5>
                      </div>

                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteTimetableHistory(tt.id, tt.date);
                        }}
                        className="text-slate-300 hover:text-red-500 p-1.5 transition-colors"
                        title="Delete timetable"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-500 mt-2">
                      <span>{tt.slots?.length || 0} time slots</span>
                      <span className="font-bold text-emerald-600">
                        {tt.slots?.filter(s => s.completed).length || 0} Done
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-gradient-to-br from-emerald-800 to-teal-900 text-white rounded-[2rem] p-6 shadow-xl space-y-3">
            <h4 className="font-black text-lg flex items-center gap-2 text-amber-300">
              <Watch size={20} /> Smart Tip
            </h4>
            <p className="text-xs text-emerald-100 leading-relaxed font-medium">
              Creating a fresh time table every day builds study consistency. Revisit past dates anytime to review how much you completed!
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default TimeTablePage;
