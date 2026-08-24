import React, { useState } from 'react';
import { useBoard } from '../../context/BoardContext';
import { Download, FileText, Image, FileJson, Table, Code, ChevronDown } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

export const ExportMenu: React.FC = () => {
  const { room, addToast, boardTheme } = useBoard();
  const [isOpen, setIsOpen] = useState(false);

  if (!room) return null;

  // Helper to find the main board container for snapshots
  const getBoardContainer = () => {
    return document.getElementById('retro-board-wrapper') || document.getElementById('retro-board-columns');
  };

  // 1. Export as HTML Document (100% Visual Replica of Downloaded Design)
  const exportHTML = () => {
    setIsOpen(false);
    try {
      let columnsHTML = '';
      const colorPalettes = [
        { bg: "#c9e8a8", pin: "#3a9e6e" }, // green
        { bg: "#f6c4dc", pin: "#e85a7a" }, // pink
        { bg: "#fbe58a", pin: "#e8c74e" }, // yellow
        { bg: "#a9d8f0", pin: "#e04545" }, // blue
        { bg: "#f7c98e", pin: "#e05a5a" }, // orange
      ];
      const columnAccents = ['#7cc576', '#e8729a', '#f0a94e', '#5eb3e8'];

      room.columns.forEach((col, index) => {
        const colCards = room.cards.filter(c => c.columnId === col.id);
        let cardsHTML = '';
        const accent = columnAccents[index % 4];

        colCards.forEach((card, cardIdx) => {
          const palette = colorPalettes[(index + cardIdx) % colorPalettes.length];
          const cardText = card.revealed ? card.text : '🔒 [Hidden Content]';
          const formattedText = cardText.replace(/\n/g, '<br/>');

          cardsHTML += `
            <div class="sticky-card" style="background: ${palette.bg};">
              <span class="pin-dot" style="background: ${palette.pin};"></span>
              <p class="card-body">${formattedText}</p>
              <div class="card-meta">
                ${card.authorName} • ${new Date(card.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
              ${card.facilitatorNotes ? `<div class="notes">Note: ${card.facilitatorNotes}</div>` : ''}
            </div>
          `;
        });

        columnsHTML += `
          <div class="column-wrapper">
            <div class="col-header">
              <h2 class="col-title" style="color: ${accent};">${col.title}</h2>
              <svg width="100%" height="6" viewBox="0 0 140 6" preserveAspectRatio="none">
                <path d="M0,3 Q17,0 35,3 T70,3 T105,3 T140,3" stroke="${accent}" stroke-width="2" fill="none" opacity="0.75" />
              </svg>
            </div>
            <div class="cards-container">${cardsHTML || '<p class="empty">No notes</p>'}</div>
          </div>
        `;
      });

      const fullHTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Retroboard: ${room.name}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Kalam:wght@400;700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 18px;
      background: #0b1310;
      font-family: 'Inter', system-ui, sans-serif;
      min-height: 100vh;
      display: flex;
      justify-content: center;
      align-items: center;
    }
    .frame {
      width: 100%;
      max-width: 1350px;
      background: linear-gradient(155deg, #6b4423, #4a2f18);
      border-radius: 14px;
      padding: 18px;
      box-shadow: 0 20px 50px rgba(0,0,0,0.7);
    }
    .board {
      width: 100%;
      background: radial-gradient(ellipse at top, #1e5240 0%, #123a2c 55%, #0c2e22 100%);
      border-radius: 8px;
      padding-bottom: 28px;
      box-shadow: inset 0 0 70px rgba(0, 0, 0, 0.55);
    }
    .toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px 28px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      margin-bottom: 28px;
    }
    .toolbar-left { display: flex; align-items: center; gap: 12px; }
    .logo { width: 28px; height: 28px; border-radius: 7px; background: linear-gradient(135deg, #f0a94e, #e8729a); }
    .board-title { color: #f2f2ea; font-size: 15px; font-weight: 600; }
    .columns-grid {
      display: grid;
      grid-template-cols: repeat(4, 1fr);
      padding: 0 28px;
      gap: 0;
    }
    .column-wrapper {
      padding: 0 16px;
      min-height: 200px;
      border-right: 1px dashed rgba(255, 255, 255, 0.15);
    }
    .column-wrapper:last-child { border-right: none; }
    .col-header { margin-bottom: 20px; }
    .col-title {
      font-family: 'Kalam', 'Comic Sans MS', cursive;
      font-size: 20px;
      font-weight: 700;
      margin: 0 0 4px 0;
    }
    .cards-container { display: flex; flex-direction: column; gap: 14px; }
    .sticky-card {
      border-radius: 3px;
      padding: 16px 14px 12px;
      box-shadow: 2px 4px 10px rgba(0,0,0,0.35);
      position: relative;
      transform: rotate(-1deg);
    }
    .sticky-card:nth-child(even) { transform: rotate(1.5deg); }
    .pin-dot {
      position: absolute;
      top: -7px;
      left: 50%;
      transform: translateX(-50%);
      width: 13px;
      height: 13px;
      border-radius: 50%;
      box-shadow: 0 2px 3px rgba(0,0,0,0.4);
    }
    .card-body {
      font-family: 'Kalam', 'Comic Sans MS', cursive;
      font-size: 14.5px;
      line-height: 1.35;
      color: #2a2a2a;
      font-weight: 600;
      margin: 0 0 12px 0;
      word-break: break-word;
    }
    .card-meta {
      font-family: 'Kalam', 'Comic Sans MS', cursive;
      font-size: 11px;
      color: rgba(0,0,0,0.55);
    }
    .notes { margin-top: 8px; font-size: 12px; background: rgba(0,0,0,0.06); padding: 4px 8px; border-radius: 4px; }
    .empty { font-size: 13px; color: rgba(255,255,255,0.4); font-style: italic; }
  </style>
</head>
<body>
  <div class="frame">
    <div class="board">
      <div class="toolbar">
        <div class="toolbar-left">
          <div class="logo"></div>
          <span class="board-title">Retroboard: ${room.name}</span>
        </div>
        <div style="color: rgba(255,255,255,0.7); font-size: 13px;">Team: ${room.sprintInfo.teamName || 'Team Alpha'}</div>
      </div>
      <div class="columns-grid">${columnsHTML}</div>
    </div>
  </div>
</body>
</html>`;

      const blob = new Blob([fullHTML], { type: 'text/html;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `RetroBoard-${room.name.replace(/\s+/g, '_')}-${room.id}.html`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      addToast('success', 'HTML Board Replica downloaded successfully.');
    } catch (err) {
      addToast('error', 'Failed to generate HTML report.');
    }
  };

  // 2. Export as PDF Document (Visual Snapshot + Fail-proof Vector Fallback)
  const exportPDF = async () => {
    setIsOpen(false);
    addToast('info', 'Compiling PDF document... Please wait.');

    const boardElement = getBoardContainer();

    try {
      if (boardElement) {
        const canvas = await html2canvas(boardElement, {
          useCORS: true,
          allowTaint: true,
          backgroundColor: '#0b1310',
          scale: 1.5,
          logging: false,
        });

        const imgData = canvas.toDataURL('image/png');
        const doc = new jsPDF({
          orientation: canvas.width > canvas.height ? 'landscape' : 'portrait',
          unit: 'mm',
          format: 'a4',
        });

        const pdfWidth = doc.internal.pageSize.getWidth();
        const pdfHeight = doc.internal.pageSize.getHeight();
        const imgWidth = pdfWidth;
        const imgHeight = (canvas.height * pdfWidth) / canvas.width;

        doc.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight > pdfHeight ? pdfHeight : imgHeight);
        doc.save(`RetroBoard-${room.name.replace(/\s+/g, '_')}-${room.id}.pdf`);
        addToast('success', 'PDF Document downloaded successfully.');
        return;
      }
    } catch (err) {
      console.warn('HTML2Canvas snapshot failed, falling back to structured vector PDF generator...', err);
    }

    // Fail-proof structured PDF generator fallback
    try {
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      doc.setFillColor(18, 33, 27);
      doc.rect(0, 0, 210, 25, 'F');
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(16);
      doc.setTextColor(255, 255, 255);
      doc.text(`Retroboard: ${room.name}`, 14, 12);
      doc.setFontSize(9);
      doc.setFont('Helvetica', 'normal');
      doc.setTextColor(203, 213, 225);
      doc.text(`Sprint: ${room.sprintInfo.sprintNo || '24'} | Facilitator: ${room.sprintInfo.facilitatorName || 'Facilitator'} | ${new Date().toLocaleDateString()}`, 14, 19);

      let yPos = 35;
      room.columns.forEach((col) => {
        const colCards = room.cards.filter(c => c.columnId === col.id);
        if (yPos > 260) { doc.addPage(); yPos = 20; }
        doc.setFillColor(43, 24, 11);
        doc.rect(14, yPos, 182, 8, 'F');
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(253, 224, 71);
        doc.text(`${col.title} (${colCards.length})`, 18, yPos + 6);
        yPos += 12;

        colCards.forEach((card) => {
          if (yPos > 265) { doc.addPage(); yPos = 20; }
          const cardText = card.revealed ? card.text : '🔒 [Hidden Content]';
          doc.setFont('Helvetica', 'bold');
          doc.setFontSize(8);
          doc.setTextColor(99, 102, 241);
          doc.text(`${card.authorName} • ${new Date(card.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`, 18, yPos);
          yPos += 4;

          doc.setFont('Helvetica', 'normal');
          doc.setFontSize(9.5);
          doc.setTextColor(15, 23, 42);
          const splitText = doc.splitTextToSize(cardText, 172);
          doc.text(splitText, 18, yPos);
          yPos += splitText.length * 4.5 + 2;

          if (card.facilitatorNotes) {
            doc.setFont('Helvetica', 'italic');
            doc.setFontSize(8.5);
            doc.setTextColor(71, 85, 105);
            const splitNotes = doc.splitTextToSize(`Note: ${card.facilitatorNotes}`, 168);
            doc.text(splitNotes, 22, yPos);
            yPos += splitNotes.length * 4 + 2;
          }
          yPos += 3;
        });
        yPos += 4;
      });

      doc.save(`RetroBoard-${room.name.replace(/\s+/g, '_')}-${room.id}.pdf`);
      addToast('success', 'PDF Document downloaded successfully.');
    } catch (fallbackErr) {
      addToast('error', 'Failed to generate PDF document.');
    }
  };

  // 3. Export as PNG Image (Exact Visual Snapshot)
  const exportPNG = async () => {
    setIsOpen(false);
    addToast('info', 'Generating PNG image... Please wait.');

    const boardElement = getBoardContainer();
    if (!boardElement) {
      addToast('error', 'Board element not found for snapshot.');
      return;
    }

    try {
      const canvas = await html2canvas(boardElement, {
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#0b1310',
        scale: 2,
        logging: false,
      });

      const imgUri = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.href = imgUri;
      downloadLink.download = `RetroBoard-${room.name.replace(/\s+/g, '_')}-${room.id}.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
      addToast('success', 'PNG Image downloaded successfully.');
    } catch (err) {
      addToast('error', 'Failed to generate PNG image.');
    }
  };

  // 4. Export as CSV File
  const exportCSV = () => {
    setIsOpen(false);
    try {
      let csvContent = 'Column,Card Content,Author,Likes/Reactions,Facilitator Notes,Media URL\n';

      room.columns.forEach(col => {
        const colCards = room.cards.filter(c => c.columnId === col.id);
        colCards.forEach(card => {
          const rxSummary = card.reactions
            .map(r => `${r.type}x${r.count}`)
            .join(' | ') || 'None';

          const cardText = card.revealed ? card.text : '🔒 [Hidden Content]';
          const textEscaped = `"${cardText.replace(/"/g, '""')}"`;
          const notesEscaped = `"${card.facilitatorNotes.replace(/"/g, '""')}"`;
          const authorEscaped = `"${card.authorName.replace(/"/g, '""')}"`;
          const mediaUrl = card.mediaUrl || '';

          csvContent += `"${col.title.replace(/"/g, '""')}",${textEscaped},${authorEscaped},"${rxSummary}",${notesEscaped},"${mediaUrl}"\n`;
        });
      });

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `RetroBoard-${room.name.replace(/\s+/g, '_')}-${room.id}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      addToast('success', 'CSV table downloaded successfully.');
    } catch (err) {
      addToast('error', 'Failed to export CSV file.');
    }
  };

  // 5. Export as JSON Dataset
  const exportJSON = () => {
    setIsOpen(false);
    try {
      const exportRoom = {
        ...room,
        cards: room.cards.map(c => ({
          ...c,
          text: c.revealed ? c.text : '🔒 [Hidden Content]',
        })),
      };
      const dataStr = JSON.stringify(exportRoom, null, 2);
      const blob = new Blob([dataStr], { type: 'application/json;charset=utf-8;' });
      const url = URL.createObjectURL(blob);

      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', url);
      linkElement.setAttribute('download', `RetroBoard-${room.name.replace(/\s+/g, '_')}-${room.id}.json`);
      document.body.appendChild(linkElement);
      linkElement.click();
      document.body.removeChild(linkElement);
      addToast('success', 'JSON dataset downloaded successfully.');
    } catch (err) {
      addToast('error', 'Failed to export JSON file.');
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900/60 border border-white/5 hover:border-white/10 hover:bg-slate-900/90 text-slate-300 hover:text-slate-100 rounded-xl text-xs font-semibold transition-all duration-150 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Export Board</span>
        <ChevronDown className="w-3 h-3" />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          
          <div className={`absolute right-0 mt-2 z-50 w-52 rounded-xl p-2 shadow-2xl flex flex-col gap-1 border ${
            boardTheme === 'light' ? 'bg-white border-slate-300 text-slate-900 shadow-xl' : 'bg-slate-900 border-white/15 text-slate-100 shadow-black/90'
          }`}>
            <button
              onClick={exportPDF}
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-100 text-left cursor-pointer ${
                boardTheme === 'light' ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-indigo-600/30 text-slate-200 hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-indigo-400" />
              <span>Export as PDF (Replica)</span>
            </button>

            <button
              onClick={exportHTML}
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-100 text-left cursor-pointer ${
                boardTheme === 'light' ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-indigo-600/30 text-slate-200 hover:text-white'
              }`}
            >
              <Code className="w-3.5 h-3.5 text-cyan-400" />
              <span>Export as HTML (Replica)</span>
            </button>
            
            <button
              onClick={exportPNG}
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-100 text-left cursor-pointer ${
                boardTheme === 'light' ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-indigo-600/30 text-slate-200 hover:text-white'
              }`}
            >
              <Image className="w-3.5 h-3.5 text-purple-400" />
              <span>Export as PNG (Replica)</span>
            </button>
            
            <button
              onClick={exportCSV}
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-100 text-left cursor-pointer ${
                boardTheme === 'light' ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-indigo-600/30 text-slate-200 hover:text-white'
              }`}
            >
              <Table className="w-3.5 h-3.5 text-emerald-400" />
              <span>Export as CSV</span>
            </button>
            
            <button
              onClick={exportJSON}
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-100 text-left cursor-pointer ${
                boardTheme === 'light' ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-indigo-600/30 text-slate-200 hover:text-white'
              }`}
            >
              <FileJson className="w-3.5 h-3.5 text-amber-400" />
              <span>Export as JSON</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
};
