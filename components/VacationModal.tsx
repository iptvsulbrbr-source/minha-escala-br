import React, { useState, useEffect } from 'react';
import { Button } from './Button';
import { Input } from './Input';
import { X, Palmtree, Calendar as CalendarIcon, Calculator } from 'lucide-react';
import { saveMultipleDayEvents, getSavedEventColors, getEventsForDate, deleteDayEvent } from '../services/storage';
import { DayEvent } from '../types';

interface VacationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
}

export const VacationModal: React.FC<VacationModalProps> = ({ isOpen, onClose, onSave }) => {
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState('');
  const [duration, setDuration] = useState('30'); // Default duration
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#F59E0B');

  // --- Date Math Helpers ---
  const addDays = (dateStr: string, days: number): string => {
      const d = new Date(dateStr + 'T12:00:00');
      d.setDate(d.getDate() + days - 1); // Inclusive calculation
      return d.toISOString().split('T')[0];
  };

  const diffDays = (start: string, end: string): string => {
      const s = new Date(start + 'T12:00:00');
      const e = new Date(end + 'T12:00:00');
      const diffTime = e.getTime() - s.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // Inclusive
      return diffDays > 0 ? diffDays.toString() : '0';
  };

  useEffect(() => {
    if (isOpen) {
        const savedColors = getSavedEventColors();
        setColor(savedColors.Vacation);
        
        // Initialize End Date based on default duration (30 days)
        const initialStart = new Date().toISOString().split('T')[0];
        setStartDate(initialStart);
        setDuration('30');
        setEndDate(addDays(initialStart, 30));
        setDescription('');
    }
  }, [isOpen]);

  // --- Handlers ---

  const handleStartDateChange = (val: string) => {
      setStartDate(val);
      // When start changes, keep duration constant and update end date
      if (duration && parseInt(duration) > 0) {
          setEndDate(addDays(val, parseInt(duration)));
      }
  };

  const handleEndDateChange = (val: string) => {
      setEndDate(val);
      // When end changes, calculate new duration
      if (startDate && val) {
          setDuration(diffDays(startDate, val));
      }
  };

  const handleDurationChange = (val: string) => {
      setDuration(val);
      // When duration changes, update end date
      if (startDate && val && parseInt(val) > 0) {
          setEndDate(addDays(startDate, parseInt(val)));
      }
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!endDate) return;

    const start = new Date(startDate + 'T12:00:00');
    const end = new Date(endDate + 'T12:00:00');

    if (end < start) {
      alert('A data de término deve ser posterior à data de início.');
      return;
    }

    const eventsToSave: DayEvent[] = [];
    const current = new Date(start);
    
    // Group ID to link all days of this vacation period
    const groupId = crypto.randomUUID();

    while (current <= end) {
      const dateString = current.toISOString().split('T')[0];
      
      // 1. Find existing Shift/DayOff events for this day
      const existingEvents = getEventsForDate(dateString);
      const systemEvent = existingEvents.find(e => e.isSystemGenerated);
      
      let originalInfo = "";
      
      if (systemEvent) {
          if (systemEvent.type === 'Work') {
              originalInfo = `(Original: Trabalho ${systemEvent.startTime || ''} - ${systemEvent.endTime || ''})`;
          } else if (systemEvent.type === 'DayOff') {
              originalInfo = `(Original: Folga)`;
          } else {
              originalInfo = `(Original: ${systemEvent.type})`;
          }
          
          // 2. DELETE existing system event so only Vacation shows
          deleteDayEvent(dateString, systemEvent.id);
      }

      // 3. Create Vacation Event
      const event: DayEvent = {
        id: crypto.randomUUID(),
        groupId: groupId,
        date: dateString,
        type: 'Vacation',
        title: 'Férias',
        // Append original info to description for Details view
        description: description ? `${description}\n${originalInfo}` : `Período de Férias\n${originalInfo}`,
        color: color,
        isSystemGenerated: false, // Manual override
        startTime: undefined,
        endTime: undefined
      };
      
      eventsToSave.push(event);
      current.setDate(current.getDate() + 1);
    }

    saveMultipleDayEvents(eventsToSave);
    onSave();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 w-full max-w-md rounded-2xl border border-slate-700 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="bg-amber-500/10 p-4 border-b border-amber-500/20 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-amber-500/20 rounded-lg text-amber-500">
                <Palmtree size={24} />
             </div>
             <div>
                <h2 className="text-lg font-bold text-white">Agendar Férias</h2>
                <p className="text-xs text-amber-300">Descanso merecido</p>
             </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          
          {/* Section: Period & Duration */}
          <div className="bg-slate-800/30 p-4 rounded-xl border border-slate-700/50 space-y-4">
               <div className="flex items-center gap-2 text-amber-400 mb-1">
                  <Palmtree size={18} />
                  <span className="text-sm font-bold">Período de Férias</span>
               </div>

              <div className="grid grid-cols-2 gap-4">
                <Input 
                    type="date" 
                    label="Data Início"
                    value={startDate}
                    onChange={(e) => handleStartDateChange(e.target.value)}
                    className="bg-slate-950"
                    required
                />
                <Input 
                    type="date" 
                    label="Data Fim"
                    value={endDate}
                    onChange={(e) => handleEndDateChange(e.target.value)}
                    min={startDate}
                    className="bg-slate-950"
                    required
                />
              </div>

              {/* DURATION INPUT (Image 2 Style) */}
              <div className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-700 focus-within:border-amber-500 transition-colors">
                  <div className="flex items-center gap-3 text-slate-400">
                      <Calculator size={20} />
                      <span className="text-sm font-medium">Duração (Dias):</span>
                  </div>
                  <div className="flex items-center">
                    <input 
                        type="number" 
                        value={duration}
                        onChange={(e) => handleDurationChange(e.target.value)}
                        className="w-20 bg-transparent text-right text-white font-bold text-xl focus:outline-none"
                        min="1"
                    />
                    <div className="flex flex-col ml-1">
                       <button type="button" onClick={() => handleDurationChange((parseInt(duration || '0') + 1).toString())} className="text-slate-500 hover:text-white"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m18 15-6-6-6 6"/></svg></button>
                       <button type="button" onClick={() => handleDurationChange((parseInt(duration || '0') - 1).toString())} className="text-slate-500 hover:text-white"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg></button>
                    </div>
                  </div>
              </div>
              <p className="text-[10px] text-slate-500 text-center">
                Alterar os dias recalcula a data final automaticamente.
              </p>
          </div>

          {/* Color Picker & Desc */}
          <div className="grid grid-cols-1 gap-4">
            <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                Cor de Destaque
                </label>
                <div className="flex items-center gap-3 bg-slate-950 p-2 rounded-xl border border-slate-800">
                    <input 
                        type="color" 
                        value={color}
                        onChange={(e) => setColor(e.target.value)}
                        className="h-8 w-14 rounded cursor-pointer bg-transparent border-0 p-0"
                    />
                    <span className="text-xs text-slate-500">Clique na cor para alterar</span>
                </div>
            </div>

            <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-300">
                Observação (Opcional)
                </label>
                <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ex: Férias 2024..."
                rows={2}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all resize-none"
                />
            </div>
          </div>

          <div className="pt-2 flex gap-3">
             <Button type="button" variant="secondary" onClick={onClose} className="flex-1">
               Cancelar
             </Button>
             <Button type="submit" className="flex-1 bg-amber-600 hover:bg-amber-500 shadow-amber-900/20">
               Confirmar Férias
             </Button>
          </div>

        </form>
      </div>
    </div>
  );
};