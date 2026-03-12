
import React, { useState } from 'react';
import { Button } from './Button';
import { X, Key, ShieldCheck, Copy, CheckCircle2, Clock } from 'lucide-react';
import { generateAdminKey } from '../services/security';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminModal: React.FC<AdminModalProps> = ({ isOpen, onClose }) => {
  const [generatedKey, setGeneratedKey] = useState('');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleGenerate = () => {
      const key = generateAdminKey();
      setGeneratedKey(key);
      setCopied(false);
  };

  const handleCopy = () => {
      if (!generatedKey) return;
      navigator.clipboard.writeText(generatedKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 w-full max-w-md rounded-2xl border border-slate-700 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        <div className="bg-red-900/20 p-4 border-b border-red-500/20 flex items-center justify-between">
           <div className="flex items-center gap-3">
               <ShieldCheck size={24} className="text-red-500" />
               <div>
                   <h2 className="text-lg font-bold text-white">Painel do Administrador</h2>
                   <p className="text-xs text-red-300">Gerador de Licenças</p>
               </div>
           </div>
           <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-6">
            
            <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 text-center space-y-2">
                <Clock size={40} className="mx-auto text-amber-500 mb-2" />
                <h3 className="text-white font-bold">Chave Temporária (30 min)</h3>
                <p className="text-xs text-slate-400">
                    A chave gerada deve ser inserida no dispositivo do usuário dentro de 30 minutos.
                    <br/>Após ativada, a licença é <strong>VITALÍCIA</strong>.
                </p>
            </div>

            {generatedKey ? (
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
                    <p className="text-sm text-slate-300 font-medium">Chave Gerada:</p>
                    <div 
                        className="bg-slate-950 p-4 rounded-xl border border-emerald-500/50 flex items-center justify-between gap-2 break-all font-mono text-emerald-400 text-sm relative group cursor-pointer"
                        onClick={handleCopy}
                    >
                        {generatedKey}
                        <div className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Copy size={16} />
                        </div>
                    </div>
                    
                    <Button 
                        onClick={handleCopy} 
                        fullWidth 
                        className={copied ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-blue-600 hover:bg-blue-500'}
                    >
                        {copied ? (
                            <>
                                <CheckCircle2 size={18} className="mr-2 inline" /> Copiado!
                            </>
                        ) : (
                            <>
                                <Copy size={18} className="mr-2 inline" /> Copiar para WhatsApp
                            </>
                        )}
                    </Button>

                    <button 
                        onClick={handleGenerate}
                        className="w-full text-center text-xs text-slate-500 hover:text-white mt-2 underline"
                    >
                        Gerar Nova Chave
                    </button>
                </div>
            ) : (
                <div className="text-center py-6">
                    <Button 
                        onClick={handleGenerate} 
                        className="bg-red-600 hover:bg-red-500 w-full py-4 text-lg shadow-red-900/30"
                    >
                        <Key size={20} className="mr-2 inline" />
                        Gerar Chave de Ativação
                    </Button>
                </div>
            )}

        </div>
      </div>
    </div>
  );
};
