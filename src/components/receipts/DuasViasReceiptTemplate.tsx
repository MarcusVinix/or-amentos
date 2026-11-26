import type { ReceiptTemplateProps } from './ClassicoReceiptTemplate';
import { formatCurrency, formatDateBR } from '../../utils/format';
import { formatDateLongBR, numberToBRLWords } from '../../utils/numberToWords';

function SingleVia({
  receipt,
  company,
  viaLabel,
}: ReceiptTemplateProps & { viaLabel: string }) {
  const hasValue = receipt.value !== null && receipt.value > 0;
  const valueFormatted = hasValue ? formatCurrency(receipt.value!) : 'R$ 0,00';
  const valueWords = hasValue ? numberToBRLWords(receipt.value) : '';
  const dateLong = formatDateLongBR(receipt.date);
  const serviceDateBR = receipt.serviceDate ? formatDateBR(receipt.serviceDate) : '';
  const showSignature = receipt.includeSignature && Boolean(company.signatureUrl);

  return (
    <div className="px-10 py-8 space-y-5">
      <div className="flex items-center justify-between pb-4 border-b-2 border-neutral-900">
        <div className="flex items-center gap-3.5">
          {company.logoUrl && (
            <img
              src={company.logoUrl}
              alt={company.name}
              className="w-12 h-12 rounded-full object-cover shrink-0"
            />
          )}
          <div>
            <div className="text-lg font-bold text-neutral-900 leading-tight">
              {company.name}
            </div>
            <div className="text-xs text-neutral-500 mt-0.5">
              CNPJ {company.cnpj} • {company.phone}
            </div>
          </div>
        </div>

        <div className="text-right">
          <div className="text-sm font-bold uppercase tracking-widest text-neutral-900">
            Recibo {receipt.number.trim() ? `Nº ${receipt.number.trim()}` : ''}
          </div>
          <div className="text-[11px] uppercase tracking-wider text-neutral-500 mt-0.5">
            {viaLabel}
          </div>
        </div>
      </div>

      <div className="flex items-start justify-between gap-6">
        <div className="text-sm text-neutral-800 leading-relaxed flex-1 space-y-2">
          <p>
            Recebemos de{' '}
            <strong>
              {receipt.payerName.trim() || '__________________________'}
            </strong>
            {receipt.payerDoc.trim() ? ` (CPF/CNPJ: ${receipt.payerDoc.trim()})` : ''}, a
            quantia de{' '}
            <strong>
              {valueFormatted}
              {valueWords ? ` (${valueWords})` : ''}
            </strong>
            , referente a:{' '}
            <strong className="whitespace-pre-wrap">
              {receipt.reference.trim() || 'Prestação de serviços de mão de obra.'}
            </strong>
          </p>
          <p className="text-xs text-neutral-600">
            Forma de pagamento: <strong className="text-neutral-900">{receipt.paymentMethod}</strong>
            {serviceDateBR && (
              <>
                {' '}• Trabalho realizado em:{' '}
                <strong className="text-neutral-900">{serviceDateBR}</strong>
              </>
            )}
          </p>
        </div>

        <div className="text-xl font-extrabold text-neutral-900 whitespace-nowrap border-2 border-neutral-300 px-4 py-2 rounded-lg shrink-0">
          {valueFormatted}
        </div>
      </div>

      <div className="pt-4 flex items-end justify-between text-xs text-neutral-600">
        <span>
          {receipt.city.trim() ? `${receipt.city.trim()}, ` : ''}
          {dateLong}
        </span>

        <div className="w-60 text-center">
          <div className="h-14 flex items-end justify-center pb-1">
            {showSignature && (
              <img
                src={company.signatureUrl}
                alt="Assinatura"
                className="max-h-14 max-w-[200px] object-contain"
              />
            )}
          </div>
          <div className="border-t border-neutral-800 pt-1 font-semibold text-neutral-900">
            {company.name}
          </div>
        </div>
      </div>
    </div>
  );
}

export function DuasViasReceiptTemplate({ receipt, company }: ReceiptTemplateProps) {
  return (
    <div className="w-[794px] min-h-[1123px] bg-white text-neutral-900 flex flex-col justify-between font-sans py-4">
      <SingleVia receipt={receipt} company={company} viaLabel="1ª Via — Cliente" />

      <div className="px-10 flex items-center gap-3 text-xs text-neutral-400">
        <div className="flex-1 border-t border-dashed border-neutral-400" />
        <span>✂ recortar aqui</span>
        <div className="flex-1 border-t border-dashed border-neutral-400" />
      </div>

      <SingleVia receipt={receipt} company={company} viaLabel="2ª Via — Empresa" />
    </div>
  );
}
