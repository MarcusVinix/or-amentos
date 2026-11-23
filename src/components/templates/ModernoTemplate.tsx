import type { TemplateProps } from './ClassicoTemplate';
import { computeBudgetTotals, formatCurrency, formatDateBR } from '../../utils/format';

export function ModernoTemplate({ budget, company }: TemplateProps) {
  const { validItems, hasItemPrices, effectiveTotal } = computeBudgetTotals(budget);
  const formattedDate = formatDateBR(budget.date);

  return (
    <div className="w-[794px] min-h-[1123px] bg-white text-slate-900 flex font-sans">
      {/* Faixa lateral */}
      <div className="w-3 bg-gradient-to-b from-blue-950 via-blue-700 to-amber-400 shrink-0" />

      <div className="flex-1 flex flex-col justify-between p-10">
        <div className="space-y-7">
          {/* Cabeçalho */}
          <header className="flex items-start justify-between gap-6 pb-6 border-b border-slate-200">
            <div className="flex items-center gap-4">
              {company.logoUrl && (
                <img
                  src={company.logoUrl}
                  alt={company.name}
                  className="w-16 h-16 rounded-full object-cover shrink-0"
                />
              )}
              <div>
                <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                  {company.name}
                </h1>
                <p className="text-sm text-slate-500 mt-0.5">CNPJ: {company.cnpj}</p>
                <p className="text-sm text-slate-500">Tel / WhatsApp: {company.phone}</p>
              </div>
            </div>

            <div className="text-right shrink-0">
              <span className="inline-block bg-blue-50 text-blue-900 text-xs font-bold uppercase tracking-widest px-3.5 py-1.5 rounded-full">
                Orçamento
              </span>
              {formattedDate && (
                <div className="text-xs text-slate-500 mt-2">Emitido em {formattedDate}</div>
              )}
              {budget.validity.trim() && (
                <div className="text-xs text-slate-500 mt-0.5">
                  Validade: {budget.validity.trim()}
                </div>
              )}
            </div>
          </header>

          {/* Título e Cliente */}
          {(budget.title.trim() || budget.clientName.trim()) && (
            <div className="flex items-start justify-between gap-6">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Título do Orçamento
                </div>
                <div className="text-2xl font-bold text-slate-900 mt-1">
                  {budget.title.trim() || 'Orçamento de Serviços'}
                </div>
              </div>
              {budget.clientName.trim() && (
                <div className="text-right shrink-0">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Cliente
                  </div>
                  <div className="text-base font-semibold text-slate-800 mt-1">
                    {budget.clientName.trim()}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Lista de Serviços */}
          <div className="rounded-xl border border-slate-200 overflow-hidden">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-left">
                  <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Serviços Inclusos
                  </th>
                  {hasItemPrices && (
                    <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-slate-500 text-right w-40">
                      Valor
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {validItems.length === 0 ? (
                  <tr>
                    <td
                      colSpan={hasItemPrices ? 2 : 1}
                      className="py-8 px-4 text-center text-sm text-slate-400 italic"
                    >
                      Adicione os serviços no formulário para visualizá-los aqui.
                    </td>
                  </tr>
                ) : (
                  validItems.map((item, idx) => (
                    <tr key={item.id} className="border-b border-slate-100 last:border-b-0">
                      <td className="py-3.5 px-4 text-[15px] text-slate-800 leading-snug">
                        <div className="flex items-start gap-3">
                          <span className="w-2 h-2 rounded-full bg-blue-700 mt-2 shrink-0" />
                          <span className="whitespace-pre-wrap">
                            {item.description.trim() || `Serviço ${idx + 1}`}
                          </span>
                        </div>
                      </td>
                      {hasItemPrices && (
                        <td className="py-3.5 px-4 text-[15px] font-semibold text-slate-900 text-right whitespace-nowrap align-top">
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

          {/* Cartão de Total */}
          {effectiveTotal !== null && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl px-6 py-5 flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold text-slate-600">
                  Total Geral do Orçamento
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  {validItems.length}{' '}
                  {validItems.length === 1 ? 'serviço listado' : 'serviços listados'}
                </div>
              </div>
              <div className="text-3xl font-extrabold text-blue-950">
                {formatCurrency(effectiveTotal)}
              </div>
            </div>
          )}

          {/* Observações */}
          {budget.notes.trim() && (
            <div className="border-l-2 border-blue-700 pl-4 py-1">
              <div className="text-xs uppercase tracking-wider font-bold text-slate-500">
                Observações / Pagamento
              </div>
              <p className="text-sm text-slate-700 whitespace-pre-wrap mt-1 leading-relaxed">
                {budget.notes.trim()}
              </p>
            </div>
          )}
        </div>

        {/* Rodapé */}
        <footer className="pt-6 mt-8 border-t border-slate-200 flex items-center justify-between text-xs text-slate-400">
          <span>
            {company.name} • CNPJ {company.cnpj}
          </span>
          <span>WhatsApp: {company.phone}</span>
        </footer>
      </div>
    </div>
  );
}
