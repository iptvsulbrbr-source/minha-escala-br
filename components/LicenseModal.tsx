
import React, { useState, useEffect } from 'react';
import { Button } from './Button';
import { Input } from './Input';
import { X, Crown, Key, CheckCircle2, Lock, Smartphone } from 'lucide-react';
import { isProVersion, activateLicense } from '../services/storage';

interface LicenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const LicenseModal: React.FC<LicenseModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [key, setKey] = useState('');
  const [isPro, setIsPro] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
        setIsPro(isProVersion());
        setKey('');
        setError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleActivate = (e: React.FormEvent) => {
    e.preventDefault();
    if (activateLicense(key)) {
        setIsPro(true);
        setError('');
        if (onSuccess) onSuccess();
    } else {
        setError('Chave inválida. Verifique e tente novamente.');
    }
  };

  const handleBuy = () => {
      const message = encodeURIComponent("Olá, gostaria de adquirir a licença vitalícia do produto Minha Escala.");
      window.open(`https://wa.me/5541988198235?text=${message}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 w-full max-w-md rounded-2xl border border-slate-700 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 p-6 border-b border-amber-500/20 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
                <Crown size={120} className="text-amber-500" />
            </div>
            <div className="relative z-10 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-amber-500 rounded-xl text-slate-900 shadow-lg shadow-amber-500/20">
                        <Crown size={28} fill="currentColor" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-white">Licença Vitalícia</h2>
                        <p className="text-sm text-amber-200/80">Desbloqueie todo o poder</p>
                    </div>
                </div>
                <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800/50">
                    <X size={20} />
                </button>
            </div>
        </div>

        <div className="p-6 space-y-6">
            
            {isPro ? (
                <div className="text-center space-y-4 py-8 animate-in fade-in">
                     <CheckCircle2 size={80} className="text-emerald-500 mx-auto" />
                     <div>
                        <h3 className="text-2xl font-bold text-white">Versão PRO Ativa!</h3>
                        <p className="text-slate-400">Você tem acesso vitalício a todos os recursos.</p>
                     </div>
                     <Button onClick={onClose} className="bg-emerald-600 hover:bg-emerald-500 w-full">
                         Voltar ao App
                     </Button>
                </div>
            ) : (
                <>
                    {/* Status Card */}
                    <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 flex items-center justify-between">
                        <div>
                            <p className="text-xs text-slate-400 uppercase font-bold">Status Atual</p>
                            <p className="text-lg font-bold text-slate-300">Versão Gratuita (Free)</p>
                        </div>
                        <Lock size={24} className="text-slate-500" />
                    </div>

                    {/* Features List */}
                    <div className="space-y-3">
                         <h4 className="text-sm font-semibold text-white">Benefícios do PRO:</h4>
                         <ul className="space-y-2 text-sm text-slate-300">
                             <li className="flex gap-2"><CheckCircle2 size={16} className="text-emerald-500 shrink-0" /> Backup Completo (Exportar/Importar)</li>
                             <li className="flex gap-2"><CheckCircle2 size={16} className="text-emerald-500 shrink-0" /> Personalização de Cores e Temas</li>
                             <li className="flex gap-2"><CheckCircle2 size={16} className="text-emerald-500 shrink-0" /> Gestão Financeira Completa</li>
                             <li className="flex gap-2"><CheckCircle2 size={16} className="text-emerald-500 shrink-0" /> Relatórios Anuais e Personalizados</li>
                         </ul>
                    </div>

                    <div className="h-px bg-slate-700" />

                    {/* Buy Section */}
                    <div className="space-y-4">
                        <div className="flex items-end justify-between">
                             <div>
                                 <p className="text-sm text-slate-400">Valor Único</p>
                                 <p className="text-3xl font-bold text-white">R$ 9,90</p>
                             </div>
                             <Button onClick={handleBuy} className="bg-green-600 hover:bg-green-500 shadow-green-900/20 flex items-center gap-2">
                                 <Smartphone size={18} />
                                 Comprar no WhatsApp
                             </Button>
                        </div>
                    </div>

                    <div className="h-px bg-slate-700" />

                    {/* Activation Form */}
                    <form onSubmit={handleActivate} className="space-y-3 pt-2">
                        <p className="text-sm font-medium text-slate-300">Já tem uma chave?</p>
                        <div className="flex gap-2">
                             <div className="flex-1 relative">
                                <Key size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                                <input 
                                    type="text"
                                    value={key}
                                    onChange={(e) => setKey(e.target.value)}
                                    placeholder="Insira sua chave aqui"
                                    className="w-full bg-slate-950 border border-slate-700 rounded-xl py-3 pl-9 pr-4 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors uppercase"
                                />
                             </div>
                             <Button type="submit" disabled={!key} className="bg-amber-600 hover:bg-amber-500 text-white">
                                 Ativar
                             </Button>
                        </div>
                        {error && <p className="text-xs text-red-400 font-medium animate-pulse">{error}</p>}
                    </form>
                </>
            )}

        </div>
      </div>
    </div>
  );
};
