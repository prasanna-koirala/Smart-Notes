import React, { useState, useEffect } from 'react';
import { SubjectItem, SavedNote, NoteAnalysis } from '../types';
import { ArrowLeft, Sparkles, Wand2, Calculator, ListChecks, Image as ImageIcon, Bookmark, Plus, Trash2, Save, Search, Check, ZoomIn, X, BookOpen, AlertCircle } from 'lucide-react';
import { analyzeNotes } from '../services/geminiService';
import { saveNoteForSubject, getNotesBySubject, deleteNoteFromStorage } from '../services/storageService';

interface SubjectDetailProps {
  subject: SubjectItem;
  onBack: () => void;
}

const SubjectDetail: React.FC<SubjectDetailProps> = ({ subject, onBack }) => {
  const [heavyNotes, setHeavyNotes] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [analysis, setAnalysis] = useState<NoteAnalysis | null>(null);
  const [topic, setTopic] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [savedNotes, setSavedNotes] = useState<SavedNote[]>([]);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    // Load existing notes for this subject
    const subjectNotes = getNotesBySubject(subject.id);
    setSavedNotes(subjectNotes);
  }, [subject.id]);

  const handleProcessNotes = async () => {
    if (!heavyNotes.trim()) return;
    setIsProcessing(true);
    try {
      const result = await analyzeNotes(heavyNotes);
      setAnalysis(result);
      if (!topic) {
        setTopic(`${subject.name} Note - ${new Date().toLocaleDateString()}`);
      }
    } catch (err) {
      alert("Failed to process notes. Check your API connection.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSaveNote = () => {
    if (!analysis || !topic.trim()) return;

    const newSaved = saveNoteForSubject({
      subject_id: subject.id,
      subject_name: subject.name,
      topic: topic.trim(),
      summary: analysis.summary,
      keyPoints: analysis.keyPoints,
      formulas: analysis.formulas,
      photos: [...photos]
    });

    setSavedNotes(prev => [newSaved, ...prev]);
    setSaveSuccess(true);
    setTopic('');
    setHeavyNotes('');
    setAnalysis(null);
    setPhotos([]);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleDeleteNote = (noteId: string) => {
    if (confirm("Are you sure you want to delete this saved note?")) {
      const updated = deleteNoteFromStorage(noteId);
      setSavedNotes(updated.filter(n => n.subject_id === subject.id));
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setPhotos(prev => [...prev, event.target!.result as string]);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const filteredNotes = savedNotes.filter(n => 
    n.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
    n.summary.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-500 max-w-6xl mx-auto">
      {/* Subject Header Banner */}
      <div className={`bg-gradient-to-r ${subject.color || 'from-emerald-800 to-teal-900'} text-white rounded-[3rem] p-8 md:p-10 shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 border border-white/10`}>
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center gap-6 relative z-10">
          <button 
            onClick={onBack}
            className="p-4 bg-white/10 hover:bg-white/20 text-white rounded-2xl transition-all border border-white/10 backdrop-blur-md flex items-center gap-2 font-bold hover:-translate-x-1"
          >
            <ArrowLeft size={22} /> Subjects
          </button>

          <div>
            <span className="text-xs font-black uppercase tracking-widest px-3 py-1 bg-white/20 rounded-full text-white/90">
              {subject.code || 'SUBJECT'}
            </span>
            <h2 className="text-3xl md:text-5xl font-black tracking-tight mt-1">
              {subject.name}
            </h2>
            <p className="text-white/80 font-medium text-sm mt-1">
              Workspace for summarizing bulky notes, key formulas, and photo notes
            </p>
          </div>
        </div>

        <div className="flex gap-3 relative z-10">
          <div className="bg-white/10 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/10 text-center">
            <span className="block text-2xl font-black">{savedNotes.length}</span>
            <span className="text-[10px] uppercase font-bold text-white/70">Saved Notes</span>
          </div>
          <div className="bg-white/10 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/10 text-center">
            <span className="block text-2xl font-black">
              {savedNotes.reduce((acc, n) => acc + (n.formulas?.length || 0), 0)}
            </span>
            <span className="text-[10px] uppercase font-bold text-white/70">Formulas</span>
          </div>
        </div>
      </div>

      {/* Bulky Note Input Section */}
      <div className="bg-white/90 backdrop-blur-xl rounded-[2.5rem] p-8 border border-emerald-100 shadow-xl space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-emerald-100 rounded-2xl text-emerald-900">
              <BookOpen size={24} />
            </div>
            <div>
              <h3 className="text-2xl font-black text-emerald-900">Bulky Note Summarizer</h3>
              <p className="text-xs text-slate-500">Paste your long study notes for {subject.name} below</p>
            </div>
          </div>
        </div>

        <div className="relative group">
          <textarea
            value={heavyNotes}
            onChange={(e) => setHeavyNotes(e.target.value)}
            placeholder={`Paste your long, bulky notes for ${subject.name} here... We will extract summary, key points, and formulas automatically.`}
            className="w-full h-56 p-6 bg-emerald-50/40 border-2 border-emerald-100 rounded-[2rem] shadow-inner focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-400 transition-all text-base resize-none font-medium leading-relaxed text-slate-800"
          />
          <button
            onClick={handleProcessNotes}
            disabled={isProcessing || !heavyNotes.trim()}
            className="absolute bottom-6 right-6 bg-emerald-900 hover:bg-emerald-950 text-white px-8 py-4 rounded-2xl shadow-xl transition-all flex items-center gap-3 disabled:opacity-50 disabled:scale-95 font-black text-base hover:scale-105"
          >
            {isProcessing ? <Sparkles className="animate-spin" size={20} /> : <Wand2 size={20} />}
            {isProcessing ? 'Summarizing AI...' : 'Go! Process Note'}
          </button>
        </div>

        {/* AI Output Preview & Save Bar */}
        {analysis && (
          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 p-6 rounded-3xl border-2 border-dashed border-emerald-300 space-y-4 animate-in slide-in-from-top-4">
            <div className="flex flex-col md:flex-row gap-4 items-end">
              <div className="flex-1 w-full space-y-1">
                <label className="text-xs font-black uppercase tracking-widest text-emerald-700">Topic / Title for this Note</label>
                <input 
                  type="text" 
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. Chapter 3 Theorem & Integration"
                  className="w-full px-5 py-3.5 bg-white border border-emerald-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none font-bold text-base text-slate-800"
                />
              </div>
              <button 
                onClick={handleSaveNote}
                disabled={!topic.trim()}
                className="w-full md:w-auto px-8 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-black flex items-center justify-center gap-2 transition-all disabled:opacity-50 shadow-md"
              >
                <Save size={20} /> Save Note for Future Days
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Analysis Results Display */}
      {analysis && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in">
          {/* Summary Card */}
          <div className="bg-white rounded-[2rem] p-6 border border-emerald-100 shadow-lg space-y-3">
            <div className="flex items-center gap-2 text-amber-600 font-black text-lg">
              <Sparkles size={20} /> Summary
            </div>
            <p className="text-slate-700 leading-relaxed text-sm bg-amber-50/50 p-4 rounded-xl border border-amber-100 italic">
              {analysis.summary}
            </p>
          </div>

          {/* Key Points Card */}
          <div className="bg-white rounded-[2rem] p-6 border border-emerald-100 shadow-lg space-y-3">
            <div className="flex items-center gap-2 text-emerald-700 font-black text-lg">
              <ListChecks size={20} /> Key Points ({analysis.keyPoints.length})
            </div>
            <ul className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar pr-1">
              {analysis.keyPoints.map((pt, i) => (
                <li key={i} className="text-xs font-medium text-slate-700 flex items-start gap-2 bg-emerald-50/50 p-2.5 rounded-xl border border-emerald-50">
                  <span className="font-bold text-emerald-800">{i + 1}.</span> {pt}
                </li>
              ))}
            </ul>
          </div>

          {/* Important Formulas Card */}
          <div className="bg-white rounded-[2rem] p-6 border border-emerald-100 shadow-lg space-y-3">
            <div className="flex items-center gap-2 text-blue-600 font-black text-lg">
              <Calculator size={20} /> Formulas ({analysis.formulas.length})
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar pr-1">
              {analysis.formulas.length > 0 ? (
                analysis.formulas.map((form, i) => (
                  <div key={i} className="font-mono text-xs font-bold text-blue-900 bg-blue-50/80 p-3 rounded-xl border border-blue-100 text-center">
                    {form}
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 italic py-4 text-center">No mathematical formulas detected in this text.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Photo Notes Section for this Subject */}
      <div className="bg-white/90 backdrop-blur-xl rounded-[2.5rem] p-8 border border-emerald-100 shadow-xl space-y-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-100 text-purple-700 rounded-2xl">
              <ImageIcon size={24} />
            </div>
            <div>
              <h3 className="text-2xl font-black text-slate-900">Photo Notes</h3>
              <p className="text-xs text-slate-500">Add photos of diagrams, handwritten pages, or board notes for {subject.name}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
          <label className="flex flex-col items-center justify-center gap-2 aspect-square border-3 border-dashed border-purple-200 rounded-2xl cursor-pointer hover:bg-purple-50 transition-all text-purple-700 font-bold text-xs text-center p-2 group">
            <div className="p-3 bg-purple-100 rounded-full group-hover:scale-110 transition-transform">
              <Plus size={20} />
            </div>
            Add Photo Note
            <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
          </label>

          {photos.map((src, idx) => (
            <div key={idx} className="relative aspect-square group rounded-2xl overflow-hidden shadow-md border-2 border-white">
              <img src={src} alt={`Photo ${idx}`} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <button 
                  onClick={() => setSelectedPhoto(src)}
                  className="p-2 bg-white text-slate-800 rounded-xl hover:scale-110 transition-transform shadow"
                >
                  <ZoomIn size={16} />
                </button>
                <button 
                  onClick={() => setPhotos(photos.filter((_, i) => i !== idx))}
                  className="p-2 bg-red-500 text-white rounded-xl hover:scale-110 transition-transform shadow"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Saved Notes Library for this Subject */}
      <div className="bg-white/90 backdrop-blur-xl rounded-[2.5rem] p-8 border border-emerald-100 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-b border-emerald-100 pb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-amber-100 text-amber-800 rounded-2xl">
              <Bookmark size={24} />
            </div>
            <div>
              <h3 className="text-2xl font-black text-slate-900">Saved Notes for {subject.name}</h3>
              <p className="text-xs text-slate-500">Saved permanently until you choose to delete them</p>
            </div>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3.5 top-3 text-slate-400" size={18} />
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search saved notes..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        {filteredNotes.length === 0 ? (
          <div className="text-center py-16 text-slate-400 font-medium italic">
            No saved notes found for {subject.name}. Paste bulky notes above and click 'Save Note'!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredNotes.map(note => (
              <div key={note.id} className="bg-emerald-50/30 border border-emerald-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all space-y-4">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <span className="text-[10px] font-black uppercase text-emerald-600 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                      {new Date(note.created_at).toLocaleDateString()}
                    </span>
                    <h4 className="font-black text-emerald-950 text-xl mt-1">{note.topic}</h4>
                  </div>
                  <button 
                    onClick={() => handleDeleteNote(note.id)}
                    className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                    title="Delete saved note"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-700 bg-white p-3 rounded-xl border border-emerald-50 leading-relaxed">
                    {note.summary}
                  </p>
                </div>

                {note.keyPoints && note.keyPoints.length > 0 && (
                  <div className="space-y-1">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Key Takeaways</span>
                    <ul className="space-y-1">
                      {note.keyPoints.slice(0, 3).map((kp, idx) => (
                        <li key={idx} className="text-xs text-slate-600 flex items-start gap-1.5">
                          <span className="text-emerald-600 font-bold">•</span> {kp}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {note.formulas && note.formulas.length > 0 && (
                  <div className="space-y-1">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Formulas</span>
                    <div className="flex flex-wrap gap-2">
                      {note.formulas.map((form, idx) => (
                        <span key={idx} className="font-mono text-xs bg-blue-50 text-blue-900 border border-blue-100 px-2.5 py-1 rounded-lg font-bold">
                          {form}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {note.photos && note.photos.length > 0 && (
                  <div className="flex gap-2 pt-2 border-t border-emerald-100/60 overflow-x-auto">
                    {note.photos.map((img, idx) => (
                      <img 
                        key={idx} 
                        src={img} 
                        alt="Photo note attachment" 
                        className="w-12 h-12 rounded-lg object-cover cursor-pointer border border-emerald-200"
                        onClick={() => setSelectedPhoto(img)}
                      />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox / Image Zoom Modal */}
      {selectedPhoto && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
          <div className="relative max-w-4xl w-full max-h-[90vh] flex items-center justify-center">
            <button 
              onClick={() => setSelectedPhoto(null)}
              className="absolute -top-12 right-0 p-3 bg-white/20 text-white hover:bg-white/40 rounded-full transition-all"
            >
              <X size={24} />
            </button>
            <img src={selectedPhoto} alt="Full view" className="max-w-full max-h-[85vh] rounded-2xl object-contain shadow-2xl" />
          </div>
        </div>
      )}
    </div>
  );
};

export default SubjectDetail;
