import type { CompanyInfo } from '../../types/budget';
import type { ReceiptData } from '../../types/receipt';
import { formatCurrency, formatDateBR } from '../../utils/format';
import { formatDateLongBR, numberToBRLWords } from '../../utils/numberToWords';

export interface ReceiptTemplateProps {
  receipt: ReceiptData;
  company: CompanyInfo;
}

export function ClassicoReceiptTemplate({ receipt, company }: ReceiptTemplateProps) {
  const hasValue = receipt.value !== null && receipt.value > 0;
  const valueFormatted = hasValue ? formatCurrency(receipt.value!) : 'R$ 0,00';
  const valueWords = hasValue ? numberToBRLWords(receipt.value) : '';
  const dateLong = formatDateLongBR(receipt.date);
  const serviceDateBR = receipt.serviceDate ? formatDateBR(receipt.serviceDate) : '';
  const showSignature = receipt.includeSignature && Boolean(company.signatureUrl);

  return (
    <div className="w-[794px] min-h-[1123px] bg-white text-slate-900 flex flex-col justify-between font-sans">
      <div>
        {/* Cabeçalho B.M.O. */}
        <header className="bg-[#1E293B] text-white px-10 py-7 flex items-center justify-between border-b-[6px] border-[#FACC15]">
          <div className="flex items-center gap-5">
            {company.logoUrl && (
              <img
                src={company.logoUrl}
                alt={company.name}
                className="w-20 h-20 rounded-full object-cover bg-white p-0.5 shrink-0"
              />
            )}
            <div>
              <div className="text-xs uppercase tracking-[0.2em] text-[#FACC15] font-bold">
                Recibo de Pagamento
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight leading-tight mt-0.5">
                {company.name}
              </h1>
              <div className="text-sm text-slate-300 mt-1.5 flex items-center gap-3">
                <span>CNPJ: {company.cnpj}</span>
                <span>•</span>
                <span>Tel: {company.phone}</span>
              </div>
            </div>
          </div>

          {receipt.number.trim() && (
            <div className="text-right shrink-0">
              <div className="text-xs uppercase tracking-wider text-slate-400">Recibo Nº</div>
              <div className="text-xl font-extrabold text-[#FACC15] mt-0.5">
                {receipt.number.trim()}
              </div>
            </div>
          )}
        </header>

        {/* Corpo */}
        <main className="px-10 py-9 space-y-7">
          {/* Caixa de Valor */}
          <div className="flex items-center justify-between gap-6 bg-amber-50 border-2 border-amber-200 rounded-xl px-6 py-5">
            <div>
              <div className="text-xs uppercase tracking-wider font-bold text-amber-800">
                Valor Recebido
              </div>
              {valueWords && (
                <div className="text-sm text-slate-700 mt-1 capitalize">
                  ({valueWords})
                </div>
              )}
            </div>
            <div className="text-4xl font-extrabold text-[#1E293B] whitespace-nowrap">
              {valueFormatted}
            </div>
          </div>

          {/* Declaração formal */}
          <div className="space-y-4 text-base text-slate-800 leading-relaxed bg-slate-50 border border-slate-200 rounded-xl p-7">
            <p>
              Recebi(emos) de{' '}
              <strong className="text-slate-950">
                {receipt.payerName.trim() || '________________________________________'}
              </strong>
              {receipt.payerDoc.trim() && (
                <span className="text-slate-600">
                  {' '}
                  (CPF/CNPJ: {receipt.payerDoc.trim()})
                </span>
              )}
              , a importância de{' '}
              <strong className="text-slate-950">
                {valueFormatted}
                {valueWords ? ` (${valueWords})` : ''}
              </strong>
              .
            </p>

            <p className="whitespace-pre-wrap">
              <span className="text-slate-500 font-semibold">Referente a: </span>
              <strong className="text-slate-900">
                {receipt.reference.trim() || 'Prestação de serviços de mão de obra.'}
              </strong>
            </p>

            {serviceDateBR && (
              <p>
                <span className="text-slate-500 font-semibold">
                  Data da realização do trabalho:{' '}
                </span>
                <strong className="text-slate-900">{serviceDateBR}</strong>
              </p>
            )}

            <div className="pt-4 mt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
              <span>
                Forma de pagamento:{' '}
                <strong className="text-slate-900 bg-white border border-slate-300 px-3 py-1 rounded-md">
                  {receipt.paymentMethod}
                </strong>
              </span>
              <span className="text-xs text-slate-500">
                Para maior clareza, firmo(amos) o presente recibo dando plena quitação.
              </span>
            </div>
          </div>

          {/* Local, Data e Assinatura */}
          <div className="pt-8 flex flex-col items-center text-center space-y-6">
            <div className="text-sm text-slate-700 font-medium">
              {receipt.city.trim() ? `${receipt.city.trim()}, ` : ''}
              {dateLong}.
            </div>

            <div className="w-80 pt-4">
              <div className="h-20 flex items-end justify-center pb-1">
                {showSignature && (
                  <img
                    src={company.signatureUrl}
                    alt="Assinatura"
                    className="max-h-20 max-w-[260px] object-contain"
                  />
                )}
              </div>
              <div className="border-t-2 border-slate-400 pt-2">
                <div className="text-base font-bold text-slate-900">{company.name}</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  CNPJ: {company.cnpj} • Contato: {company.phone}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Rodapé */}
      <footer className="px-10 py-5 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs text-slate-600">
        <span>
          <strong className="text-slate-800">{company.name}</strong> — CNPJ {company.cnpj}
        </span>
        <span>
          Contato / WhatsApp: <strong className="text-slate-800">{company.phone}</strong>
        </span>
      </footer>
    </div>
  );
}
