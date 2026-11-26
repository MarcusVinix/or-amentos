import type { ReceiptTemplateProps } from './ClassicoReceiptTemplate';
import { formatCurrency, formatDateBR } from '../../utils/format';
import { formatDateLongBR, numberToBRLWords } from '../../utils/numberToWords';

export function TalaoReceiptTemplate({ receipt, company }: ReceiptTemplateProps) {
  const hasValue = receipt.value !== null && receipt.value > 0;
  const valueFormatted = hasValue ? formatCurrency(receipt.value!) : 'R$ 0,00';
  const valueWords = hasValue ? numberToBRLWords(receipt.value) : '';
  const dateLong = formatDateLongBR(receipt.date);
  const serviceDateBR = receipt.serviceDate ? formatDateBR(receipt.serviceDate) : '';
  const showSignature = receipt.includeSignature && Boolean(company.signatureUrl);

  return (
    <div className="w-[794px] min-h-[1123px] bg-white text-slate-900 p-10 font-sans">
      <div className="border-2 border-slate-900 rounded-xl overflow-hidden">
        {/* Topo */}
        <div className="flex items-center justify-between gap-4 px-7 py-5 border-b-2 border-slate-900 bg-slate-50">
          <div className="flex items-center gap-4">
            {company.logoUrl && (
              <img
                src={company.logoUrl}
                alt={company.name}
                className="w-16 h-16 rounded-full object-cover shrink-0"
              />
            )}
            <div>
              <div className="text-2xl font-black tracking-wide uppercase text-slate-900">
                Recibo
              </div>
              {receipt.number.trim() && (
                <div className="text-sm font-bold text-slate-600">
                  Nº {receipt.number.trim()}
                </div>
              )}
            </div>
          </div>

          <div className="border-2 border-slate-900 bg-white px-6 py-2.5 rounded-lg text-right">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Valor
            </div>
            <div className="text-2xl font-black text-slate-900 whitespace-nowrap">
              {valueFormatted}
            </div>
          </div>
        </div>

        {/* Campos */}
        <div className="p-8 space-y-5 text-[15px] text-slate-900">
          <div className="border-b border-dashed border-slate-400 pb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mr-2">
              Recebi(emos) de:
            </span>
            <span className="font-bold text-base">
              {receipt.payerName.trim() || '______________________________________'}
            </span>
            {receipt.payerDoc.trim() && (
              <span className="text-xs text-slate-600 ml-3">
                CPF/CNPJ: {receipt.payerDoc.trim()}
              </span>
            )}
          </div>

          <div className="border-b border-dashed border-slate-400 pb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mr-2">
              A importância de:
            </span>
            <span className="font-bold capitalize">
              {valueWords || '______________________________________'}
            </span>
          </div>

          <div className="border-b border-dashed border-slate-400 pb-3 whitespace-pre-wrap leading-relaxed">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mr-2">
              Referente a:
            </span>
            <span className="font-semibold">
              {receipt.reference.trim() || 'Prestação de serviços de mão de obra.'}
            </span>
          </div>

          {serviceDateBR && (
            <div className="border-b border-dashed border-slate-400 pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mr-2">
                Trabalho realizado em:
              </span>
              <span className="font-semibold">{serviceDateBR}</span>
            </div>
          )}

          <div className="flex items-center justify-between text-sm pt-2">
            <span>
              <strong>Forma de pagamento:</strong> {receipt.paymentMethod}
            </span>
            <span>
              {receipt.city.trim() ? `${receipt.city.trim()}, ` : ''}
              {dateLong}
            </span>
          </div>

          <p className="text-xs text-slate-500 pt-1">
            Para maior clareza, firmo(amos) o presente recibo para que produza os seus efeitos legais.
          </p>

          {/* Rodapé + Assinatura */}
          <div className="pt-8 flex items-end justify-between gap-6">
            <div className="text-xs text-slate-600 space-y-1">
              <div className="text-sm font-bold text-slate-900">{company.name}</div>
              <div>CNPJ: {company.cnpj}</div>
              <div>Contato / WhatsApp: {company.phone}</div>
            </div>

            <div className="w-72 text-center">
              <div className="h-18 flex items-end justify-center pb-1">
                {showSignature && (
                  <img
                    src={company.signatureUrl}
                    alt="Assinatura"
                    className="max-h-18 max-w-[240px] object-contain"
                  />
                )}
              </div>
              <div className="border-t border-slate-900 pt-1.5 text-xs font-bold">
                Assinatura do Emitente
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
