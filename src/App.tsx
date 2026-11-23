import { useEffect, useRef, useState } from 'react';
import {
  Download,
  FilePlus2,
  History,
  Settings,
  Printer,
  Share2,
  Eye,
  PencilLine,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import type { BudgetData, CompanyInfo } from './types/budget';
import { createEmptyBudget, generateId } from './constants/defaults';
import {
  deleteBudgetFromHistory,
  loadCompanyInfo,
  loadDraft,
  loadHistory,
  saveBudgetToHistory,
  saveCompanyInfo,
  saveDraft,
} from './utils/storage';
import { downloadBudgetPdf, shareBudgetOnWhatsApp } from './utils/pdf';
import { todayISO } from './utils/format';
import { BudgetForm } from './components/BudgetForm';
import { LayoutSelector } from './components/LayoutSelector';
import { BudgetPreview } from './components/templates/BudgetPreview';
import { BudgetDocument } from './components/templates/BudgetDocument';
import { CompanySettingsModal } from './components/CompanySettingsModal';
import { HistoryModal } from './components/HistoryModal';

type MobileTab = 'edit' | 'preview';

export default function App() {
  const [budget, setBudget] = useState<BudgetData>(() => loadDraft() ?? createEmptyBudget());
  const [company, setCompany] = useState<CompanyInfo>(() => loadCompanyInfo());
  const [history, setHistory] = useState<BudgetData[]>(() => loadHistory());

  const [mobileTab, setMobileTab] = useState<MobileTab>('edit');
  const [showSettings, setShowSettings] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [busyAction, setBusyAction] = useState<'pdf' | 'whatsapp' | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const exportRef = useRef<HTMLDivElement>(null);

  // Salva rascunho automaticamente
  useEffect(() => {
    saveDraft(budget);
  }, [budget]);

  const showToastMessage = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((current) => (current === msg ? null : current));
    }, 3800);
  };

  const handleSaveCompany = (info: CompanyInfo) => {
    setCompany(info);
    saveCompanyInfo(info);
    showToastMessage('Dados da empresa atualizados!');
  };

  const handleNewBudget = () => {
    const hasContent =
      budget.title.trim() !== '' ||
      budget.items.some((i) => i.description.trim() !== '' || i.price !== null) ||
      budget.manualTotal !== null;

    if (hasContent) {
      const confirmed = window.confirm(
        'Deseja iniciar um novo orçamento em branco? O atual ficará salvo se você já tiver baixado ou compartilhado.'
      );
      if (!confirmed) return;
    }

    const fresh = createEmptyBudget();
    fresh.layout = budget.layout; // Mantém o layout preferido
    setBudget(fresh);
    setMobileTab('edit');
    showToastMessage('Novo orçamento iniciado.');
  };

  const persistCurrentToHistory = () => {
    const updated = saveBudgetToHistory(budget);
    setHistory(updated);
  };

  const handleDownloadPdf = async () => {
    if (!exportRef.current || busyAction) return;
    setBusyAction('pdf');
    try {
      persistCurrentToHistory();
      await downloadBudgetPdf(exportRef.current, budget);
      showToastMessage('PDF baixado com sucesso!');
    } catch (err) {
      console.error(err);
      showToastMessage('Não foi possível gerar o PDF. Tente novamente.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleShareWhatsApp = async () => {
    if (!exportRef.current || busyAction) return;
    setBusyAction('whatsapp');
    try {
      persistCurrentToHistory();
      const result = await shareBudgetOnWhatsApp(exportRef.current, budget, company);
      if (result === 'shared-file') {
        showToastMessage('Orçamento compartilhado!');
      } else if (result === 'fallback-whatsapp') {
        showToastMessage('PDF baixado! Agora anexe o arquivo na conversa do WhatsApp.');
      }
    } catch (err) {
      console.error(err);
      showToastMessage('Erro ao compartilhar. Tente baixar o PDF.');
    } finally {
      setBusyAction(null);
    }
  };

  const handlePrint = () => {
    persistCurrentToHistory();
    window.print();
  };

  const handleOpenFromHistory = (item: BudgetData) => {
    setBudget(item);
    setMobileTab('edit');
    showToastMessage('Orçamento carregado.');
  };

  const handleDuplicateFromHistory = (item: BudgetData) => {
    setBudget({
      ...item,
      id: generateId(),
      date: todayISO(),
      updatedAt: new Date().toISOString(),
    });
    setMobileTab('edit');
    showToastMessage('Cópia criada! Agora é só ajustar e gerar o PDF.');
  };

  const handleDeleteFromHistory = (id: string) => {
    setHistory(deleteBudgetFromHistory(id));
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 pb-24 lg:pb-10">
      {/* Cabeçalho Mobile-First */}
      <header className="no-print sticky top-0 z-30 bg-[#1E293B] text-white border-b-2 border-[#FACC15] shadow-sm">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 h-15 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={company.logoUrl}
              alt={company.name}
              className="w-9 h-9 rounded-full object-cover bg-white p-0.5 shrink-0"
            />
            <div className="min-w-0">
              <div className="text-sm font-extrabold leading-tight truncate">
                {company.name}
              </div>
              <div className="text-[11px] text-[#FACC15] font-semibold leading-tight">
                Gerador de Orçamentos
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={handleNewBudget}
              title="Novo orçamento"
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white transition-colors"
            >
              <FilePlus2 className="w-4 h-4" />
              <span className="hidden sm:inline">Novo</span>
            </button>
            <button
              type="button"
              onClick={() => setShowHistory(true)}
              title="Histórico de orçamentos"
              className="relative inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white transition-colors"
            >
              <History className="w-4 h-4" />
              <span className="hidden sm:inline">Histórico</span>
              {history.length > 0 && (
                <span className="text-[10px] font-extrabold bg-[#FACC15] text-slate-900 px-1.5 rounded-full">
                  {history.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setShowSettings(true)}
              title="Dados da empresa"
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white transition-colors"
            >
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">Empresa</span>
            </button>
          </div>
        </div>

        {/* Abas Mobile: Preencher / Ver PDF */}
        <div className="lg:hidden bg-slate-900/90 px-3.5 py-2">
          <div className="grid grid-cols-2 gap-2 bg-slate-800 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setMobileTab('edit')}
              className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                mobileTab === 'edit'
                  ? 'bg-[#FACC15] text-slate-900 shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <PencilLine className="w-4 h-4" />
              1. Preencher
            </button>
            <button
              type="button"
              onClick={() => setMobileTab('preview')}
              className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                mobileTab === 'preview'
                  ? 'bg-[#FACC15] text-slate-900 shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Eye className="w-4 h-4" />
              2. Ver PDF / Modelo
            </button>
          </div>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="no-print max-w-7xl mx-auto px-3.5 sm:px-6 pt-4 lg:pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Coluna do Formulário */}
          <div
            className={`lg:col-span-5 space-y-4 ${
              mobileTab === 'edit' ? 'block' : 'hidden lg:block'
            }`}
          >
            <BudgetForm budget={budget} onChange={setBudget} />

            {/* Atalho mobile no final do formulário para ir ver o PDF */}
            <div className="lg:hidden pt-1">
              <button
                type="button"
                onClick={() => {
                  setMobileTab('preview');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="w-full py-3.5 rounded-xl bg-slate-800 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-xs active:scale-[0.99]"
              >
                <Eye className="w-4 h-4 text-[#FACC15]" />
                Visualizar orçamento e escolher modelo
              </button>
            </div>
          </div>

          {/* Coluna de Modelos + Prévia A4 */}
          <div
            className={`lg:col-span-7 space-y-4 lg:sticky lg:top-20 ${
              mobileTab === 'preview' ? 'block' : 'hidden lg:block'
            }`}
          >
            {/* Barra de ações Desktop */}
            <div className="hidden lg:flex items-center justify-between gap-3 bg-white rounded-2xl border border-slate-200 p-3.5 shadow-xs">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 pl-1">
                Prévia do Documento (A4)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors"
                >
                  <Printer className="w-4 h-4" />
                  Imprimir
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={busyAction !== null}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1E293B] text-white text-xs font-bold hover:bg-slate-800 disabled:opacity-60 transition-colors"
                >
                  {busyAction === 'pdf' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4" />
                  )}
                  Baixar PDF
                </button>
                <button
                  type="button"
                  onClick={handleShareWhatsApp}
                  disabled={busyAction !== null}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 disabled:opacity-60 transition-colors"
                >
                  {busyAction === 'whatsapp' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Share2 className="w-4 h-4" />
                  )}
                  Enviar no WhatsApp
                </button>
              </div>
            </div>

            {/* Seletor de 4 modelos */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
              <LayoutSelector
                value={budget.layout}
                onChange={(layout) => setBudget((prev) => ({ ...prev, layout }))}
              />
            </div>

            {/* Prévia escalada */}
            <BudgetPreview budget={budget} company={company} />
          </div>
        </div>
      </main>

      {/* Barra Fixa Inferior no Celular (polegar-friendly) */}
      <div className="no-print lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-3.5 py-2.5 shadow-[0_-4px_16px_rgba(0,0,0,0.06)]">
        <div className="grid grid-cols-2 gap-2.5 max-w-lg mx-auto">
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={busyAction !== null}
            className="py-3.5 px-4 rounded-xl bg-[#1E293B] text-white font-bold text-sm flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-60"
          >
            {busyAction === 'pdf' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            Baixar PDF
          </button>

          <button
            type="button"
            onClick={handleShareWhatsApp}
            disabled={busyAction !== null}
            className="py-3.5 px-4 rounded-xl bg-emerald-600 text-white font-bold text-sm flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-60"
          >
            {busyAction === 'whatsapp' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Share2 className="w-4 h-4" />
            )}
            WhatsApp
          </button>
        </div>
      </div>

      {/* Folha A4 real fora da tela usada para gerar o PDF nítido e para impressão */}
      <div
        aria-hidden="true"
        className="print-only-sheet fixed -left-[9999px] top-0 w-[794px] bg-white pointer-events-none"
      >
        <div ref={exportRef} className="w-[794px] bg-white">
          <BudgetDocument budget={budget} company={company} />
        </div>
      </div>

      {/* Modais */}
      {showSettings && (
        <CompanySettingsModal
          company={company}
          onSave={handleSaveCompany}
          onClose={() => setShowSettings(false)}
        />
      )}

      {showHistory && (
        <HistoryModal
          items={history}
          onOpen={handleOpenFromHistory}
          onDuplicate={handleDuplicateFromHistory}
          onDelete={handleDeleteFromHistory}
          onClose={() => setShowHistory(false)}
        />
      )}

      {/* Toast */}
      {toast && (
        <div className="no-print fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 text-xs font-semibold max-w-[90vw]">
          <CheckCircle2 className="w-4 h-4 text-[#FACC15] shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
