import React, { useState, useEffect, useRef } from 'react';
import type { Card } from '../../types';
import { useBoard } from '../../context/BoardContext';
import { 
  Smile, Image as ImageIcon, Trash2, Copy, 
  CopyCheck, Eye, EyeOff, BookOpen, ChevronDown, ChevronUp, Save, X, Edit3 
} from 'lucide-react';
import { GifSearchModal } from './GifSearchModal';
import { ConfirmModal } from '../ConfirmModal';
import { formatBulletText, handleBulletKeyDown } from '../../utils/bulletUtils';

interface CardComponentProps {
  card: Card;
}

const QUICK_EMOJIS = ['👍', '👎', '❤️', '🎉', '🚀', '💡'];

export const CardComponent: React.FC<CardComponentProps> = ({ card }) => {
  const { 
    room, currentUser, updateCard, deleteCard, 
    voteCard, createCard, addToast, boardTheme 
  } = useBoard();

  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(card.text);
  const [showEmojiMenu, setShowEmojiMenu] = useState(false);
  const [showGifModal, setShowGifModal] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [notesText, setNotesText] = useState(card.facilitatorNotes);
  const [isEditingNotes, setIsEditingNotes] = useState(!card.facilitatorNotes.trim());
  const [copied, setCopied] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const emojiMenuRef = useRef<HTMLDivElement>(null);

  if (!room || !currentUser) return null;

  const isLocked = room.isLocked && currentUser.role !== 'facilitator';
  const isAuthor = card.authorId === currentUser.id;
  const isFacilitator = currentUser.role === 'facilitator';
  const canModify = (isAuthor || isFacilitator) && !isLocked;

  // Click outside to close emoji menu
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (emojiMenuRef.current && !emojiMenuRef.current.contains(e.target as Node)) {
        setShowEmojiMenu(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Update notes if card notes updated remotely
  useEffect(() => {
    setNotesText(card.facilitatorNotes);
    if (!card.facilitatorNotes.trim()) {
      setIsEditingNotes(true);
    }
  }, [card.facilitatorNotes]);

  // Copy card contents
  const handleCopyCard = () => {
    navigator.clipboard.writeText(card.text);
    setCopied(true);
    addToast('success', 'Card text copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  // Duplicate card
  const handleDuplicate = () => {
    if (isLocked) return;
    createCard(card.columnId, `${card.text} (Copy)`, card.mediaUrl, card.mediaType);
    addToast('success', 'Card duplicated.');
  };

  // Confirm delete card
  const handleConfirmDelete = () => {
    deleteCard(card.id);
    setShowDeleteConfirm(false);
    addToast('info', 'Card deleted.');
  };

  // Edit card text
  const handleSaveText = () => {
    const formattedText = formatBulletText(editText);
    if (!formattedText.trim()) return;
    updateCard(card.id, { text: formattedText.trim() });
    setIsEditing(false);
    addToast('success', 'Card text updated!');
  };

  // Toggle reveal
  const handleToggleReveal = () => {
    updateCard(card.id, { revealed: !card.revealed });
  };

  // Remove card GIF
  const handleRemoveGif = () => {
    updateCard(card.id, { mediaUrl: '' });
    addToast('info', 'GIF removed from card.');
  };

  // Attach GIF
  const handleAttachGif = (url: string) => {
    updateCard(card.id, { mediaUrl: url, mediaType: 'gif' });
    setShowGifModal(false);
    addToast('success', 'GIF attached to card!');
  };

  // Save facilitator notes
  const handleSaveNotes = () => {
    const formatted = formatBulletText(notesText);
    setNotesText(formatted);
    updateCard(card.id, { facilitatorNotes: formatted });
    setIsEditingNotes(false);
    addToast('success', 'Facilitator notes saved.');
  };

  // Clear / Delete ONLY facilitator notes
  const handleClearNotes = () => {
    setNotesText('');
    updateCard(card.id, { facilitatorNotes: '' });
    setIsEditingNotes(true);
    addToast('info', 'Facilitator note deleted.');
  };

  // Card text reveal filter logic: hide content for everyone except author when unrevealed
  const isHidden = !card.revealed && !isAuthor;

  // Sticky note color mapping
  const colIndex = room.columns.findIndex(c => c.id === card.columnId);
  const stickyColors = ['sticky-note-green', 'sticky-note-pink', 'sticky-note-yellow', 'sticky-note-blue'];
  const stickyColorClass = stickyColors[(colIndex >= 0 ? colIndex : 0) % 4];
  const isClassroomTheme = boardTheme === 'chalkboard' || boardTheme === 'corkboard';

  return (
    <div className={`glass-card p-3 rounded-2xl relative flex flex-col gap-2 group border transition-transform ${
      isClassroomTheme ? `${stickyColorClass} rotate-[-0.5deg] hover:rotate-0 hover:scale-[1.01] shadow-lg border-black/10` : isAuthor ? 'border-indigo-500/20 shadow-lg shadow-indigo-950/10' : 'border-white/5'
    }`}>
      {/* 3D Pushpin for classroom theme */}
      {isClassroomTheme && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10 text-base drop-shadow-md select-none">
          📌
        </div>
      )}
      {/* 1. Header Information */}
      <div className="flex items-center justify-between text-[10px] text-slate-500 font-semibold uppercase tracking-wider select-none">
        <div className="flex items-center gap-1.5">
          <span className={isClassroomTheme ? 'font-chalk text-base font-bold text-slate-800 tracking-normal' : 'text-slate-400 bg-slate-900 px-1.5 py-0.5 rounded border border-white/5'}>
            {isAuthor ? 'You' : card.authorName}
          </span>
          <span>•</span>
          <span className={isClassroomTheme ? 'font-chalk text-xs font-semibold text-slate-700' : ''}>{new Date(card.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>

        {/* Mask Badge */}
        <div className="flex items-center gap-1">
          {!card.revealed && !room.revealAll && (
            <span className="flex items-center gap-0.5 text-amber-400/80">
              <EyeOff className="w-3 h-3" /> Anonymous
            </span>
          )}
          {canModify && (
            <button
              onClick={handleToggleReveal}
              title={card.revealed ? 'Hide card contents' : 'Reveal card contents'}
              className="text-slate-500 hover:text-slate-300 ml-1.5 transition-colors cursor-pointer"
            >
              {card.revealed ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-amber-400" />}
            </button>
          )}
        </div>
      </div>

      {/* 2. Text / Edit Area */}
      <div className="text-sm text-slate-200 break-words leading-relaxed">
        {isEditing ? (
          <div className="space-y-2">
            <textarea
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              onKeyDown={(e) => handleBulletKeyDown(e, editText, setEditText, handleSaveText)}
              className="w-full text-sm bg-slate-950 border border-white/10 rounded-xl p-2.5 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y min-h-[80px] max-h-[40vh] select-text"
              autoFocus
            />
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-500 font-medium">Enter for bullet line • Ctrl+Enter to save</span>
              <div className="flex justify-end gap-1.5">
                <button
                  onClick={() => setIsEditing(false)}
                  className="p-1.5 text-rose-400 hover:bg-white/5 rounded-lg border border-rose-500/10 cursor-pointer"
                  title="Cancel"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={handleSaveText}
                  className="p-1.5 text-emerald-400 hover:bg-white/5 rounded-lg border border-emerald-500/10 cursor-pointer"
                  title="Save Changes"
                >
                  <Save className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div>
            {isHidden ? (
              <div className="py-2 px-3 bg-slate-950/40 rounded-xl border border-dashed border-white/5 text-slate-500 text-xs flex items-center gap-1.5 italic select-none">
                <span>🔒 Content hidden until revealed</span>
              </div>
            ) : (
              <div 
                className={`whitespace-pre-wrap space-y-1 ${isClassroomTheme ? 'font-chalk text-lg sm:text-xl font-bold text-slate-900 leading-snug' : ''}`}
                onDoubleClick={() => canModify && setIsEditing(true)}
              >
                {card.text.split('\n').map((line, idx) => {
                  const trimmed = line.trim();
                  if (trimmed.startsWith('•') || trimmed.startsWith('-') || trimmed.startsWith('*')) {
                    const content = trimmed.replace(/^[•\-\*]\s*/, '');
                    return (
                      <div key={idx} className="flex items-start gap-2">
                        <span className="text-indigo-400 font-bold select-none">•</span>
                        <span>{content}</span>
                      </div>
                    );
                  }
                  return <div key={idx}>{line}</div>;
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 3. Media Section */}
      {!isHidden && card.mediaUrl && (
        <div className="relative rounded-xl overflow-hidden group/gif border border-white/10 max-h-56 bg-slate-950 flex items-center justify-center">
          <img 
            src={card.mediaUrl} 
            alt="Card GIF" 
            className="object-contain w-full h-full"
            loading="lazy" 
          />
          {canModify && (
            <button
              onClick={handleRemoveGif}
              className="absolute top-2 right-2 p-1.5 bg-slate-950/80 hover:bg-slate-950 text-slate-400 hover:text-white rounded-lg border border-white/10 opacity-0 group-hover/gif:opacity-100 transition-all duration-150 cursor-pointer"
              title="Remove GIF"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      )}

      {/* 4. Reactions summary */}
      {card.reactions.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-1 select-none">
          {card.reactions.map((rx) => {
            const hasVoted = rx.users.includes(currentUser.id);
            return (
              <button
                key={rx.type}
                onClick={() => !isLocked && voteCard(card.id, rx.type)}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs transition-all border ${
                  hasVoted 
                    ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300 ring-1 ring-indigo-500/20' 
                    : 'bg-slate-900 border-white/5 text-slate-400 hover:border-white/10 hover:text-slate-300'
                }`}
              >
                <span>{rx.type}</span>
                <span className="font-bold">{rx.count}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* 5. Toolbar actions */}
      <div className="flex items-center justify-between border-t border-white/5 pt-2 select-none">
        <div className="flex items-center gap-1.5">
          {/* Reaction Trigger */}
          <div className="relative" ref={emojiMenuRef}>
            <button
              onClick={() => !isLocked && setShowEmojiMenu(!showEmojiMenu)}
              className="p-1 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-white/5 transition-colors cursor-pointer"
              title="Add reaction"
            >
              <Smile className="w-4 h-4" />
            </button>

            {showEmojiMenu && (
              <div className="absolute left-0 bottom-7 z-30 bg-slate-950/95 border border-white/10 rounded-xl p-1.5 shadow-2xl flex items-center gap-1 glass-panel">
                {QUICK_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => {
                      voteCard(card.id, emoji);
                      setShowEmojiMenu(false);
                    }}
                    className="text-lg p-1 hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Attach GIF */}
          {canModify && (
            <button
              onClick={() => setShowGifModal(true)}
              className="p-1 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-white/5 transition-colors cursor-pointer"
              title="Attach GIF"
            >
              <ImageIcon className="w-4 h-4" />
            </button>
          )}

          {/* Copy Text */}
          {!isHidden && (
            <button
              onClick={handleCopyCard}
              className="p-1 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-white/5 transition-colors cursor-pointer"
              title="Copy Text"
            >
              {copied ? <CopyCheck className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
          )}

          {/* Duplicate Card */}
          {!isLocked && (
            <button
              onClick={handleDuplicate}
              className="p-1 rounded-lg text-slate-500 hover:text-indigo-400 hover:bg-white/5 transition-colors cursor-pointer animate-none"
              title="Duplicate Card"
            >
              <Copy className="w-4 h-4 rotate-90 opacity-80" />
            </button>
          )}

          {/* Facilitator Notes Button indicator */}
          {isFacilitator && (
            <button
              onClick={() => setShowNotes(!showNotes)}
              className={`p-1 rounded-lg hover:bg-white/5 transition-colors flex items-center gap-0.5 cursor-pointer ${
                card.facilitatorNotes.trim() ? 'text-amber-400' : 'text-slate-500 hover:text-slate-300'
              }`}
              title="Private Facilitator Notes"
            >
              <BookOpen className="w-4 h-4" />
              {showNotes ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          )}
        </div>

        {/* Card Edit and Delete action controls */}
        {canModify && (
          <div className="flex items-center gap-1">
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="p-1 text-slate-500 hover:text-indigo-400 hover:bg-white/5 rounded-lg transition-colors cursor-pointer"
              title="Edit Card"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="p-1 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
              title="Delete Card"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* 6. Facilitator Notes Drawer */}
      {isFacilitator && showNotes && (
        <div className="border-t border-white/5 pt-3 mt-1 space-y-2 select-text bg-amber-500/5 p-3 rounded-xl border border-amber-500/10">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1 select-none">
              🔒 Private notes (Facilitator)
            </span>
            {!isEditingNotes && card.facilitatorNotes.trim() && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setIsEditingNotes(true)}
                  className="flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold text-amber-300 hover:bg-amber-400/10 border border-amber-500/20 rounded-md transition-colors cursor-pointer"
                  title="Edit Facilitator Notes"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={handleClearNotes}
                  className="flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold text-rose-400 hover:bg-rose-500/10 border border-rose-500/20 rounded-md transition-colors cursor-pointer"
                  title="Delete Facilitator Notes"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Delete</span>
                </button>
              </div>
            )}
          </div>

          {isEditingNotes ? (
            <div className="space-y-2">
              <textarea
                value={notesText}
                onChange={(e) => setNotesText(e.target.value)}
                onKeyDown={(e) => handleBulletKeyDown(e, notesText, setNotesText, handleSaveNotes)}
                placeholder="Write private notes... (Enter for bullet point, Ctrl+Enter to save)"
                className="w-full text-xs bg-slate-950 border border-white/10 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:ring-1 focus:ring-amber-500 resize-y min-h-[60px] max-h-[35vh] select-text"
                autoFocus
              />
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-500">Enter for bullet line • Ctrl+Enter to save</span>
                <div className="flex justify-end gap-1.5">
                  {card.facilitatorNotes.trim() && (
                    <button
                      type="button"
                      onClick={() => {
                        setNotesText(card.facilitatorNotes);
                        setIsEditingNotes(false);
                      }}
                      className="px-2.5 py-1 text-[10px] font-semibold text-slate-400 hover:text-slate-200 border border-white/10 rounded-lg transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleSaveNotes}
                    className="flex items-center gap-1 px-3 py-1 text-[10px] font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Notes</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-xs text-slate-200 space-y-1 py-1">
              {card.facilitatorNotes.split('\n').map((line, idx) => {
                const trimmed = line.trim();
                if (trimmed.startsWith('•') || trimmed.startsWith('-') || trimmed.startsWith('*')) {
                  const content = trimmed.replace(/^[•\-\*]\s*/, '');
                  return (
                    <div key={idx} className="flex items-start gap-1.5">
                      <span className="text-amber-400 font-bold select-none">•</span>
                      <span>{content}</span>
                    </div>
                  );
                }
                return <div key={idx}>{line}</div>;
              })}
            </div>
          )}
        </div>
      )}

      {/* GIF Picker Modal overlay */}
      {showGifModal && (
        <GifSearchModal 
          onClose={() => setShowGifModal(false)} 
          onSelect={handleAttachGif} 
        />
      )}

      {/* Delete Card Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteConfirm}
        title="Delete Card"
        message="Are you sure you want to delete this retrospective card? This action cannot be undone."
        confirmText="Delete Card"
        cancelText="Cancel"
        type="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setShowDeleteConfirm(false)}
      />
    </div>
  );
};
