import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import type { BudgetData, CompanyInfo } from '../types/budget';
import { buildPdfFilename, computeBudgetTotals, formatCurrency } from './format';

export async function renderElementToPdf(element: HTMLElement): Promise<jsPDF> {
  // Aguarda fontes e imagens carregarem antes da captura
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const dataUrl = await toPng(element, {
    quality: 1,
    pixelRatio: 2,
    backgroundColor: '#ffffff',
    cacheBust: true,
  });

  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = (err) => reject(err);
    img.src = dataUrl;
  });

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidth = pdf.internal.pageSize.getWidth(); // 210mm
  const pageHeight = pdf.internal.pageSize.getHeight(); // 297mm

  const imgWidth = pageWidth;
  const imgHeight = (img.height * imgWidth) / img.width;

  let heightLeft = imgHeight;
  let position = 0;

  pdf.addImage(dataUrl, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
  heightLeft -= pageHeight;

  while (heightLeft > 1) {
    position = heightLeft - imgHeight;
    pdf.addPage();
    pdf.addImage(dataUrl, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
    heightLeft -= pageHeight;
  }

  return pdf;
}

export async function downloadBudgetPdf(
  element: HTMLElement,
  budget: BudgetData
): Promise<string> {
  const pdf = await renderElementToPdf(element);
  const filename = buildPdfFilename(budget.title, budget.date);
  pdf.save(filename);
  return filename;
}

export function buildWhatsAppSummaryText(
  budget: BudgetData,
  company: CompanyInfo
): string {
  const { validItems, effectiveTotal } = computeBudgetTotals(budget);
  const lines: string[] = [];

  lines.push(`*ORÇAMENTO — ${company.name}*`);
  if (budget.title.trim()) {
    lines.push(`*${budget.title.trim()}*`);
  }
  if (budget.clientName.trim()) {
    lines.push(`Cliente: ${budget.clientName.trim()}`);
  }

  if (validItems.length > 0) {
    lines.push('');
    lines.push('*Serviços:*');
    validItems.forEach((item, idx) => {
      const desc = item.description.trim() || `Serviço ${idx + 1}`;
      const pricePart =
        item.price !== null && item.price > 0 ? ` — ${formatCurrency(item.price)}` : '';
      lines.push(`• ${desc}${pricePart}`);
    });
  }

  if (effectiveTotal !== null) {
    lines.push('');
    lines.push(`*Valor Total: ${formatCurrency(effectiveTotal)}*`);
  }

  if (budget.notes.trim()) {
    lines.push('');
    lines.push(`Obs.: ${budget.notes.trim()}`);
  }

  lines.push('');
  lines.push(`CNPJ: ${company.cnpj}`);
  lines.push(`Contato: ${company.phone}`);

  return lines.join('\n');
}

export type ShareResult = 'shared-file' | 'cancelled' | 'fallback-whatsapp';

export async function shareBudgetOnWhatsApp(
  element: HTMLElement,
  budget: BudgetData,
  company: CompanyInfo
): Promise<ShareResult> {
  const pdf = await renderElementToPdf(element);
  const filename = buildPdfFilename(budget.title, budget.date);
  const blob = pdf.output('blob');
  const file = new File([blob], filename, { type: 'application/pdf' });
  const summaryText = buildWhatsAppSummaryText(budget, company);

  // Mobile (Android Chrome / iOS Safari): compartilha o arquivo PDF diretamente no WhatsApp
  const nav = navigator as Navigator & {
    canShare?: (data: ShareData) => boolean;
  };

  if (typeof nav.share === 'function' && typeof nav.canShare === 'function') {
    const sharePayload: ShareData = {
      files: [file],
      title: budget.title.trim() || `Orçamento — ${company.name}`,
      text: summaryText,
    };

    if (nav.canShare(sharePayload)) {
      try {
        await nav.share(sharePayload);
        return 'shared-file';
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return 'cancelled';
        }
        // Continua para o fallback caso falhe
      }
    }
  }

  // Fallback (Desktop ou navegador sem Web Share de arquivos): baixa o PDF e abre WhatsApp com o resumo
  pdf.save(filename);
  const encoded = encodeURIComponent(summaryText);
  window.open(`https://wa.me/?text=${encoded}`, '_blank', 'noopener,noreferrer');
  return 'fallback-whatsapp';
}
