import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { useSocket } from './SocketContext';
import type { Room, Card, SprintInfo, User, CursorPosition, TypingIndicator } from '../types';

export interface ToastMessage {
  id: string;
  type: 'join' | 'leave' | 'info' | 'error' | 'success';
  message: string;
}

interface BoardContextType {
  room: Room | null;
  currentUser: User | null;
  cursors: CursorPosition[];
  typingUsers: TypingIndicator[];
  toasts: ToastMessage[];
  isLoading: boolean;
  joinRoom: (roomId: string, nickname: string, avatar: string, role: 'facilitator' | 'participant') => void;
  leaveRoom: () => void;
  updateSprintInfo: (sprintInfo: Partial<SprintInfo>) => void;
  createColumn: (title: string) => void;
  updateColumn: (columnId: string, title: string) => void;
  deleteColumn: (columnId: string) => void;
  reorderColumns: (columnIds: string[]) => void;
  createCard: (columnId: string, text: string, mediaUrl?: string, mediaType?: 'gif' | 'image') => void;
  updateCard: (cardId: string, updates: Partial<Card>) => void;
  deleteCard: (cardId: string) => void;
  moveCard: (cardId: string, targetColumnId: string, targetIndex: number) => void;
  voteCard: (cardId: string, reactionType: string) => void;
  lockBoard: (isLocked: boolean) => void;
  revealBoard: (revealAll: boolean) => void;
  clearVotes: () => void;
  resetBoard: () => void;
  sendCursor: (x: number, y: number) => void;
  sendTyping: (isTyping: boolean, location: string) => void;
  controlTimer: (action: 'start' | 'pause' | 'reset' | 'set', durationSeconds?: number) => void;
  addToast: (type: ToastMessage['type'], message: string) => void;
  removeToast: (id: string) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  boardTheme: 'chalkboard' | 'corkboard' | 'cyber' | 'light';
  setBoardTheme: (theme: 'chalkboard' | 'corkboard' | 'cyber' | 'light') => void;
}

const BoardContext = createContext<BoardContextType | undefined>(undefined);

export const useBoard = () => {
  const context = useContext(BoardContext);
  if (!context) throw new Error('useBoard must be used within a BoardProvider');
  return context;
};

export const BoardProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { socket, isConnected } = useSocket();
  const [room, setRoom] = useState<Room | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('retroboard_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [cursors, setCursors] = useState<CursorPosition[]>([]);
  const [typingUsers, setTypingUsers] = useState<TypingIndicator[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('retroboard_theme');
    return (saved as 'light' | 'dark') || 'dark';
  });

  const [boardTheme, setBoardThemeState] = useState<'chalkboard' | 'corkboard' | 'cyber' | 'light'>(() => {
    const saved = localStorage.getItem('retroboard_board_theme');
    return (saved as 'chalkboard' | 'corkboard' | 'cyber' | 'light') || 'chalkboard';
  });
  
  // Keep tracks of active remote cursors to prune them if inactive
  const cursorExpiryTimers = useRef<{ [userId: string]: any }>({});

  useEffect(() => {
    document.body.classList.remove('light-theme', 'chalkboard-theme', 'corkboard-theme');
    
    if (boardTheme === 'light') {
      document.body.classList.add('light-theme');
    } else if (boardTheme === 'chalkboard') {
      document.body.classList.add('chalkboard-theme');
    } else if (boardTheme === 'corkboard') {
      document.body.classList.add('corkboard-theme');
    }
    localStorage.setItem('retroboard_board_theme', boardTheme);
  }, [boardTheme]);

  const setBoardTheme = (newTheme: 'chalkboard' | 'corkboard' | 'cyber' | 'light') => {
    setBoardThemeState(newTheme);
    if (newTheme === 'light') {
      setTheme('light');
    } else {
      setTheme('dark');
    }
  };

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
    setBoardThemeState(prev => (prev === 'light' ? 'chalkboard' : 'light'));
  };

  const addToast = (type: ToastMessage['type'], message: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, type, message }]);
    setTimeout(() => removeToast(id), 4000);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Listeners for Socket Events
  useEffect(() => {
    if (!socket) return;

    socket.on('room:update', (updatedRoom: Room) => {
      setRoom(updatedRoom);
      setIsLoading(false);

      // If current user is in the room, keep local role synched
      if (currentUser) {
        const matchingUser = updatedRoom.users.find(u => u.id === currentUser.id);
        if (matchingUser && matchingUser.role !== currentUser.role) {
          const updatedUser = { ...currentUser, role: matchingUser.role };
          setCurrentUser(updatedUser);
          localStorage.setItem('retroboard_user', JSON.stringify(updatedUser));
        }
      }
    });

    socket.on('notification', (data: { type: 'join' | 'leave'; message: string; user: User }) => {
      addToast(data.type, data.message);
    });

    socket.on('presence:cursor_move', (cursor: CursorPosition) => {
      if (currentUser && cursor.userId === currentUser.id) return;

      setCursors(prev => {
        const filtered = prev.filter(c => c.userId !== cursor.userId);
        return [...filtered, cursor];
      });

      // Reset expiry timer for this cursor
      if (cursorExpiryTimers.current[cursor.userId]) {
        clearTimeout(cursorExpiryTimers.current[cursor.userId]);
      }

      cursorExpiryTimers.current[cursor.userId] = setTimeout(() => {
        setCursors(prev => prev.filter(c => c.userId !== cursor.userId));
        delete cursorExpiryTimers.current[cursor.userId];
      }, 5000); // Remove cursor if no movement in 5s
    });

    socket.on('presence:typing_update', (indicator: TypingIndicator) => {
      if (currentUser && indicator.userId === currentUser.id) return;

      setTypingUsers(prev => {
        const filtered = prev.filter(i => i.userId !== indicator.userId);
        if (indicator.isTyping) {
          return [...filtered, indicator];
        }
        return filtered;
      });
    });

    socket.on('timer:complete', () => {
      addToast('info', '⏰ The Retrospective Timer has finished!');
      // Play a subtle timer sound if possible (fallback safely)
      try {
        const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-84.wav');
        audio.volume = 0.4;
        audio.play();
      } catch (e) {
        // Safe to fail
      }
    });

    socket.on('error', (err: { message: string }) => {
      addToast('error', err.message);
    });

    return () => {
      socket.off('room:update');
      socket.off('notification');
      socket.off('presence:cursor_move');
      socket.off('presence:typing_update');
      socket.off('timer:complete');
      socket.off('error');
      
      // Clear all timers on cleanup
      Object.values(cursorExpiryTimers.current).forEach(clearTimeout);
    };
  }, [socket, currentUser]);

  // Ref to track active join key and prevent duplicate emit loops
  const hasJoinedRef = useRef<string | null>(null);

  // Auto-join room on socket connection or initial mount
  useEffect(() => {
    const savedRoomId = localStorage.getItem('retroboard_room_id');
    const targetRoomId = room?.id || savedRoomId;

    if (isConnected && socket && targetRoomId && currentUser) {
      const joinKey = `${socket.id}_${targetRoomId}`;
      if (hasJoinedRef.current !== joinKey) {
        hasJoinedRef.current = joinKey;
        socket.emit('room:join', {
          roomId: targetRoomId,
          user: {
            id: currentUser.id,
            nickname: currentUser.nickname,
            avatar: currentUser.avatar,
            role: currentUser.role,
          },
        });
      }
    }
  }, [isConnected, socket, currentUser, room?.id]);

  // Socket Actions
  const joinRoom = (roomId: string, nickname: string, avatar: string, role: 'facilitator' | 'participant') => {
    setIsLoading(true);

    const savedUserStr = localStorage.getItem('retroboard_user');
    const savedUser = savedUserStr ? JSON.parse(savedUserStr) : null;
    const userId = currentUser?.id || savedUser?.id || Math.random().toString(36).substring(2, 9);
    const userProfile: User = {
      id: userId,
      nickname,
      avatar,
      role,
      status: 'online',
      lastSeen: Date.now(),
    };

    setCurrentUser(userProfile);
    localStorage.setItem('retroboard_user', JSON.stringify(userProfile));
    localStorage.setItem('retroboard_room_id', roomId);

    if (socket && isConnected) {
      const joinKey = `${socket.id}_${roomId}`;
      hasJoinedRef.current = joinKey;
      socket.emit('room:join', {
        roomId,
        user: {
          id: userId,
          nickname,
          avatar,
          role,
        },
      });
    }
  };

  const leaveRoom = () => {
    if (!socket || !room) return;
    socket.emit('room:leave');
    localStorage.removeItem('retroboard_room_id');
    hasJoinedRef.current = null;
    setRoom(null);
    setCursors([]);
    setTypingUsers([]);
  };

  const updateSprintInfo = (sprintInfo: Partial<SprintInfo>) => {
    if (!socket || !room) return;
    socket.emit('board:update_sprint', { roomId: room.id, sprintInfo });
  };

  const createColumn = (title: string) => {
    if (!socket || !room) return;
    socket.emit('column:create', { roomId: room.id, title });
  };

  const updateColumn = (columnId: string, title: string) => {
    if (!socket || !room) return;
    socket.emit('column:update', { roomId: room.id, columnId, title });
  };

  const deleteColumn = (columnId: string) => {
    if (!socket || !room) return;
    socket.emit('column:delete', { roomId: room.id, columnId });
  };

  const reorderColumns = (columnIds: string[]) => {
    if (!socket || !room) return;
    socket.emit('column:reorder', { roomId: room.id, columnIds });
  };

  const createCard = (columnId: string, text: string, mediaUrl?: string, mediaType?: 'gif' | 'image') => {
    if (!socket || !room || !currentUser) return;
    socket.emit('card:create', {
      roomId: room.id,
      columnId,
      text,
      authorId: currentUser.id,
      authorName: currentUser.nickname,
      mediaUrl,
      mediaType,
    });
  };

  const updateCard = (cardId: string, updates: Partial<Card>) => {
    if (!socket || !room) return;
    socket.emit('card:update', { roomId: room.id, cardId, updates });
  };

  const deleteCard = (cardId: string) => {
    if (!socket || !room) return;
    socket.emit('card:delete', { roomId: room.id, cardId });
  };

  const moveCard = (cardId: string, targetColumnId: string, targetIndex: number) => {
    if (!socket || !room) return;
    socket.emit('card:move', { roomId: room.id, cardId, targetColumnId, targetIndex });
  };

  const voteCard = (cardId: string, reactionType: string) => {
    if (!socket || !room || !currentUser) return;
    socket.emit('card:vote', { roomId: room.id, cardId, userId: currentUser.id, reactionType });
  };

  const lockBoard = (isLocked: boolean) => {
    if (!socket || !room) return;
    socket.emit('board:lock', { roomId: room.id, isLocked });
  };

  const revealBoard = (revealAll: boolean) => {
    if (!socket || !room) return;
    socket.emit('board:reveal', { roomId: room.id, revealAll });
  };

  const clearVotes = () => {
    if (!socket || !room) return;
    socket.emit('board:clear_votes', { roomId: room.id });
  };

  const resetBoard = () => {
    if (!socket || !room) return;
    socket.emit('board:reset', { roomId: room.id });
  };

  const sendCursor = (x: number, y: number) => {
    if (!socket || !room || !currentUser) return;
    socket.emit('presence:cursor', {
      roomId: room.id,
      userId: currentUser.id,
      nickname: currentUser.nickname,
      avatar: currentUser.avatar,
      x,
      y,
    });
  };

  const sendTyping = (isTyping: boolean, location: string) => {
    if (!socket || !room || !currentUser) return;
    socket.emit('presence:typing', {
      roomId: room.id,
      userId: currentUser.id,
      name: currentUser.nickname,
      isTyping,
      location,
    });
  };

  const controlTimer = (action: 'start' | 'pause' | 'reset' | 'set', durationSeconds?: number) => {
    if (!socket || !room) return;
    socket.emit('timer:control', { roomId: room.id, action, durationSeconds });
  };

  return (
    <BoardContext.Provider
      value={{
        room,
        currentUser,
        cursors,
        typingUsers,
        toasts,
        isLoading,
        joinRoom,
        leaveRoom,
        updateSprintInfo,
        createColumn,
        updateColumn,
        deleteColumn,
        reorderColumns,
        createCard,
        updateCard,
        deleteCard,
        moveCard,
        voteCard,
        lockBoard,
        revealBoard,
        clearVotes,
        resetBoard,
        sendCursor,
        sendTyping,
        controlTimer,
        addToast,
        removeToast,
        theme,
        toggleTheme,
        boardTheme,
        setBoardTheme,
      }}
    >
      {children}
    </BoardContext.Provider>
  );
};
