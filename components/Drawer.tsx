
import React from 'react';
import { UserProfile } from '../types';
import { 
  CalendarDays, 
  MapPin, 
  Database, 
  PieChart, 
  Settings, 
  X,
  User,
  Stethoscope,
  Palmtree,
  Wallet,
  Crown,
  ShieldCheck
} from 'lucide-react';
import { FinancialMenuModal } from './FinancialMenuModal';
import { Logo } from './Logo';

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  onAddSickNote: () => void;
  onAddVacation: () => void;
  onOpenLocation: () => void;
  onOpenSettings: () => void;
  onOpenBackup: () => void;
  onOpenSummary: () => void;
  onResetShift: () => void;
  onOpenLicense: () => void;
  onOpenAdmin: () => void;
}

export const Drawer: React.FC<DrawerProps> = ({ 
    isOpen, 
    onClose, 
    user, 
    onAddSickNote, 
    onAddVacation, 
    onOpenLocation, 
    onOpenSettings, 
    onOpenBackup,
    onOpenSummary,
    onResetShift,
    onOpenLicense,
    onOpenAdmin
}) => {
  const [isFinancialMenuOpen, setIsFinancialMenuOpen] = React.useState(false);

  const menuItems = [
    { icon: <CalendarDays size={20} />, label: 'Calendário', action: onClose, delay: '100ms' },
    { 
      icon: <Stethoscope size={20} />, 
      label: 'Registrar Atestado', 
      action: () => { onAddSickNote(); onClose(); },
      highlight: 'red',
      delay: '150ms'
    },
    { 
      icon: <Palmtree size={20} />, 
      label: 'Agendar Férias', 
      action: () => { onAddVacation(); onClose(); },
      highlight: 'amber',
      delay: '200ms'
    },
    { 
        icon: <MapPin size={20} />, 
        label: 'Locais & Feriados', 
        action: () => { onOpenLocation(); onClose(); },
        highlight: 'emerald',
        delay: '250ms'
    },
    { 
        icon: <Wallet size={20} />, 
        label: 'Benefícios/Financeiro', 
        action: () => { setIsFinancialMenuOpen(true); }, 
        highlight: 'cyan',
        delay: '300ms'
    },
    { 
      icon: <PieChart size={20} />, 
      label: 'Resumo / Relatório', 
      action: () => { onOpenSummary(); onClose(); },
      highlight: 'purple',
      delay: '350ms'
    },
    { 
      icon: <Settings size={20} />, 
      label: 'Configurações', 
      action: () => { onOpenSettings(); onClose(); },
      highlight: 'blue',
      delay: '400ms'
    },
    { 
      icon: <Crown size={20} />, 
      label: 'Licença PRO', 
      action: () => { onOpenLicense(); onClose(); },
      highlight: 'gold',
      delay: '450ms'
    },
    { 
      icon: <Database size={20} />, 
      label: 'Backup & Restore', 
      action: () => { onOpenBackup(); onClose(); },
      highlight: 'indigo',
      delay: '500ms'
    },
  ];

  // Conditional Admin Menu
  if (user.isAdmin) {
      menuItems.push({
          icon: <ShieldCheck size={20} />,
          label: 'Administrador',
          action: () => { onOpenAdmin(); onClose(); },
          highlight: 'admin',
          delay: '550ms'
      });
  }

  return (
    <>
      {/* Overlay */}
      <div 
        className={`fixed inset-0 bg-black/60 backdrop-blur-md z-40 transition-all duration-500 ease-in-out ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      {/* Panel */}
      <div 
        className={`fixed top-0 left-0 h-full w-[300px] bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 z-50 transform transition-transform duration-500 cubic-bezier(0.16, 1, 0.3, 1) shadow-2xl flex flex-col ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-start bg-slate-50 dark:bg-slate-800/50 relative overflow-hidden shrink-0">
          {/* Decorative Background Blob */}
          <div className="absolute -top-10 -left-10 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex items-center gap-4">
             <Logo size="sm" />
             <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-tight">{user.name}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">Minha Escala</p>
                {user.isAdmin && <span className="text-[10px] text-red-500 font-bold bg-red-100 dark:bg-red-900/30 px-1 rounded">ADM</span>}
             </div>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors relative z-10 p-1"
          >
            <X size={24} />
          </button>
        </div>

        {/* Menu Items */}
        <nav className="p-4 space-y-2 overflow-y-auto flex-1 hide-scrollbar">
          {menuItems.map((item, index) => {
             let itemClass = "w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 active:scale-95 text-left transform ";
             
             // Dynamic Entrance Animation
             const animateClass = isOpen ? `translate-x-0 opacity-100` : `-translate-x-4 opacity-0`;
             const style = { transitionDelay: item.delay };

             if (item.highlight === 'red') {
                 itemClass += "bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-500/20 hover:text-red-700 dark:hover:text-red-300 border border-red-500/20";
             } else if (item.highlight === 'amber') {
                 itemClass += "bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20 hover:text-amber-700 dark:hover:text-amber-300 border border-amber-500/20";
             } else if (item.highlight === 'emerald') {
                 itemClass += "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 hover:text-emerald-700 dark:hover:text-emerald-300 border border-emerald-500/20";
             } else if (item.highlight === 'cyan') {
                 itemClass += "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 hover:bg-cyan-500/20 hover:text-cyan-700 dark:hover:text-cyan-300 border border-cyan-500/20";
             } else if (item.highlight === 'blue') {
                 itemClass += "bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500/20 hover:text-blue-700 dark:hover:text-blue-300 border border-blue-500/20";
             } else if (item.highlight === 'indigo') {
                 itemClass += "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/20 hover:text-indigo-700 dark:hover:text-indigo-300 border border-indigo-500/20";
             } else if (item.highlight === 'purple') {
                 itemClass += "bg-purple-500/10 text-purple-600 dark:text-purple-400 hover:bg-purple-500/20 hover:text-purple-700 dark:hover:text-purple-300 border border-purple-500/20";
             } else if (item.highlight === 'gold') {
                 itemClass += "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 hover:bg-yellow-500/20 border border-yellow-500/20";
             } else if (item.highlight === 'admin') {
                 itemClass += "bg-red-900/20 text-red-500 dark:text-red-400 hover:bg-red-900/40 border border-red-500/30 font-bold";
             } else {
                 itemClass += "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/50";
             }

             return (
              <button
                key={index}
                className={`${itemClass} ${animateClass}`}
                style={style}
                onClick={item.action}
              >
                <span className={`transform transition-transform duration-300 group-hover:scale-110 ${item.highlight === 'gold' ? 'text-yellow-500' : item.highlight === 'red' ? 'text-red-500' : item.highlight === 'amber' ? 'text-amber-500' : item.highlight === 'emerald' ? 'text-emerald-500' : item.highlight === 'cyan' ? 'text-cyan-500' : item.highlight === 'blue' ? 'text-blue-500' : item.highlight === 'indigo' ? 'text-indigo-500' : item.highlight === 'purple' ? 'text-purple-500' : item.highlight === 'admin' ? 'text-red-500' : 'text-blue-500'}`}>{item.icon}</span>
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Footer Signature */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 shrink-0 bg-slate-50 dark:bg-slate-900/50">
            <p className="text-[10px] uppercase tracking-widest text-slate-400 dark:text-slate-500 font-semibold text-center">
                By: Maicon Coutinho
            </p>
        </div>
      </div>

      <FinancialMenuModal 
        isOpen={isFinancialMenuOpen} 
        onClose={() => { setIsFinancialMenuOpen(false); onClose(); }} 
      />
    </>
  );
};
