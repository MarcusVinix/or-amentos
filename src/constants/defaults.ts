import type { BudgetData, CompanyInfo, LayoutOption } from '../types/budget';
import { todayISO } from '../utils/format';

export const DEFAULT_COMPANY: CompanyInfo = {
  name: 'Brazão Mão de Obra',
  cnpj: '28.007.932/0001-85',
  phone: '(11) 99609-5413',
  logoUrl: '/logo.png',
};

export const LAYOUT_OPTIONS: LayoutOption[] = [
  {
    id: 'classico',
    name: 'Clássico Obra',
    shortDesc: 'Cores da logo B.M.O.',
  },
  {
    id: 'moderno',
    name: 'Moderno Executivo',
    shortDesc: 'Limpo e corporativo',
  },
  {
    id: 'minimalista',
    name: 'Clean Minimalista',
    shortDesc: 'Econômico p/ imprimir',
  },
  {
    id: 'tradicional',
    name: 'Tradicional Grade',
    shortDesc: 'Estilo atual melhorado',
  },
];

export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function createEmptyBudget(): BudgetData {
  return {
    id: generateId(),
    title: '',
    date: todayISO(),
    isDateManual: false,
    clientName: '',
    validity: '',
    notes: '',
    items: [
      {
        id: generateId(),
        description: '',
        price: null,
      },
    ],
    manualTotal: null,
    layout: 'classico',
    updatedAt: new Date().toISOString(),
  };
}
