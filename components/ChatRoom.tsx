
import React, { useState, useRef, useEffect } from 'react';
import { UserProfile } from '../types';
import { ArrowLeft, Send, Video, Mic, Smile, Phone, Image as ImageIcon, X } from 'lucide-react';

interface ChatRoomProps {
  targetUser: UserProfile;
  onBack: () => void;
}

const ChatRoom: React.FC<ChatRoomProps> = ({ targetUser, onBack }) => {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<{sender: 'me'|'them', text: string}[]>([
    { sender: 'them', text: `Hey! I saw you were studying ${targetUser.subject} too.` },
    { sender: 'them', text: 'Want to exchange some notes?' }
  ]);
  const [isVideoCalling, setIsVideoCalling] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (!message.trim()) return;
    setMessages([...messages, { sender: 'me', text: message }]);
    setMessage('');
    
    // Auto reply simulation
    setTimeout(() => {
      setMessages(prev => [...prev, { sender: 'them', text: "That sounds like a great plan! Let me check my dashboard." }]);
    }, 2000);
  };

  return (
    <div className="max-w-4xl mx-auto h-[80vh] flex flex-col bg-white rounded-[2.5rem] border border-emerald-100 shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-500">
      {/* Header */}
      <div className="bg-emerald-900 text-white p-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-emerald-800 rounded-xl transition-colors">
            <ArrowLeft size={24} />
          </button>
          <div className="w-12 h-12 rounded-2xl bg-emerald-400 flex items-center justify-center text-emerald-900 text-lg font-bold">
            {targetUser.nickname[0]}
          </div>
          <div>
            <h3 className="font-bold">{targetUser.nickname}</h3>
            <p className="text-xs text-emerald-300">Online • {targetUser.subject}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setIsVideoCalling(true)}
            className="p-3 bg-emerald-800 hover:bg-emerald-700 rounded-xl transition-colors"
          >
            <Video size={20} />
          </button>
          <button className="p-3 bg-emerald-800 hover:bg-emerald-700 rounded-xl transition-colors">
            <Phone size={20} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4 bg-emerald-50/30 custom-scrollbar">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] px-5 py-3 rounded-3xl text-sm shadow-sm ${
              msg.sender === 'me' 
              ? 'bg-emerald-600 text-white rounded-br-none' 
              : 'bg-white text-slate-700 border border-emerald-100 rounded-bl-none'
            }`}>
              {msg.text}
            </div>
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="p-6 bg-white border-t border-emerald-50">
        <div className="flex items-center gap-3 bg-emerald-50/50 p-2 rounded-[2rem] border border-emerald-100 focus-within:ring-4 focus-within:ring-emerald-500/10 transition-all">
          <button className="p-2 text-emerald-400 hover:text-emerald-600">
            <Smile size={24} />
          </button>
          <button className="p-2 text-emerald-400 hover:text-emerald-600">
            <ImageIcon size={24} />
          </button>
          <input 
            type="text" 
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type a message..."
            className="flex-1 bg-transparent border-none focus:ring-0 outline-none text-slate-700 px-2"
          />
          <button 
            onClick={handleSend}
            disabled={!message.trim()}
            className="p-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full shadow-lg transition-all disabled:opacity-50"
          >
            <Send size={20} />
          </button>
        </div>
      </div>

      {/* Video Call Simulation Overlay */}
      {isVideoCalling && (
        <div className="absolute inset-0 z-50 bg-black/90 flex flex-col items-center justify-center animate-in fade-in zoom-in">
          <div className="absolute top-6 right-6">
            <button 
              onClick={() => setIsVideoCalling(false)}
              className="p-4 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors shadow-2xl"
            >
              <X size={24} />
            </button>
          </div>
          
          <div className="w-full h-full flex items-center justify-center p-8 relative">
            {/* Remote Video Placeholder */}
            <div className="w-full h-full max-w-4xl rounded-[3rem] bg-slate-800 flex flex-col items-center justify-center overflow-hidden border-2 border-emerald-500/30">
              <div className="w-32 h-32 rounded-full bg-emerald-600 flex items-center justify-center text-4xl font-bold text-white animate-pulse">
                {targetUser.nickname[0]}
              </div>
              <p className="text-white mt-6 font-bold text-xl">{targetUser.nickname}</p>
              <p className="text-emerald-400 mt-2">Connecting...</p>
            </div>

            {/* Local Video Placeholder */}
            <div className="absolute bottom-12 right-12 w-48 h-64 bg-slate-700 rounded-3xl border-2 border-white/20 shadow-2xl flex items-center justify-center overflow-hidden">
              <div className="w-12 h-12 rounded-full bg-slate-600 flex items-center justify-center text-white font-bold">You</div>
            </div>
          </div>

          <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex gap-6">
            <button className="p-6 bg-slate-800/80 hover:bg-slate-700 rounded-full text-white backdrop-blur-md transition-all">
              <Mic size={28} />
            </button>
            <button 
              onClick={() => setIsVideoCalling(false)}
              className="p-6 bg-red-500 hover:bg-red-600 rounded-full text-white shadow-xl transition-all scale-110"
            >
              <Phone size={28} className="rotate-[135deg]" />
            </button>
            <button className="p-6 bg-slate-800/80 hover:bg-slate-700 rounded-full text-white backdrop-blur-md transition-all">
              <Video size={28} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatRoom;
