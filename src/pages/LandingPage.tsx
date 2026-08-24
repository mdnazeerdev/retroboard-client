import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useBoard } from '../context/BoardContext';
import { 
  ArrowRight, Sparkles, User, RefreshCw, Shield, 
  Sun, Moon, Users, Zap, Check, History, KeyRound
} from 'lucide-react';

interface LandingPageProps {
  onJoinSuccess: (roomId: string) => void;
}

const AVATARS = ['🐱', '🦊', '🐨', '🦁', '🐯', '🐼', '🐙', '🦄', '👾', '🤠', '🚀', '💡', '🧠', '🍕', '🌮', '🎸'];

export const LandingPage: React.FC<LandingPageProps> = ({ onJoinSuccess }) => {
  const { joinRoom, addToast, theme, toggleTheme } = useBoard();
  
  const [nickname, setNickname] = useState('');
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [role, setRole] = useState<'facilitator' | 'participant'>('participant');
  const [roomId, setRoomId] = useState('');
  const [roomName, setRoomName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [recentRoom, setRecentRoom] = useState<string | null>(null);

  // Detect room param in URL or saved history
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room');
    if (roomParam) {
      setRoomId(roomParam.toUpperCase());
      setIsCreating(false);
      addToast('success', 'Room link detected! Enter your name to join.');
    }
    const savedRoom = localStorage.getItem('retroboard_room_id');
    if (savedRoom) {
      setRecentRoom(savedRoom.toUpperCase());
    }
  }, []);

  // Pre-fill profile from local settings
  useEffect(() => {
    const saved = localStorage.getItem('retroboard_user');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.nickname) setNickname(parsed.nickname);
      if (parsed.avatar && AVATARS.includes(parsed.avatar)) setAvatar(parsed.avatar);
      if (parsed.role) setRole(parsed.role);
    }
  }, []);

  const generateRandomRoomId = () => {
    const randomId = Math.random().toString(36).substring(2, 10).toUpperCase();
    setRoomId(randomId);
  };

  const handleRoomInputChange = (val: string) => {
    if (val.includes('room=')) {
      try {
        const url = new URL(val);
        const code = url.searchParams.get('room');
        if (code) {
          setRoomId(code.toUpperCase());
          addToast('info', 'Extracted Room Code from link!');
          return;
        }
      } catch (e) {}
    }
    const clean = val.split('/').pop()?.toUpperCase() || val.toUpperCase();
    setRoomId(clean);
  };

  const handleAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim()) {
      addToast('error', 'Please enter a nickname.');
      return;
    }

    if (isCreating) {
      const targetRoomId = Math.random().toString(36).substring(2, 10).toUpperCase();
      joinRoom(targetRoomId, nickname.trim(), avatar, 'facilitator');
      onJoinSuccess(targetRoomId);
    } else {
      if (!roomId.trim()) {
        addToast('error', 'Please enter a Room ID or link.');
        return;
      }
      const cleanRoomId = roomId.trim().toUpperCase();
      joinRoom(cleanRoomId, nickname.trim(), avatar, role);
      onJoinSuccess(cleanRoomId);
    }
  };

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-center px-4 py-6 overflow-hidden select-none">
      
      {/* Ambient Glows */}
      <motion.div 
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-32 -left-32 w-96 h-96 bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none"
      />
      <motion.div 
        animate={{ scale: [1, 1.25, 1], opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-32 -right-32 w-96 h-96 bg-pink-600/20 rounded-full blur-[120px] pointer-events-none"
      />

      {/* Sleek Minimalist Card */}
      <motion.div 
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-md w-full space-y-6 glass-panel rounded-3xl p-6 sm:p-8 shadow-2xl relative border border-white/10 backdrop-blur-3xl z-10"
      >
        
        {/* Theme Toggle Button */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          type="button"
          onClick={toggleTheme}
          title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          className="absolute top-5 right-5 p-2 rounded-xl bg-slate-950/40 hover:bg-slate-900 border border-white/10 text-slate-400 hover:text-indigo-400 transition-colors shadow-sm cursor-pointer z-20"
        >
          {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
        </motion.button>

        {/* Minimal Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 shadow-lg shadow-indigo-500/25">
            <Sparkles className="h-6 w-6 text-white" />
          </div>

          <h1 className="text-3xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-200 via-purple-200 to-pink-200">
            RetroBoard
          </h1>
          <p className="text-xs text-slate-400">
            Real-time collaborative retrospective board
          </p>
        </div>

        {/* Modern Segmented Tab Switch */}
        <div className="relative flex bg-slate-950/60 p-1 rounded-2xl border border-white/10">
          <button
            type="button"
            onClick={() => setIsCreating(false)}
            className={`relative flex-1 py-2 text-xs font-bold transition-colors z-10 cursor-pointer ${
              !isCreating ? 'text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Join Room
            {!isCreating && (
              <motion.div
                layoutId="modernTab"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl shadow-md -z-10"
              />
            )}
          </button>
          
          <button
            type="button"
            onClick={() => setIsCreating(true)}
            className={`relative flex-1 py-2 text-xs font-bold transition-colors z-10 cursor-pointer ${
              isCreating ? 'text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Create Room
            {isCreating && (
              <motion.div
                layoutId="modernTab"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl shadow-md -z-10"
              />
            )}
          </button>
        </div>

        {/* Form Controls */}
        <form onSubmit={handleAction} className="space-y-4">
          
          {/* Avatar Selector Strip */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-300 font-semibold px-1">
              <span>Choose Avatar</span>
              <span className="text-[11px] text-indigo-300 flex items-center gap-1">
                <span className="text-base">{avatar}</span> {nickname.trim() || 'You'}
              </span>
            </div>
            
            <div className="flex items-center gap-1.5 overflow-x-auto p-2 bg-slate-950/50 rounded-2xl border border-white/5 scrollbar-none">
              {AVATARS.map((av) => {
                const isSelected = avatar === av;
                return (
                  <motion.button
                    key={av}
                    type="button"
                    whileHover={{ scale: 1.15 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setAvatar(av)}
                    className={`text-xl p-1.5 rounded-xl shrink-0 transition-all flex items-center justify-center cursor-pointer ${
                      isSelected 
                        ? 'bg-gradient-to-tr from-indigo-600 to-purple-600 ring-2 ring-indigo-400 shadow-md' 
                        : 'hover:bg-white/10 opacity-70 hover:opacity-100'
                    }`}
                  >
                    {av}
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Nickname Input */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <User className="w-4 h-4 text-indigo-400" />
            </div>
            <input
              type="text"
              required
              maxLength={24}
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="Your Nickname"
              className="w-full bg-slate-950/70 border border-white/10 rounded-2xl py-3 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>

          {/* Room Input section */}
          <AnimatePresence mode="wait">
            {isCreating ? (
              <motion.div 
                key="create-field"
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 5 }}
                className="relative"
              >
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                </div>
                <input
                  type="text"
                  value={roomName}
                  onChange={(e) => setRoomName(e.target.value)}
                  placeholder="Session Name (Optional)"
                  className="w-full bg-slate-950/70 border border-white/10 rounded-2xl py-3 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                />
              </motion.div>
            ) : (
              <motion.div 
                key="join-field"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="space-y-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-[11px] font-semibold text-slate-400">Room Code or Share Link</span>
                    {recentRoom && (
                      <button
                        type="button"
                        onClick={() => setRoomId(recentRoom)}
                        className="text-[10px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-semibold cursor-pointer"
                      >
                        <History className="w-3 h-3" /> Recent: #{recentRoom}
                      </button>
                    )}
                  </div>
                  
                  <div className="relative flex items-center">
                    <div className="absolute left-3.5 pointer-events-none text-slate-400">
                      <KeyRound className="w-4 h-4 text-purple-400" />
                    </div>
                    <input
                      type="text"
                      value={roomId}
                      onChange={(e) => handleRoomInputChange(e.target.value)}
                      placeholder="e.g. F3EMYFM4"
                      className="w-full bg-slate-950/70 border border-white/10 rounded-2xl py-3 pl-10 pr-12 text-sm text-slate-100 uppercase font-mono tracking-wider placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    />
                    <button
                      type="button"
                      onClick={generateRandomRoomId}
                      title="Generate Random Code"
                      className="absolute right-2 p-1.5 rounded-xl hover:bg-white/10 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Role Switcher Pills */}
                <div className="flex items-center gap-2 p-1 bg-slate-950/60 rounded-2xl border border-white/5">
                  <button
                    type="button"
                    onClick={() => setRole('participant')}
                    className={`flex-1 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      role === 'participant'
                        ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" /> Participant
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('facilitator')}
                    className={`flex-1 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      role === 'facilitator'
                        ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Shield className="w-3.5 h-3.5" /> Facilitator
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Submit CTA Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="w-full mt-2 py-3.5 px-6 rounded-2xl shadow-xl font-bold text-sm text-white bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:via-purple-500 hover:to-pink-500 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-indigo-600/25"
          >
            <span>{isCreating ? 'Launch New Room' : 'Enter Retrospective'}</span>
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </form>

        {/* Minimal Footer */}
        <div className="pt-2 flex items-center justify-center gap-3 text-[11px] text-slate-500 font-medium">
          <span className="flex items-center gap-1">
            <Zap className="w-3 h-3 text-amber-400" /> Instant Sync
          </span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <Check className="w-3 h-3 text-emerald-400" /> Shareable Links
          </span>
        </div>
      </motion.div>
    </div>
  );
};


