
import { jsPDF } from 'jspdf';
import { MemoryStamp } from '../types';

/**
 * Generates a PDF collection of memory stamps in passport size (approx 35x45mm)
 * laid out on an A4 sheet with 5 columns per row.
 */
export const generateStampPDF = async (stamps: MemoryStamp[], ownerName: string = 'My') => {
  // A4 size is 210mm x 297mm
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  
  // PDF Layout Constants
  const margin = 15;
  const gap = 3; // Gap between stamps
  const cols = 5;
  
  // Passport size is typically 35mm x 45mm
  const stampWidth = 35; 
  const stampHeight = 45;

  // Header
  doc.setTextColor(0, 0, 0);
  doc.setFont('times', 'italic');
  doc.setFontSize(16);
  doc.text(`${ownerName} Memory Collection`, pageWidth / 2, margin, { align: 'center' });
  doc.setFontSize(8);
  doc.text(`Passport Style Archive - Created on ${new Date().toLocaleDateString()}`, pageWidth / 2, margin + 6, { align: 'center' });

  // Calculating start X to center the 5-column block
  const totalGridWidth = (cols * stampWidth) + ((cols - 1) * gap);
  const startX = (pageWidth - totalGridWidth) / 2;
  
  let x = startX;
  let y = margin + 15;

  for (let i = 0; i < stamps.length; i++) {
    const stamp = stamps[i];

    // Check if current row fits on page
    if (y + stampHeight > pageHeight - margin) {
      doc.addPage();
      doc.setTextColor(0, 0, 0);
      y = margin + 10;
      x = startX;
    }

    // Draw Passport Frame (White background with slight shadow/border effect)
    doc.setDrawColor(200, 200, 200);
    doc.setFillColor(255, 255, 255);
    doc.rect(x, y, stampWidth, stampHeight, 'F');
    
    // Cutting Guideline (Dashed line)
    doc.setLineDashPattern([0.5, 0.5], 0);
    doc.setDrawColor(220, 220, 220);
    doc.rect(x, y, stampWidth, stampHeight, 'D');
    doc.setLineDashPattern([], 0); // reset

    // Image Content
    // Passport photos usually have a thin white border
    const imgPadding = 1.5;
    const imgWidth = stampWidth - (imgPadding * 2);
    // Leave some space at bottom for metadata
    const imgHeight = stampHeight - (imgPadding * 6); 
    
    try {
      // Adding image as JPEG
      doc.addImage(stamp.url, 'JPEG', x + imgPadding, y + imgPadding, imgWidth, imgHeight);
    } catch (e) {
      console.error("Failed to add image to PDF", e);
    }

    // Stamp Meta Info at the bottom of the individual stamp
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(5);
    doc.setFont('helvetica', 'normal');
    
    const caption = stamp.caption || 'Memory';
    const dateText = stamp.date ? `${new Date(stamp.date).toLocaleDateString()}` : '';
    
    // Shorten caption if too long for 35mm
    const truncatedCaption = caption.length > 22 ? caption.substring(0, 19) + '...' : caption;
    doc.text(truncatedCaption, x + stampWidth / 2, y + stampHeight - 6, { align: 'center' });
    
    if (dateText) {
      doc.setFontSize(4);
      doc.text(dateText, x + stampWidth / 2, y + stampHeight - 3, { align: 'center' });
    }

    // Move to next position
    if ((i + 1) % cols === 0) {
      // Move to next row
      x = startX;
      y += stampHeight + gap;
    } else {
      // Move to next column
      x += stampWidth + gap;
    }
  }

  doc.save(`${ownerName.replace(/\s+/g, '-')}-Memory-Archive.pdf`);
};
