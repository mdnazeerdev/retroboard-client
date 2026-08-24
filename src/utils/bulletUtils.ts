import React from 'react';

/**
 * Formats multi-line text so every non-empty line starts with a bullet point ('• ')
 */
export const formatBulletText = (rawText: string): string => {
  if (!rawText) return '';
  return rawText
    .split('\n')
    .map(line => {
      const trimmed = line.trim();
      if (!trimmed) return '';
      if (trimmed.startsWith('•') || trimmed.startsWith('-') || trimmed.startsWith('*')) {
        const cleaned = trimmed.replace(/^[•\-\*]\s*/, '');
        return cleaned ? `• ${cleaned}` : '';
      }
      return `• ${trimmed}`;
    })
    .filter(Boolean)
    .join('\n');
};

/**
 * Handles Enter key presses in textareas to automatically create a bullet point on the next line.
 * Ctrl+Enter or Cmd+Enter triggers submission.
 */
export const handleBulletKeyDown = (
  e: React.KeyboardEvent<HTMLTextAreaElement>,
  value: string,
  setValue: (val: string) => void,
  onSubmit: () => void
) => {
  if (e.key === 'Enter') {
    // Ctrl+Enter or Cmd+Enter triggers form submission
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      onSubmit();
      return;
    }

    e.preventDefault();
    const target = e.currentTarget;
    const start = target.selectionStart;
    const end = target.selectionEnd;

    let currentText = value || '';

    // If textarea is completely empty
    if (!currentText.trim()) {
      const initialText = '• ';
      setValue(initialText);
      setTimeout(() => {
        target.selectionStart = target.selectionEnd = initialText.length;
      }, 0);
      return;
    }

    const textBeforeCursor = currentText.substring(0, start);
    const textAfterCursor = currentText.substring(end);
    const linesBefore = textBeforeCursor.split('\n');
    const currentLine = linesBefore[linesBefore.length - 1];

    // If pressing Enter on an empty bullet line (e.g. "• "), clear the bullet line (exit bullet mode)
    if (currentLine.trim() === '•' || currentLine.trim() === '-' || currentLine.trim() === '*') {
      const lineStartPos = textBeforeCursor.lastIndexOf('\n');
      const updatedBefore = lineStartPos === -1 ? '' : currentText.substring(0, lineStartPos);
      const newText = updatedBefore + textAfterCursor;
      setValue(newText);
      setTimeout(() => {
        const newPos = lineStartPos === -1 ? 0 : lineStartPos;
        target.selectionStart = target.selectionEnd = newPos;
      }, 0);
      return;
    }

    // Prepend bullet to first line if user typed without a bullet on line 1
    let prependedOffset = 0;
    if (!textBeforeCursor.startsWith('• ') && !textBeforeCursor.startsWith('- ') && !textBeforeCursor.startsWith('* ') && !textBeforeCursor.includes('\n')) {
      currentText = '• ' + currentText;
      prependedOffset = 2;
    }

    const updatedBeforeCursor = currentText.substring(0, start + prependedOffset);
    const updatedAfterCursor = currentText.substring(end + prependedOffset);
    const newText = updatedBeforeCursor + '\n• ' + updatedAfterCursor;
    const cursorNewPos = start + prependedOffset + 3; // Length of '\n• '

    setValue(newText);
    setTimeout(() => {
      target.selectionStart = target.selectionEnd = cursorNewPos;
    }, 0);
  }
};
