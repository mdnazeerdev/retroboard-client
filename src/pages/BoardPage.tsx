import React, { useEffect, useRef } from 'react';
import { useBoard } from '../context/BoardContext';
import { BoardHeader } from '../components/Board/BoardHeader';
import { ColumnsContainer } from '../components/Board/ColumnsContainer';
import { CursorLayer } from '../components/Presence/CursorLayer';
import { Lock } from 'lucide-react';

interface BoardPageProps {
  onLeave: () => void;
}

export const BoardPage: React.FC<BoardPageProps> = ({ onLeave }) => {
  const { room, currentUser, sendCursor, addToast, boardTheme } = useBoard();
  const lastCursorEmit = useRef<number>(0);

  // Monitor mouse movements to sync active cursor positions
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!room || room.isLocked && currentUser?.role !== 'facilitator') return;
    
    const now = Date.now();
    // Throttle cursor updates to 60ms to avoid flooding Socket.IO channels
    if (now - lastCursorEmit.current > 60) {
      sendCursor(e.clientX, e.clientY);
      lastCursorEmit.current = now;
    }
  };

  // Welcome notification
  useEffect(() => {
    if (room && currentUser) {
      addToast('success', `Welcome to room "${room.name}"!`);
    }
  }, []);

  if (!room || !currentUser) return null;

  const isLockedForUser = room.isLocked && currentUser.role !== 'facilitator';
  const isClassroomTheme = boardTheme === 'chalkboard' || boardTheme === 'corkboard';

  return (
    <div 
      className={`min-h-screen flex flex-col relative overflow-hidden select-none ${isClassroomTheme ? 'p-3 sm:p-5 bg-slate-950' : 'bg-slate-950'}`}
      onMouseMove={handleMouseMove}
    >
      <div id="retro-board-wrapper" className={`flex-1 flex flex-col relative overflow-hidden ${isClassroomTheme ? 'wooden-board-frame' : ''}`}>
        {/* Background elements */}
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-pink-500/5 rounded-full blur-[120px] pointer-events-none"></div>

        {/* Cursor presence overlay */}
        <CursorLayer />

        {/* Main Board Header */}
        <BoardHeader onLeave={onLeave} />

        {/* Board Body columns */}
        <main className="flex-1 overflow-x-auto overflow-y-hidden p-6 relative flex flex-col">
          {isLockedForUser && (
            <div className="mb-4 flex items-center justify-center gap-2 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-sm font-semibold max-w-xl mx-auto shadow-md shadow-rose-950/20 animate-bounce">
              <Lock className="w-4 h-4" />
              <span>The board is locked by the Facilitator. Submissions & movements are disabled.</span>
            </div>
          )}
          <div className="flex-1 min-h-0 flex flex-col">
            <ColumnsContainer />
          </div>
        </main>
      </div>
    </div>
  );
};
