import React from 'react';
import { useBoard } from '../../context/BoardContext';
import { MousePointer2 } from 'lucide-react';

export const CursorLayer: React.FC = () => {
  const { cursors } = useBoard();

  const getBorderColorFromUserId = (id: string) => {
    const borders = [
      'border-blue-400 text-blue-400',
      'border-indigo-400 text-indigo-400',
      'border-purple-400 text-purple-400',
      'border-pink-400 text-pink-400',
      'border-rose-400 text-rose-400',
      'border-emerald-400 text-emerald-400',
      'border-cyan-400 text-cyan-400',
      'border-amber-400 text-amber-400'
    ];
    let sum = 0;
    for (let i = 0; i < id.length; i++) {
      sum += id.charCodeAt(i);
    }
    return borders[sum % borders.length];
  };

  const getBgColorFromUserId = (id: string) => {
    const bgs = [
      'bg-blue-500', 'bg-indigo-500', 'bg-purple-500', 'bg-pink-500',
      'bg-rose-500', 'bg-emerald-500', 'bg-cyan-500', 'bg-amber-500'
    ];
    let sum = 0;
    for (let i = 0; i < id.length; i++) {
      sum += id.charCodeAt(i);
    }
    return bgs[sum % bgs.length];
  };

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {cursors.map((cursor) => {
        const borderStyle = getBorderColorFromUserId(cursor.userId);
        const bgStyle = getBgColorFromUserId(cursor.userId);
        
        return (
          <div
            key={cursor.userId}
            className="cursor-pointer-live flex items-start gap-1 absolute"
            style={{
              left: cursor.x,
              top: cursor.y,
              transform: 'translate(-2px, -2px)',
            }}
          >
            {/* Visual Pointer Arrow */}
            <MousePointer2 className={`w-5 h-5 fill-current ${borderStyle} filter drop-shadow-md`} />
            
            {/* Floating User ID Box */}
            <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-semibold text-white shadow-lg border border-white/10 ${bgStyle} transform translate-x-2 -translate-y-1`}>
              <span>{cursor.avatar}</span>
              <span>{cursor.nickname}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
