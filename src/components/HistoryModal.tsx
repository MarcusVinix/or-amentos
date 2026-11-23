import { X, Copy, Trash2, FileText, FolderOpen } from 'lucide-react';
import type { BudgetData } from '../types/budget';
import { computeBudgetTotals, formatCurrency, formatDateBR } from '../utils/format';

interface HistoryModalProps {
  items: BudgetData[];
  onOpen: (budget: BudgetData) => void;
  onDuplicate: (budget: BudgetData) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

export function HistoryModal({
  items,
  onOpen,
  onDuplicate,
  onDelete,
  onClose,
}: HistoryModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Orçamentos Salvos</h2>
            <p className="text-xs text-slate-500">
              Salvos automaticamente ao baixar ou compartilhar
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

        <div className="p-4 overflow-y-auto space-y-2.5 flex-1">
          {items.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <FileText className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-600">
                Nenhum orçamento salvo ainda
              </p>
              <p className="text-xs text-slate-400">
                Quando você baixar ou compartilhar um PDF, ele aparecerá aqui para reutilizar depois.
              </p>
            </div>
          ) : (
            items.map((item) => {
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

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        onOpen(item);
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
                        onDuplicate(item);
                        onClose();
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-100"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      Duplicar
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item.id)}
                      aria-label="Excluir do histórico"
                      className="p-2 rounded-lg text-red-500 hover:bg-red-50 border border-transparent hover:border-red-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
