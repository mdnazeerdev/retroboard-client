import React, { useState } from 'react';
import { useBoard } from '../../context/BoardContext';
import { Play, Pause, RotateCcw, Clock, Plus } from 'lucide-react';

export const TimerComponent: React.FC = () => {
  const { room, currentUser, controlTimer } = useBoard();
  const [showPresets, setShowPresets] = useState(false);

  if (!room) return null;

  const { timer } = room;
  const isFacilitator = currentUser?.role === 'facilitator';

  // Helper to format seconds to mm:ss
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainingSecs.toString().padStart(2, '0')}`;
  };

  const handleTogglePlay = () => {
    if (timer.isRunning) {
      controlTimer('pause');
    } else {
      controlTimer('start');
    }
  };

  const handleReset = () => {
    controlTimer('reset');
  };

  const handlePresetChange = (seconds: number) => {
    controlTimer('set', seconds);
    setShowPresets(false);
  };

  const handleAddMinute = () => {
    controlTimer('set', timer.remaining + 60);
  };

  return (
    <div className="flex items-center gap-3 bg-slate-900/60 border border-white/5 px-3 py-1.5 rounded-xl text-slate-100">
      <div className="flex items-center gap-2">
        <Clock className={`w-4 h-4 ${timer.isRunning ? 'text-indigo-400 animate-pulse' : 'text-slate-400'}`} />
        <span className="font-mono text-base font-bold select-all tracking-wider min-w-[48px] text-center">
          {formatTime(timer.remaining)}
        </span>
      </div>

      {isFacilitator && (
        <div className="flex items-center gap-1 border-l border-white/10 pl-2">
          {/* Play / Pause */}
          <button
            onClick={handleTogglePlay}
            title={timer.isRunning ? 'Pause' : 'Start'}
            className={`p-1 rounded-lg hover:bg-white/10 transition-colors ${
              timer.isRunning ? 'text-amber-400' : 'text-emerald-400'
            }`}
          >
            {timer.isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>

          {/* Reset */}
          <button
            onClick={handleReset}
            title="Reset"
            className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-slate-200 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Preset trigger */}
          <div className="relative">
            <button
              onClick={() => setShowPresets(!showPresets)}
              title="Time presets"
              className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-slate-200 transition-colors flex items-center"
            >
              <Plus className="w-4 h-4" />
            </button>

            {showPresets && (
              <div className={`absolute right-0 top-8 z-50 rounded-xl p-2 shadow-2xl flex flex-col gap-1 w-32 border ${
                boardTheme === 'light' ? 'bg-white border-slate-300 text-slate-900 shadow-xl' : 'bg-slate-900 border-white/15 text-slate-100 shadow-black/90'
              }`}>
                <button
                  onClick={() => handlePresetChange(60)}
                  className={`text-xs font-semibold text-left px-2.5 py-1.5 rounded-lg transition-all duration-150 ${
                    boardTheme === 'light' ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-indigo-600/30 text-indigo-200'
                  }`}
                >
                  1 Minute
                </button>
                <button
                  onClick={() => handlePresetChange(180)}
                  className={`text-xs font-semibold text-left px-2.5 py-1.5 rounded-lg transition-all duration-150 ${
                    boardTheme === 'light' ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-indigo-600/30 text-indigo-200'
                  }`}
                >
                  3 Minutes
                </button>
                <button
                  onClick={() => handlePresetChange(300)}
                  className={`text-xs font-semibold text-left px-2.5 py-1.5 rounded-lg transition-all duration-150 ${
                    boardTheme === 'light' ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-indigo-600/30 text-indigo-200'
                  }`}
                >
                  5 Minutes
                </button>
                <button
                  onClick={() => handlePresetChange(600)}
                  className={`text-xs font-semibold text-left px-2.5 py-1.5 rounded-lg transition-all duration-150 ${
                    boardTheme === 'light' ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-indigo-600/30 text-indigo-200'
                  }`}
                >
                  10 Minutes
                </button>
                <button
                  onClick={handleAddMinute}
                  className="text-xs font-semibold text-left px-2 py-1.5 rounded-lg hover:bg-purple-600/30 text-purple-200 border-t border-white/10 mt-1 transition-all duration-150"
                >
                  +1 Minute
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
