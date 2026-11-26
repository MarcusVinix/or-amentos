import { useState } from 'react';
import { X, Copy, Trash2, FileText, FolderOpen, Receipt } from 'lucide-react';
import type { BudgetData } from '../types/budget';
import type { ReceiptData } from '../types/receipt';
import { computeBudgetTotals, formatCurrency, formatDateBR } from '../utils/format';

interface HistoryModalProps {
  initialTab: 'budget' | 'receipt';
  budgets: BudgetData[];
  receipts: ReceiptData[];
  onOpenBudget: (budget: BudgetData) => void;
  onDuplicateBudget: (budget: BudgetData) => void;
  onConvertBudgetToReceipt: (budget: BudgetData) => void;
  onDeleteBudget: (id: string) => void;
  onOpenReceipt: (receipt: ReceiptData) => void;
  onDuplicateReceipt: (receipt: ReceiptData) => void;
  onDeleteReceipt: (id: string) => void;
  onClose: () => void;
}

export function HistoryModal({
  initialTab,
  budgets,
  receipts,
  onOpenBudget,
  onDuplicateBudget,
  onConvertBudgetToReceipt,
  onDeleteBudget,
  onOpenReceipt,
  onDuplicateReceipt,
  onDeleteReceipt,
  onClose,
}: HistoryModalProps) {
  const [tab, setTab] = useState<'budget' | 'receipt'>(initialTab);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Histórico Salvo</h2>
            <p className="text-xs text-slate-500">
              Salvo automaticamente ao baixar ou compartilhar
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-500 hover:bg-slate-100"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Abas Orçamentos / Recibos */}
        <div className="px-4 pt-3">
          <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setTab('budget')}
              className={`py-2 rounded-lg text-xs font-bold transition-all ${
                tab === 'budget'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Orçamentos ({budgets.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('receipt')}
              className={`py-2 rounded-lg text-xs font-bold transition-all ${
                tab === 'receipt'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Recibos ({receipts.length})
            </button>
          </div>
        </div>

        <div className="p-4 overflow-y-auto space-y-2.5 flex-1">
          {tab === 'budget' ? (
            budgets.length === 0 ? (
              <div className="py-12 text-center space-y-2">
                <FileText className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-sm font-semibold text-slate-600">
                  Nenhum orçamento salvo ainda
                </p>
                <p className="text-xs text-slate-400">
                  Quando você baixar ou compartilhar um orçamento, ele aparecerá aqui.
                </p>
              </div>
            ) : (
              budgets.map((item) => {
                const { validItems, effectiveTotal } = computeBudgetTotals(item);
                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 p-3.5 bg-slate-50/70 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-slate-900 truncate">
                          {item.title.trim() || 'Orçamento sem título'}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {formatDateBR(item.date)} • {validItems.length}{' '}
                          {validItems.length === 1 ? 'serviço' : 'serviços'}
                          {item.clientName.trim() ? ` • ${item.clientName.trim()}` : ''}
                        </div>
                      </div>
                      {effectiveTotal !== null && (
                        <div className="text-sm font-extrabold text-[#1E293B] whitespace-nowrap">
                          {formatCurrency(effectiveTotal)}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          onOpenBudget(item);
                          onClose();
                        }}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg bg-[#1E293B] text-white text-xs font-bold hover:bg-slate-800"
                      >
                        <FolderOpen className="w-3.5 h-3.5" />
                        Abrir
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDuplicateBudget(item);
                          onClose();
                        }}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-100"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        Duplicar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onConvertBudgetToReceipt(item);
                          onClose();
                        }}
                        title="Gerar recibo a partir deste orçamento"
                        className="inline-flex items-center justify-center gap-1 py-2 px-2.5 rounded-lg bg-amber-100 text-amber-950 text-xs font-bold hover:bg-amber-200"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                        Recibo
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteBudget(item.id)}
                        aria-label="Excluir orçamento"
                        className="p-2 rounded-lg text-red-500 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )
          ) : receipts.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <Receipt className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-600">
                Nenhum recibo salvo ainda
              </p>
              <p className="text-xs text-slate-400">
                Quando você baixar ou compartilhar um recibo, ele aparecerá aqui.
              </p>
            </div>
          ) : (
            receipts.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 p-3.5 bg-slate-50/70 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-slate-900 truncate">
                      {item.payerName.trim() || 'Recibo sem nome'}
                      {item.number.trim() ? (
                        <span className="ml-1.5 text-xs font-semibold text-slate-400">
                          #{item.number.trim()}
                        </span>
                      ) : null}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 truncate">
                      {formatDateBR(item.date)} • {item.paymentMethod}
                      {item.reference.trim() ? ` • ${item.reference.trim()}` : ''}
                    </div>
                  </div>
                  {item.value !== null && item.value > 0 && (
                    <div className="text-sm font-extrabold text-[#1E293B] whitespace-nowrap">
                      {formatCurrency(item.value)}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onOpenReceipt(item);
                      onClose();
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#1E293B] text-white text-xs font-bold hover:bg-slate-800"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    Abrir
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDuplicateReceipt(item);
                      onClose();
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-100"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Duplicar
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteReceipt(item.id)}
                    aria-label="Excluir recibo"
                    className="p-2 rounded-lg text-red-500 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
