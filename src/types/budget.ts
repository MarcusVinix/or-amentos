export type LayoutId = 'classico' | 'moderno' | 'minimalista' | 'tradicional';

export interface BudgetItem {
  id: string;
  description: string;
  price: number | null;
}

export interface BudgetData {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  isDateManual?: boolean;
  clientName: string;
  validity: string;
  notes: string;
  items: BudgetItem[];
  manualTotal: number | null;
  layout: LayoutId;
  updatedAt: string;
}

export interface CompanyInfo {
  name: string;
  cnpj: string;
  phone: string;
  logoUrl: string;
  city?: string;
  signatureUrl?: string;
}

export interface LayoutOption {
  id: LayoutId;
  name: string;
  shortDesc: string;
}
