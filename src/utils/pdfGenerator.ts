import jsPDF from 'jspdf';
import html2canvas from 'html2canvas-pro';

export interface GeneratePdfOptions {
  studentName?: string;
  onProgress?: (progressText: string) => void;
}

export async function exportToPdf(options: GeneratePdfOptions = {}): Promise<void> {
  const { studentName = '', onProgress } = options;

  if (onProgress) onProgress('Preparing document for high-resolution PDF export...');

  const pageElements = document.querySelectorAll('.lab-page-container');

  const rawParts = studentName.trim().split(' ').filter(Boolean);
  const lastName = rawParts.length > 0 ? rawParts[rawParts.length - 1] : 'Cadet';
  const firstName = rawParts.length > 1 ? rawParts.slice(0, -1).join('_') : 'Output';
  const filename = `ICT_LAB1_${lastName}_${firstName}_Output.pdf`;

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pdfWidth = 210;
  const pdfHeight = 297;
  const margin = 8; // 8mm uniform margin
  const maxW = pdfWidth - margin * 2;
  const maxH = pdfHeight - margin * 2;

  const html2canvasOptions = {
    scale: 2, // 2x high resolution for crisp text & screenshots
    useCORS: true,
    allowTaint: true,
    logging: false,
    scrollX: 0,
    scrollY: 0,
    windowWidth: 1200, // Force desktop virtual viewport so rendering is consistent across all screen sizes
    backgroundColor: '#FFFFFF',
    ignoreElements: (element: Element) => {
      return (
        element.classList.contains('print:hidden') ||
        element.classList.contains('no-pdf') ||
        element.hasAttribute('data-pdf-ignore')
      );
    },
    onclone: (clonedDoc: Document) => {
      // Ensure the cloned document body is pure white with no dark margins
      if (clonedDoc.body) {
        clonedDoc.body.style.backgroundColor = '#FFFFFF';
        clonedDoc.body.style.color = '#000000';
        clonedDoc.body.style.margin = '0';
        clonedDoc.body.style.padding = '0';
      }

      // Ensure main paper has clean background and width
      const clonedPaper = clonedDoc.querySelector('.lab-paper') as HTMLElement | null;
      if (clonedPaper) {
        clonedPaper.style.boxShadow = 'none';
        clonedPaper.style.margin = '0 auto';
        clonedPaper.style.maxWidth = '850px';
        clonedPaper.style.width = '850px';
        clonedPaper.style.padding = '32px';
      }

      // Synchronize textareas and render them cleanly
      const originalTextareas = document.querySelectorAll('textarea');
      const clonedTextareas = clonedDoc.querySelectorAll('textarea');
      originalTextareas.forEach((ta, index) => {
        const clonedTa = clonedTextareas[index] as HTMLTextAreaElement | undefined;
        if (clonedTa) {
          clonedTa.value = ta.value;
          clonedTa.textContent = ta.value;
          // Set explicit height to show all text in export
          clonedTa.style.overflow = 'hidden';
          clonedTa.style.height = 'auto';
          clonedTa.style.minHeight = `${Math.max(ta.scrollHeight, 60)}px`;
        }
      });

      // Synchronize input fields and checkboxes (skip file inputs to avoid security exceptions)
      const originalInputs = document.querySelectorAll('input');
      const clonedInputs = clonedDoc.querySelectorAll('input');
      originalInputs.forEach((inp, index) => {
        const clonedInp = clonedInputs[index] as HTMLInputElement | undefined;
        if (clonedInp) {
          try {
            if (inp.type === 'checkbox' || inp.type === 'radio') {
              clonedInp.checked = inp.checked;
            } else if (inp.type !== 'file') {
              clonedInp.value = inp.value;
              clonedInp.setAttribute('value', inp.value);
            }
          } catch {
            // Ignore any restricted properties
          }
        }
      });
    },
  };

  if (pageElements && pageElements.length > 0) {
    for (let i = 0; i < pageElements.length; i++) {
      const pageEl = pageElements[i] as HTMLElement;
      if (onProgress) onProgress(`Rendering Page ${i + 1} of ${pageElements.length}...`);

      const canvas = await html2canvas(pageEl, html2canvasOptions);
      const imgData = canvas.toDataURL('image/png');

      if (i > 0) {
        pdf.addPage('a4', 'portrait');
      }

      // Calculate exact aspect ratio to prevent stretching
      const imgAspect = canvas.width / canvas.height;
      let renderW = maxW;
      let renderH = maxW / imgAspect;

      if (renderH > maxH) {
        renderH = maxH;
        renderW = maxH * imgAspect;
      }

      // Center horizontally, align to top margin
      const posX = margin + (maxW - renderW) / 2;
      const posY = margin;

      pdf.addImage(imgData, 'PNG', posX, posY, renderW, renderH, undefined, 'FAST');
    }

    if (onProgress) onProgress('Finalizing & downloading PDF...');
    pdf.save(filename);
  } else {
    // Fallback: render main .lab-paper
    const mainPaper = document.querySelector('.lab-paper') as HTMLElement;
    if (!mainPaper) {
      window.print();
      return;
    }

    if (onProgress) onProgress('Rendering document...');
    const canvas = await html2canvas(mainPaper, html2canvasOptions);
    const imgData = canvas.toDataURL('image/png');

    const imgAspect = canvas.width / canvas.height;
    let renderW = maxW;
    let renderH = maxW / imgAspect;

    if (renderH > maxH) {
      renderH = maxH;
      renderW = maxH * imgAspect;
    }

    const posX = margin + (maxW - renderW) / 2;
    const posY = margin;

    pdf.addImage(imgData, 'PNG', posX, posY, renderW, renderH, undefined, 'FAST');
    pdf.save(filename);
  }
}
