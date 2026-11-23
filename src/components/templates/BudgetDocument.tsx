import type { BudgetData, CompanyInfo } from '../../types/budget';
import { ClassicoTemplate } from './ClassicoTemplate';
import { ModernoTemplate } from './ModernoTemplate';
import { MinimalistaTemplate } from './MinimalistaTemplate';
import { TradicionalTemplate } from './TradicionalTemplate';

interface BudgetDocumentProps {
  budget: BudgetData;
  company: CompanyInfo;
}

export function BudgetDocument({ budget, company }: BudgetDocumentProps) {
  switch (budget.layout) {
    case 'moderno':
      return <ModernoTemplate budget={budget} company={company} />;
    case 'minimalista':
      return <MinimalistaTemplate budget={budget} company={company} />;
    case 'tradicional':
      return <TradicionalTemplate budget={budget} company={company} />;
    case 'classico':
    default:
      return <ClassicoTemplate budget={budget} company={company} />;
  }
}
