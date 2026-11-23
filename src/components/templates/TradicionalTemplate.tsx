import type { TemplateProps } from './ClassicoTemplate';
import { computeBudgetTotals, formatCurrency, formatDateBR } from '../../utils/format';

export function TradicionalTemplate({ budget, company }: TemplateProps) {
  const { validItems, hasItemPrices, effectiveTotal } = computeBudgetTotals(budget);
  const formattedDate = formatDateBR(budget.date);

  return (
    <div className="w-[794px] min-h-[1123px] bg-white text-black p-10 font-sans">
      <table className="w-full border-collapse border-2 border-black">
        <tbody>
          {/* Cabeçalho inspirado no modelo original */}
          <tr>
            <td colSpan={2} className="border border-black p-4">
              <div className="flex items-center justify-between gap-4">
                {company.logoUrl && (
                  <img
                    src={company.logoUrl}
                    alt={company.name}
                    className="w-20 h-20 rounded-full object-cover shrink-0"
                  />
                )}
                <div className="flex-1 text-center pr-16">
                  <div className="text-2xl font-extrabold uppercase tracking-wide">
                    Orçamento
                  </div>
                  <div className="text-xl font-bold mt-0.5">{company.name}</div>
                  {budget.title.trim() && (
                    <div className="text-sm font-semibold text-neutral-700 mt-1">
                      {budget.title.trim()}
                    </div>
                  )}
                </div>
              </div>
            </td>
          </tr>

          {/* Cliente opcional */}
          {budget.clientName.trim() && (
            <tr>
              <td className="border border-black px-4 py-2 text-sm font-bold bg-neutral-50 w-2/3">
                Cliente: <span className="font-semibold">{budget.clientName.trim()}</span>
              </td>
              <td className="border border-black px-4 py-2 text-sm font-semibold text-center bg-neutral-50">
                {formattedDate ? `Data: ${formattedDate}` : ''}
              </td>
            </tr>
          )}

          {/* Cabeçalho das colunas */}
          <tr className="bg-neutral-100">
            <td className="border border-black px-4 py-2 text-xs font-bold uppercase text-center">
              Descrição dos Serviços
            </td>
            <td className="border border-black px-4 py-2 text-xs font-bold uppercase text-center w-48">
              Valor
            </td>
          </tr>

          {/* Itens */}
          {validItems.length === 0 ? (
            <tr>
              <td className="border border-black px-4 py-6 text-sm text-center text-neutral-400 italic">
                Adicione os serviços no formulário...
              </td>
              <td className="border border-black px-4 py-6" />
            </tr>
          ) : (
            validItems.map((item, idx) => (
              <tr key={item.id}>
                <td className="border border-black px-4 py-2.5 text-[15px] font-semibold text-center whitespace-pre-wrap leading-snug">
                  {item.description.trim() || `Serviço ${idx + 1}`}
                </td>
                <td className="border border-black px-4 py-2.5 text-[15px] font-semibold text-center whitespace-nowrap">
                  {hasItemPrices && item.price !== null && item.price > 0
                    ? formatCurrency(item.price)
                    : ''}
                </td>
              </tr>
            ))
          )}

          {/* Linha de respiro */}
          <tr>
            <td className="border border-black h-5" />
            <td className="border border-black h-5" />
          </tr>

          {/* Total */}
          <tr className="bg-amber-50">
            <td className="border border-black px-4 py-3 text-lg font-extrabold text-left">
              Total:
            </td>
            <td className="border border-black px-4 py-3 text-lg font-extrabold text-center whitespace-nowrap">
              {effectiveTotal !== null ? formatCurrency(effectiveTotal) : ''}
            </td>
          </tr>

          {/* Observações opcionais */}
          {budget.notes.trim() && (
            <tr>
              <td colSpan={2} className="border border-black px-4 py-2.5 text-sm text-left">
                <strong>Observações:</strong>{' '}
                <span className="whitespace-pre-wrap">{budget.notes.trim()}</span>
              </td>
            </tr>
          )}

          {/* CNPJ */}
          <tr>
            <td className="border border-black px-4 py-2.5 text-base font-bold text-left">
              CNPJ:
            </td>
            <td className="border border-black px-4 py-2.5 text-base font-bold text-center">
              {company.cnpj}
            </td>
          </tr>

          {/* Contato */}
          <tr>
            <td className="border border-black px-4 py-2.5 text-base font-bold text-left">
              Contato:
            </td>
            <td className="border border-black px-4 py-2.5 text-base font-bold text-center">
              {company.phone}
            </td>
          </tr>
        </tbody>
      </table>

      <div className="flex items-center justify-between text-xs text-neutral-500 mt-3 px-1">
        <span>{budget.validity.trim() ? `Validade: ${budget.validity.trim()}` : ''}</span>
        <span>{!budget.clientName.trim() && formattedDate ? `Data: ${formattedDate}` : ''}</span>
      </div>
    </div>
  );
}
