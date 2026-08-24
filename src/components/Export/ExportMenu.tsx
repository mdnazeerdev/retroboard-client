import React, { useState } from 'react';
import { useBoard } from '../../context/BoardContext';
import { Download, FileText, Image, FileJson, Table, ChevronDown } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

export const ExportMenu: React.FC = () => {
  const { room, addToast } = useBoard();
  const [isOpen, setIsOpen] = useState(false);

  if (!room) return null;

  const exportPNG = async () => {
    setIsOpen(false);
    addToast('info', 'Generating PNG image... Please wait.');

    const boardElement = document.getElementById('retro-board-columns');
    if (!boardElement) {
      addToast('error', 'Board elements could not be found for snapshot.');
      return;
    }

    try {
      // Temporarily expand board height for print/snapshot
      const originalStyle = boardElement.style.overflowX;
      boardElement.style.overflowX = 'visible';

      const canvas = await html2canvas(boardElement, {
        useCORS: true,
        backgroundColor: '#090d16', // Dark background matching board theme
        scale: 1.5, // Enhances print crispness
        logging: false,
      });

      boardElement.style.overflowX = originalStyle;

      const imgUri = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.href = imgUri;
      downloadLink.download = `RetroBoard-${room.name.replace(/\s+/g, '_')}-${room.id}.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
      addToast('success', 'PNG Export downloaded successfully.');
    } catch (err) {
      addToast('error', 'Failed to generate PNG image.');
    }
  };

  const exportPDF = async () => {
    setIsOpen(false);
    addToast('info', 'Compiling PDF document... Please wait.');

    const boardElement = document.getElementById('retro-board-columns');
    if (!boardElement) {
      addToast('error', 'Board elements could not be found for snapshot.');
      return;
    }

    try {
      const originalStyle = boardElement.style.overflowX;
      boardElement.style.overflowX = 'visible';

      const canvas = await html2canvas(boardElement, {
        useCORS: true,
        backgroundColor: '#090d16',
        scale: 1.5,
        logging: false,
      });

      boardElement.style.overflowX = originalStyle;

      const imgWidth = 297; // Landscape A4 width
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      });

      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(16);
      doc.setTextColor('#f8fafc'); // White slate text
      
      // Inject some metadata text header in A4 PDF
      doc.setFillColor('#0f172a');
      doc.rect(0, 0, 297, 20, 'F');
      doc.text(`RetroBoard: ${room.name} (Room: ${room.id})`, 10, 13);
      doc.setFontSize(10);
      doc.setFont('Helvetica', 'normal');
      doc.text(`Sprint: ${room.sprintInfo.sprintNo || 'N/A'} - Facilitated by ${room.sprintInfo.facilitatorName || 'N/A'}`, 180, 13);

      const boardImg = canvas.toDataURL('image/png');
      // Place image below metadata header
      doc.addImage(boardImg, 'PNG', 0, 20, imgWidth, imgHeight > 190 ? 190 : imgHeight);
      
      doc.save(`RetroBoard-${room.name.replace(/\s+/g, '_')}-${room.id}.pdf`);
      addToast('success', 'PDF Export downloaded successfully.');
    } catch (err) {
      addToast('error', 'Failed to generate PDF document.');
    }
  };

  const exportCSV = () => {
    setIsOpen(false);
    try {
      // Header row
      let csvContent = 'Column,Card Content,Author,Likes/Reactions,Facilitator Notes,Media URL\n';

      room.columns.forEach(col => {
        const colCards = room.cards.filter(c => c.columnId === col.id);
        colCards.forEach(card => {
          // Flatten reactions summary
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
      const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
      
      const exportFileDefaultName = `RetroBoard-${room.name.replace(/\s+/g, '_')}-${room.id}.json`;
      
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();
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
          {/* Backdrop screen click */}
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          
          <div className="absolute right-0 mt-2 z-50 w-44 bg-slate-950/95 border border-white/10 rounded-xl p-1.5 shadow-2xl flex flex-col gap-0.5 glass-panel">
            <button
              onClick={exportPDF}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-indigo-600/30 transition-all duration-100 text-left cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-indigo-400" />
              <span>Export as PDF</span>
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
