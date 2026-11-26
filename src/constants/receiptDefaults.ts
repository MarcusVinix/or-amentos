import type {
  PaymentMethod,
  ReceiptData,
  ReceiptLayoutOption,
} from '../types/receipt';
import { generateId } from './defaults';
import { todayISO } from '../utils/format';

export const PAYMENT_METHODS: PaymentMethod[] = [
  'Pix',
  'Dinheiro',
  'Transferência',
  'Cartão',
  'Cheque',
];

export const RECEIPT_LAYOUT_OPTIONS: ReceiptLayoutOption[] = [
  {
    id: 'classico',
    name: 'Clássico Obra',
    shortDesc: 'Cores da logo B.M.O.',
  },
  {
    id: 'talao',
    name: 'Talão Tradicional',
    shortDesc: 'Recibo clássico brasileiro',
  },
  {
    id: 'duasvias',
    name: 'Clean (2 Vias)',
    shortDesc: 'Via Cliente + Via Empresa',
  },
];

export function formatReceiptNumber(seq: number): string {
  const year = new Date().getFullYear();
  return `${String(seq).padStart(3, '0')}/${year}`;
}

export function createEmptyReceipt(
  nextSeq = 1,
  defaultCity = ''
): ReceiptData {
  return {
    id: generateId(),
    number: formatReceiptNumber(nextSeq),
    payerName: '',
    payerDoc: '',
    value: null,
    reference: '',
    serviceDate: '',
    paymentMethod: 'Pix',
    city: defaultCity,
    date: todayISO(),
    isDateManual: false,
    includeSignature: true,
    layout: 'classico',
    updatedAt: new Date().toISOString(),
  };
}
