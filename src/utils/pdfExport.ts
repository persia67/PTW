import jsPDF from 'jspdf';
import html2canvas from 'html2canvas-pro';

export interface PdfExportOptions {
  fileName: string;
  orientation?: 'portrait' | 'landscape';
  format?: 'a4' | 'letter';
  scale?: number;
  quality?: number;
}

/**
 * High-fidelity PDF exporter with exact A4 dimension mapping and crisp text rendering.
 * Does not corrupt styles or replace colors with dark backgrounds.
 */
export async function exportElementToPdf(
  element: HTMLElement,
  options: PdfExportOptions
): Promise<void> {
  const {
    fileName,
    orientation = 'portrait',
    format = 'a4',
    scale = 2.5,
    quality = 0.98
  } = options;

  // Wait for Persian fonts to be fully loaded in browser
  if (document.fonts) {
    try {
      await document.fonts.ready;
    } catch {
      // Continue if font API fails
    }
  }

  // Create clean canvas snapshot without distorting layout
  const canvas = await html2canvas(element, {
    scale,
    useCORS: true,
    logging: false,
    backgroundColor: '#ffffff',
    windowWidth: element.scrollWidth || 1200,
    allowTaint: true
  });

  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF({
    orientation,
    unit: 'mm',
    format
  });

  const pageWidth = pdf.internal.pageSize.getWidth(); // 210 mm
  const pageHeight = pdf.internal.pageSize.getHeight(); // 297 mm

  // Margin around the A4 page (3.5 mm on each side)
  const marginX = 3.5;
  const marginY = 3.5;
  const maxWidth = pageWidth - marginX * 2; // 203 mm
  const maxHeight = pageHeight - marginY * 2; // 290 mm

  // Calculate proportional dimensions
  let finalWidth = maxWidth;
  let finalHeight = (canvas.height * finalWidth) / canvas.width;

  // If the height exceeds available page height, scale down to fit strictly on 1 single page
  if (finalHeight > maxHeight) {
    finalHeight = maxHeight;
    finalWidth = (canvas.width * finalHeight) / canvas.height;
  }

  // Calculate centered position
  const x = marginX + (maxWidth - finalWidth) / 2;
  const y = marginY + (maxHeight - finalHeight) / 2;

  // Add the crisp image to single A4 page
  pdf.addImage(imgData, 'PNG', x, y, finalWidth, finalHeight, undefined, 'SLOW');

  pdf.save(fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`);
}
