/**
 * Robust cross-browser and iframe-safe printing utility.
 * Renders the target element in an isolated iframe with complete styles and fonts,
 * ensuring clean 1-page A4 printing without UI overlays or clipping bugs.
 */
export function printElement(element: HTMLElement, title = 'چاپ پرمیت'): void {
  try {
    // Check if an existing print iframe exists and remove it
    const existingIframe = document.getElementById('ptw-print-iframe');
    if (existingIframe) {
      existingIframe.remove();
    }

    // Create a hidden iframe
    const iframe = document.createElement('iframe');
    iframe.id = 'ptw-print-iframe';
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.style.visibility = 'hidden';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) {
      window.print();
      return;
    }

    // Collect all stylesheet links and styles from the main document
    let stylesHtml = '';
    document.querySelectorAll('style, link[rel="stylesheet"]').forEach((node) => {
      stylesHtml += node.outerHTML;
    });

    const contentHtml = element.outerHTML;

    doc.open();
    doc.write(`
      <!DOCTYPE html>
      <html dir="rtl" lang="fa">
        <head>
          <meta charset="utf-8" />
          <title>${title}</title>
          ${stylesHtml}
          <style>
            @page {
              size: A4 portrait;
              margin: 4mm 6mm;
            }
            html, body {
              background: #ffffff !important;
              color: #000000 !important;
              margin: 0 !important;
              padding: 0 !important;
              width: 100% !important;
              direction: rtl !important;
              font-family: 'Vazirmatn', Tahoma, sans-serif !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            .printable-area {
              width: 100% !important;
              max-width: 100% !important;
              min-height: auto !important;
              margin: 0 auto !important;
              padding: 4px !important;
              border: 1.5px solid #000000 !important;
              box-shadow: none !important;
              box-sizing: border-box !important;
            }
            table {
              page-break-inside: avoid !important;
              break-inside: avoid !important;
            }
            tr {
              page-break-inside: avoid !important;
              break-inside: avoid !important;
            }
            * {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
          </style>
        </head>
        <body>
          ${contentHtml}
        </body>
      </html>
    `);
    doc.close();

    // Trigger print after styles & resources settle
    setTimeout(() => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch (e) {
        console.warn('Iframe print failed, falling back to window.print()', e);
        window.print();
      }
    }, 250);
  } catch (err) {
    console.error('Printing error:', err);
    window.print();
  }
}
