import React, { useState } from 'react';
import { useBoard } from '../../context/BoardContext';
import { CardComponent } from '../Card/CardComponent';
import { ConfirmModal } from '../ConfirmModal';
import { Plus, X, PlusCircle, Trash2, Check } from 'lucide-react';
import { formatBulletText, handleBulletKeyDown } from '../../utils/bulletUtils';

interface DeleteColState {
  id: string;
  title: string;
}

export const ColumnsContainer: React.FC = () => {
  const { 
    room, currentUser, createColumn, updateColumn, 
    deleteColumn, reorderColumns, createCard, moveCard, 
    sendTyping, typingUsers, addToast, boardTheme
  } = useBoard();

  const [isAddingCol, setIsAddingCol] = useState(false);
  const [newColTitle, setNewColTitle] = useState('');
  
  // Track inline editing per column
  const [editingColId, setEditingColId] = useState<string | null>(null);
  const [editingColTitle, setEditingColTitle] = useState('');

  // Track card inputs per column
  const [cardInputs, setCardInputs] = useState<{ [colId: string]: string }>({});
  const [activeComposerCol, setActiveComposerCol] = useState<string | null>(null);

  // Drag over states for styling feedback
  const [dragOverColId, setDragOverColId] = useState<string | null>(null);

  // Column delete confirm state
  const [deleteColTarget, setDeleteColTarget] = useState<DeleteColState | null>(null);

  if (!room || !currentUser) return null;

  const isLocked = room.isLocked && currentUser.role !== 'facilitator';
  const isFacilitator = currentUser.role === 'facilitator';

  // --- Add Column Handlers ---
  const handleAddColumn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColTitle.trim()) return;
    createColumn(newColTitle.trim());
    setNewColTitle('');
    setIsAddingCol(false);
    addToast('success', `Column "${newColTitle}" created!`);
  };

  // --- Edit Column Handlers ---
  const startEditColumn = (colId: string, currentTitle: string) => {
    if (!isFacilitator) return;
    setEditingColId(colId);
    setEditingColTitle(currentTitle);
  };

  const handleSaveColumnTitle = (colId: string) => {
    if (!editingColTitle.trim()) return;
    updateColumn(colId, editingColTitle.trim());
    setEditingColId(null);
  };

  const handleDeleteColumn = (colId: string, title: string) => {
    setDeleteColTarget({ id: colId, title });
  };

  const handleConfirmDeleteColumn = () => {
    if (deleteColTarget) {
      deleteColumn(deleteColTarget.id);
      addToast('info', `Column "${deleteColTarget.title}" deleted.`);
      setDeleteColTarget(null);
    }
  };

  // --- Card Composition Handlers ---
  const handleCardInputChange = (colId: string, val: string) => {
    setCardInputs(prev => ({ ...prev, [colId]: val }));
    // Broadcast typing indicator
    sendTyping(val.length > 0, `column-${colId}`);
  };

  const handleAddCard = (colId: string) => {
    const rawText = cardInputs[colId] || '';
    const formattedText = formatBulletText(rawText);
    if (!formattedText.trim()) return;

    createCard(colId, formattedText.trim());
    setCardInputs(prev => ({ ...prev, [colId]: '' }));
    sendTyping(false, `column-${colId}`);
  };

  // --- Drag & Drop Handlers ---
  const handleColumnDragStart = (e: React.DragEvent, colId: string) => {
    if (!isFacilitator) return;
    e.dataTransfer.setData('type', 'column');
    e.dataTransfer.setData('columnId', colId);
  };

  const handleCardDragStart = (e: React.DragEvent, cardId: string, colId: string) => {
    if (isLocked) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData('type', 'card');
    e.dataTransfer.setData('cardId', cardId);
    e.dataTransfer.setData('sourceColumnId', colId);
  };

  const handleDragOver = (e: React.DragEvent, colId: string) => {
    e.preventDefault();
    if (dragOverColId !== colId) {
      setDragOverColId(colId);
    }
  };

  const handleDragLeave = () => {
    setDragOverColId(null);
  };

  const handleDrop = (e: React.DragEvent, targetColId: string) => {
    e.preventDefault();
    setDragOverColId(null);

    const type = e.dataTransfer.getData('type');
    
    if (type === 'column') {
      if (!isFacilitator) return;
      const sourceColId = e.dataTransfer.getData('columnId');
      if (sourceColId === targetColId) return;

      const columnOrder = room.columns.map(c => c.id);
      const sourceIndex = columnOrder.indexOf(sourceColId);
      const targetIndex = columnOrder.indexOf(targetColId);

      // Reorder columns locally and dispatch
      columnOrder.splice(sourceIndex, 1);
      columnOrder.splice(targetIndex, 0, sourceColId);

      reorderColumns(columnOrder);
    } else if (type === 'card') {
      if (isLocked) return;
      const cardId = e.dataTransfer.getData('cardId');
      const sourceColId = e.dataTransfer.getData('sourceColumnId');

      // Find drop index inside target column
      const targetColumnCards = room.cards.filter(c => c.columnId === targetColId);
      
      // Calculate coordinates to insert at precise relative vertical index
      const cardElements = document.querySelectorAll(`[data-card-col="${targetColId}"]`);
      let insertIndex = targetColumnCards.length;

      for (let i = 0; i < cardElements.length; i++) {
        const rect = cardElements[i].getBoundingClientRect();
        const cardMiddleY = rect.top + rect.height / 2;
        if (e.clientY < cardMiddleY) {
          insertIndex = i;
          break;
        }
      }

      // If source and target are same, and drop index would be affected by splice
      if (sourceColId === targetColId) {
        const sourceIndex = targetColumnCards.findIndex(c => c.id === cardId);
        if (sourceIndex === insertIndex || sourceIndex === insertIndex - 1) return;
      }

      moveCard(cardId, targetColId, insertIndex);
    }
  };

  // Check if someone else is typing in this column
  const getTypingIndicatorsForColumn = (colId: string) => {
    return typingUsers.filter(u => u.location === `column-${colId}`);
  };

  return (
    <div id="retro-board-columns" className="flex-1 w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-0 px-4 lg:px-6 select-none min-h-[500px]">
      {room.columns.map((col, index) => {
        const colCards = room.cards.filter(c => c.columnId === col.id);
        const columnTyping = getTypingIndicatorsForColumn(col.id);
        const isDraggingOver = dragOverColId === col.id;

        const columnAccents = ['#7cc576', '#e8729a', '#f0a94e', '#5eb3e8'];
        const accentColor = columnAccents[index % 4];
        const isClassroomTheme = boardTheme === 'chalkboard' || boardTheme === 'corkboard';
        const isLightMode = boardTheme === 'light';

        const colBorderStyle = isLightMode
          ? (index < room.columns.length - 1 ? 'border-r border-dashed border-slate-300' : '')
          : (index < room.columns.length - 1 ? 'border-r border-dashed border-white/15' : '');

        return (
          <div
            key={col.id}
            onDragOver={(e) => handleDragOver(e, col.id)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, col.id)}
            className={`w-full flex flex-col h-full ${
              isLightMode
                ? `bg-transparent ${colBorderStyle} px-4 pb-3 ${isDraggingOver ? 'bg-slate-100 scale-[1.01]' : ''}`
                : isClassroomTheme
                ? `bg-transparent ${colBorderStyle} px-4 pb-3 ${isDraggingOver ? 'bg-white/5 scale-[1.01]' : ''}`
                : `rounded-2xl glass-panel border ${isDraggingOver ? 'border-indigo-500/50 bg-slate-900/80 scale-[1.01] shadow-2xl' : 'border-white/5'}`
            } transition-all duration-200`}
          >
            {/* Column Header */}
            <div
              draggable={isFacilitator}
              onDragStart={(e) => handleColumnDragStart(e, col.id)}
              className="p-3 mb-2 flex flex-col justify-between cursor-grab active:cursor-grabbing"
            >
              {editingColId === col.id ? (
                <div className="flex items-center gap-1.5 w-full">
                  <input
                    type="text"
                    value={editingColTitle}
                    onChange={(e) => setEditingColTitle(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSaveColumnTitle(col.id)}
                    className="w-full text-sm font-semibold bg-slate-950 border border-white/10 rounded-md py-1 px-2 text-white focus:outline-none"
                    autoFocus
                  />
                  <button
                    onClick={() => handleSaveColumnTitle(col.id)}
                    className="p-1 text-emerald-400 hover:bg-white/5 rounded-md"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setEditingColId(null)}
                    className="p-1 text-rose-400 hover:bg-white/5 rounded-md"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex flex-col w-full">
                  <div className="flex items-center justify-between">
                    <h3 
                      onClick={() => startEditColumn(col.id, col.title)}
                      className={`font-kalam text-xl sm:text-2xl font-bold leading-tight flex-1 ${isLightMode ? 'text-slate-900' : ''} ${isFacilitator ? 'hover:underline cursor-pointer' : ''}`}
                      style={{ color: isLightMode ? '#0f172a' : (isClassroomTheme ? accentColor : undefined) }}
                    >
                      {col.title}
                    </h3>
                    
                    <div className="flex items-center gap-1 ml-2">
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${isLightMode ? 'bg-slate-200 text-slate-800 border border-slate-300' : 'bg-black/40 border border-white/10 text-slate-300'}`}>
                        {colCards.length}
                      </span>
                      {isFacilitator && room.columns.length > 1 && (
                        <button
                          onClick={() => handleDeleteColumn(col.id, col.title)}
                          className="p-1 hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 rounded-lg transition-colors cursor-pointer"
                          title="Delete Column"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  {(isClassroomTheme || isLightMode) && (
                    <svg width="100%" height="6" viewBox="0 0 140 6" preserveAspectRatio="none" aria-hidden="true" className="mt-1">
                      <path d="M0,3 Q17,0 35,3 T70,3 T105,3 T140,3" stroke={isLightMode ? '#475569' : accentColor} strokeWidth="2" fill="none" opacity="0.8" />
                    </svg>
                  )}
                </div>
              )}
            </div>

            {/* Column Cards scrollable area matching RetroBoard.module.css */}
            <div className="flex-1 overflow-y-auto px-1 py-2 flex flex-col gap-[14px] scrollbar-thin">
              {colCards.map((card) => (
                <div
                  key={card.id}
                  data-card-col={col.id}
                  draggable={!isLocked}
                  onDragStart={(e) => handleCardDragStart(e, card.id, col.id)}
                  className="cursor-grab active:cursor-grabbing"
                >
                  <CardComponent card={card} />
                </div>
              ))}

              {/* Typing indicators layer */}
              {columnTyping.length > 0 && (
                <div className="flex items-center gap-2 p-3 bg-slate-950/20 border border-dashed border-white/5 rounded-xl text-slate-500 text-xs">
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 bg-slate-500 rounded-full typing-dot"></span>
                    <span className="w-1.5 h-1.5 bg-slate-500 rounded-full typing-dot"></span>
                    <span className="w-1.5 h-1.5 bg-slate-500 rounded-full typing-dot"></span>
                  </div>
                  <span>
                    {columnTyping.map(u => u.name).join(', ')} {columnTyping.length === 1 ? 'is' : 'are'} typing...
                  </span>
                </div>
              )}
            </div>

            {/* Card Composer block matching Column.tsx */}
            {!isLocked && (
              <div className="mt-3">
                {activeComposerCol === col.id ? (
                  <div className="bg-white/95 rounded p-2.5 shadow-md">
                    <textarea
                      autoFocus
                      placeholder="Type a note..."
                      value={cardInputs[col.id] || ''}
                      onChange={(e) => handleCardInputChange(col.id, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleAddCard(col.id);
                          setActiveComposerCol(null);
                        }
                        if (e.key === 'Escape') {
                          setActiveComposerCol(null);
                        }
                      }}
                      className="w-full border-none outline-none resize-none font-kalam text-xs text-slate-900 min-h-[54px] bg-transparent"
                    />
                    <div className="flex gap-1.5 justify-end mt-1">
                      <button
                        type="button"
                        onClick={() => setActiveComposerCol(null)}
                        className="text-xs px-2.5 py-1 text-slate-600 hover:text-slate-900 font-medium bg-transparent cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleAddCard(col.id);
                          setActiveComposerCol(null);
                        }}
                        style={{ background: accentColor }}
                        className="text-xs px-2.5 py-1 text-white font-medium rounded shadow-sm hover:brightness-110 cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveComposerCol(col.id)}
                    className="w-full flex items-center justify-center gap-1.5 py-2 px-2.5 border border-dashed border-white/25 hover:border-white/45 rounded text-white/55 hover:text-white/85 text-xs transition-colors cursor-pointer font-medium"
                  >
                    <Plus size={13} /> Add note
                  </button>
                )}
              </div>
            )}
          </div>
        );
      })}

      {/* Wooden Chalk Ledge Bar */}
      {boardTheme === 'chalkboard' && (
        <div className="fixed bottom-0 left-0 right-0 z-20 flex items-center justify-between px-6 py-1.5 bg-amber-950/90 border-t-4 border-amber-900/90 shadow-2xl text-xs text-amber-200/80 select-none backdrop-blur-md">
          <div className="flex items-center gap-3">
            <span className="font-bold text-[11px] text-amber-300 tracking-wider">CHALK LEDGE</span>
            <div className="flex items-center gap-2">
              <span className="w-7 h-2 bg-white rounded-sm shadow-md inline-block" title="White Chalk"></span>
              <span className="w-7 h-2 bg-amber-200 rounded-sm shadow-md inline-block" title="Yellow Chalk"></span>
              <span className="w-7 h-2 bg-rose-300 rounded-sm shadow-md inline-block" title="Pink Chalk"></span>
              <span className="w-7 h-2 bg-sky-300 rounded-sm shadow-md inline-block" title="Blue Chalk"></span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="px-2.5 py-0.5 bg-slate-800 border border-amber-900/80 rounded-md text-[10px] text-amber-200 font-mono shadow-md">
              🧹 FELT ERASER
            </div>
          </div>
        </div>
      )}

      {/* Delete Column Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteColTarget)}
        title="Delete Column"
        message={deleteColTarget ? `Are you sure you want to delete column "${deleteColTarget.title}" and all cards inside it?` : ''}
        confirmText="Delete Column"
        cancelText="Cancel"
        type="danger"
        onConfirm={handleConfirmDeleteColumn}
        onCancel={() => setDeleteColTarget(null)}
      />
    </div>
  );
};
