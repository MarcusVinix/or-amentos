import type { BudgetData } from '../types/budget';

const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export function formatCurrency(value: number): string {
  return brlFormatter.format(value);
}

/**
 * Converte texto digitado em valor numérico (suporta "6500", "6.500", "6500,50", "R$ 6.500,00").
 */
export function parseCurrencyInput(raw: string): number | null {
  const cleaned = raw.replace(/[^\d.,]/g, '').trim();
  if (!cleaned) return null;

  let normalized = cleaned;
  const hasComma = cleaned.includes(',');
  const hasDot = cleaned.includes('.');

  if (hasComma && hasDot) {
    // Formato brasileiro: 12.500,50
    normalized = cleaned.replace(/\./g, '').replace(',', '.');
  } else if (hasComma) {
    // Decimal com vírgula: 6500,50
    normalized = cleaned.replace(',', '.');
  } else if (hasDot) {
    // Pode ser milhar (6.500) ou decimal (6500.50)
    const parts = cleaned.split('.');
    const lastPart = parts[parts.length - 1];
    if (parts.length > 2 || lastPart.length === 3) {
      normalized = cleaned.replace(/\./g, '');
    }
  }

  const num = Number(normalized);
  if (!Number.isFinite(num) || num < 0) return null;
  return Math.round(num * 100) / 100;
}

export function formatNumberForInput(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return '';
  if (Number.isInteger(value)) return String(value);
  return value.toFixed(2).replace('.', ',');
}

export function todayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDateBR(isoDate: string): string {
  if (!isoDate) return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return isoDate;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

export function buildPdfFilename(title: string, isoDate: string): string {
  const cleanTitle = (title || 'Orcamento')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);

  const datePart = formatDateBR(isoDate).replace(/\//g, '-') || todayISO();
  return `Orcamento-${cleanTitle || 'Brazao'}-${datePart}.pdf`;
}

export interface BudgetTotals {
  validItems: BudgetData['items'];
  hasItemPrices: boolean;
  itemsSum: number;
  effectiveTotal: number | null;
  isUsingManualTotal: boolean;
}

export function computeBudgetTotals(budget: BudgetData): BudgetTotals {
  const validItems = budget.items.filter(
    (item) => item.description.trim().length > 0 || (item.price !== null && item.price > 0)
  );
  const pricedItems = validItems.filter((item) => item.price !== null && item.price > 0);
  const hasItemPrices = pricedItems.length > 0;
  const itemsSum = pricedItems.reduce((acc, item) => acc + (item.price ?? 0), 0);

  if (budget.manualTotal !== null) {
    return {
      validItems,
      hasItemPrices,
      itemsSum,
      effectiveTotal: budget.manualTotal,
      isUsingManualTotal: true,
    };
  }

  return {
    validItems,
    hasItemPrices,
    itemsSum,
    effectiveTotal: hasItemPrices ? itemsSum : null,
    isUsingManualTotal: false,
  };
}
