import type { BudgetData, CompanyInfo } from '../types/budget';
import { DEFAULT_COMPANY } from '../constants/defaults';
import { todayISO } from './format';

const DRAFT_KEY = 'bmo_budget_draft_v1';
const COMPANY_KEY = 'bmo_company_info_v1';
const HISTORY_KEY = 'bmo_budget_history_v1';
const MAX_HISTORY = 30;

export function loadDraft(): BudgetData | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as BudgetData;
    if (!parsed.isDateManual) {
      parsed.date = todayISO();
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveDraft(budget: BudgetData): void {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(budget));
  } catch {
    // Ignora se o storage estiver cheio/bloqueado
  }
}

export function loadCompanyInfo(): CompanyInfo {
  try {
    const raw = localStorage.getItem(COMPANY_KEY);
    if (!raw) return DEFAULT_COMPANY;
    const parsed = JSON.parse(raw) as Partial<CompanyInfo>;
    return {
      name: parsed.name || DEFAULT_COMPANY.name,
      cnpj: parsed.cnpj || DEFAULT_COMPANY.cnpj,
      phone: parsed.phone || DEFAULT_COMPANY.phone,
      logoUrl: parsed.logoUrl || DEFAULT_COMPANY.logoUrl,
      city: parsed.city || '',
      signatureUrl: parsed.signatureUrl || '',
    };
  } catch {
    return DEFAULT_COMPANY;
  }
}

export function saveCompanyInfo(info: CompanyInfo): void {
  try {
    localStorage.setItem(COMPANY_KEY, JSON.stringify(info));
  } catch {
    // Ignora
  }
}

export function loadHistory(): BudgetData[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as BudgetData[]) : [];
  } catch {
    return [];
  }
}

export function saveBudgetToHistory(budget: BudgetData): BudgetData[] {
  const history = loadHistory();
  const stamped: BudgetData = {
    ...budget,
    updatedAt: new Date().toISOString(),
  };
  const filtered = history.filter((item) => item.id !== budget.id);
  const next = [stamped, ...filtered].slice(0, MAX_HISTORY);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // Ignora
  }
  return next;
}

export function deleteBudgetFromHistory(id: string): BudgetData[] {
  const next = loadHistory().filter((item) => item.id !== id);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // Ignora
  }
  return next;
}
