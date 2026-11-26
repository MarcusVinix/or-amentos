import type { CompanyInfo } from '../types/budget';
import type { ReceiptData } from '../types/receipt';
import { formatCurrency, formatDateBR, todayISO } from './format';
import { numberToBRLWords } from './numberToWords';
import { renderElementToPdf, type ShareResult } from './pdf';

export function buildReceiptFilename(receipt: ReceiptData): string {
  const cleanPayer = (receipt.payerName || 'Recibo')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);

  const datePart = formatDateBR(receipt.date).replace(/\//g, '-') || todayISO();
  return `Recibo-${cleanPayer || 'Brazao'}-${datePart}.pdf`;
}

export async function downloadReceiptPdf(
  element: HTMLElement,
  receipt: ReceiptData
): Promise<string> {
  const pdf = await renderElementToPdf(element);
  const filename = buildReceiptFilename(receipt);
  pdf.save(filename);
  return filename;
}

export function buildReceiptWhatsAppText(
  receipt: ReceiptData,
  company: CompanyInfo
): string {
  const lines: string[] = [];
  lines.push(`*RECIBO DE PAGAMENTO — ${company.name}*`);
  if (receipt.number.trim()) {
    lines.push(`Recibo Nº ${receipt.number.trim()}`);
  }
  if (receipt.payerName.trim()) {
    lines.push(`Recebido de: *${receipt.payerName.trim()}*`);
  }
  if (receipt.value !== null && receipt.value > 0) {
    const words = numberToBRLWords(receipt.value);
    lines.push(`Valor: *${formatCurrency(receipt.value)}* (${words})`);
  }
  if (receipt.reference.trim()) {
    lines.push(`Referente a: ${receipt.reference.trim()}`);
  }
  if (receipt.serviceDate) {
    lines.push(`Data do serviço: ${formatDateBR(receipt.serviceDate)}`);
  }
  lines.push(`Forma de pagamento: ${receipt.paymentMethod}`);
  lines.push(`Data de emissão: ${formatDateBR(receipt.date)}`);
  lines.push('');
  lines.push(`CNPJ: ${company.cnpj}`);
  lines.push(`Contato: ${company.phone}`);

  return lines.join('\n');
}

export async function shareReceiptOnWhatsApp(
  element: HTMLElement,
  receipt: ReceiptData,
  company: CompanyInfo
): Promise<ShareResult> {
  const pdf = await renderElementToPdf(element);
  const filename = buildReceiptFilename(receipt);
  const blob = pdf.output('blob');
  const file = new File([blob], filename, { type: 'application/pdf' });
  const summaryText = buildReceiptWhatsAppText(receipt, company);

  const nav = navigator as Navigator & {
    canShare?: (data: ShareData) => boolean;
  };

  if (typeof nav.share === 'function' && typeof nav.canShare === 'function') {
    const sharePayload: ShareData = {
      files: [file],
      title: `Recibo ${receipt.number || ''} — ${company.name}`.trim(),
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
      }
    }
  }

  pdf.save(filename);
  const encoded = encodeURIComponent(summaryText);
  window.open(`https://wa.me/?text=${encoded}`, '_blank', 'noopener,noreferrer');
  return 'fallback-whatsapp';
}
