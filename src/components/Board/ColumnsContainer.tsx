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
    <div id="retro-board-columns" className="flex-1 overflow-x-auto overflow-y-hidden flex items-start gap-5 pr-4 select-none">
      {room.columns.map((col, index) => {
        const colCards = room.cards.filter(c => c.columnId === col.id);
        const columnTyping = getTypingIndicatorsForColumn(col.id);
        const isDraggingOver = dragOverColId === col.id;

        const chalkUnderlines = ['chalk-underline-green text-emerald-300', 'chalk-underline-pink text-pink-300', 'chalk-underline-yellow text-amber-200', 'chalk-underline-blue text-sky-300'];
        const chalkStyle = chalkUnderlines[index % 4];
        const isClassroomTheme = boardTheme === 'chalkboard' || boardTheme === 'corkboard';

        return (
          <div
            key={col.id}
            onDragOver={(e) => handleDragOver(e, col.id)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, col.id)}
            className={`w-72 sm:w-76 flex-shrink-0 flex flex-col h-full ${
              isClassroomTheme
                ? `bg-transparent border-r border-dashed border-white/20 pr-3 pb-3 ${isDraggingOver ? 'bg-white/5 scale-[1.01]' : ''}`
                : `rounded-2xl glass-panel border ${isDraggingOver ? 'border-indigo-500/50 bg-slate-900/80 scale-[1.01] shadow-2xl' : 'border-white/5'}`
            } transition-all duration-200`}
          >
            {/* Column Header */}
            <div
              draggable={isFacilitator}
              onDragStart={(e) => handleColumnDragStart(e, col.id)}
              className={`p-3 flex items-center justify-between border-b ${
                isClassroomTheme ? 'border-white/10 mb-2' : 'border-white/5 column-gradient-' + (index % 4)
              } cursor-grab active:cursor-grabbing`}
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
                <div className="flex items-center justify-between w-full">
                  <h3 
                    onClick={() => startEditColumn(col.id, col.title)}
                    className={`font-bold text-slate-200 text-sm leading-6 flex-1 pb-1 ${
                      isClassroomTheme ? `font-chalk text-2xl sm:text-3xl tracking-wide ${chalkStyle}` : ''
                    } ${isFacilitator ? 'hover:text-indigo-400 hover:underline cursor-pointer' : ''}`}
                  >
                    {col.title}
                  </h3>
                  
                  <div className="flex items-center gap-1.5 ml-2">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-slate-950/80 border border-white/5 text-slate-400 font-bold">
                      {colCards.length}
                    </span>
                    {isFacilitator && room.columns.length > 1 && (
                      <button
                        onClick={() => handleDeleteColumn(col.id, col.title)}
                        className="p-1 hover:bg-rose-500/10 text-slate-500 hover:text-rose-400 rounded-lg transition-colors cursor-pointer"
                        title="Delete Column"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Column Cards scrollable area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin">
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

            {/* Card Composer block */}
            {!isLocked && (
              <div className="p-4 border-t border-white/5 bg-slate-950/20 rounded-b-2xl">
                <div className="flex gap-2">
                  <textarea
                    placeholder="Write a card... (Enter for bullet point, Ctrl+Enter to submit)"
                    rows={2}
                    value={cardInputs[col.id] || ''}
                    onChange={(e) => handleCardInputChange(col.id, e.target.value)}
                    onKeyDown={(e) => 
                      handleBulletKeyDown(
                        e, 
                        cardInputs[col.id] || '', 
                        (val) => setCardInputs(prev => ({ ...prev, [col.id]: val })), 
                        () => handleAddCard(col.id)
                      )
                    }
                    className="flex-1 text-xs bg-slate-950 border border-white/10 rounded-xl py-2 px-3 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-y min-h-[48px] max-h-[30vh] select-text"
                  />
                  <button
                    onClick={() => handleAddCard(col.id)}
                    className="p-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-white transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}

      {/* Add Column button */}
      {isFacilitator && (
        <div className="w-80 flex-shrink-0">
          {isAddingCol ? (
            <form onSubmit={handleAddColumn} className="glass-panel p-4 border border-white/10 rounded-2xl space-y-3">
              <input
                type="text"
                value={newColTitle}
                onChange={(e) => setNewColTitle(e.target.value)}
                placeholder="Column name (e.g. Risks)"
                className="w-full text-xs bg-slate-950 border border-white/10 rounded-xl py-2 px-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                autoFocus
                required
              />
              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setIsAddingCol(false)}
                  className="px-2.5 py-1.5 text-[10px] font-bold text-slate-400 bg-transparent border border-white/5 hover:border-white/10 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-2.5 py-1.5 text-[10px] font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-colors cursor-pointer"
                >
                  Add
                </button>
              </div>
            </form>
          ) : (
            <button
              onClick={() => setIsAddingCol(true)}
              className="w-full p-4 border border-dashed border-white/10 hover:border-indigo-500/50 hover:bg-indigo-950/5 text-slate-400 hover:text-indigo-400 rounded-2xl flex items-center justify-center gap-2 text-sm font-semibold transition-all duration-150 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add Column</span>
            </button>
          )}
        </div>
      )}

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
