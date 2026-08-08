
import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { Users, MessageSquare, Video, ArrowLeft, Search, GraduationCap, Globe, Book } from 'lucide-react';
import { supabase } from '../services/supabase';

interface ConnectionsProps {
  onBack: () => void;
  onChat: (user: UserProfile) => void;
}

const Connections: React.FC<ConnectionsProps> = ({ onBack, onChat }) => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .neq('id', currentUser?.id);
      
      if (data) setUsers(data);
      setLoading(false);
    };

    fetchUsers();
  }, []);

  const filteredUsers = users.filter(u => 
    u.nickname.toLowerCase().includes(search.toLowerCase()) ||
    u.subject.toLowerCase().includes(search.toLowerCase()) ||
    u.degree.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-5xl mx-auto space-y-10 animate-in fade-in zoom-in-95 duration-700">
      <div className="flex flex-col md:flex-row items-center gap-6 justify-between bg-white/50 p-8 rounded-[3rem] border border-emerald-100 backdrop-blur-md">
        <div className="flex items-center gap-6">
            <button 
              onClick={onBack}
              className="p-5 bg-white hover:bg-emerald-600 hover:text-white border border-emerald-100 rounded-3xl shadow-xl transition-all group"
            >
              <ArrowLeft size={32} className="group-hover:-translate-x-1 transition-transform" />
            </button>
            <div>
              <h2 className="text-5xl font-black text-emerald-900 tracking-tight">Connections</h2>
              <p className="text-emerald-600 font-bold flex items-center gap-2">
                <Globe size={18} /> Join the community of learners
              </p>
            </div>
        </div>
        <div className="flex gap-2">
            <div className="p-4 bg-emerald-100 rounded-2xl text-emerald-700 font-black flex items-center gap-2 shadow-inner">
                <Users size={20} /> {users.length} Learners
            </div>
        </div>
      </div>

      <div className="relative group">
        <Search className="absolute left-6 top-6 text-emerald-400 group-focus-within:text-emerald-600 transition-colors" size={32} />
        <input 
          type="text" 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search global students by name, subject, or degree level..."
          className="w-full pl-20 pr-10 py-8 bg-white/80 backdrop-blur-xl border-4 border-white rounded-[3rem] shadow-2xl focus:ring-8 focus:ring-emerald-500/10 outline-none font-bold text-xl transition-all placeholder:text-emerald-200"
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin text-emerald-600"><Globe size={64} /></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {filteredUsers.length === 0 ? (
            <div className="col-span-full py-20 text-center">
                <div className="bg-white/50 inline-block p-10 rounded-[3rem] border-2 border-dashed border-emerald-100">
                    <Users size={64} className="mx-auto text-emerald-200 mb-4" />
                    <p className="text-emerald-900 font-black text-2xl">No students found matching your search</p>
                </div>
            </div>
          ) : (
            filteredUsers.map(user => (
              <div key={user.id} className="bg-white rounded-[3rem] p-8 border border-emerald-50 shadow-2xl hover:border-emerald-400 hover:shadow-emerald-500/10 transition-all group flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between mb-6">
                    <div className="w-20 h-20 rounded-[1.8rem] bg-gradient-to-br from-emerald-100 to-emerald-200 flex items-center justify-center text-emerald-900 text-3xl font-black shadow-inner border-2 border-white transform group-hover:rotate-6 transition-transform">
                      {user.avatar_url ? <img src={user.avatar_url} className="w-full h-full object-cover rounded-[1.8rem]" /> : user.nickname[0]}
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="text-[10px] font-black bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full uppercase tracking-tighter mb-1">Online</span>
                      <div className="flex gap-1">
                        <Book size={10} className="text-emerald-200" />
                        <Book size={10} className="text-emerald-300" />
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2 mb-8">
                    <h3 className="text-2xl font-black text-emerald-900">{user.nickname}</h3>
                    <div className="flex flex-col text-sm text-slate-500 space-y-1">
                      <span className="flex items-center gap-2 font-bold text-emerald-700/70"><GraduationCap size={16} /> {user.degree}</span>
                      <span className="flex items-center gap-2 font-bold text-slate-400"><Book size={16} /> {user.subject}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-3">
                  <button 
                    onClick={() => onChat(user)}
                    className="flex-1 py-4 bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white rounded-2xl font-black transition-all flex items-center justify-center gap-2 shadow-sm"
                  >
                    <MessageSquare size={20} /> Chat
                  </button>
                  <button 
                    onClick={() => onChat(user)}
                    className="p-4 bg-emerald-900 text-white hover:bg-emerald-950 rounded-2xl transition-all shadow-lg flex items-center justify-center"
                  >
                    <Video size={20} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
      
      <div className="text-center pt-10 pb-20">
        <div className="inline-flex items-center gap-3 px-10 py-5 bg-emerald-900 text-white rounded-full font-black text-lg shadow-2xl">
          <Globe size={24} className="text-emerald-400 animate-spin-slow" /> 
          Discovering Learners Worldwide
        </div>
      </div>
    </div>
  );
};

export default Connections;
