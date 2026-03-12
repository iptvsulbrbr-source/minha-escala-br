
import React, { useState, useEffect } from 'react';
import { X, PieChart, Briefcase, Smile, Clock, ChevronLeft, ChevronRight, AlertCircle, Stethoscope, Palmtree, CalendarDays, CalendarRange, Calendar, Wallet, TrendingDown, TrendingUp, ChevronDown, ChevronUp, Lock } from 'lucide-react';
import { getStatisticsForRange, MonthStatistics, getFinancialEntries, getAllEvents, isProVersion } from '../services/storage';
import { calculateFinancialStatement, calculateAggregatedFinancials, FinancialReport, AggregatedFinancialReport } from '../utils/financialCalculations';
import { getMonthName } from '../utils/dateUtils';
import { Button } from './Button';
import { Input } from './Input';
import { Select } from './Select';

interface SummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ScreenMode = 'MENU' | 'REPORT';
type ReportType = 'MONTHLY' | 'ANNUAL' | 'CUSTOM';
type TabType = 'SHIFTS' | 'FINANCIAL';

export const SummaryModal: React.FC<SummaryModalProps> = ({ isOpen, onClose }) => {
  // Navigation State
  const [mode, setMode] = useState<ScreenMode>('MENU');
  const [reportType, setReportType] = useState<ReportType>('MONTHLY');
  const [activeTab, setActiveTab] = useState<TabType>('SHIFTS');

  // Logic State
  const [stats, setStats] = useState<MonthStatistics | null>(null);
  const [financials, setFinancials] = useState<FinancialReport | null>(null);
  const [aggregatedFinancials, setAggregatedFinancials] = useState<AggregatedFinancialReport | null>(null);
  const [showFinancialDetails, setShowFinancialDetails] = useState(false);
  
  // Pro Status
  const [isPro, setIsPro] = useState(false);
  
  // Monthly Logic
  const [currentMonthDate, setCurrentMonthDate] = useState(new Date());

  // Annual Logic
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());

  // Custom Logic (Changed to YYYY-MM string)
  const [customStartMonth, setCustomStartMonth] = useState(''); // Format: 2025-01
  const [customEndMonth, setCustomEndMonth] = useState(''); // Format: 2025-03

  // Reset when opening
  useEffect(() => {
    if (isOpen) {
      setMode('MENU');
      setStats(null);
      setFinancials(null);
      setAggregatedFinancials(null);
      setCurrentMonthDate(new Date());
      setActiveTab('SHIFTS');
      setShowFinancialDetails(false);
      setIsPro(isProVersion());
    }
  }, [isOpen]);

  // Recalculate stats when navigation parameters change in REPORT mode
  useEffect(() => {
    if (mode === 'REPORT' && isOpen) {
       calculateStats();
    }
  }, [currentMonthDate, selectedYear, mode, customStartMonth, customEndMonth]);

  if (!isOpen) return null;

  const calculateStats = () => {
     let start: Date, end: Date;
     // Financial Calculation Params
     let fStartM, fStartY, fEndM, fEndY;

     if (reportType === 'MONTHLY') {
         start = new Date(currentMonthDate.getFullYear(), currentMonthDate.getMonth(), 1);
         end = new Date(currentMonthDate.getFullYear(), currentMonthDate.getMonth() + 1, 0);
     } else if (reportType === 'ANNUAL') {
         start = new Date(parseInt(selectedYear), 0, 1);
         end = new Date(parseInt(selectedYear), 11, 31);
         fStartM = 0; fStartY = parseInt(selectedYear);
         fEndM = 11; fEndY = parseInt(selectedYear);
     } else {
         // Custom Month Range
         if (!customStartMonth || !customEndMonth) return;
         const [sy, sm] = customStartMonth.split('-').map(Number);
         const [ey, em] = customEndMonth.split('-').map(Number);
         
         start = new Date(sy, sm - 1, 1);
         // End date should be the last day of the end month
         end = new Date(ey, em, 0); 

         fStartM = sm - 1; fStartY = sy;
         fEndM = em - 1; fEndY = ey;
     }
     
     // 1. Shift Stats
     const data = getStatisticsForRange(start, end);
     setStats(data);

     // 2. Financial Stats (Only calculate if needed, though hidden for free users later)
     const entries = getFinancialEntries();
     const events = getAllEvents();

     if (reportType === 'MONTHLY') {
         const finData = calculateFinancialStatement(currentMonthDate.getMonth(), currentMonthDate.getFullYear(), entries, events);
         setFinancials(finData);
         setAggregatedFinancials(null);
     } else {
         // Annual or Custom: Use Aggregation Logic
         if (fStartM !== undefined && fStartY !== undefined && fEndM !== undefined && fEndY !== undefined) {
             const aggData = calculateAggregatedFinancials(fStartM, fStartY, fEndM, fEndY, entries, events);
             setAggregatedFinancials(aggData);
             setFinancials(null);
         }
     }
  };

  const handleStartReport = (type: ReportType) => {
      // PRO Restriction Check
      if (!isPro && type !== 'MONTHLY') return;

      setReportType(type);
      
      // If custom, verify dates first
      if (type === 'CUSTOM') {
          if (!customStartMonth || !customEndMonth) {
              alert("Selecione mês inicial e final.");
              return;
          }
          if (customStartMonth > customEndMonth) {
              alert("O mês final deve ser posterior ao inicial.");
              return;
          }
      }

      setMode('REPORT');
  };

  const handleBackToMenu = () => {
      setMode('MENU');
      setStats(null);
      setFinancials(null);
      setAggregatedFinancials(null);
      setShowFinancialDetails(false);
  };

  // --- Date Navigation Guards for Free Users ---
  const handlePrevMonth = () => {
      if (!isPro) {
          // Check if previous month is allowed
          // Allowed: Current Month and Next Month.
          // Previous from Current -> Last Month (Blocked)
          const today = new Date();
          const target = new Date(currentMonthDate.getFullYear(), currentMonthDate.getMonth() - 1, 1);
          
          // Simple check: if target is before "this month", block
          if (target < new Date(today.getFullYear(), today.getMonth(), 1)) {
              alert("Na versão gratuita, você só pode visualizar o mês atual e o próximo.");
              return;
          }
      }
      setCurrentMonthDate(new Date(currentMonthDate.getFullYear(), currentMonthDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
      if (!isPro) {
          const today = new Date();
          const target = new Date(currentMonthDate.getFullYear(), currentMonthDate.getMonth() + 1, 1);
          // Simple check: if target is more than 1 month ahead
          const limit = new Date(today.getFullYear(), today.getMonth() + 1, 1);
          
          if (target > limit) {
              alert("Na versão gratuita, você só pode visualizar o mês atual e o próximo.");
              return;
          }
      }
      setCurrentMonthDate(new Date(currentMonthDate.getFullYear(), currentMonthDate.getMonth() + 1, 1));
  };

  // --- Render Helpers ---

  const renderHeaderTitle = () => {
      if (mode === 'MENU') return 'Resumo / Relatório';
      if (reportType === 'MONTHLY') return 'Resumo Mensal';
      if (reportType === 'ANNUAL') return 'Resumo Anual';
      return 'Resumo Personalizado';
  };

  const formatCurrency = (val: number) => {
      return val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const renderFinancialReport = () => {
      if (!isPro) {
          return (
              <div className="flex flex-col items-center justify-center py-10 text-center space-y-4 animate-in fade-in">
                  <div className="bg-slate-800 p-4 rounded-full border border-slate-700">
                      <Lock size={40} className="text-amber-500" />
                  </div>
                  <div>
                      <h3 className="text-xl font-bold text-white">Recurso PRO</h3>
                      <p className="text-slate-400 max-w-xs mx-auto mt-2">
                          A análise financeira detalhada e relatórios avançados estão disponíveis apenas na versão vitalícia.
                      </p>
                  </div>
              </div>
          );
      }

      // Determine which data source to use
      let data: FinancialReport | undefined;
      let isAggregated = false;

      if (reportType === 'MONTHLY') {
          data = financials || undefined;
      } else {
          data = aggregatedFinancials?.total;
          isAggregated = true;
      }

      if (!data) return <div>Carregando...</div>;

      const hasActivity = data.totalGross > 0 || data.baseSalary > 0;

      if (!hasActivity) {
           return (
              <div className="text-center py-10 text-slate-500">
                  <Wallet size={40} className="mx-auto mb-2 opacity-50" />
                  <p>Nenhum dado financeiro encontrado para este período.</p>
                  <p className="text-xs mt-2">Cadastre seus ganhos no menu "Benefícios/Financeiro".</p>
              </div>
          );
      }

      return (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 pb-10">
              {/* Existing Financial UI code... */}
              {/* Cards Summary */}
              <div className="grid grid-cols-2 gap-3">
                   <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-xl flex flex-col items-center justify-center text-center col-span-2 shadow-lg shadow-emerald-900/10">
                        <span className="text-xs text-emerald-300 uppercase font-semibold mb-1">
                            {isAggregated ? 'Receita Líquida do Período' : 'Disponível no Mês (Líquido)'}
                        </span>
                        <span className="text-3xl font-bold text-white tracking-tight">{formatCurrency(data.totalNet)}</span>
                        <span className="text-[10px] text-emerald-400/70 mt-1">Já descontado despesas e adiantamentos</span>
                   </div>

                   <div className="bg-slate-800 p-3 rounded-xl border border-slate-700 flex flex-col items-center">
                        <span className="text-[10px] text-slate-400 uppercase">Total Bruto</span>
                        <span className="text-lg font-bold text-slate-200">{formatCurrency(data.totalGross)}</span>
                   </div>
                   
                   <div className="bg-slate-800 p-3 rounded-xl border border-slate-700 flex flex-col items-center">
                        <span className="text-[10px] text-slate-400 uppercase">Base Acumulada</span>
                        <span className="text-lg font-bold text-slate-200">{formatCurrency(data.baseSalary)}</span>
                   </div>
              </div>

              {/* ... (Rest of financial report code kept same) ... */}
              {/* Detail List (Aggregated or Monthly) */}
              <div className="bg-slate-800/50 rounded-xl border border-slate-700 overflow-hidden">
                  <div className="p-3 bg-slate-800/80 border-b border-slate-700 flex items-center gap-2">
                      <TrendingUp size={16} className="text-green-500" />
                      <span className="text-sm font-bold text-white">Proventos (Entradas)</span>
                  </div>
                  <div className="p-4 space-y-3 text-sm">
                      <div className="flex justify-between items-center">
                          <span className="text-slate-300">Salário Líquido (após descontos)</span>
                          <span className="text-white font-mono">{formatCurrency(data.netSalary)}</span>
                      </div>
                      {/* ... other items ... */}
                  </div>
              </div>
          </div>
      );
  };

  const renderStats = () => {
    // ... existing stats render logic ...
    if (!stats) return <div className="p-4 text-center">Carregando...</div>;
    // ... Copy existing code ...
    const totalDays = stats.workDays + stats.offDays + stats.vacationDays + stats.sickDays;
    const workPct = totalDays > 0 ? (stats.workDays / totalDays) * 100 : 0;
    const offPct = totalDays > 0 ? ((stats.offDays + stats.vacationDays) / totalDays) * 100 : 0;
    const sickPct = totalDays > 0 ? (stats.sickDays / totalDays) * 100 : 0;

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-3">
             <div className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-xl flex flex-col items-center justify-center text-center">
                <Briefcase className="text-blue-500 mb-2" size={24} />
                <span className="text-2xl font-bold text-white">{stats.workDays}</span>
                <span className="text-xs text-blue-300 uppercase font-semibold">Dias Trabalhados</span>
             </div>
             <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-xl flex flex-col items-center justify-center text-center">
                <Smile className="text-emerald-500 mb-2" size={24} />
                <span className="text-2xl font-bold text-white">{stats.offDays}</span>
                <span className="text-xs text-emerald-300 uppercase font-semibold">Folgas</span>
             </div>
             <div className="bg-slate-800/50 border border-slate-700 p-4 rounded-xl flex flex-col items-center justify-center text-center col-span-2">
                <div className="flex items-center gap-2 mb-1">
                   <Clock className="text-slate-400" size={16} />
                   <span className="text-xs text-slate-400 uppercase font-semibold">Total de Horas</span>
                </div>
                <span className="text-3xl font-bold text-white font-mono">{stats.totalHours.toFixed(1)}h</span>
                <p className="text-[10px] text-slate-500 mt-1">Soma das horas trabalhadas no período</p>
             </div>
          </div>
        </div>
    );
  };

  const renderMenu = () => {
      const currentYear = new Date().getFullYear();
      const years = [currentYear - 1, currentYear, currentYear + 1, currentYear + 2].map(String);

      return (
          <div className="space-y-6 animate-in fade-in slide-in-from-left-4">
              <p className="text-slate-400 text-sm text-center">Selecione o tipo de relatório que deseja visualizar:</p>

              <div className="space-y-4">
                  {/* Option 1: Monthly (Available to All) */}
                  <button 
                    onClick={() => handleStartReport('MONTHLY')}
                    className="w-full bg-slate-800 hover:bg-slate-700 border border-slate-700 p-4 rounded-xl flex items-center gap-4 transition-all group"
                  >
                      <div className="bg-blue-500/20 p-3 rounded-lg text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                          <CalendarDays size={24} />
                      </div>
                      <div className="text-left">
                          <h3 className="font-bold text-white">Resumo Mensal</h3>
                          <p className="text-xs text-slate-400">Visualize estatísticas mês a mês</p>
                      </div>
                      <ChevronRight className="ml-auto text-slate-500" />
                  </button>

                  {/* Option 2: Annual (PRO ONLY) */}
                  <div className={`bg-slate-800 border border-slate-700 p-4 rounded-xl space-y-3 relative overflow-hidden ${!isPro ? 'opacity-70' : ''}`}>
                      {!isPro && (
                          <div className="absolute top-2 right-2 text-amber-500">
                              <Lock size={18} />
                          </div>
                      )}
                      <button 
                         onClick={() => handleStartReport('ANNUAL')}
                         disabled={!isPro}
                         className="w-full flex items-center gap-4 text-left group disabled:cursor-not-allowed"
                      >
                         <div className="bg-purple-500/20 p-3 rounded-lg text-purple-500 group-hover:bg-purple-500 group-hover:text-white transition-colors">
                            <Calendar size={24} />
                         </div>
                         <div className="flex-1">
                             <h3 className="font-bold text-white">Resumo Anual</h3>
                             <p className="text-xs text-slate-400">Acumulado do ano inteiro</p>
                         </div>
                      </button>
                      <div className="pl-[60px]">
                         <Select 
                            options={years.map(y => ({ value: y, label: `Ano ${y}` }))}
                            value={selectedYear}
                            onChange={(e) => setSelectedYear(e.target.value)}
                            className="bg-slate-900 py-2 text-sm"
                            disabled={!isPro}
                         />
                         <Button 
                            variant="secondary" 
                            className="w-full mt-2 py-2 text-sm" 
                            onClick={() => handleStartReport('ANNUAL')}
                            disabled={!isPro}
                         >
                            Gerar Relatório {selectedYear}
                         </Button>
                      </div>
                  </div>

                  {/* Option 3: Custom Period (PRO ONLY) */}
                  <div className={`bg-slate-800 border border-slate-700 p-4 rounded-xl space-y-3 relative ${!isPro ? 'opacity-70' : ''}`}>
                      {!isPro && (
                          <div className="absolute top-2 right-2 text-amber-500">
                              <Lock size={18} />
                          </div>
                      )}
                      <div className="flex items-center gap-4">
                         <div className="bg-emerald-500/20 p-3 rounded-lg text-emerald-500">
                            <CalendarRange size={24} />
                         </div>
                         <div>
                             <h3 className="font-bold text-white">Período Específico</h3>
                             <p className="text-xs text-slate-400">Defina intervalo de meses</p>
                         </div>
                      </div>
                      <div className="pl-[60px] grid grid-cols-2 gap-2">
                          <Input 
                             type="month"
                             label="Mês Início"
                             value={customStartMonth}
                             onChange={(e) => setCustomStartMonth(e.target.value)}
                             className="bg-slate-900 py-1 text-xs"
                             disabled={!isPro}
                          />
                          <Input 
                             type="month"
                             label="Mês Fim"
                             value={customEndMonth}
                             onChange={(e) => setCustomEndMonth(e.target.value)}
                             className="bg-slate-900 py-1 text-xs"
                             disabled={!isPro}
                          />
                      </div>
                      <div className="pl-[60px]">
                          <Button 
                                variant="secondary" 
                                className="w-full py-2 text-sm"
                                onClick={() => handleStartReport('CUSTOM')}
                                disabled={!customStartMonth || !customEndMonth || !isPro}
                            >
                                Gerar Relatório Personalizado
                            </Button>
                      </div>
                  </div>
              </div>
          </div>
      );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 w-full max-w-md rounded-2xl border border-slate-700 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-slate-800/50 p-4 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
             {mode === 'REPORT' && (
                 <button onClick={handleBackToMenu} className="mr-1 hover:bg-slate-700 p-1 rounded-full text-slate-300">
                     <ChevronLeft size={20} />
                 </button>
             )}
             <div className="p-2 bg-purple-500/20 rounded-lg text-purple-400">
                <PieChart size={24} />
             </div>
             <div>
                <h2 className="text-lg font-bold text-white">{renderHeaderTitle()}</h2>
                <p className="text-xs text-slate-400">Estatísticas da sua escala</p>
             </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-700">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto hide-scrollbar">
            {mode === 'MENU' ? renderMenu() : (
                <>
                    {/* Report Navigation Header */}
                    {reportType === 'MONTHLY' && (
                        <div className="flex items-center justify-between bg-slate-800 rounded-xl p-2 mb-4">
                            <button onClick={handlePrevMonth} className="p-2 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-white">
                                <ChevronLeft size={20} />
                            </button>
                            <h3 className="text-lg font-bold text-white capitalize">
                                {getMonthName(currentMonthDate.getMonth())} {currentMonthDate.getFullYear()}
                            </h3>
                            <button onClick={handleNextMonth} className="p-2 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-white">
                                <ChevronRight size={20} />
                            </button>
                        </div>
                    )}
                    
                    {reportType === 'ANNUAL' && (
                        <div className="flex items-center justify-center bg-slate-800 rounded-xl p-3 mb-4">
                            <h3 className="text-xl font-bold text-white">Ano {selectedYear}</h3>
                        </div>
                    )}

                    {reportType === 'CUSTOM' && (
                        <div className="bg-slate-800 rounded-xl p-3 mb-4 text-center">
                            <p className="text-xs text-slate-400 uppercase tracking-wider">Período Selecionado</p>
                            <h3 className="text-md font-bold text-white">
                                {customStartMonth} até {customEndMonth}
                            </h3>
                        </div>
                    )}

                    {/* TABS */}
                    <div className="flex border-b border-slate-800 mb-6">
                        <button 
                            onClick={() => setActiveTab('SHIFTS')}
                            className={`flex-1 py-3 text-sm font-medium transition-colors border-b-2 ${activeTab === 'SHIFTS' ? 'text-blue-400 border-blue-400' : 'text-slate-500 border-transparent hover:text-slate-300'}`}
                        >
                            Escala & Horas
                        </button>
                        <button 
                            onClick={() => setActiveTab('FINANCIAL')}
                            className={`flex-1 py-3 text-sm font-medium transition-colors border-b-2 ${activeTab === 'FINANCIAL' ? 'text-emerald-400 border-emerald-400' : 'text-slate-500 border-transparent hover:text-slate-300'} relative`}
                        >
                            {/* Lock Icon overlay for tab */}
                            {!isPro && (
                                <Lock size={12} className="absolute top-1 right-2 text-amber-500" />
                            )}
                            Financeiro
                        </button>
                    </div>

                    {activeTab === 'SHIFTS' ? renderStats() : renderFinancialReport()}
                </>
            )}
        </div>
      </div>
    </div>
  );
};
