import jsPDF from 'jspdf';
import { toPng } from 'html-to-image';

export interface GeneratePdfOptions {
  studentName?: string;
  onProgress?: (progressText: string) => void;
}

export async function exportToPdf(options: GeneratePdfOptions = {}): Promise<void> {
  const { studentName = '', onProgress } = options;

  if (onProgress) onProgress('Preparing document layout...');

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
  const maxW = pdfWidth - marginX * 2;
  const maxH = pdfHeight - marginY * 2;

  // Render each page container individually
  for (let i = 0; i < pageElements.length; i++) {
    const pageEl = pageElements[i] as HTMLElement;
    if (onProgress) onProgress(`Generating high-fidelity Page ${i + 1} of ${pageElements.length}...`);

    // Use html-to-image with 2x crisp pixelRatio
    const dataUrl = await toPng(pageEl, {
      quality: 0.95,
      pixelRatio: 2,
      backgroundColor: '#FFFFFF',
      filter: (node) => {
        if (node instanceof HTMLElement) {
          if (node.classList.contains('print:hidden') || node.classList.contains('no-pdf')) {
            return false;
          }
        }
        return true;
      },
    });

    if (i > 0) {
      pdf.addPage('a4', 'portrait');
    }

    // Load image dimensions to maintain exact aspect ratio
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Failed to load page snapshot'));
      img.src = dataUrl;
    });

    const imgAspect = img.width / img.height;
    let renderW = maxW;
    let renderH = maxW / imgAspect;

    if (renderH > maxH) {
      renderH = maxH;
      renderW = maxH * imgAspect;
    }

    const posX = marginX + (maxW - renderW) / 2;
    const posY = marginY;

    pdf.addImage(dataUrl, 'PNG', posX, posY, renderW, renderH, undefined, 'FAST');
  }

  if (onProgress) onProgress('Finalizing & downloading PDF...');
  pdf.save(filename);
}
