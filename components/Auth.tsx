
import React, { useState } from 'react';
import { Book, Lock, Mail, UserPlus, LogIn, BookOpen } from 'lucide-react';
import { supabase, hasDatabaseConnection } from '../services/supabase';

interface AuthProps {
  onSuccess: () => void;
}

const Auth: React.FC<AuthProps> = ({ onSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      if (isLogin) {
        const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password });
        if (authError) throw authError;
        if (data.session) {
          onSuccess();
        }
      } else {
        const { data, error: authError } = await supabase.auth.signUp({ email, password });
        if (authError) throw authError;
        
        if (data.session) {
          onSuccess();
        } else if (data.user) {
          setMessage('Account created! Please check your email inbox to confirm your registration, or sign in now if auto-confirmed.');
          setIsLogin(true);
        }
      }
    } catch (err: any) {
      console.error("Auth Error:", err);
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="bg-white/90 backdrop-blur-2xl border border-emerald-100 rounded-[3rem] shadow-2xl p-10 transform transition-all relative overflow-hidden">
        {/* Decorative corner books */}
        <div className="absolute -top-4 -right-4 opacity-10 rotate-12">
           <BookOpen size={100} className="text-emerald-900" />
        </div>

        <div className="text-center mb-10 relative z-10">
          <div className="inline-flex items-center justify-center p-5 bg-emerald-100 rounded-[2rem] mb-6 shadow-inner">
            <Book className="text-emerald-600" size={48} />
          </div>
          <h2 className="text-4xl font-black text-emerald-900 mb-3 tracking-tight">
            {isLogin ? 'Smart Notes' : 'Join Us'}
          </h2>
          <p className="text-emerald-600/80 font-medium">Your intelligent study companion awaits</p>
        </div>

        {message && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-sm font-medium leading-relaxed">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
          <div className="space-y-2">
            <label className="text-xs font-black text-emerald-900 uppercase tracking-widest ml-2">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-4 text-emerald-400" size={20} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-12 pr-6 py-4 bg-emerald-50/50 border border-emerald-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium"
                placeholder="student@example.com"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black text-emerald-900 uppercase tracking-widest ml-2">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-4 text-emerald-400" size={20} />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-12 pr-6 py-4 bg-emerald-50/50 border border-emerald-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white font-black py-5 rounded-[1.8rem] shadow-xl hover:shadow-emerald-200 transition-all transform hover:-translate-y-1 flex items-center justify-center gap-3 text-lg"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
            ) : (
              <>
                {isLogin ? <LogIn size={24} /> : <UserPlus size={24} />}
                {isLogin ? 'Sign In' : 'Create Account'}
              </>
            )}
          </button>
        </form>

        <div className="mt-10 text-center relative z-10">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-emerald-700 hover:text-emerald-900 font-bold text-sm transition-all flex items-center justify-center gap-2 mx-auto px-6 py-2 rounded-full hover:bg-emerald-50"
          >
            {isLogin ? "New here? Create an account" : "Already registered? Sign in"}
          </button>
        </div>
      </div>

      <div className="mt-12 flex justify-center gap-12 opacity-30">
        <Book size={32} className="text-emerald-600 animate-bounce" style={{ animationDelay: '0s' }} />
        <Book size={32} className="text-emerald-600 animate-bounce" style={{ animationDelay: '0.2s' }} />
        <Book size={32} className="text-emerald-600 animate-bounce" style={{ animationDelay: '0.4s' }} />
      </div>
    </div>
  );
};

export default Auth;
