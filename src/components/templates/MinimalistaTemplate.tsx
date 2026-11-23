import type { TemplateProps } from './ClassicoTemplate';
import { computeBudgetTotals, formatCurrency, formatDateBR } from '../../utils/format';

export function MinimalistaTemplate({ budget, company }: TemplateProps) {
  const { validItems, hasItemPrices, effectiveTotal } = computeBudgetTotals(budget);
  const formattedDate = formatDateBR(budget.date);

  return (
    <div className="w-[794px] min-h-[1123px] bg-white text-neutral-900 p-12 flex flex-col justify-between font-sans">
      <div className="space-y-8">
        {/* Cabeçalho */}
        <header className="flex items-center justify-between pb-6 border-b-2 border-neutral-900">
          <div className="flex items-center gap-4">
            {company.logoUrl && (
              <img
                src={company.logoUrl}
                alt={company.name}
                className="w-14 h-14 rounded-full object-cover shrink-0"
              />
            )}
            <div>
              <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">
                {company.name}
              </h1>
              <div className="text-xs text-neutral-500 mt-1">
                CNPJ {company.cnpj} &nbsp;•&nbsp; {company.phone}
              </div>
            </div>
          </div>

          <div className="text-right shrink-0">
            <div className="text-2xl font-light tracking-[0.18em] uppercase text-neutral-900">
              Orçamento
            </div>
            {formattedDate && (
              <div className="text-xs text-neutral-500 mt-1">{formattedDate}</div>
            )}
            {budget.validity.trim() && (
              <div className="text-xs text-neutral-500">
                Validade: {budget.validity.trim()}
              </div>
            )}
          </div>
        </header>

        {/* Assunto e Cliente */}
        {(budget.title.trim() || budget.clientName.trim()) && (
          <div className="flex items-start justify-between gap-6">
            <div>
              <div className="text-[11px] uppercase tracking-[0.15em] text-neutral-400 font-semibold">
                Descrição
              </div>
              <div className="text-xl font-semibold text-neutral-900 mt-1">
                {budget.title.trim() || 'Orçamento de Serviços'}
              </div>
            </div>
            {budget.clientName.trim() && (
              <div className="text-right shrink-0">
                <div className="text-[11px] uppercase tracking-[0.15em] text-neutral-400 font-semibold">
                  Cliente
                </div>
                <div className="text-base font-medium text-neutral-900 mt-1">
                  {budget.clientName.trim()}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Itens */}
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-neutral-900 text-left">
              <th className="py-2.5 text-xs uppercase tracking-wider font-semibold text-neutral-600">
                Item / Serviço
              </th>
              {hasItemPrices && (
                <th className="py-2.5 text-xs uppercase tracking-wider font-semibold text-neutral-600 text-right w-40">
                  Valor
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {validItems.length === 0 ? (
              <tr className="border-b border-neutral-200">
                <td
                  colSpan={hasItemPrices ? 2 : 1}
                  className="py-8 text-center text-sm text-neutral-400 italic"
                >
                  Adicione os serviços no formulário para visualizá-los aqui.
                </td>
              </tr>
            ) : (
              validItems.map((item, idx) => (
                <tr key={item.id} className="border-b border-neutral-200">
                  <td className="py-3.5 pr-4 text-[15px] text-neutral-800 whitespace-pre-wrap leading-snug">
                    {item.description.trim() || `Serviço ${idx + 1}`}
                  </td>
                  {hasItemPrices && (
                    <td className="py-3.5 text-[15px] text-neutral-900 font-medium text-right whitespace-nowrap align-top">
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

        {/* Total */}
        {effectiveTotal !== null && (
          <div className="flex justify-end pt-2">
            <div className="w-72 border-t-2 border-neutral-900 pt-3 flex items-baseline justify-between">
              <span className="text-xs uppercase tracking-[0.18em] font-bold text-neutral-600">
                Total
              </span>
              <span className="text-3xl font-bold text-neutral-900">
                {formatCurrency(effectiveTotal)}
              </span>
            </div>
          </div>
        )}

        {/* Observações */}
        {budget.notes.trim() && (
          <div className="pt-2">
            <div className="text-[11px] uppercase tracking-[0.15em] text-neutral-400 font-semibold">
              Observações
            </div>
            <p className="text-sm text-neutral-700 whitespace-pre-wrap mt-1 leading-relaxed">
              {budget.notes.trim()}
            </p>
          </div>
        )}
      </div>

      {/* Rodapé */}
      <footer className="pt-8 border-t border-neutral-200 text-center text-xs text-neutral-400">
        {company.name} &nbsp;•&nbsp; CNPJ: {company.cnpj} &nbsp;•&nbsp; Contato: {company.phone}
      </footer>
    </div>
  );
}
