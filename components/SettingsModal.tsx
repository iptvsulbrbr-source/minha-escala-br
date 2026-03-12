
import React, { useState, useEffect } from 'react';
import { Button } from './Button';
import { Input } from './Input';
import { X, Palette, Moon, Sun, Monitor, Bell, Trash2, AlertTriangle, CreditCard, Eye, EyeOff, MousePointerClick, Type, Square, Sliders, RotateCcw, Sparkles, Check, Lock, Crown } from 'lucide-react';
import { getAppSettings, saveAppSettings, updateAllEventColors, resetAppSettingsToDefault, isProVersion } from '../services/storage';
import { requestNotificationPermission, sendNotification } from '../services/notification';
import { AppSettings, EventType, ThemeMode, AnimationTheme } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void; // Used to trigger refresh on HomeScreen
  onFullReset: () => void;
}

type ConfirmActionType = 'RESET_APP' | 'RESTORE_DEFAULTS' | null;

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, onSave, onFullReset }) => {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [permissionGranted, setPermissionGranted] = useState(Notification.permission === 'granted');
  const [isPro, setIsPro] = useState(false);
  
  // State to handle confirmation UI instead of window.confirm
  const [confirmAction, setConfirmAction] = useState<ConfirmActionType>(null);

  useEffect(() => {
    if (isOpen) {
      setSettings(getAppSettings());
      setPermissionGranted(Notification.permission === 'granted');
      setIsPro(isProVersion());
      setConfirmAction(null);
    }
  }, [isOpen]);

  if (!isOpen || !settings) return null;

  // --- REAL-TIME SAVE HELPER ---
  const applyAndSave = (newSettings: AppSettings) => {
      setSettings(newSettings);
      saveAppSettings(newSettings);
  };

  // Only trigger parent refresh when actually closing the modal
  const handleClose = () => {
      onSave(); 
      onClose();
  };

  const handleColorChange = (type: EventType, color: string) => {
    if (!settings || !isPro) return;
    const newSettings = {
      ...settings,
      colors: {
        ...settings.colors,
        [type]: color
      }
    };
    
    // Update legacy events in storage immediately
    updateAllEventColors(type, color);
    applyAndSave(newSettings);
  };

  const handleAnimationChange = (theme: AnimationTheme) => {
      if (!settings || !isPro) return;
      applyAndSave({ ...settings, animationTheme: theme });
  };

  const handleHolidayColorChange = (type: 'national' | 'municipal', color: string) => {
      if (!settings || !isPro) return;
      if (type === 'national') {
          applyAndSave({ ...settings, nationalHoliday: { ...settings.nationalHoliday, color } });
      } else {
          applyAndSave({ ...settings, municipalHoliday: { ...settings.municipalHoliday, color } });
      }
  };

  const handleHolidayStyleToggle = (type: 'national' | 'municipal') => {
      if (!settings || !isPro) return;
      if (type === 'national') {
          const newStyle = settings.nationalHoliday.style === 'text' ? 'border' : 'text';
          applyAndSave({ ...settings, nationalHoliday: { ...settings.nationalHoliday, style: newStyle } });
      } else {
          const newStyle = settings.municipalHoliday.style === 'text' ? 'border' : 'text';
          applyAndSave({ ...settings, municipalHoliday: { ...settings.municipalHoliday, style: newStyle } });
      }
  };

  const handleSelectedDateColorChange = (color: string) => {
      if (!settings || !isPro) return;
      applyAndSave({ ...settings, selectedDateColor: color });
  };

  const handleColorVisibilityChange = (type: EventType) => {
      if (!settings || !isPro) return;
      const current = settings.calendarColorsEnabled ? settings.calendarColorsEnabled[type] : true;
      applyAndSave({
          ...settings,
          calendarColorsEnabled: {
              ...settings.calendarColorsEnabled,
              [type]: !current
          }
      });
  };

  const handleCardStyleChange = (key: 'shiftBadgeBg' | 'shiftBadgeText', color: string) => {
      if (!settings || !isPro) return;
      applyAndSave({
          ...settings,
          cardStyle: {
              ...settings.cardStyle,
              [key]: color
          }
      });
  };

  const handleThemeChange = (theme: ThemeMode) => {
    if (!settings || !isPro) return;
    applyAndSave({ ...settings, theme });
  };
  
  const handleNotificationToggle = async (enabled: boolean) => {
      if (enabled && !permissionGranted) {
          const granted = await requestNotificationPermission();
          setPermissionGranted(granted);
          if (!granted) {
              console.warn('Permissão negada'); 
              return;
          }
      }
      if (settings) {
          applyAndSave({ ...settings, notification: { ...settings.notification, enabled }});
      }
  };

  const handleMinutesChange = (minutes: string) => {
      if (settings) {
          applyAndSave({ ...settings, notification: { ...settings.notification, minutesBefore: parseInt(minutes) || 0 }});
      }
  };

  const testNotification = () => {
      sendNotification('Minha Escala', 'Esta é uma notificação de teste!');
  };

  // --- ACTION HANDLERS ---

  const executeConfirmAction = () => {
      if (confirmAction === 'RESET_APP') {
          onFullReset();
          onClose();
      } else if (confirmAction === 'RESTORE_DEFAULTS') {
          resetAppSettingsToDefault();
          setSettings(getAppSettings());
          setConfirmAction(null);
          // Trigger save/refresh immediately
          onSave(); 
      }
  };

  const eventTypeLabels: Record<EventType, string> = {
    Work: 'Dias de Trabalho',
    DayOff: 'Dias de Folga',
    Vacation: 'Férias',
    SickNote: 'Atestados',
    Holiday: 'Eventos de Feriado',
    Note: 'Notas / Eventos',
    License: 'Licença / Afastamento',
    Unemployment: 'Seguro Desemprego'
  };

  const animationOptions: { id: AnimationTheme, label: string, emoji: string }[] = [
      { id: 'none', label: 'Nenhum', emoji: '🚫' },
      { id: 'christmas', label: 'Natal', emoji: '🎄' },
      { id: 'new_year', label: 'Ano Novo', emoji: '🎆' },
      { id: 'carnival', label: 'Carnaval', emoji: '🎭' },
      { id: 'easter', label: 'Páscoa', emoji: '🐰' },
      { id: 'valentines', label: 'Namorados', emoji: '❤️' },
      { id: 'mothers_day', label: 'Dia das Mães', emoji: '🌹' },
      { id: 'fathers_day', label: 'Dia dos Pais', emoji: '👔' },
      { id: 'festa_junina', label: 'Festa Junina', emoji: '🌽' },
      { id: 'halloween', label: 'Halloween', emoji: '🎃' },
      { id: 'pink_october', label: 'Outubro Rosa', emoji: '🎀' },
      { id: 'blue_november', label: 'Novembro Azul', emoji: '💙' },
      { id: 'pride', label: 'Orgulho', emoji: '🌈' },
      { id: 'sakura', label: 'Sakura', emoji: '🌸' },
      { id: 'space', label: 'Espaço', emoji: '⭐' },
      { id: 'matrix', label: 'Matrix', emoji: '💻' },
  ];

  const ProBadge = () => (
      <div className="absolute top-2 right-2 flex items-center gap-1 bg-amber-500/20 text-amber-500 text-[10px] px-2 py-0.5 rounded-full border border-amber-500/30">
          <Lock size={10} /> PRO
      </div>
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col transition-colors duration-300 relative">
        
        {/* CONFIRMATION OVERLAY */}
        {confirmAction && (
            <div className="absolute inset-0 z-50 bg-slate-900/95 backdrop-blur-sm flex flex-col items-center justify-center p-8 text-center animate-in fade-in zoom-in-95">
                <div className={`p-4 rounded-full mb-4 ${confirmAction === 'RESET_APP' ? 'bg-red-500/20 text-red-500' : 'bg-blue-500/20 text-blue-500'}`}>
                    {confirmAction === 'RESET_APP' ? <Trash2 size={40} /> : <RotateCcw size={40} />}
                </div>
                
                <h3 className="text-xl font-bold text-white mb-2">
                    {confirmAction === 'RESET_APP' ? 'Apagar TUDO?' : 'Restaurar Padrões?'}
                </h3>
                
                <p className="text-slate-300 mb-8 text-sm leading-relaxed">
                    {confirmAction === 'RESET_APP' 
                        ? 'Isso apagará permanentemente suas escalas, eventos, financeiro e configurações. O app voltará à estaca zero. Tem certeza?' 
                        : 'Isso reverterá as cores, temas e notificações para o original. Seus eventos e escalas NÃO serão apagados.'}
                </p>
                
                <div className="flex flex-col gap-3 w-full">
                    <Button 
                        fullWidth 
                        className={confirmAction === 'RESET_APP' ? 'bg-red-600 hover:bg-red-500' : 'bg-blue-600 hover:bg-blue-500'}
                        onClick={executeConfirmAction}
                    >
                        Confirmar
                    </Button>
                    <Button variant="secondary" fullWidth onClick={() => setConfirmAction(null)}>
                        Cancelar
                    </Button>
                </div>
            </div>
        )}

        {/* Header */}
        <div className="bg-slate-100 dark:bg-slate-800/50 p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-slate-200 dark:bg-slate-700/50 rounded-lg text-slate-600 dark:text-slate-300">
                <Palette size={24} />
             </div>
             <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Configurações</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">Personalize sua experiência</p>
             </div>
          </div>
          <button onClick={handleClose} className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-full hover:bg-slate-200 dark:hover:bg-slate-700">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-8 overflow-y-auto hide-scrollbar bg-white dark:bg-slate-900">
          
          {/* Notifications Section - Available to Everyone */}
          <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-blue-600 dark:text-blue-500 uppercase tracking-wider flex items-center gap-2">
                    <Bell size={16} /> Notificações
                </h3>
                {settings.notification.enabled && (
                    <button 
                        onClick={testNotification}
                        className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-500 underline"
                    >
                        Testar
                    </button>
                )}
              </div>
              
              <div className="bg-slate-50 dark:bg-slate-800/30 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="flex items-center justify-between">
                      <span className="text-slate-900 dark:text-white font-medium">Habilitar Alertas</span>
                      <button 
                        onClick={() => handleNotificationToggle(!settings.notification.enabled)}
                        className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 ease-in-out ${settings.notification.enabled ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-600'}`}
                      >
                          <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${settings.notification.enabled ? 'translate-x-6' : 'translate-x-0'}`} />
                      </button>
                  </div>
                  
                  {settings.notification.enabled && (
                      <div className="pt-2 animate-in slide-in-from-top-2">
                          <Input 
                            type="number"
                            label="Minutos antes do turno"
                            value={settings.notification.minutesBefore}
                            onChange={(e) => handleMinutesChange(e.target.value)}
                            min="0"
                            placeholder="Ex: 30"
                          />
                          <p className="text-xs text-slate-500 mt-2">
                              O navegador deve estar aberto para receber notificações.
                          </p>
                      </div>
                  )}
              </div>
          </section>

          {/* Theme Section - PRO ONLY */}
          <section className="space-y-4 relative">
             <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-blue-600 dark:text-blue-500 uppercase tracking-wider">Aparência</h3>
                {!isPro && <span className="text-xs text-amber-500 font-bold flex items-center gap-1"><Lock size={10} /> PRO</span>}
             </div>
             
             <div className={`grid grid-cols-3 gap-3 ${!isPro ? 'opacity-50 pointer-events-none grayscale' : ''}`}>
                <button 
                  onClick={() => handleThemeChange('light')}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${settings.theme === 'light' ? 'bg-blue-100 dark:bg-blue-500/20 border-blue-500 text-blue-700 dark:text-white' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
                >
                   <Sun size={24} className="mb-2" />
                   <span className="text-xs font-medium">Claro</span>
                </button>
                <button 
                  onClick={() => handleThemeChange('dark')}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${settings.theme === 'dark' ? 'bg-blue-100 dark:bg-blue-500/20 border-blue-500 text-blue-700 dark:text-white' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
                >
                   <Moon size={24} className="mb-2" />
                   <span className="text-xs font-medium">Escuro</span>
                </button>
                <button 
                  onClick={() => handleThemeChange('system')}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${settings.theme === 'system' ? 'bg-blue-100 dark:bg-blue-500/20 border-blue-500 text-blue-700 dark:text-white' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
                >
                   <Monitor size={24} className="mb-2" />
                   <span className="text-xs font-medium">Sistema</span>
                </button>
             </div>
             {!isPro && <div className="absolute inset-0 z-10" />}
          </section>

          {/* New Section: Animations - PRO ONLY */}
          <section className="space-y-4 relative">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-blue-600 dark:text-blue-500 uppercase tracking-wider flex items-center gap-2">
                    <Sparkles size={16} /> Temas Animados
                </h3>
                {!isPro && <span className="text-xs text-amber-500 font-bold flex items-center gap-1"><Lock size={10} /> PRO</span>}
              </div>
              <div className={`bg-slate-50 dark:bg-slate-800/30 p-4 rounded-xl border border-slate-200 dark:border-slate-800 ${!isPro ? 'opacity-50 pointer-events-none grayscale' : ''}`}>
                  <p className="text-xs text-slate-500 mb-3">Escolha um efeito especial para o calendário:</p>
                  <div className="grid grid-cols-3 gap-2">
                      {animationOptions.map(anim => (
                          <button
                            key={anim.id}
                            onClick={() => handleAnimationChange(anim.id)}
                            className={`flex flex-col items-center justify-center p-2 rounded-lg border transition-all text-xs font-medium ${settings.animationTheme === anim.id ? 'bg-blue-100 dark:bg-blue-500/20 border-blue-500 text-blue-700 dark:text-white ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-slate-900' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
                          >
                              <span className="text-xl mb-1">{anim.emoji}</span>
                              <span className="truncate w-full text-center">{anim.label}</span>
                          </button>
                      ))}
                  </div>
              </div>
              {!isPro && <div className="absolute inset-0 z-10" />}
          </section>

          {/* Card Colors - PRO ONLY */}
          <section className="space-y-4 relative">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-blue-600 dark:text-blue-500 uppercase tracking-wider flex items-center gap-2">
                    <CreditCard size={16} /> Cores do Card
                </h3>
                {!isPro && <span className="text-xs text-amber-500 font-bold flex items-center gap-1"><Lock size={10} /> PRO</span>}
              </div>
              <div className={`space-y-3 bg-slate-50 dark:bg-slate-800/30 p-4 rounded-xl border border-slate-200 dark:border-slate-800 ${!isPro ? 'opacity-50 pointer-events-none grayscale' : ''}`}>
                  <div className="flex items-center justify-between">
                     <span className="text-slate-700 dark:text-slate-300 text-sm font-medium">Fundo do Nome do Turno</span>
                     <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-500 uppercase font-mono">{settings.cardStyle.shiftBadgeBg}</span>
                        <div className="h-8 w-12 rounded-lg overflow-hidden border border-slate-300 dark:border-slate-600 relative">
                           <input 
                              type="color" 
                              value={settings.cardStyle.shiftBadgeBg}
                              onChange={(e) => handleCardStyleChange('shiftBadgeBg', e.target.value)}
                              className="absolute -top-2 -left-2 w-[200%] h-[200%] cursor-pointer p-0 m-0 opacity-100"
                           />
                        </div>
                     </div>
                  </div>
                  <div className="flex items-center justify-between">
                     <span className="text-slate-700 dark:text-slate-300 text-sm font-medium">Texto do Nome do Turno</span>
                     <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-500 uppercase font-mono">{settings.cardStyle.shiftBadgeText}</span>
                        <div className="h-8 w-12 rounded-lg overflow-hidden border border-slate-300 dark:border-slate-600 relative">
                           <input 
                              type="color" 
                              value={settings.cardStyle.shiftBadgeText}
                              onChange={(e) => handleCardStyleChange('shiftBadgeText', e.target.value)}
                              className="absolute -top-2 -left-2 w-[200%] h-[200%] cursor-pointer p-0 m-0 opacity-100"
                           />
                        </div>
                     </div>
                  </div>
              </div>
              {!isPro && <div className="absolute inset-0 z-10" />}
          </section>

          {/* Colors Section - PRO ONLY */}
          <section className="space-y-4 relative">
             <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-blue-600 dark:text-blue-500 uppercase tracking-wider">Cores e Calendário</h3>
                {!isPro && <span className="text-xs text-amber-500 font-bold flex items-center gap-1"><Lock size={10} /> PRO</span>}
             </div>

             <div className={`space-y-3 bg-slate-50 dark:bg-slate-800/30 p-4 rounded-xl border border-slate-200 dark:border-slate-800 ${!isPro ? 'opacity-50 pointer-events-none grayscale' : ''}`}>
                {(Object.keys(settings.colors) as EventType[]).filter(t => t !== 'Holiday').map((type) => {
                  const isEnabled = settings.calendarColorsEnabled ? settings.calendarColorsEnabled[type] : true;
                  
                  return (
                    <div key={type} className="flex items-center justify-between">
                       <span className="text-slate-700 dark:text-slate-300 text-sm font-medium">{eventTypeLabels[type]}</span>
                       <div className="flex items-center gap-4">
                          {/* Toggle for Calendar Visibility */}
                          <button 
                              onClick={() => handleColorVisibilityChange(type)}
                              className={`w-10 h-6 rounded-full p-1 transition-colors duration-200 ease-in-out ${isEnabled ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-600'}`}
                              title={isEnabled ? "Fundo colorido ativado" : "Fundo colorido desativado"}
                          >
                              <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 flex items-center justify-center ${isEnabled ? 'translate-x-4' : 'translate-x-0'}`}>
                                  {isEnabled ? <Eye size={10} className="text-blue-600" /> : <EyeOff size={10} className="text-slate-400" />}
                              </div>
                          </button>

                          {/* Color Picker */}
                          <div className="flex items-center gap-3">
                              <div className="h-8 w-12 rounded-lg overflow-hidden border border-slate-300 dark:border-slate-600 relative">
                                <input 
                                    type="color" 
                                    value={settings.colors[type]}
                                    onChange={(e) => handleColorChange(type, e.target.value)}
                                    className="absolute -top-2 -left-2 w-[200%] h-[200%] cursor-pointer p-0 m-0 opacity-100"
                                />
                              </div>
                          </div>
                       </div>
                    </div>
                  );
                })}

                {/* Separator */}
                <hr className="border-slate-200 dark:border-slate-700 my-2" />

                {/* --- SPECIFIC HOLIDAY SECTION --- */}
                <div className="space-y-3">
                   <h4 className="text-xs font-bold text-slate-500 uppercase">Feriados Automáticos</h4>

                   {/* National */}
                   <div className="flex items-center justify-between">
                       <span className="text-slate-700 dark:text-slate-300 text-sm font-medium">Feriados Nacionais</span>
                       <div className="flex items-center gap-4">
                          {/* Style Toggle: Text vs Border */}
                          <button 
                              onClick={() => handleHolidayStyleToggle('national')}
                              className={`w-10 h-6 rounded-full p-1 transition-colors duration-200 ease-in-out ${settings.nationalHoliday.style === 'border' ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-600'}`}
                              title={settings.nationalHoliday.style === 'border' ? "Borda Colorida" : "Texto Colorido"}
                          >
                              <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 flex items-center justify-center ${settings.nationalHoliday.style === 'border' ? 'translate-x-4' : 'translate-x-0'}`}>
                                  {settings.nationalHoliday.style === 'border' ? <Square size={10} className="text-blue-600" /> : <Type size={10} className="text-slate-400" />}
                              </div>
                          </button>

                          <div className="flex items-center gap-3">
                              <div className="h-8 w-12 rounded-lg overflow-hidden border border-slate-300 dark:border-slate-600 relative">
                                <input 
                                    type="color" 
                                    value={settings.nationalHoliday.color}
                                    onChange={(e) => handleHolidayColorChange('national', e.target.value)}
                                    className="absolute -top-2 -left-2 w-[200%] h-[200%] cursor-pointer p-0 m-0 opacity-100"
                                />
                              </div>
                          </div>
                       </div>
                    </div>

                    {/* Municipal */}
                    <div className="flex items-center justify-between">
                       <span className="text-slate-700 dark:text-slate-300 text-sm font-medium">Feriados Municipais</span>
                       <div className="flex items-center gap-4">
                          {/* Style Toggle: Text vs Border */}
                          <button 
                              onClick={() => handleHolidayStyleToggle('municipal')}
                              className={`w-10 h-6 rounded-full p-1 transition-colors duration-200 ease-in-out ${settings.municipalHoliday.style === 'border' ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-600'}`}
                              title={settings.municipalHoliday.style === 'border' ? "Borda Colorida" : "Texto Colorido"}
                          >
                              <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 flex items-center justify-center ${settings.municipalHoliday.style === 'border' ? 'translate-x-4' : 'translate-x-0'}`}>
                                  {settings.municipalHoliday.style === 'border' ? <Square size={10} className="text-blue-600" /> : <Type size={10} className="text-slate-400" />}
                              </div>
                          </button>

                          <div className="flex items-center gap-3">
                              <div className="h-8 w-12 rounded-lg overflow-hidden border border-slate-300 dark:border-slate-600 relative">
                                <input 
                                    type="color" 
                                    value={settings.municipalHoliday.color}
                                    onChange={(e) => handleHolidayColorChange('municipal', e.target.value)}
                                    className="absolute -top-2 -left-2 w-[200%] h-[200%] cursor-pointer p-0 m-0 opacity-100"
                                />
                              </div>
                          </div>
                       </div>
                    </div>
                </div>

                {/* Separator */}
                <hr className="border-slate-200 dark:border-slate-700 my-2" />

                {/* Selected Day Option - Always Active */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <MousePointerClick size={16} className="text-slate-500" />
                        <span className="text-slate-700 dark:text-slate-300 text-sm font-bold">Dia Selecionado</span>
                    </div>
                    
                    <div className="flex items-center gap-4">
                        {/* Fake Toggle (Always On/Disabled visually) */}
                        <div 
                            className="w-10 h-6 rounded-full p-1 bg-slate-400/50 cursor-not-allowed opacity-50"
                            title="Sempre ativo"
                        >
                            <div className="bg-white w-4 h-4 rounded-full shadow-md transform translate-x-4 flex items-center justify-center">
                                <Check size={10} className="text-slate-600" />
                            </div>
                        </div>

                        {/* Color Picker */}
                        <div className="flex items-center gap-3">
                            <div className="h-8 w-12 rounded-lg overflow-hidden border border-slate-300 dark:border-slate-600 relative">
                            <input 
                                type="color" 
                                value={settings.selectedDateColor}
                                onChange={(e) => handleSelectedDateColorChange(e.target.value)}
                                className="absolute -top-2 -left-2 w-[200%] h-[200%] cursor-pointer p-0 m-0 opacity-100"
                            />
                            </div>
                        </div>
                    </div>
                </div>

             </div>
             {!isPro && <div className="absolute inset-0 z-10" />}
          </section>

          {/* Reset Settings Section */}
          <section className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
             <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider flex items-center gap-2">
                 <Sliders size={16} /> Padrões
             </h3>
             <button 
                onClick={() => setConfirmAction('RESTORE_DEFAULTS')}
                className="w-full p-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl flex items-center justify-center gap-2 hover:bg-slate-200 dark:hover:bg-slate-700/80 transition-colors"
             >
                <RotateCcw size={18} />
                <span className="font-semibold text-sm">Restaurar Configurações Padrão</span>
             </button>
             <p className="text-[10px] text-center text-slate-500">
                Restaura cores, temas e notificações para o original. Seus dados permanecem salvos.
             </p>
          </section>

          {/* Danger Zone */}
          <section className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
             <h3 className="text-sm font-semibold text-red-600 dark:text-red-500 uppercase tracking-wider flex items-center gap-2">
                 <AlertTriangle size={16} /> Zona de Perigo
             </h3>
             <button 
                onClick={() => setConfirmAction('RESET_APP')}
                className="w-full p-4 border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-500 rounded-xl flex items-center justify-center gap-2 transition-colors"
             >
                <Trash2 size={20} />
                <span className="font-semibold">Resetar e Apagar Tudo</span>
             </button>
             <p className="text-[10px] text-center text-slate-500">
                Esta ação é irreversível. O aplicativo será reiniciado para a tela inicial.
             </p>
          </section>

        </div>
        
        {/* Footer Removed - Changes are auto-saved */}
      </div>
    </div>
  );
};
