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
    windowWidth: 1200,
    allowTaint: true
  });

  const imgData = canvas.toDataURL('image/jpeg', quality);
  const pdf = new jsPDF({
    orientation,
    unit: 'mm',
    format
  });

  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

  // If content fits on one A4 page, scale cleanly to A4
  if (pdfHeight <= 297) {
    pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
  } else {
    // Multi-page slicing if ever needed
    let position = 0;
    let remainingHeight = pdfHeight;
    const pageHeight = 297;

    while (remainingHeight > 0) {
      pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, pdfHeight, undefined, 'FAST');
      remainingHeight -= pageHeight;
      position -= pageHeight;
      if (remainingHeight > 0) {
        pdf.addPage();
      }
    }
  }

  pdf.save(fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`);
}
