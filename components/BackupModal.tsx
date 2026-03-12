
import React, { useState, useEffect } from 'react';
import { Button } from './Button';
import { X, Database, Download, Upload, Share2, AlertTriangle, FileJson, CheckCircle, Lock, Shield, Loader2, Info } from 'lucide-react';
import { createBackupData, restoreBackupData, isProVersion } from '../services/storage';
import { encryptData, decryptData } from '../services/security';
import { StorageKeys } from '../types';

interface BackupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BackupModal: React.FC<BackupModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'export' | 'import'>('export');
  const [importStatus, setImportStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [isPro, setIsPro] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [currentCount, setCurrentCount] = useState(0);

  useEffect(() => {
      if (isOpen) {
          setIsPro(isProVersion());
          setImportStatus('idle');
          setProcessing(false);
          setStatusMessage('');
          
          // Read current restore count
          const count = parseInt(localStorage.getItem(StorageKeys.RESTORE_COUNT) || '0');
          setCurrentCount(count);
      }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleExport = async () => {
    if (!isPro) return;
    setProcessing(true);

    try {
        const data = createBackupData();
        // Encrypt Data
        const jsonStr = JSON.stringify(data);
        const encryptedStr = await encryptData(jsonStr);
        
        const fileName = `minha_escala_secure_${new Date().toISOString().split('T')[0]}.mebk`; // .mebk custom extension
        const blob = new Blob([encryptedStr], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    } catch (e) {
        console.error(e);
        alert('Erro ao criptografar backup.');
    } finally {
        setProcessing(false);
    }
  };

  const handleShare = async () => {
    if (!isPro) return;
    setProcessing(true);
    
    try {
        const data = createBackupData();
        const jsonStr = JSON.stringify(data);
        const encryptedStr = await encryptData(jsonStr);

        const fileName = `minha_escala_secure.mebk`;
        const file = new File([encryptedStr], fileName, { type: 'text/plain' });

        if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
                files: [file],
                title: 'Backup Seguro Minha Escala',
                text: 'Backup criptografado do Minha Escala (Nível Militar).',
            });
        } else {
            alert('Seu navegador não suporta compartilhamento de arquivos direto.');
        }
    } catch (e) {
        console.error(e);
    } finally {
        setProcessing(false);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportStatus('processing');
    
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const content = event.target?.result as string;
        let jsonStr = '';

        // Try decrypting first
        const decrypted = await decryptData(content);
        if (decrypted) {
            jsonStr = decrypted;
        } else {
            // Fallback: Try parsing as plain JSON (Legacy backups)
            try {
                JSON.parse(content); 
                jsonStr = content; // It was plain text
            } catch(e) {
                throw new Error('Falha na descriptografia.');
            }
        }

        const json = JSON.parse(jsonStr);
        const result = restoreBackupData(json);
        
        setStatusMessage(result.message);

        if (result.success) {
          setImportStatus('success');
          // Soft Refresh: Data is already updated via event. Just close modal after delay.
          setTimeout(() => {
            onClose();
          }, 3000); 
        } else {
          setImportStatus('error');
        }
      } catch (err) {
        setImportStatus('error');
        setStatusMessage('Arquivo corrompido ou senha incorreta.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 w-full max-w-md rounded-2xl border border-slate-700 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col">
        
        {/* Header */}
        <div className="bg-slate-800/50 p-4 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-indigo-500/20 rounded-lg text-indigo-400">
                <Database size={24} />
             </div>
             <div>
                <h2 className="text-lg font-bold text-white">Backup Seguro</h2>
                <p className="text-xs text-slate-400">Dados Criptografados</p>
             </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-700">
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-800">
          <button 
            onClick={() => setActiveTab('export')}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTab === 'export' ? 'text-blue-400 border-b-2 border-blue-400 bg-slate-800/30' : 'text-slate-400 hover:text-white'}`}
          >
            Exportar
          </button>
          <button 
            onClick={() => setActiveTab('import')}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTab === 'import' ? 'text-blue-400 border-b-2 border-blue-400 bg-slate-800/30' : 'text-slate-400 hover:text-white'}`}
          >
            Restaurar
          </button>
        </div>

        <div className="p-6 space-y-6">
          
          {activeTab === 'export' ? (
            <div className="space-y-6 text-center animate-in slide-in-from-left-2 fade-in">
              <div className="w-20 h-20 bg-indigo-500/10 rounded-full flex items-center justify-center mx-auto ring-1 ring-indigo-500/30 relative">
                {processing ? <Loader2 size={40} className="text-indigo-400 animate-spin" /> : <Shield size={40} className="text-indigo-400" />}
                {!isPro && (
                    <div className="absolute -bottom-1 -right-1 bg-slate-900 rounded-full p-1 border border-slate-700">
                        <Lock size={16} className="text-amber-500" />
                    </div>
                )}
              </div>
              
              {!isPro ? (
                  <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                      <h3 className="text-lg font-bold text-white mb-2 flex items-center justify-center gap-2">
                          <Lock size={18} className="text-amber-500" /> Recurso PRO
                      </h3>
                      <p className="text-sm text-slate-400 mb-2">
                        O backup de dados está disponível apenas na licença vitalícia.
                      </p>
                  </div>
              ) : (
                  <>
                    <div>
                        <h3 className="text-lg font-semibold text-white">Salvar Dados Protegidos</h3>
                        <p className="text-sm text-slate-400 mt-2">
                        Gera um arquivo <strong>.mebk</strong> criptografado com AES-256. 
                        Apenas este app consegue ler o arquivo.
                        </p>
                    </div>

                    {/* Show Count info on Export too for transparency */}
                    <div className="flex items-center justify-center gap-2 text-xs text-indigo-300 bg-indigo-500/10 p-2 rounded-lg border border-indigo-500/20">
                        <Info size={14} />
                        <span>Backup Atual: <strong>{currentCount}/5</strong> restaurações usadas</span>
                    </div>
                    
                    <div className="flex flex-col gap-3">
                        <Button onClick={handleExport} disabled={processing} className="flex items-center justify-center gap-2">
                        <Download size={18} />
                        {processing ? 'Criptografando...' : 'Baixar Backup Seguro'}
                        </Button>
                        
                        <Button variant="secondary" disabled={processing} onClick={handleShare} className="flex items-center justify-center gap-2 border border-slate-700">
                        <Share2 size={18} />
                        Compartilhar
                        </Button>
                    </div>
                  </>
              )}
            </div>
          ) : (
            <div className="space-y-6 text-center animate-in slide-in-from-right-2 fade-in">
              {importStatus === 'success' ? (
                 <div className="py-8 space-y-4">
                    <CheckCircle size={60} className="text-emerald-500 mx-auto" />
                    <div>
                        <h3 className="text-xl font-bold text-white">Sucesso!</h3>
                        <p className="text-emerald-400 font-mono text-sm mt-1">{statusMessage}</p>
                    </div>
                    <p className="text-slate-400 text-xs">Os dados foram atualizados.</p>
                 </div>
              ) : (
                <>
                  <div className="w-20 h-20 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto ring-1 ring-amber-500/30">
                    {importStatus === 'processing' ? <Loader2 size={40} className="text-amber-500 animate-spin" /> : <Upload size={40} className="text-amber-500" />}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">Restaurar Dados</h3>
                    <div className="bg-amber-500/10 border border-amber-500/20 p-3 rounded-lg mt-3 text-left flex gap-3 items-center">
                      <AlertTriangle className="text-amber-500 shrink-0" size={20} />
                      <div className="text-xs text-amber-200">
                        <p>Limite de segurança: Restauração permitida em até <strong>5 dispositivos</strong>.</p>
                        <p className="mt-1 font-mono text-amber-400">
                            Uso atual desta cópia: {currentCount}/5
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="relative">
                    <input 
                      type="file" 
                      accept=".json,.mebk"
                      onChange={handleImportFile}
                      className="hidden"
                      id="backup-upload"
                      disabled={importStatus === 'processing'}
                    />
                    <label 
                      htmlFor="backup-upload" 
                      className={`flex items-center justify-center gap-2 w-full py-4 bg-slate-800 hover:bg-slate-700 border-2 border-dashed border-slate-600 hover:border-blue-500 rounded-xl cursor-pointer transition-all group ${importStatus === 'processing' ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <FileJson className="text-slate-400 group-hover:text-blue-400" />
                      <span className="text-slate-300 group-hover:text-white font-medium">
                        {importStatus === 'processing' ? 'Processando...' : 'Selecionar Arquivo'}
                      </span>
                    </label>
                  </div>

                  {importStatus === 'error' && (
                    <div className="bg-red-500/10 border border-red-500/20 p-3 rounded-xl">
                        <p className="text-red-400 text-sm font-medium animate-pulse">
                        {statusMessage || 'Arquivo inválido.'}
                        </p>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
