
import React, { useState } from 'react';
import { UserProfile } from '../types';
import { StickyNote, ChevronRight, GraduationCap, Microscope, User } from 'lucide-react';

interface OnboardingProps {
  onComplete: (data: UserProfile) => void;
}

const subjects = ['Science', 'Management', 'CSIT', 'Law', 'Engineering', 'MBBS', 'Arts', 'Other'];
const degrees = ['Class 8', 'Class 9', 'Class 10', 'Bachelors', 'Masters', 'PhD', 'Other'];

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [nickname, setNickname] = useState('');
  const [subject, setSubject] = useState('');
  const [degree, setDegree] = useState('');

  const handleContinue = () => {
    if (!nickname || !subject || !degree) return;
    onComplete({
      id: Math.random().toString(36).substr(2, 9),
      nickname,
      subject,
      degree
    });
  };

  return (
    <div className="max-w-2xl mx-auto mt-8">
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center p-6 bg-emerald-600 rounded-3xl shadow-xl mb-6 text-white transform hover:rotate-12 transition-transform cursor-pointer">
          <StickyNote size={48} />
        </div>
        <h2 className="text-4xl font-extrabold text-emerald-900 mb-4 tracking-tight">
          WELCOME TO SMART NOTES
        </h2>
        <p className="text-emerald-600 font-medium bg-emerald-100/50 inline-block px-4 py-2 rounded-full">
          PLEASE SELECT YOUR DETAILS TO CONTINUE
        </p>
      </div>

      <div className="bg-white/90 backdrop-blur-xl border border-emerald-100 rounded-[2.5rem] shadow-2xl p-10 space-y-10">
        {/* Nickname */}
        <div className="space-y-4">
          <label className="flex items-center gap-2 text-lg font-bold text-emerald-900">
            <User className="text-emerald-500" size={24} />
            What should we call you?
          </label>
          <input
            type="text"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            className="w-full px-6 py-4 bg-emerald-50/50 border border-emerald-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all text-lg"
            placeholder="Enter your nickname..."
          />
        </div>

        {/* Subjects Grid */}
        <div className="space-y-4">
          <label className="flex items-center gap-2 text-lg font-bold text-emerald-900">
            <Microscope className="text-emerald-500" size={24} />
            Choose your Subject
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {subjects.map((sub) => (
              <button
                key={sub}
                onClick={() => setSubject(sub)}
                className={`py-3 px-4 rounded-xl text-sm font-semibold transition-all border-2 ${
                  subject === sub 
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-md transform scale-105' 
                  : 'bg-emerald-50 text-emerald-700 border-emerald-100 hover:border-emerald-300'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        </div>

        {/* Degree Grid */}
        <div className="space-y-4">
          <label className="flex items-center gap-2 text-lg font-bold text-emerald-900">
            <GraduationCap className="text-emerald-500" size={24} />
            Choose your Class/Degree
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {degrees.map((deg) => (
              <button
                key={deg}
                onClick={() => setDegree(deg)}
                className={`py-3 px-4 rounded-xl text-sm font-semibold transition-all border-2 ${
                  degree === deg 
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-md transform scale-105' 
                  : 'bg-emerald-50 text-emerald-700 border-emerald-100 hover:border-emerald-300'
                }`}
              >
                {deg}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleContinue}
          disabled={!nickname || !subject || !degree}
          className="w-full group bg-emerald-900 hover:bg-emerald-950 text-white font-bold py-5 rounded-[1.5rem] shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Continue to Dashboard
          <ChevronRight className="group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );
};

export default Onboarding;
