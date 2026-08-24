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

  // 1. Export as HTML Document (100% Visual Replica of Chalkboard Design)
  const exportHTML = () => {
    setIsOpen(false);
    try {
      let columnsHTML = '';
      const stickyColors = ['#a7f3d0', '#fbcfe8', '#fef08a', '#bae6fd'];
      const stickyTextColors = ['#064e3b', '#831843', '#713f12', '#0c4a6e'];
      const chalkUnderlines = ['border-bottom: 4px solid #4ade80; color: #86efac;', 'border-bottom: 4px solid #f472b6; color: #f472b6;', 'border-bottom: 4px solid #fde047; color: #fde047;', 'border-bottom: 4px solid #38bdf8; color: #38bdf8;'];

      room.columns.forEach((col, index) => {
        const colCards = room.cards.filter(c => c.columnId === col.id);
        let cardsHTML = '';
        const underlineStyle = chalkUnderlines[index % 4];

        colCards.forEach((card, cardIdx) => {
          const color = stickyColors[(index + cardIdx) % 4];
          const textColor = stickyTextColors[(index + cardIdx) % 4];
          const cardText = card.revealed ? card.text : '🔒 [Hidden Content]';
          const formattedText = cardText.replace(/\n/g, '<br/>');
          const pushpins = ['📌', '📍', '📌', '📍'];
          const pushpin = pushpins[cardIdx % 4];

          cardsHTML += `
            <div class="sticky-card" style="background: ${color}; color: ${textColor};">
              <div class="pushpin">${pushpin}</div>
              <div class="card-header">
                <span class="author">${card.authorName}</span>
                <span class="date">${new Date(card.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
              <div class="card-body">${formattedText}</div>
              ${card.facilitatorNotes ? `<div class="notes">Note: ${card.facilitatorNotes}</div>` : ''}
            </div>
          `;
        });

        columnsHTML += `
          <div class="column-wrapper">
            <h2 class="col-title" style="${underlineStyle}">${col.title}</h2>
            <div class="cards-container">${cardsHTML || '<p class="empty">No cards submitted</p>'}</div>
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
  <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Patrick+Hand&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 20px;
      background-color: #0b1310;
      font-family: 'Patrick Hand', 'Caveat', cursive, sans-serif;
      min-height: 100vh;
      display: flex;
      justify-content: center;
      align-items: center;
    }
    .chalkboard-frame {
      width: 100%;
      max-width: 1400px;
      background-color: #12211b;
      background-image: 
        radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.04) 0%, transparent 60%),
        radial-gradient(circle at 20% 30%, rgba(255, 255, 255, 0.02) 0%, transparent 40%);
      border: 16px solid #3e2412;
      box-shadow: inset 0 0 40px rgba(0,0,0,0.85), 0 25px 60px rgba(0,0,0,0.75);
      border-radius: 28px;
      padding: 24px;
      position: relative;
      color: #f1f5f9;
    }
    .board-header {
      background: rgba(15, 23, 42, 0.7);
      backdrop-filter: blur(12px);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 16px;
      padding: 12px 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }
    .board-title { font-family: 'Caveat', cursive; font-size: 32px; font-weight: bold; margin: 0; color: #ffffff; }
    .board-meta { font-size: 16px; color: #cbd5e1; }
    .columns-grid {
      display: grid;
      grid-template-cols: repeat(auto-fit, minmax(280px, 1fr));
      gap: 24px;
      align-items: start;
    }
    .column-wrapper {
      border-right: 2px dashed rgba(255, 255, 255, 0.2);
      padding-right: 20px;
      min-height: 450px;
    }
    .column-wrapper:last-child { border-right: none; }
    .col-title {
      font-family: 'Caveat', cursive;
      font-size: 36px;
      font-weight: bold;
      margin-top: 0;
      margin-bottom: 20px;
      padding-bottom: 4px;
      display: inline-block;
    }
    .cards-container { display: flex; flex-direction: column; gap: 16px; }
    .sticky-card {
      position: relative;
      border-radius: 12px;
      padding: 16px;
      box-shadow: 0 10px 20px -5px rgba(0,0,0,0.4), 0 6px 6px -4px rgba(0,0,0,0.2);
      transform: rotate(-1deg);
      transition: transform 0.2s;
    }
    .sticky-card:nth-child(even) { transform: rotate(1.2deg); }
    .pushpin { position: absolute; top: -12px; left: 50%; transform: translateX(-50%); font-size: 18px; }
    .card-header { display: flex; justify-content: space-between; font-size: 14px; font-weight: bold; opacity: 0.85; margin-bottom: 8px; }
    .card-body { font-family: 'Caveat', cursive; font-size: 24px; font-weight: bold; line-height: 1.25; word-wrap: break-word; }
    .notes { margin-top: 8px; font-size: 14px; background: rgba(0,0,0,0.08); padding: 6px; border-radius: 6px; }
    .empty { font-size: 16px; color: #94a3b8; font-style: italic; }
    .chalk-ledge {
      margin-top: 30px;
      background: #2b180b;
      border-top: 3px solid #1a0e06;
      border-radius: 8px;
      padding: 10px 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .chalk-sticks { display: flex; gap: 8px; }
    .stick { width: 30px; h: 8px; height: 8px; border-radius: 2px; }
  </style>
</head>
<body>
  <div class="chalkboard-frame">
    <div class="board-header">
      <h1 class="board-title">Retroboard: ${room.name}</h1>
      <div class="board-meta">Sprint: ${room.sprintInfo.sprintNo || '24'} | Facilitator: ${room.sprintInfo.facilitatorName || 'Facilitator'}</div>
    </div>
    <div class="columns-grid">${columnsHTML}</div>
    <div class="chalk-ledge">
      <div class="chalk-sticks">
        <span class="stick" style="background:#ffffff;"></span>
        <span class="stick" style="background:#fde047;"></span>
        <span class="stick" style="background:#f472b6;"></span>
        <span class="stick" style="background:#38bdf8;"></span>
      </div>
      <div style="font-size:14px; color:#cbd5e1;">🧹 FELT ERASER</div>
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
          
          <div className="absolute right-0 mt-2 z-50 w-48 bg-slate-950/95 border border-white/10 rounded-xl p-1.5 shadow-2xl flex flex-col gap-0.5 glass-panel">
            <button
              onClick={exportPDF}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-indigo-600/30 transition-all duration-100 text-left cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-indigo-400" />
              <span>Export as PDF (Replica)</span>
            </button>

            <button
              onClick={exportHTML}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-indigo-600/30 transition-all duration-100 text-left cursor-pointer"
            >
              <Code className="w-3.5 h-3.5 text-cyan-400" />
              <span>Export as HTML (Replica)</span>
            </button>
            
            <button
              onClick={exportPNG}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-indigo-600/30 transition-all duration-100 text-left cursor-pointer"
            >
              <Image className="w-3.5 h-3.5 text-purple-400" />
              <span>Export as PNG (Replica)</span>
            </button>
            
            <button
              onClick={exportCSV}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-indigo-600/30 transition-all duration-100 text-left cursor-pointer"
            >
              <Table className="w-3.5 h-3.5 text-emerald-400" />
              <span>Export as CSV</span>
            </button>
            
            <button
              onClick={exportJSON}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-indigo-600/30 transition-all duration-100 text-left cursor-pointer"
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
