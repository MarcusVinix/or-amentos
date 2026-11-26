import { useState } from 'react';
import {
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  ClipboardPaste,
  SlidersHorizontal,
  RotateCcw,
} from 'lucide-react';
import type { BudgetData, BudgetItem } from '../types/budget';
import { generateId } from '../constants/defaults';
import {
  computeBudgetTotals,
  formatCurrency,
  formatNumberForInput,
  parseCurrencyInput,
} from '../utils/format';

interface BudgetFormProps {
  budget: BudgetData;
  onChange: (updater: (prev: BudgetData) => BudgetData) => void;
}

export function BudgetForm({ budget, onChange }: BudgetFormProps) {
  const [showExtras, setShowExtras] = useState(
    Boolean(budget.clientName.trim() || budget.validity.trim() || budget.notes.trim())
  );
  const [showBulkPaste, setShowBulkPaste] = useState(false);
  const [bulkText, setBulkText] = useState('');

  // Estados de texto bruto para digitação fluida de moeda no celular
  const [itemPriceDrafts, setItemPriceDrafts] = useState<Record<string, string>>({});
  const [totalDraft, setTotalDraft] = useState<string | null>(null);

  const { hasItemPrices, itemsSum, effectiveTotal, isUsingManualTotal } =
    computeBudgetTotals(budget);

  const handleItemDescription = (id: string, description: string) => {
    onChange((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.id === id ? { ...item, description } : item)),
    }));
  };

  const handleItemPriceChange = (id: string, raw: string) => {
    setItemPriceDrafts((prev) => ({ ...prev, [id]: raw }));
    const parsed = parseCurrencyInput(raw);
    onChange((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.id === id ? { ...item, price: parsed } : item)),
    }));
  };

  const handleItemPriceBlur = (id: string, price: number | null) => {
    setItemPriceDrafts((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    if (price === null) return;
    onChange((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.id === id ? { ...item, price } : item)),
    }));
  };

  const addItem = () => {
    onChange((prev) => ({
      ...prev,
      items: [...prev.items, { id: generateId(), description: '', price: null }],
    }));
  };

  const removeItem = (id: string) => {
    onChange((prev) => {
      const remaining = prev.items.filter((item) => item.id !== id);
      return {
        ...prev,
        items:
          remaining.length > 0
            ? remaining
            : [{ id: generateId(), description: '', price: null }],
      };
    });
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= budget.items.length) return;
    onChange((prev) => {
      const next = [...prev.items];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return { ...prev, items: next };
    });
  };

  const handleBulkAdd = () => {
    const lines = bulkText
      .split(/\r?\n/)
      .map((line) => line.replace(/^[\s•\-*]+/, '').trim())
      .filter(Boolean);

    if (lines.length === 0) {
      setShowBulkPaste(false);
      return;
    }

    const newItems: BudgetItem[] = lines.map((description) => ({
      id: generateId(),
      description,
      price: null,
    }));

    onChange((prev) => {
      const existingNonEmpty = prev.items.filter(
        (item) => item.description.trim() !== '' || item.price !== null
      );
      return {
        ...prev,
        items: [...existingNonEmpty, ...newItems],
      };
    });

    setBulkText('');
    setShowBulkPaste(false);
  };

  const handleManualTotalChange = (raw: string) => {
    setTotalDraft(raw);
    const parsed = parseCurrencyInput(raw);
    onChange((prev) => ({ ...prev, manualTotal: parsed }));
  };

  const handleManualTotalBlur = () => {
    setTotalDraft(null);
  };

  const clearManualTotal = () => {
    setTotalDraft(null);
    onChange((prev) => ({ ...prev, manualTotal: null }));
  };

  const extrasFilledCount = [budget.clientName, budget.validity, budget.notes].filter(
    (v) => v.trim().length > 0
  ).length;

  return (
    <div className="space-y-4">
      {/* Título do Orçamento */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-2">
        <label
          htmlFor="budget-title"
          className="block text-sm font-bold text-slate-800"
        >
          Título do Orçamento
        </label>
        <input
          id="budget-title"
          type="text"
          value={budget.title}
          onChange={(e) => onChange((prev) => ({ ...prev, title: e.target.value }))}
          placeholder="Ex: Pintura da Casa, Reboco da Fachada, Telhado..."
          className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
        />
      </section>

      {/* Lista de Serviços */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-800">Serviços a serem feitos</h2>
            <p className="text-xs text-slate-500">
              O valor de cada serviço é opcional
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowBulkPaste((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-xl transition-colors"
          >
            <ClipboardPaste className="w-3.5 h-3.5" />
            Colar lista
          </button>
        </div>

        {/* Caixa para colar lista inteira do WhatsApp */}
        {showBulkPaste && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 space-y-2.5">
            <p className="text-xs text-amber-900 font-medium">
              Cole ou digite vários serviços (um por linha) para adicionar tudo de uma vez:
            </p>
            <textarea
              rows={4}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder={"Pintar parede da cozinha\nPintar parede da sala\nPintar portão"}
              className="w-full rounded-lg border border-amber-300 bg-white px-3 py-2 text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setBulkText('');
                  setShowBulkPaste(false);
                }}
                className="px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleBulkAdd}
                className="px-4 py-2 text-xs font-bold bg-[#1E293B] text-white rounded-lg hover:bg-slate-800"
              >
                Adicionar itens
              </button>
            </div>
          </div>
        )}

        {/* Itens */}
        <div className="space-y-2.5">
          {budget.items.map((item, idx) => {
            const rawPrice =
              itemPriceDrafts[item.id] !== undefined
                ? itemPriceDrafts[item.id]
                : formatNumberForInput(item.price);

            return (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2"
              >
                <div className="flex items-start gap-2">
                  <span className="mt-2.5 text-xs font-bold text-slate-400 w-5 shrink-0 text-center">
                    {idx + 1}
                  </span>
                  <textarea
                    rows={2}
                    value={item.description}
                    onChange={(e) => handleItemDescription(item.id, e.target.value)}
                    placeholder="Descreva o serviço..."
                    className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-[#1E293B] focus:outline-none focus:ring-2 focus:ring-slate-900/10 resize-none leading-snug"
                  />
                </div>

                <div className="flex items-center justify-between gap-2 pl-7">
                  {/* Valor opcional do item */}
                  <div className="relative flex-1 max-w-[190px]">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">
                      R$
                    </span>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={rawPrice}
                      onChange={(e) => handleItemPriceChange(item.id, e.target.value)}
                      onBlur={() => handleItemPriceBlur(item.id, item.price)}
                      placeholder="Valor (opcional)"
                      className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-base text-slate-900 placeholder:text-xs placeholder:text-slate-400 focus:border-[#1E293B] focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                    />
                  </div>

                  {/* Ações do item */}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveItem(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Mover para cima"
                      className="p-2 rounded-lg text-slate-500 hover:bg-slate-200 disabled:opacity-30"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(idx, 1)}
                      disabled={idx === budget.items.length - 1}
                      aria-label="Mover para baixo"
                      className="p-2 rounded-lg text-slate-500 hover:bg-slate-200 disabled:opacity-30"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label="Remover serviço"
                      className="p-2 rounded-lg text-red-500 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={addItem}
          className="w-full py-3.5 rounded-xl border-2 border-dashed border-slate-300 text-slate-700 font-bold text-sm flex items-center justify-center gap-2 hover:border-[#1E293B] hover:text-[#1E293B] hover:bg-slate-50 active:scale-[0.99] transition-all"
        >
          <Plus className="w-5 h-5" />
          Adicionar serviço
        </button>
      </section>

      {/* Valor Total */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="budget-total"
            className="text-sm font-bold text-slate-800"
          >
            Valor Total do Orçamento
          </label>
          {hasItemPrices && isUsingManualTotal && (
            <button
              type="button"
              onClick={clearManualTotal}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Usar soma ({formatCurrency(itemsSum)})
            </button>
          )}
        </div>

        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-base font-bold text-slate-500 pointer-events-none">
            R$
          </span>
          <input
            id="budget-total"
            type="text"
            inputMode="decimal"
            value={
              totalDraft !== null
                ? totalDraft
                : isUsingManualTotal
                  ? formatNumberForInput(budget.manualTotal)
                  : hasItemPrices
                    ? formatNumberForInput(itemsSum)
                    : ''
            }
            onChange={(e) => handleManualTotalChange(e.target.value)}
            onBlur={handleManualTotalBlur}
            placeholder="Ex: 6500 ou 12000"
            className="w-full rounded-xl border border-slate-300 bg-slate-50 pl-11 pr-4 py-3.5 text-lg font-extrabold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
          />
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>
            {hasItemPrices && !isUsingManualTotal
              ? 'Calculado automaticamente pela soma dos itens.'
              : hasItemPrices && isUsingManualTotal
                ? 'Usando valor total digitado manualmente.'
                : 'Digite o valor fechado do serviço completo.'}
          </span>
          {effectiveTotal !== null && (
            <span className="font-bold text-slate-900 whitespace-nowrap ml-2">
              {formatCurrency(effectiveTotal)}
            </span>
          )}
        </div>
      </section>

      {/* Campos Opcionais Recolhíveis */}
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
                Dados opcionais
                {extrasFilledCount > 0 && (
                  <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900">
                    {extrasFilledCount} preenchido{extrasFilledCount > 1 ? 's' : ''}
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-500">
                Cliente, data, validade e observações (só aparecem se preencher)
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
            <div>
              <label
                htmlFor="budget-client"
                className="block text-xs font-bold text-slate-600 mb-1"
              >
                Nome do Cliente (opcional)
              </label>
              <input
                id="budget-client"
                type="text"
                value={budget.clientName}
                onChange={(e) =>
                  onChange((prev) => ({ ...prev, clientName: e.target.value }))
                }
                placeholder="Ex: João Silva"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 focus:border-[#1E293B] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="budget-date"
                  className="block text-xs font-bold text-slate-600 mb-1"
                >
                  Data
                </label>
                <input
                  id="budget-date"
                  type="date"
                  value={budget.date}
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

              <div>
                <label
                  htmlFor="budget-validity"
                  className="block text-xs font-bold text-slate-600 mb-1"
                >
                  Validade (opcional)
                </label>
                <input
                  id="budget-validity"
                  type="text"
                  value={budget.validity}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, validity: e.target.value }))
                  }
                  placeholder="Ex: 15 dias"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 focus:border-[#1E293B] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="budget-notes"
                className="block text-xs font-bold text-slate-600 mb-1"
              >
                Observações / Condições de Pagamento (opcional)
              </label>
              <textarea
                id="budget-notes"
                rows={3}
                value={budget.notes}
                onChange={(e) =>
                  onChange((prev) => ({ ...prev, notes: e.target.value }))
                }
                placeholder="Ex: 50% na entrada e 50% na entrega. Material por conta do cliente."
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 focus:border-[#1E293B] focus:bg-white focus:outline-none resize-none"
              />
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
