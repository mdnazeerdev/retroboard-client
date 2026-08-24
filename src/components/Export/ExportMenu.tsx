import React, { useState } from 'react';
import { useBoard } from '../../context/BoardContext';
import { Download, FileText, Image, FileJson, Table, Code, ChevronDown } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

export const ExportMenu: React.FC = () => {
  const { room, addToast } = useBoard();
  const [isOpen, setIsOpen] = useState(false);

  if (!room) return null;

  // 1. Export as HTML Document
  const exportHTML = () => {
    setIsOpen(false);
    try {
      let columnsHTML = '';

      room.columns.forEach(col => {
        const colCards = room.cards.filter(c => c.columnId === col.id);
        let cardsHTML = '';

        colCards.forEach(card => {
          const cardText = card.revealed ? card.text : '🔒 [Hidden Content]';
          const formattedText = cardText.replace(/\n/g, '<br/>');
          const reactionsSummary = card.reactions.map(r => `${r.type} ${r.count}`).join(' &nbsp; ');
          const notesHTML = card.facilitatorNotes ? `<div class="notes"><strong>Facilitator Note:</strong> ${card.facilitatorNotes.replace(/\n/g, '<br/>')}</div>` : '';
          const mediaHTML = card.mediaUrl ? `<div class="media"><img src="${card.mediaUrl}" alt="Card GIF" style="max-height:120px; border-radius:8px;" /></div>` : '';

          cardsHTML += `
            <div class="card">
              <div class="card-header">
                <span class="author">${card.authorName}</span>
                <span class="date">${new Date(card.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
              <div class="card-body">${formattedText}</div>
              ${mediaHTML}
              ${reactionsSummary ? `<div class="reactions">${reactionsSummary}</div>` : ''}
              ${notesHTML}
            </div>
          `;
        });

        columnsHTML += `
          <div class="column">
            <h2>${col.title} (${colCards.length})</h2>
            <div class="cards-list">${cardsHTML || '<p class="empty">No cards submitted</p>'}</div>
          </div>
        `;
      });

      const fullHTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>RetroBoard Report - ${room.name}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #0f172a; color: #f8fafc; margin: 0; padding: 24px; }
    .header { background: #1e293b; padding: 20px; border-radius: 16px; border: 1px solid #334155; margin-bottom: 24px; }
    .header h1 { margin: 0 0 8px 0; color: #818cf8; font-size: 24px; }
    .meta { color: #94a3b8; font-size: 13px; display: flex; gap: 16px; flex-wrap: wrap; }
    .columns { display: grid; grid-template-cols: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px; }
    .column { background: #1e293b; border: 1px solid #334155; border-radius: 16px; padding: 16px; }
    .column h2 { font-size: 16px; margin-top: 0; color: #e2e8f0; border-bottom: 2px solid #6366f1; padding-bottom: 8px; }
    .card { background: #0f172a; border: 1px solid #334155; border-radius: 12px; padding: 12px; margin-bottom: 12px; }
    .card-header { display: flex; justify-content: space-between; font-size: 11px; color: #94a3b8; margin-bottom: 6px; font-weight: bold; }
    .card-body { font-size: 13px; line-height: 1.5; white-space: pre-wrap; color: #f1f5f9; }
    .reactions { margin-top: 8px; font-size: 12px; background: #1e293b; padding: 4px 8px; rounded: 6px; display: inline-block; }
    .notes { margin-top: 8px; font-size: 12px; background: rgba(99,102,241,0.15); border-left: 3px solid #6366f1; padding: 6px; border-radius: 4px; color: #a5b4fc; }
    .empty { color: #64748b; font-size: 12px; font-style: italic; }
  </style>
</head>
<body>
  <div class="header">
    <h1>RetroBoard: ${room.name}</h1>
    <div class="meta">
      <span><strong>Sprint:</strong> ${room.sprintInfo.sprintNo || 'N/A'} - ${room.sprintInfo.sprintName || ''}</span>
      <span><strong>Facilitator:</strong> ${room.sprintInfo.facilitatorName || 'N/A'}</span>
      <span><strong>Date:</strong> ${new Date().toLocaleDateString()}</span>
    </div>
  </div>
  <div class="columns">${columnsHTML}</div>
</body>
</html>`;

      const blob = new Blob([fullHTML], { type: 'text/html;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `RetroBoard-${room.name.replace(/\s+/g, '_')}-${room.id}.html`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      addToast('success', 'HTML Report downloaded successfully.');
    } catch (err) {
      addToast('error', 'Failed to generate HTML report.');
    }
  };

  // 2. Export as PDF Document (Structured Vector Engine)
  const exportPDF = async () => {
    setIsOpen(false);
    addToast('info', 'Compiling PDF document... Please wait.');

    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      // Header Banner
      doc.setFillColor(15, 23, 42); // slate-900
      doc.rect(0, 0, 210, 25, 'F');

      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(16);
      doc.setTextColor(255, 255, 255);
      doc.text(`RetroBoard: ${room.name}`, 14, 12);

      doc.setFontSize(9);
      doc.setFont('Helvetica', 'normal');
      doc.setTextColor(148, 163, 184); // slate-400
      const sprintMeta = `Sprint: ${room.sprintInfo.sprintNo || 'N/A'} | Facilitator: ${room.sprintInfo.facilitatorName || 'N/A'} | ${new Date().toLocaleDateString()}`;
      doc.text(sprintMeta, 14, 19);

      let yPos = 35;

      room.columns.forEach((col) => {
        const colCards = room.cards.filter((c) => c.columnId === col.id);

        if (yPos > 260) {
          doc.addPage();
          yPos = 20;
        }

        // Column Header
        doc.setFillColor(30, 41, 59); // slate-800
        doc.rect(14, yPos, 182, 8, 'F');
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(248, 250, 252);
        doc.text(`${col.title} (${colCards.length})`, 18, yPos + 6);
        yPos += 12;

        if (colCards.length === 0) {
          doc.setFont('Helvetica', 'italic');
          doc.setFontSize(9);
          doc.setTextColor(100, 116, 139);
          doc.text('No cards in this column.', 18, yPos);
          yPos += 8;
        } else {
          colCards.forEach((card) => {
            if (yPos > 265) {
              doc.addPage();
              yPos = 20;
            }

            const cardText = card.revealed ? card.text : '🔒 [Hidden Content]';
            doc.setFont('Helvetica', 'bold');
            doc.setFontSize(8);
            doc.setTextColor(99, 102, 241); // indigo-500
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
        }

        yPos += 4;
      });

      doc.save(`RetroBoard-${room.name.replace(/\s+/g, '_')}-${room.id}.pdf`);
      addToast('success', 'PDF Document downloaded successfully.');
    } catch (err) {
      console.error('PDF generation error', err);
      addToast('error', 'Failed to generate PDF document.');
    }
  };

  // 3. Export as PNG Image
  const exportPNG = async () => {
    setIsOpen(false);
    addToast('info', 'Generating PNG image... Please wait.');

    const boardElement = document.getElementById('retro-board-columns');
    if (!boardElement) {
      addToast('error', 'Board element not found for snapshot.');
      return;
    }

    try {
      const canvas = await html2canvas(boardElement, {
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#090d16',
        scale: 1.5,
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
              <span>Export as PDF</span>
            </button>

            <button
              onClick={exportHTML}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-indigo-600/30 transition-all duration-100 text-left cursor-pointer"
            >
              <Code className="w-3.5 h-3.5 text-cyan-400" />
              <span>Export as HTML Report</span>
            </button>
            
            <button
              onClick={exportPNG}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-indigo-600/30 transition-all duration-100 text-left cursor-pointer"
            >
              <Image className="w-3.5 h-3.5 text-purple-400" />
              <span>Export as PNG</span>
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
