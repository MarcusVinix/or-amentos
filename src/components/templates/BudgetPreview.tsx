import { useEffect, useRef, useState } from 'react';
import type { BudgetData, CompanyInfo } from '../../types/budget';
import { BudgetDocument } from './BudgetDocument';

const A4_WIDTH = 794;

interface BudgetPreviewProps {
  budget: BudgetData;
  company: CompanyInfo;
}

/**
 * Exibe a folha A4 (794px) escalada proporcionalmente para caber
 * confortavelmente tanto no celular quanto no desktop, sem rolagem horizontal.
 */
export function BudgetPreview({ budget, company }: BudgetPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [scaledHeight, setScaledHeight] = useState<number>(1123);

  useEffect(() => {
    const updateMetrics = () => {
      const containerWidth = containerRef.current?.clientWidth ?? A4_WIDTH;
      const nextScale = Math.min(1, containerWidth / A4_WIDTH);
      const naturalHeight = contentRef.current?.offsetHeight ?? 1123;
      setScale(nextScale);
      setScaledHeight(Math.ceil(naturalHeight * nextScale));
    };

    updateMetrics();

    const observer = new ResizeObserver(updateMetrics);
    if (containerRef.current) observer.observe(containerRef.current);
    if (contentRef.current) observer.observe(contentRef.current);

    return () => observer.disconnect();
  }, [budget, company]);

  return (
    <div ref={containerRef} className="w-full flex justify-center">
      <div
        className="relative overflow-hidden rounded-lg shadow-lg border border-slate-200 bg-white"
        style={{
          width: `${Math.round(A4_WIDTH * scale)}px`,
          height: `${scaledHeight}px`,
        }}
      >
        <div
          ref={contentRef}
          style={{
            width: `${A4_WIDTH}px`,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
        >
          <BudgetDocument budget={budget} company={company} />
        </div>
      </div>
    </div>
  );
}
