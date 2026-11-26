export type ReceiptLayoutId = 'classico' | 'talao' | 'duasvias';

export type PaymentMethod = 'Pix' | 'Dinheiro' | 'Transferência' | 'Cartão' | 'Cheque';

export interface ReceiptData {
  id: string;
  number: string;
  payerName: string;
  payerDoc: string;
  value: number | null;
  reference: string;
  serviceDate: string; // YYYY-MM-DD (opcional - data em que o trabalho foi feito)
  paymentMethod: PaymentMethod;
  city: string;
  date: string; // YYYY-MM-DD (data de emissão do recibo)
  isDateManual?: boolean;
  includeSignature: boolean;
  layout: ReceiptLayoutId;
  updatedAt: string;
}

export interface ReceiptLayoutOption {
  id: ReceiptLayoutId;
  name: string;
  shortDesc: string;
}
