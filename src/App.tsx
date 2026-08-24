import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { SocketProvider } from './context/SocketContext';
import { BoardProvider, useBoard } from './context/BoardContext';
import { LandingPage } from './pages/LandingPage';
import { BoardPage } from './pages/BoardPage';
import { ToastList } from './components/ToastList';
import { Loader2, LogOut } from 'lucide-react';

const LoadingScreen: React.FC<{ roomId: string; onCancel: () => void }> = ({ roomId, onCancel }) => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden select-none">
      {/* Background ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-panel p-8 rounded-3xl max-w-sm w-full text-center space-y-5 border border-white/10 shadow-2xl relative z-10 backdrop-blur-2xl"
      >
        <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
          <Loader2 className="w-7 h-7 text-white animate-spin" />
        </div>

        <div className="space-y-1">
          <h3 className="text-base font-bold text-slate-100">Connecting to Retrospective</h3>
          <span className="text-xs font-mono text-indigo-300 font-bold bg-slate-950/80 px-3 py-1 rounded-full inline-block border border-indigo-500/30">
            #{roomId}
          </span>
        </div>

        <p className="text-xs text-slate-400">
          Synchronizing workspace cards and real-time sockets...
        </p>

        <button
          onClick={onCancel}
          className="text-xs text-slate-500 hover:text-rose-400 flex items-center justify-center gap-1 mx-auto transition-colors pt-2 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" /> Cancel & Return to Home
        </button>
      </motion.div>
    </div>
  );
};

const AppContent: React.FC = () => {
  // Synchronously initialize activeRoomId from URL or localStorage so refresh knows immediately
  const [activeRoomId, setActiveRoomId] = useState<string | null>(() => {
    const params = new URLSearchParams(window.location.search);
    const urlRoom = params.get('room');
    const savedRoom = localStorage.getItem('retroboard_room_id');
    if (urlRoom) return urlRoom.trim().toUpperCase();
    if (savedRoom) return savedRoom.trim().toUpperCase();
    return null;
  });

  const { room, currentUser, leaveRoom } = useBoard();

  const handleJoinSuccess = (id: string) => {
    const cleanId = id.trim().toUpperCase();
    setActiveRoomId(cleanId);
    const newUrl = `${window.location.pathname}?room=${cleanId}`;
    window.history.replaceState({}, '', newUrl);
  };

  const handleLeave = () => {
    leaveRoom();
    setActiveRoomId(null);
    window.history.pushState({}, '', window.location.pathname);
  };

  // If user has active room ID and saved profile, but room is still connecting over WebSocket
  if (activeRoomId && currentUser && !room) {
    return <LoadingScreen roomId={activeRoomId} onCancel={handleLeave} />;
  }

  // Active room loaded and socket connected
  if (activeRoomId && room && currentUser) {
    return (
      <>
        <ToastList />
        <BoardPage onLeave={handleLeave} />
      </>
    );
  }

  // Default: Landing page for unauthenticated or non-room users
  return (
    <>
      <ToastList />
      <LandingPage onJoinSuccess={handleJoinSuccess} />
    </>
  );
};

function App() {
  return (
    <SocketProvider>
      <BoardProvider>
        <AppContent />
      </BoardProvider>
    </SocketProvider>
  );
}

export default App;

