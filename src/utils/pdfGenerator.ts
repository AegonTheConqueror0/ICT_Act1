import jsPDF from 'jspdf';
import html2canvas from 'html2canvas-pro';

export interface GeneratePdfOptions {
  studentName?: string;
  onProgress?: (progressText: string) => void;
}

/**
 * Pre-sync all live DOM form elements (inputs, textareas, checkboxes)
 * so that DOM snapshotters capture 100% of cadet data.
 */
function syncLiveDomElements() {
  document.querySelectorAll('input').forEach((input) => {
    if (input.type === 'checkbox' || input.type === 'radio') {
      if (input.checked) {
        input.setAttribute('checked', 'checked');
      } else {
        input.removeAttribute('checked');
      }
    } else {
      input.setAttribute('value', input.value || '');
    }
  });

  document.querySelectorAll('textarea').forEach((textarea) => {
    textarea.textContent = textarea.value || '';
    textarea.innerHTML = textarea.value || '';
    // ensure height is set to full scrollHeight to avoid scrollbars
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.max(textarea.scrollHeight, 48)}px`;
  });
}

export async function exportToPdf(options: GeneratePdfOptions = {}): Promise<void> {
  const { studentName = '', onProgress } = options;

  if (onProgress) onProgress('Synchronizing document content...');
  syncLiveDomElements();

  const rawParts = studentName.trim().split(' ').filter(Boolean);
  const lastName = rawParts.length > 0 ? rawParts[rawParts.length - 1] : 'Cadet';
  const firstName = rawParts.length > 1 ? rawParts.slice(0, -1).join('_') : 'Output';
  const filename = `ICT_LAB1_${lastName}_${firstName}_Output.pdf`;

  const pageElements = document.querySelectorAll('.lab-page-container');
  if (!pageElements || pageElements.length === 0) {
    window.print();
    return;
  }

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pdfWidth = 210;
  const pdfHeight = 297;
  const marginX = 8;
  const marginY = 8;
  const maxW = pdfWidth - marginX * 2; // 194mm
  const maxH = pdfHeight - marginY * 2; // 281mm

  // Render each page container individually
  for (let i = 0; i < pageElements.length; i++) {
    const pageEl = pageElements[i] as HTMLElement;
    if (onProgress) {
      onProgress(`Rendering high-resolution Page ${i + 1} of ${pageElements.length}...`);
    }

    // Capture using html2canvas-pro with 2x crisp DPI
    const canvas = await html2canvas(pageEl, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#FFFFFF',
      logging: false,
      ignoreElements: (element) => {
        return (
          element.classList.contains('print:hidden') ||
          element.classList.contains('no-pdf') ||
          element.classList.contains('print-hidden')
        );
      },
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.95);

    if (i > 0) {
      pdf.addPage('a4', 'portrait');
    }

    const canvasAspect = canvas.width / canvas.height;
    let renderW = maxW;
    let renderH = maxW / canvasAspect;

    // If rendered height exceeds page height, scale down proportionately
    if (renderH > maxH) {
      renderH = maxH;
      renderW = maxH * canvasAspect;
    }

    const posX = marginX + (maxW - renderW) / 2;
    const posY = marginY;

    pdf.addImage(imgData, 'JPEG', posX, posY, renderW, renderH, undefined, 'FAST');
  }

  if (onProgress) onProgress('Finalizing & downloading PDF...');
  pdf.save(filename);
}
