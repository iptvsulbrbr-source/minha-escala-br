
import React, { useState, useEffect } from 'react';
import { X, DollarSign, Wallet, Palmtree, Gift, Utensils, Percent, PlusCircle, Lock } from 'lucide-react';
import { FinancialType } from '../types';
import { FinancialEntryModal } from './FinancialEntryModal';
import { isProVersion } from '../services/storage';

interface FinancialMenuModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FinancialMenuModal: React.FC<FinancialMenuModalProps> = ({ isOpen, onClose }) => {
  const [selectedType, setSelectedType] = useState<FinancialType | null>(null);
  const [isPro, setIsPro] = useState(false);

  useEffect(() => {
    if (isOpen) {
        setIsPro(isProVersion());
    }
  }, [isOpen]);

  if (!isOpen && !selectedType) return null;

  const handleSelect = (type: FinancialType) => {
    if (!isPro && type !== 'Salary') return; // Restriction Logic
    setSelectedType(type);
  };

  const closeEntryModal = () => {
    setSelectedType(null);
    onClose();
  };

  if (selectedType) {
      return (
          <FinancialEntryModal 
            isOpen={true} 
            type={selectedType} 
            onClose={closeEntryModal} 
          />
      );
  }

  const options = [
    { type: 'Salary', label: 'Salário Mensal', icon: <DollarSign size={24} />, desc: 'Renda Fixa', isFree: true },
    { type: 'Advance', label: 'Vale / Adiantamento', icon: <Wallet size={24} />, desc: 'Desconta do Salário', isFree: false },
    { type: 'Vacation', label: 'Férias', icon: <Palmtree size={24} />, desc: 'Substitui Salário', isFree: false },
    { type: '13th', label: '13º Salário', icon: <Gift size={24} />, desc: 'Extra Anual', isFree: false },
    { type: 'Allowance', label: 'Auxílios', icon: <Utensils size={24} />, desc: 'Alimentação, etc.', isFree: false },
    { type: 'PIS', label: 'PIS / Abono', icon: <Percent size={24} />, desc: 'Benefício Anual', isFree: false },
    { type: 'Other', label: 'Outros', icon: <PlusCircle size={24} />, desc: 'Extras ou Descontos', isFree: false },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 w-full max-w-sm rounded-2xl border border-slate-700 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
           <h2 className="text-lg font-bold text-white">Novo Lançamento</h2>
           <button onClick={onClose} className="p-1 text-slate-400 hover:text-white rounded-full">
            <X size={20} />
          </button>
        </div>

        <div className="p-4 grid grid-cols-1 gap-3 max-h-[70vh] overflow-y-auto">
            {options.map((opt) => {
                const isLocked = !isPro && !opt.isFree;
                return (
                    <button
                        key={opt.type}
                        onClick={() => handleSelect(opt.type as FinancialType)}
                        className={`flex items-center gap-4 p-4 rounded-xl border transition-all text-left group relative ${isLocked ? 'bg-slate-900 border-slate-800 opacity-60 cursor-not-allowed' : 'bg-slate-800 hover:bg-slate-700 border-slate-700'}`}
                    >
                        <div className={`p-3 rounded-lg ${isLocked ? 'bg-slate-800 text-slate-600' : 'bg-cyan-500/20 text-cyan-500 group-hover:text-cyan-400'}`}>
                            {opt.icon}
                        </div>
                        <div>
                            <h3 className="font-bold text-white">{opt.label}</h3>
                            <p className="text-xs text-slate-400">{opt.desc}</p>
                        </div>
                        {isLocked && (
                            <div className="absolute top-4 right-4 text-amber-500">
                                <Lock size={16} />
                            </div>
                        )}
                    </button>
                );
            })}
        </div>
        
        {!isPro && (
            <div className="p-4 bg-amber-500/5 text-center border-t border-slate-800">
                <p className="text-xs text-amber-500 flex items-center justify-center gap-1">
                    <Lock size={12} /> Recursos avançados disponíveis na versão PRO.
                </p>
            </div>
        )}
      </div>
    </div>
  );
};
