export type NoteColor = "green" | "pink" | "blue" | "orange" | "yellow";

export const NOTE_COLOR_MAP: Record<NoteColor, { bg: string; pin: string }> = {
  green: { bg: "#c9e8a8", pin: "#3a9e6e" },
  pink: { bg: "#f6c4dc", pin: "#e85a7a" },
  blue: { bg: "#a9d8f0", pin: "#e04545" },
  orange: { bg: "#f7c98e", pin: "#e05a5a" },
  yellow: { bg: "#fbe58a", pin: "#e8c74e" },
};

export const NOTE_COLORS: NoteColor[] = ["green", "pink", "blue", "orange", "yellow"];

export function randomNoteColor(): NoteColor {
  return NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)];
}

export function randomRotation(): number {
  return Math.round((Math.random() * 4 - 2) * 10) / 10;
}
