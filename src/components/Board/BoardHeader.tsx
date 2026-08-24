import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useBoard } from '../../context/BoardContext';
import { TimerComponent } from '../Timer/TimerComponent';
import { ExportMenu } from '../Export/ExportMenu';
import { ConfirmModal } from '../ConfirmModal';
import { 
  Users, Lock, Unlock, Eye, EyeOff, Trash2, 
  RotateCcw, Copy, Check, LogOut, Edit3, Save, X, Sun, Moon, Palette 
} from 'lucide-react';

interface BoardHeaderProps {
  onLeave: () => void;
}

export const BoardHeader: React.FC<BoardHeaderProps> = ({ onLeave }) => {
  const { 
    room, currentUser, updateSprintInfo, lockBoard, 
    revealBoard, clearVotes, resetBoard, addToast,
    theme, toggleTheme, boardTheme, setBoardTheme
  } = useBoard();

  const [copiedId, setCopiedId] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isEditingSprint, setIsEditingSprint] = useState(false);
  const [showThemeMenu, setShowThemeMenu] = useState(false);

  // Modal confirmation states
  const [showClearVotesModal, setShowClearVotesModal] = useState(false);
  const [showResetBoardModal, setShowResetBoardModal] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);

  // Edit Sprint states
  const [sprintNo, setSprintNo] = useState(room?.sprintInfo.sprintNo || '');
  const [sprintName, setSprintName] = useState(room?.sprintInfo.sprintName || '');
  const [teamName, setTeamName] = useState(room?.sprintInfo.teamName || '');
  const [facilitatorName, setFacilitatorName] = useState(room?.sprintInfo.facilitatorName || '');
  const [date, setDate] = useState(room?.sprintInfo.date || '');

  if (!room || !currentUser) return null;

  const isFacilitator = currentUser.role === 'facilitator';
  const isLightMode = boardTheme === 'light';

  // Copy helpers
  const handleCopyId = () => {
    navigator.clipboard.writeText(room.id);
    setCopiedId(true);
    addToast('success', 'Room ID copied to clipboard!');
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleCopyLink = () => {
    const link = `${window.location.origin}${window.location.pathname}?room=${room.id}`;
    navigator.clipboard.writeText(link);
    setCopiedLink(true);
    addToast('success', 'Shareable Room Link copied to clipboard!');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // Sprint Info Save
  const handleSaveSprint = (e: React.FormEvent) => {
    e.preventDefault();
    updateSprintInfo({
      sprintNo,
      sprintName,
      teamName,
      facilitatorName,
      date
    });
    setIsEditingSprint(false);
    addToast('success', 'Sprint information updated!');
  };

  // User list display details
  const activeUsersList = room.users.filter(u => u.status === 'online');
  const visibleUsers = activeUsersList.slice(0, 5);
  const excessUsersCount = activeUsersList.length - 5;

  return (
    <header className="border-b border-white/10 px-6 py-3.5 relative z-30 flex flex-col md:flex-row gap-4 justify-between items-center bg-slate-950/20 backdrop-blur-md">
      {/* 1. Brand & Room ID */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-400 to-pink-400 flex-shrink-0 shadow-sm" />
        <span className="text-slate-100 text-sm sm:text-base font-semibold tracking-tight">
          Retroboard: {room.name}
        </span>
        <button
          type="button"
          onClick={() => setIsEditingSprint(true)}
          className="flex items-center gap-1 text-slate-300 text-xs px-2.5 py-1 rounded-md border border-white/15 hover:border-white/30 bg-transparent transition-colors cursor-pointer font-medium"
        >
          <span>{room.sprintInfo.teamName || 'Team Alpha'}</span>
          <Edit3 className="w-3 h-3 text-slate-400" />
        </button>
      </div>

        {/* Copy Tools */}
        <div className="flex items-center gap-1.5 bg-slate-900/40 p-1 rounded-xl border border-white/5">
          <button
            onClick={handleCopyId}
            title="Copy Room ID"
            className="p-1.5 hover:bg-white/5 rounded-lg text-slate-400 hover:text-slate-200 transition-all duration-100 flex items-center gap-1 text-xs cursor-pointer"
          >
            {copiedId ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="sr-only sm:not-sr-only">ID</span>
          </button>
          <button
            onClick={handleCopyLink}
            title="Copy Invite Link"
            className="p-1.5 hover:bg-white/5 rounded-lg text-slate-400 hover:text-slate-200 transition-all duration-100 flex items-center gap-1 text-xs cursor-pointer"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="sr-only sm:not-sr-only">Link</span>
          </button>
        </div>

      {/* 2. Sprint Details View */}
      <div className="flex items-center gap-3 bg-slate-900/30 border border-white/5 px-4 py-2 rounded-2xl max-w-xl">
        <div className="text-xs text-slate-300 grid grid-cols-2 sm:flex sm:items-center gap-x-4 gap-y-1">
          <div>
            <span className="text-slate-500 font-medium">Sprint:</span>{' '}
            <span className="font-semibold text-slate-200">{room.sprintInfo.sprintNo || 'N/A'}</span>
          </div>
          <div className="hidden sm:block text-slate-700">|</div>
          <div>
            <span className="text-slate-500 font-medium">Team:</span>{' '}
            <span className="font-semibold text-slate-200">{room.sprintInfo.teamName || 'N/A'}</span>
          </div>
          <div className="hidden sm:block text-slate-700">|</div>
          <div>
            <span className="text-slate-500 font-medium">Facilitator:</span>{' '}
            <span className="font-semibold text-slate-200">{room.sprintInfo.facilitatorName || 'N/A'}</span>
          </div>
        </div>

        {isFacilitator && (
          <button
            onClick={() => setIsEditingSprint(true)}
            className="p-1 hover:bg-white/10 rounded-lg text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer"
            title="Edit Sprint Details"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* 3. Timer & Presence & Controls */}
      <div className="flex items-center gap-4 flex-wrap justify-end">
        {/* Sync Timer */}
        <TimerComponent />

        {/* Presence avatars */}
        <div className="flex items-center gap-1 bg-slate-900/40 px-2 py-1.5 rounded-xl border border-white/5">
          <div className="flex -space-x-1.5 overflow-hidden">
            {visibleUsers.map((u) => (
              <span
                key={u.id}
                title={`${u.nickname} (${u.role})`}
                className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs bg-slate-950 border border-white/20 select-none cursor-help relative`}
              >
                {u.avatar}
                {u.role === 'facilitator' && (
                  <span className="absolute -top-1 -right-1 bg-amber-500 w-2.5 h-2.5 rounded-full border border-slate-950 flex items-center justify-center text-[6px] text-slate-950">
                    ⭐
                  </span>
                )}
              </span>
            ))}
          </div>
          {excessUsersCount > 0 && (
            <span className="text-[10px] font-bold text-slate-400 bg-slate-950/80 px-1.5 py-0.5 rounded-md border border-white/15">
              +{excessUsersCount}
            </span>
          )}
          <span className="text-xs text-slate-400 font-medium ml-1.5 flex items-center gap-1">
            <Users className="w-3 h-3" /> {activeUsersList.length} online
          </span>
        </div>

        {/* Controls block */}
        <div className="flex items-center gap-1.5 border-l border-white/10 pl-4">
          {isFacilitator && (
            <>
              {/* Lock Board Toggle */}
              <button
                onClick={() => lockBoard(!room.isLocked)}
                title={room.isLocked ? 'Unlock board submissions' : 'Lock board submissions'}
                className={`p-2 rounded-xl border transition-all duration-150 cursor-pointer ${
                  room.isLocked 
                    ? 'bg-rose-500/20 border-rose-500/30 text-rose-300 hover:bg-rose-500/30' 
                    : 'bg-slate-900/60 border-white/5 hover:border-white/10 text-slate-400 hover:text-slate-200'
                }`}
              >
                {room.isLocked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
              </button>

              {/* Hiding/Revealing Cards */}
              <button
                onClick={() => revealBoard(!room.revealAll)}
                title={room.revealAll ? 'Hide participants cards text' : 'Reveal participants cards text'}
                className={`p-2 rounded-xl border transition-all duration-150 cursor-pointer ${
                  !room.revealAll 
                    ? 'bg-amber-500/20 border-amber-500/30 text-amber-300 hover:bg-amber-500/30' 
                    : 'bg-slate-900/60 border-white/5 hover:border-white/10 text-slate-400 hover:text-slate-200'
                }`}
              >
                {room.revealAll ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>

              {/* Clear reactions */}
              <button
                onClick={() => setShowClearVotesModal(true)}
                title="Clear all reactions"
                className="p-2 rounded-xl bg-slate-900/60 border border-white/5 hover:border-white/10 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all duration-150 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>

              {/* Reset board */}
              <button
                onClick={() => setShowResetBoardModal(true)}
                title="Reset Board"
                className="p-2 rounded-xl bg-slate-900/60 border border-white/5 hover:border-white/10 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all duration-150 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </>
          )}

          {/* Export utility */}
          <ExportMenu />

          {/* Theme Selector */}
          <div className="relative">
            <button
              onClick={() => setShowThemeMenu(prev => !prev)}
              title="Change Board Theme"
              className={`p-2 rounded-xl border transition-all duration-150 flex items-center gap-1.5 text-xs font-semibold cursor-pointer ${
                isLightMode ? 'bg-slate-100 border-slate-300 text-slate-800 hover:bg-slate-200' : 'bg-slate-900/60 border-white/10 text-slate-300 hover:text-emerald-400'
              }`}
            >
              <Palette className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline capitalize">{boardTheme}</span>
            </button>

            {showThemeMenu && (
              <>
                <div className="fixed inset-0 z-[90]" onClick={() => setShowThemeMenu(false)} />
                <div className={`absolute right-0 mt-2 w-48 rounded-xl p-1.5 shadow-2xl z-[100] border flex flex-col gap-1 ${
                  isLightMode ? 'bg-white border-slate-300 text-slate-900 shadow-xl' : 'bg-slate-900 border-white/15 text-slate-100 shadow-black/90'
                }`}>
                  <button
                    onClick={() => { setBoardTheme('chalkboard'); setShowThemeMenu(false); }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
                      boardTheme === 'chalkboard' ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/30' : isLightMode ? 'text-slate-800 hover:bg-slate-100' : 'text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <span>🌲</span> Chalkboard
                  </button>
                  <button
                    onClick={() => { setBoardTheme('corkboard'); setShowThemeMenu(false); }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
                      boardTheme === 'corkboard' ? 'bg-amber-600/30 text-amber-300 border border-amber-500/30' : isLightMode ? 'text-slate-800 hover:bg-slate-100' : 'text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <span>📌</span> Corkboard
                  </button>
                  <button
                    onClick={() => { setBoardTheme('cyber'); setShowThemeMenu(false); }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
                      boardTheme === 'cyber' ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/30' : isLightMode ? 'text-slate-800 hover:bg-slate-100' : 'text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <span>🌌</span> Cyber Dark
                  </button>
                  <button
                    onClick={() => { setBoardTheme('light'); setShowThemeMenu(false); }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
                      boardTheme === 'light' ? 'bg-indigo-500/20 text-indigo-600 border border-indigo-500/30' : isLightMode ? 'text-slate-800 hover:bg-slate-100' : 'text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <span>☀️</span> Light Mode
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Leave board */}
          <button
            onClick={() => setShowLeaveModal(true)}
            title="Leave Session"
            className="p-2 rounded-xl bg-slate-900/60 border border-white/5 hover:border-white/10 text-slate-400 hover:text-slate-100 hover:bg-rose-950/20 transition-all duration-150 flex items-center gap-1 text-xs font-semibold cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-rose-400" />
            <span className="hidden lg:inline">Leave</span>
          </button>
        </div>
      </div>

      {/* Confirmation Modals */}
      <ConfirmModal
        isOpen={showClearVotesModal}
        title="Clear All Emoji Reactions"
        message="Are you sure you want to clear all emoji reactions across all cards on the board?"
        confirmText="Clear Reactions"
        type="warning"
        onConfirm={() => {
          clearVotes();
          setShowClearVotesModal(false);
          addToast('info', 'Reactions cleared.');
        }}
        onCancel={() => setShowClearVotesModal(false)}
      />

      <ConfirmModal
        isOpen={showResetBoardModal}
        title="Reset Retrospective Board"
        message="CAUTION: Are you sure you want to reset the board? This will permanently delete all cards from all columns."
        confirmText="Reset Board"
        type="danger"
        onConfirm={() => {
          resetBoard();
          setShowResetBoardModal(false);
          addToast('info', 'Board reset completed.');
        }}
        onCancel={() => setShowResetBoardModal(false)}
      />

      <ConfirmModal
        isOpen={showLeaveModal}
        title="Leave Retrospective Room"
        message="Are you sure you want to leave this active retrospective room?"
        confirmText="Leave Room"
        type="danger"
        onConfirm={() => {
          setShowLeaveModal(false);
          onLeave();
        }}
        onCancel={() => setShowLeaveModal(false)}
      />

      {/* Inline Sprint Editor Dialog */}
      {isEditingSprint && createPortal(
        <div 
          onClick={(e) => { if (e.target === e.currentTarget) setIsEditingSprint(false); }}
          className="fixed inset-0 z-50 bg-slate-950/35 backdrop-blur-[2px] flex items-start justify-center pt-12 sm:pt-16 p-4 overflow-y-auto"
        >
          <div className="w-full max-w-md glass-panel p-6 rounded-2xl shadow-2xl space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-slate-200">Edit Sprint Information</h3>
              <button 
                onClick={() => setIsEditingSprint(false)}
                className="p-1 hover:bg-white/10 rounded-lg text-slate-400 hover:text-slate-200 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleSaveSprint} className="space-y-4">
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-400">Sprint Number</label>
                    <input
                      type="text"
                      placeholder="e.g. Sprint 42"
                      value={sprintNo}
                      onChange={(e) => setSprintNo(e.target.value)}
                      className="w-full text-sm bg-slate-900 border border-white/10 rounded-lg p-2 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-400">Sprint Date</label>
                    <input
                      type="text"
                      placeholder="e.g. 07/12/2026"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full text-sm bg-slate-900 border border-white/10 rounded-lg p-2 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Sprint Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Core Refactor & Cleanup"
                    value={sprintName}
                    onChange={(e) => setSprintName(e.target.value)}
                    className="w-full text-sm bg-slate-900 border border-white/10 rounded-lg p-2 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Team Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Alpha Engineering Team"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    className="w-full text-sm bg-slate-900 border border-white/10 rounded-lg p-2 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Facilitator Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Sarah Smith"
                    value={facilitatorName}
                    onChange={(e) => setFacilitatorName(e.target.value)}
                    className="w-full text-sm bg-slate-900 border border-white/10 rounded-lg p-2 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditingSprint(false)}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-400 hover:text-slate-200 bg-transparent border border-white/10 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-colors cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </header>
  );
};
