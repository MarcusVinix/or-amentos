import { Check } from 'lucide-react';
import { LAYOUT_OPTIONS } from '../constants/defaults';
import type { LayoutId } from '../types/budget';

interface LayoutSelectorProps {
  value: LayoutId;
  onChange: (layout: LayoutId) => void;
}

const PREVIEW_SWATCHES: Record<LayoutId, { bar: string; accent: string }> = {
  classico: { bar: 'bg-[#1E293B]', accent: 'bg-[#FACC15]' },
  moderno: { bar: 'bg-blue-800', accent: 'bg-blue-400' },
  minimalista: { bar: 'bg-neutral-900', accent: 'bg-neutral-300' },
  tradicional: { bar: 'bg-black', accent: 'bg-amber-100 border border-black' },
};

export function LayoutSelector({ value, onChange }: LayoutSelectorProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Modelo do Orçamento
        </span>
        <span className="text-xs text-slate-400">Toque para trocar</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {LAYOUT_OPTIONS.map((option) => {
          const isSelected = option.id === value;
          const swatch = PREVIEW_SWATCHES[option.id];

          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onChange(option.id)}
              className={`relative text-left p-3 rounded-xl border-2 transition-all active:scale-[0.98] ${
                isSelected
                  ? 'border-[#1E293B] bg-slate-900 text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-1">
                  <span className={`w-4 h-2 rounded-sm ${swatch.bar}`} />
                  <span className={`w-2 h-2 rounded-sm ${swatch.accent}`} />
                </div>
                {isSelected && (
                  <span className="w-4 h-4 rounded-full bg-[#FACC15] text-slate-900 flex items-center justify-center">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                )}
              </div>
              <div className="text-xs font-bold leading-tight">{option.name}</div>
              <div
                className={`text-[11px] mt-0.5 leading-tight ${
                  isSelected ? 'text-slate-300' : 'text-slate-500'
                }`}
              >
                {option.shortDesc}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
