import React, { useState, useEffect } from 'react';
import { Page, UserProfile, SubjectItem } from './types';
import Auth from './components/Auth';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';
import SubjectDetail from './components/SubjectDetail';
import TimeTablePage from './components/TimeTablePage';
import Connections from './components/Connections';
import ChatRoom from './components/ChatRoom';
import { BookOpen, Book, AlertCircle, Watch } from 'lucide-react';
import { supabase, hasDatabaseConnection } from './services/supabase';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>(Page.AUTH);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [activeChatUser, setActiveChatUser] = useState<UserProfile | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<SubjectItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkUser = async () => {
      try {
        if (!hasDatabaseConnection) {
          setLoading(false);
          return;
        }

        const { data: { session } } = await supabase.auth.getSession();
        
        if (session) {
          const { data: prof } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();
          
          if (prof) {
            setProfile(prof);
            setCurrentPage(Page.DASHBOARD);
          } else {
            setCurrentPage(Page.ONBOARDING);
          }
        }
      } catch (err) {
        console.warn("Supabase Fetch Error: Bypassing to UI mode.", err);
      } finally {
        setLoading(false);
      }
    };

    checkUser();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session) {
        try {
          const { data: prof } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();
          
          if (prof) {
            setProfile(prof);
            setCurrentPage(Page.DASHBOARD);
          } else {
            setCurrentPage(Page.ONBOARDING);
          }
        } catch (e) {
          setCurrentPage(Page.ONBOARDING);
        }
      } else if (event === 'SIGNED_OUT') {
        setProfile(null);
        setCurrentPage(Page.AUTH);
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const handleLoginSuccess = () => {
    setCurrentPage(Page.ONBOARDING);
  };

  const handleOnboardingComplete = async (data: UserProfile) => {
    if (hasDatabaseConnection) {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const newProfile = { ...data, id: user.id };
          await supabase.from('profiles').upsert(newProfile);
          setProfile(newProfile);
        } else {
          setProfile({ ...data, id: 'guest-id' });
        }
      } catch (e) {
        setProfile({ ...data, id: 'guest-id' });
      }
    } else {
      setProfile({ ...data, id: 'guest-id' });
    }
    setCurrentPage(Page.DASHBOARD);
  };

  const handleLogout = async () => {
    try {
      if (hasDatabaseConnection) {
        await supabase.auth.signOut();
      }
    } catch (e) {}
    setProfile(null);
    setCurrentPage(Page.AUTH);
  };

  const Logo: React.FC<{ size?: number }> = ({ size = 32 }) => (
    <div className="flex items-center gap-2 select-none cursor-pointer group" onClick={() => profile && setCurrentPage(Page.DASHBOARD)}>
      <div className="bg-emerald-600 p-2 rounded-xl shadow-lg group-hover:rotate-12 transition-transform">
        <BookOpen className="text-white" size={size} />
      </div>
      <div className="flex flex-col">
        <h1 className="app-title text-2xl font-bold text-emerald-900 leading-tight">Smart Notes</h1>
        <div className="flex gap-1">
          <Book size={10} className="text-emerald-500" />
          <Book size={10} className="text-emerald-500" />
          <Book size={10} className="text-emerald-500" />
        </div>
      </div>
    </div>
  );

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-emerald-50">
      <div className="animate-spin text-emerald-600"><BookOpen size={48} /></div>
    </div>
  );

  return (
    <div className="min-h-screen relative overflow-hidden pb-12">
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-emerald-200/30 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 -right-24 w-64 h-64 bg-emerald-300/20 rounded-full blur-3xl pointer-events-none" />
      
      {!hasDatabaseConnection && (
        <div className="fixed top-0 left-0 w-full bg-amber-500 text-white text-[10px] py-1 text-center font-bold z-[100] flex items-center justify-center gap-2 shadow">
          <AlertCircle size={10} /> Demo Mode: Local Storage Enabled for Offline Subjects & Notes
        </div>
      )}

      <div className="relative z-10 container mx-auto px-4 py-8">
        <header className="flex justify-between items-center mb-10">
          <Logo />
          
          <div className="flex items-center gap-3">
            {profile && (
              <div className="hidden md:flex gap-2 p-1 bg-white/60 backdrop-blur-md rounded-2xl border border-emerald-100 shadow-sm">
                <button 
                  onClick={() => setCurrentPage(Page.DASHBOARD)}
                  className={`px-5 py-2 rounded-xl font-bold transition-all ${currentPage === Page.DASHBOARD || currentPage === Page.SUBJECT_DETAIL ? 'bg-emerald-600 text-white shadow-md' : 'text-emerald-800 hover:bg-emerald-100'}`}
                >
                  Dashboard
                </button>
                <button 
                  onClick={() => setCurrentPage(Page.CONNECTIONS)}
                  className={`px-5 py-2 rounded-xl font-bold transition-all ${currentPage === Page.CONNECTIONS ? 'bg-emerald-600 text-white shadow-md' : 'text-emerald-800 hover:bg-emerald-100'}`}
                >
                  Connections
                </button>
              </div>
            )}

            {/* Catchy Watch Logo Time Table Button in Up Right Corner */}
            {profile && (
              <button
                onClick={() => setCurrentPage(Page.TIMETABLE)}
                className={`px-4 py-2.5 rounded-2xl font-black transition-all flex items-center gap-2 border shadow-lg hover:scale-105 active:scale-95 ${
                  currentPage === Page.TIMETABLE 
                    ? 'bg-amber-400 text-emerald-950 border-amber-300 ring-4 ring-amber-400/30' 
                    : 'bg-emerald-900 text-white border-emerald-800 hover:bg-emerald-950'
                }`}
                title="Open Daily Time Table"
              >
                <div className="p-1.5 bg-amber-400 text-emerald-950 rounded-xl animate-pulse shadow-sm">
                  <Watch size={20} />
                </div>
                <span className="text-sm">Time Table</span>
              </button>
            )}
          </div>
        </header>

        {currentPage === Page.AUTH && (
          <Auth onSuccess={handleLoginSuccess} />
        )}

        {currentPage === Page.ONBOARDING && (
          <Onboarding onComplete={handleOnboardingComplete} />
        )}

        {currentPage === Page.DASHBOARD && profile && (
          <Dashboard 
            profile={profile} 
            onLogout={handleLogout} 
            setProfile={setProfile}
            onGoToConnections={() => setCurrentPage(Page.CONNECTIONS)}
            onSelectSubject={(subj) => {
              setSelectedSubject(subj);
              setCurrentPage(Page.SUBJECT_DETAIL);
            }}
            onGoToTimetable={() => setCurrentPage(Page.TIMETABLE)}
          />
        )}

        {currentPage === Page.SUBJECT_DETAIL && profile && selectedSubject && (
          <SubjectDetail 
            subject={selectedSubject}
            onBack={() => setCurrentPage(Page.DASHBOARD)}
          />
        )}

        {currentPage === Page.TIMETABLE && profile && (
          <TimeTablePage 
            onBack={() => setCurrentPage(Page.DASHBOARD)}
          />
        )}

        {currentPage === Page.CONNECTIONS && profile && (
          <Connections 
            onBack={() => setCurrentPage(Page.DASHBOARD)}
            onChat={(user) => {
              setActiveChatUser(user);
              setCurrentPage(Page.CHAT);
            }}
          />
        )}

        {currentPage === Page.CHAT && profile && activeChatUser && (
          <ChatRoom 
            targetUser={activeChatUser}
            onBack={() => setCurrentPage(Page.CONNECTIONS)}
          />
        )}
      </div>
    </div>
  );
};

export default App;
