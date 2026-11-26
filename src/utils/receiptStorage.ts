import type { ReceiptData } from '../types/receipt';
import { todayISO } from './format';

const RECEIPT_DRAFT_KEY = 'bmo_receipt_draft_v1';
const RECEIPT_HISTORY_KEY = 'bmo_receipt_history_v1';
const RECEIPT_SEQ_KEY = 'bmo_receipt_seq_v1';
const MAX_HISTORY = 30;

export function getNextReceiptSequence(): number {
  try {
    const raw = localStorage.getItem(RECEIPT_SEQ_KEY);
    const num = raw ? Number(raw) : 1;
    return Number.isFinite(num) && num >= 1 ? Math.floor(num) : 1;
  } catch {
    return 1;
  }
}

export function incrementReceiptSequence(): number {
  const next = getNextReceiptSequence() + 1;
  try {
    localStorage.setItem(RECEIPT_SEQ_KEY, String(next));
  } catch {
    // Ignora
  }
  return next;
}

export function loadReceiptDraft(): ReceiptData | null {
  try {
    const raw = localStorage.getItem(RECEIPT_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ReceiptData;
    if (!parsed.isDateManual) {
      parsed.date = todayISO();
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveReceiptDraft(receipt: ReceiptData): void {
  try {
    localStorage.setItem(RECEIPT_DRAFT_KEY, JSON.stringify(receipt));
  } catch {
    // Ignora
  }
}

export function loadReceiptHistory(): ReceiptData[] {
  try {
    const raw = localStorage.getItem(RECEIPT_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ReceiptData[]) : [];
  } catch {
    return [];
  }
}

export function saveReceiptToHistory(receipt: ReceiptData): ReceiptData[] {
  const history = loadReceiptHistory();
  const isNew = !history.some((item) => item.id === receipt.id);
  const stamped: ReceiptData = {
    ...receipt,
    updatedAt: new Date().toISOString(),
  };
  const filtered = history.filter((item) => item.id !== receipt.id);
  const next = [stamped, ...filtered].slice(0, MAX_HISTORY);
  try {
    localStorage.setItem(RECEIPT_HISTORY_KEY, JSON.stringify(next));
    if (isNew) {
      incrementReceiptSequence();
    }
  } catch {
    // Ignora
  }
  return next;
}

export function deleteReceiptFromHistory(id: string): ReceiptData[] {
  const next = loadReceiptHistory().filter((item) => item.id !== id);
  try {
    localStorage.setItem(RECEIPT_HISTORY_KEY, JSON.stringify(next));
  } catch {
    // Ignora
  }
  return next;
}
