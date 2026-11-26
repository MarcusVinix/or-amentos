import { useState, type ChangeEvent } from 'react';
import { X, Upload, RotateCcw, PenTool } from 'lucide-react';
import type { CompanyInfo } from '../types/budget';
import { DEFAULT_COMPANY } from '../constants/defaults';

interface CompanySettingsModalProps {
  company: CompanyInfo;
  onSave: (info: CompanyInfo) => void;
  onOpenSignaturePad: () => void;
  onClose: () => void;
}

export function CompanySettingsModal({
  company,
  onSave,
  onOpenSignaturePad,
  onClose,
}: CompanySettingsModalProps) {
  const [form, setForm] = useState<CompanyInfo>(company);

  const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, logoUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleReset = () => {
    setForm({ ...DEFAULT_COMPANY, city: '', signatureUrl: '' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ ...form, signatureUrl: company.signatureUrl });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Dados da Empresa</h2>
            <p className="text-xs text-slate-500">
              Aparecem automaticamente em orçamentos e recibos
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

        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
          {/* Logo */}
          <div className="flex items-center gap-4">
            <img
              src={form.logoUrl}
              alt={form.name}
              className="w-16 h-16 rounded-full object-cover border border-slate-200 bg-slate-50 shrink-0"
            />
            <div className="space-y-1.5">
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-800 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                Trocar logo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </label>
              <p className="text-[11px] text-slate-400">
                A logo padrão da B.M.O. já vem configurada.
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              Nome da Empresa
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base text-slate-900 focus:border-[#1E293B] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">CNPJ</label>
            <input
              type="text"
              required
              value={form.cnpj}
              onChange={(e) => setForm((p) => ({ ...p, cnpj: e.target.value }))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base text-slate-900 focus:border-[#1E293B] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              Telefone / WhatsApp
            </label>
            <input
              type="text"
              required
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base text-slate-900 focus:border-[#1E293B] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              Cidade padrão para recibos (opcional)
            </label>
            <input
              type="text"
              value={form.city ?? ''}
              onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
              placeholder="Ex: São Paulo - SP"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base text-slate-900 focus:border-[#1E293B] focus:outline-none"
            />
          </div>

          {/* Assinatura Digital */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-700">Assinatura Digital</div>
              <div className="text-[11px] text-slate-500">
                {company.signatureUrl
                  ? 'Assinatura salva para recibos'
                  : 'Nenhuma assinatura cadastrada'}
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenSignaturePad}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-300 text-xs font-bold text-slate-800 hover:bg-slate-100 shrink-0"
            >
              <PenTool className="w-3.5 h-3.5" />
              {company.signatureUrl ? 'Editar' : 'Assinar'}
            </button>
          </div>

          <div className="pt-2 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 px-2 py-2"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restaurar padrão
            </button>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#1E293B] text-white text-sm font-bold hover:bg-slate-800"
            >
              Salvar dados
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
