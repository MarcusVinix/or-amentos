import { useEffect, useRef, useState } from 'react';
import type { CompanyInfo } from '../../types/budget';
import type { ReceiptData } from '../../types/receipt';
import { ReceiptDocument } from './ReceiptDocument';

const A4_WIDTH = 794;

interface ReceiptPreviewProps {
  receipt: ReceiptData;
  company: CompanyInfo;
}

export function ReceiptPreview({ receipt, company }: ReceiptPreviewProps) {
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
  }, [receipt, company]);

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
          <ReceiptDocument receipt={receipt} company={company} />
        </div>
      </div>
    </div>
  );
}
