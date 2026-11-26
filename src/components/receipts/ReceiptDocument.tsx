import type { CompanyInfo } from '../../types/budget';
import type { ReceiptData } from '../../types/receipt';
import { ClassicoReceiptTemplate } from './ClassicoReceiptTemplate';
import { TalaoReceiptTemplate } from './TalaoReceiptTemplate';
import { DuasViasReceiptTemplate } from './DuasViasReceiptTemplate';

interface ReceiptDocumentProps {
  receipt: ReceiptData;
  company: CompanyInfo;
}

export function ReceiptDocument({ receipt, company }: ReceiptDocumentProps) {
  switch (receipt.layout) {
    case 'talao':
      return <TalaoReceiptTemplate receipt={receipt} company={company} />;
    case 'duasvias':
      return <DuasViasReceiptTemplate receipt={receipt} company={company} />;
    case 'classico':
    default:
      return <ClassicoReceiptTemplate receipt={receipt} company={company} />;
  }
}
