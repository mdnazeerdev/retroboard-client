export interface User {
  id: string;
  nickname: string;
  avatar: string; // Avatar emoji, initials, or color
  role: 'facilitator' | 'participant';
  status: 'online' | 'offline';
  lastSeen: number;
}

export interface Reaction {
  type: string; // Emoji character (e.g. '👍', '❤️')
  count: number;
  users: string[]; // List of user IDs who added this reaction
}

export interface Card {
  id: string;
  columnId: string;
  text: string;
  authorId: string;
  authorName: string;
  createdAt: number;
  reactions: Reaction[];
  facilitatorNotes: string;
  revealed: boolean;
  mediaUrl?: string;
  mediaType?: 'gif' | 'image';
}

export interface Column {
  id: string;
  title: string;
}

export interface Timer {
  duration: number;
  remaining: number;
  isRunning: boolean;
  lastUpdated: number;
}

export interface SprintInfo {
  sprintNo: string;
  sprintName: string;
  teamName: string;
  date: string;
  facilitatorName: string;
}

export interface Room {
  id: string;
  name: string;
  columns: Column[];
  cards: Card[];
  users: User[];
  sprintInfo: SprintInfo;
  isLocked: boolean;
  timer: Timer;
  revealAll: boolean;
  createdAt: number;
}

export interface CursorPosition {
  userId: string;
  nickname: string;
  avatar: string;
  x: number;
  y: number;
}

export interface TypingIndicator {
  userId: string;
  name: string;
  isTyping: boolean;
  location: string;
}
