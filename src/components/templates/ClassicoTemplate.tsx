import type { BudgetData, CompanyInfo } from '../../types/budget';
import { computeBudgetTotals, formatCurrency, formatDateBR } from '../../utils/format';

export interface TemplateProps {
  budget: BudgetData;
  company: CompanyInfo;
}

export function ClassicoTemplate({ budget, company }: TemplateProps) {
  const { validItems, hasItemPrices, effectiveTotal } = computeBudgetTotals(budget);
  const formattedDate = formatDateBR(budget.date);

  return (
    <div className="w-[794px] min-h-[1123px] bg-white text-slate-900 flex flex-col justify-between font-sans">
      <div>
        {/* Cabeçalho com cores da logo B.M.O. */}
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
                Orçamento de Serviços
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
          {formattedDate && (
            <div className="text-right shrink-0">
              <div className="text-xs uppercase tracking-wider text-slate-400">Data</div>
              <div className="text-base font-bold mt-0.5">{formattedDate}</div>
              {budget.validity.trim() && (
                <div className="text-xs text-slate-300 mt-1">
                  Validade: {budget.validity.trim()}
                </div>
              )}
            </div>
          )}
        </header>

        {/* Corpo */}
        <main className="px-10 py-8 space-y-6">
          {/* Título / Cliente */}
          {(budget.title.trim() || budget.clientName.trim()) && (
            <div className="bg-amber-50 border-l-4 border-[#EAB308] px-5 py-3.5 rounded-r-md flex items-start justify-between gap-6">
              <div>
                <div className="text-xs uppercase tracking-wider text-amber-800 font-bold">
                  Referente a
                </div>
                <div className="text-xl font-bold text-slate-900 mt-0.5">
                  {budget.title.trim() || 'Orçamento de Serviços'}
                </div>
              </div>
              {budget.clientName.trim() && (
                <div className="text-right shrink-0">
                  <div className="text-xs uppercase tracking-wider text-amber-800 font-bold">
                    Cliente
                  </div>
                  <div className="text-base font-semibold text-slate-900 mt-0.5">
                    {budget.clientName.trim()}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tabela de serviços */}
          <div>
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-800 text-white text-left">
                  <th className="py-3 px-4 text-xs uppercase tracking-wider font-semibold w-12 rounded-tl-md">
                    #
                  </th>
                  <th
                    className={`py-3 px-4 text-xs uppercase tracking-wider font-semibold ${
                      !hasItemPrices ? 'rounded-tr-md' : ''
                    }`}
                  >
                    Descrição dos Serviços
                  </th>
                  {hasItemPrices && (
                    <th className="py-3 px-4 text-xs uppercase tracking-wider font-semibold text-right w-40 rounded-tr-md">
                      Valor
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {validItems.length === 0 ? (
                  <tr className="border-b border-slate-200">
                    <td
                      colSpan={hasItemPrices ? 3 : 2}
                      className="py-8 px-4 text-center text-sm text-slate-400 italic"
                    >
                      Adicione os serviços no formulário para visualizá-los aqui.
                    </td>
                  </tr>
                ) : (
                  validItems.map((item, idx) => (
                    <tr
                      key={item.id}
                      className={`${
                        idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'
                      } border-b border-slate-200`}
                    >
                      <td className="py-3.5 px-4 text-sm text-slate-400 font-semibold align-top">
                        {String(idx + 1).padStart(2, '0')}
                      </td>
                      <td className="py-3.5 px-4 text-[15px] text-slate-800 font-medium leading-snug whitespace-pre-wrap">
                        {item.description.trim() || `Serviço ${idx + 1}`}
                      </td>
                      {hasItemPrices && (
                        <td className="py-3.5 px-4 text-[15px] text-slate-900 font-semibold text-right whitespace-nowrap align-top">
                          {item.price !== null && item.price > 0
                            ? formatCurrency(item.price)
                            : '—'}
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Total */}
          {effectiveTotal !== null && (
            <div className="flex justify-end pt-2">
              <div className="bg-[#1E293B] text-white px-7 py-4 rounded-lg flex items-center gap-8 border-b-4 border-[#FACC15]">
                <span className="text-sm uppercase tracking-wider text-slate-300 font-semibold">
                  Valor Total
                </span>
                <span className="text-3xl font-extrabold text-[#FACC15]">
                  {formatCurrency(effectiveTotal)}
                </span>
              </div>
            </div>
          )}

          {/* Observações opcionais */}
          {budget.notes.trim() && (
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
              <div className="text-xs uppercase tracking-wider text-slate-500 font-bold mb-1">
                Observações / Condições de Pagamento
              </div>
              <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                {budget.notes.trim()}
              </p>
            </div>
          )}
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
