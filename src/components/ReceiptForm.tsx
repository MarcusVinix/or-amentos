import { useState } from 'react';
import {
  PenTool,
  SlidersHorizontal,
  ChevronUp,
  ChevronDown,
  Calendar,
  X,
} from 'lucide-react';
import type { CompanyInfo } from '../types/budget';
import type { ReceiptData } from '../types/receipt';
import { PAYMENT_METHODS } from '../constants/receiptDefaults';
import {
  formatCurrency,
  formatNumberForInput,
  parseCurrencyInput,
} from '../utils/format';
import { numberToBRLWords } from '../utils/numberToWords';

interface ReceiptFormProps {
  receipt: ReceiptData;
  company: CompanyInfo;
  onChange: (updater: (prev: ReceiptData) => ReceiptData) => void;
  onOpenSignaturePad: () => void;
}

export function ReceiptForm({
  receipt,
  company,
  onChange,
  onOpenSignaturePad,
}: ReceiptFormProps) {
  const [valueDraft, setValueDraft] = useState<string | null>(null);
  const [showExtras, setShowExtras] = useState(false);

  const hasValue = receipt.value !== null && receipt.value > 0;
  const valueWords = hasValue ? numberToBRLWords(receipt.value) : '';

  const handleValueChange = (raw: string) => {
    setValueDraft(raw);
    const parsed = parseCurrencyInput(raw);
    onChange((prev) => ({ ...prev, value: parsed }));
  };

  return (
    <div className="space-y-4">
      {/* Cliente e Valor */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3.5">
        <div>
          <label
            htmlFor="receipt-payer"
            className="block text-sm font-bold text-slate-800 mb-1"
          >
            Recebemos de (Cliente)
          </label>
          <input
            id="receipt-payer"
            type="text"
            value={receipt.payerName}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, payerName: e.target.value }))
            }
            placeholder="Ex: Carlos Eduardo Mendes"
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
          />
        </div>

        <div>
          <label
            htmlFor="receipt-value"
            className="block text-sm font-bold text-slate-800 mb-1"
          >
            Valor Recebido
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-base font-bold text-slate-500 pointer-events-none">
              R$
            </span>
            <input
              id="receipt-value"
              type="text"
              inputMode="decimal"
              value={
                valueDraft !== null
                  ? valueDraft
                  : formatNumberForInput(receipt.value)
              }
              onChange={(e) => handleValueChange(e.target.value)}
              onBlur={() => setValueDraft(null)}
              placeholder="Ex: 6500 ou 1250,50"
              className="w-full rounded-xl border border-slate-300 bg-slate-50 pl-11 pr-4 py-3.5 text-lg font-extrabold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
          </div>
          {hasValue && (
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-600 capitalize">
                Por extenso: <strong className="text-slate-800">{valueWords}</strong>
              </span>
              <span className="font-bold text-[#1E293B]">
                {formatCurrency(receipt.value!)}
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Referente a + Data do Trabalho */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3.5">
        <div>
          <label
            htmlFor="receipt-reference"
            className="block text-sm font-bold text-slate-800 mb-1"
          >
            Referente a (Serviço / Parcela)
          </label>
          <textarea
            id="receipt-reference"
            rows={3}
            value={receipt.reference}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, reference: e.target.value }))
            }
            placeholder="Ex: Pagamento integral do reboco da fachada da casa / Entrada de 50% da pintura..."
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 resize-none"
          />
        </div>

        {/* Data em que o trabalho foi feito (opcional) */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label
              htmlFor="receipt-service-date"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-800"
            >
              <Calendar className="w-4 h-4 text-slate-500" />
              Data em que o trabalho foi feito
              <span className="text-xs font-normal text-slate-400">(opcional)</span>
            </label>
            {receipt.serviceDate && (
              <button
                type="button"
                onClick={() => onChange((prev) => ({ ...prev, serviceDate: '' }))}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-red-600"
              >
                <X className="w-3.5 h-3.5" />
                Limpar
              </button>
            )}
          </div>
          <input
            id="receipt-service-date"
            type="date"
            value={receipt.serviceDate}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, serviceDate: e.target.value }))
            }
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 focus:border-[#1E293B] focus:bg-white focus:outline-none"
          />
          <p className="text-[11px] text-slate-400 mt-1">
            Se preencher, aparece no recibo além da data de emissão.
          </p>
        </div>

        {/* Forma de Pagamento */}
        <div>
          <span className="block text-sm font-bold text-slate-800 mb-2">
            Forma de Pagamento
          </span>
          <div className="flex flex-wrap gap-2">
            {PAYMENT_METHODS.map((method) => {
              const active = receipt.paymentMethod === method;
              return (
                <button
                  key={method}
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({ ...prev, paymentMethod: method }))
                  }
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all active:scale-[0.97] ${
                    active
                      ? 'bg-[#1E293B] text-white border-[#1E293B] shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {method}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Assinatura Digital Opcional */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <PenTool className="w-4 h-4 text-slate-600 shrink-0" />
            <div>
              <div className="text-sm font-bold text-slate-800">
                Assinatura digital no recibo
              </div>
              <div className="text-xs text-slate-500">
                Opcional — desligue para deixar a linha em branco
              </div>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={receipt.includeSignature}
            onClick={() =>
              onChange((prev) => ({
                ...prev,
                includeSignature: !prev.includeSignature,
              }))
            }
            className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
              receipt.includeSignature ? 'bg-[#1E293B]' : 'bg-slate-300'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                receipt.includeSignature ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {receipt.includeSignature && (
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
            {company.signatureUrl ? (
              <>
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-11 w-28 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center p-1 shrink-0">
                    <img
                      src={company.signatureUrl}
                      alt="Assinatura salva"
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <span className="text-xs text-slate-600 font-medium truncate">
                    Assinatura salva
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onOpenSignaturePad}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-800 shrink-0"
                >
                  Trocar
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onOpenSignaturePad}
                className="w-full py-2.5 px-4 rounded-xl border-2 border-dashed border-slate-300 text-xs font-bold text-slate-700 hover:border-[#1E293B] hover:text-[#1E293B] flex items-center justify-center gap-2"
              >
                <PenTool className="w-4 h-4" />
                Cadastrar assinatura com o dedo
              </button>
            )}
          </div>
        )}
      </section>

      {/* Dados adicionais recolhíveis */}
      <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <button
          type="button"
          onClick={() => setShowExtras((v) => !v)}
          className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-slate-50 transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="w-4 h-4 text-slate-500" />
            <div>
              <div className="text-sm font-bold text-slate-800">
                Mais opções do recibo
              </div>
              <div className="text-xs text-slate-500">
                CPF/CNPJ do cliente, número, cidade e data de emissão
              </div>
            </div>
          </div>
          {showExtras ? (
            <ChevronUp className="w-5 h-5 text-slate-400 shrink-0" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
          )}
        </button>

        {showExtras && (
          <div className="px-4 pb-4 pt-2 border-t border-slate-100 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="receipt-number"
                  className="block text-xs font-bold text-slate-600 mb-1"
                >
                  Número do Recibo
                </label>
                <input
                  id="receipt-number"
                  type="text"
                  value={receipt.number}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, number: e.target.value }))
                  }
                  placeholder="Ex: 001/2026"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-base text-slate-900 focus:border-[#1E293B] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="receipt-date"
                  className="block text-xs font-bold text-slate-600 mb-1"
                >
                  Data de Emissão
                </label>
                <input
                  id="receipt-date"
                  type="date"
                  value={receipt.date}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      date: e.target.value,
                      isDateManual: true,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-base text-slate-900 focus:border-[#1E293B] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="receipt-payer-doc"
                className="block text-xs font-bold text-slate-600 mb-1"
              >
                CPF ou CNPJ do Cliente (opcional)
              </label>
              <input
                id="receipt-payer-doc"
                type="text"
                value={receipt.payerDoc}
                onChange={(e) =>
                  onChange((prev) => ({ ...prev, payerDoc: e.target.value }))
                }
                placeholder="Ex: 123.456.789-00"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 focus:border-[#1E293B] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="receipt-city"
                className="block text-xs font-bold text-slate-600 mb-1"
              >
                Cidade (opcional)
              </label>
              <input
                id="receipt-city"
                type="text"
                value={receipt.city}
                onChange={(e) =>
                  onChange((prev) => ({ ...prev, city: e.target.value }))
                }
                placeholder="Ex: São Paulo - SP"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 focus:border-[#1E293B] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
