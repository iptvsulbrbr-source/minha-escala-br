
import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { Button } from './Button';
import { Input } from './Input';
import { Logo } from './Logo';
import { ArrowRight, Lock } from 'lucide-react';

interface OnboardingScreenProps {
  onComplete: (profile: UserProfile) => void;
}

const ADMIN_USER = 'mcn.coutinho@gmail.com';
const ADMIN_PASS = 'Coutinho@89';

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onComplete }) => {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [step, setStep] = useState(0); // 0 = Intro, 1 = Name Input, 2 = Admin Password
  
  const [password, setPassword] = useState('');
  const [isExiting, setIsExiting] = useState(false);

  const handleNext = () => {
      setStep(1);
  };

  // Check for admin username trigger
  useEffect(() => {
      if (step === 1 && name.toLowerCase().trim() === ADMIN_USER.toLowerCase()) {
          // Move to password step
          setTimeout(() => {
              setStep(2);
              setError('');
          }, 500);
      }
  }, [name, step]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (step === 1) {
        if (!name.trim()) {
            setError('Por favor, informe seu nome para continuar.');
            return;
        }
        completeLogin({ name: name.trim() });
    } 
    else if (step === 2) {
        if (password === ADMIN_PASS) {
            completeLogin({ name: 'Administrador', isAdmin: true });
        } else {
            setError('Senha incorreta.');
        }
    }
  };

  const completeLogin = (profile: UserProfile) => {
    setIsExiting(true);
    setTimeout(() => {
        onComplete(profile);
    }, 1000);
  };

  return (
    <div className={`min-h-screen flex flex-col items-center justify-center p-6 bg-slate-950 relative overflow-hidden transition-opacity duration-1000 ease-in-out ${isExiting ? 'opacity-0' : 'opacity-100'}`}>
      
      {/* Background Ambient Effects */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/20 blur-[100px] rounded-full animate-pulse" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-600/20 blur-[100px] rounded-full animate-pulse delay-700" />
      </div>

      <div className="w-full max-w-md relative z-10 transition-all duration-500 ease-in-out flex-1 flex flex-col justify-center">
        
        {step === 0 ? (
            // INTRO STEP
            <div className="text-center space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
                <div className="flex justify-center mb-4">
                    {/* Increased Size to 2xl */}
                    <Logo size="2xl" animated={true} />
                </div>
                
                <div className="space-y-4">
                    <h1 className="text-5xl font-extrabold text-white tracking-tight">
                        Minha <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">Escala</span>
                    </h1>
                    <p className="text-slate-400 text-lg max-w-xs mx-auto leading-relaxed">
                        Organize seus plantões, folgas e financeiro em um só lugar. Simples e elegante.
                    </p>
                </div>

                <div className="pt-4">
                    <Button 
                        onClick={handleNext} 
                        className="w-full py-4 text-lg shadow-xl shadow-blue-600/20 group"
                    >
                        <span className="font-bold">Começar</span>
                        <ArrowRight className="inline ml-2 group-hover:translate-x-1 transition-transform" size={20} />
                    </Button>
                </div>
            </div>
        ) : step === 1 ? (
            // INPUT STEP
            <div className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-500">
                 <div className="flex justify-center mb-6">
                    <Logo size="xl" />
                </div>

                <div className="text-center">
                    <h2 className="text-3xl font-bold text-white">Como podemos te chamar?</h2>
                    <p className="text-slate-400 text-base mt-2">Isso aparecerá no topo do seu calendário.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6 bg-slate-900/50 p-6 rounded-3xl border border-slate-800/50 backdrop-blur-xl shadow-2xl">
                    <div className="space-y-2">
                        <Input 
                        label="Seu Nome Completo"
                        placeholder="Ex: Dr. João Silva"
                        value={name}
                        onChange={(e) => {
                            setName(e.target.value);
                            setError('');
                        }}
                        autoFocus
                        className="bg-slate-950 border-slate-700 focus:border-blue-500 text-lg py-4"
                        />
                        {error && (
                        <p className="text-red-400 text-sm mt-1 animate-pulse flex items-center gap-1">
                            ⚠️ {error}
                        </p>
                        )}
                    </div>

                    <Button type="submit" fullWidth disabled={!name.trim()} className="py-4 text-lg bg-blue-600 hover:bg-blue-500 transition-all transform active:scale-95">
                        Entrar no App
                    </Button>
                </form>
                
                <button onClick={() => setStep(0)} className="w-full text-center text-slate-500 text-sm hover:text-white transition-colors">
                    Voltar
                </button>
            </div>
        ) : (
            // ADMIN PASSWORD STEP
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-500">
                 <div className="flex justify-center mb-6">
                    <div className="p-4 bg-red-500/20 rounded-full text-red-500 shadow-[0_0_30px_rgba(239,68,68,0.4)]">
                        <Lock size={64} />
                    </div>
                </div>

                <div className="text-center">
                    <h2 className="text-2xl font-bold text-white">Acesso Administrativo</h2>
                    <p className="text-slate-400 text-sm mt-2">Identificamos um usuário especial.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6 bg-slate-900/50 p-6 rounded-3xl border border-red-900/30 backdrop-blur-xl shadow-2xl">
                    <div className="space-y-2">
                        <Input 
                            label="Senha de Administrador"
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => {
                                setPassword(e.target.value);
                                setError('');
                            }}
                            autoFocus
                            className="bg-slate-950 border-red-900/50 focus:border-red-500 text-lg py-4"
                        />
                        {error && (
                        <p className="text-red-400 text-sm mt-1 animate-pulse flex items-center gap-1">
                            ⚠️ {error}
                        </p>
                        )}
                    </div>

                    <Button type="submit" fullWidth className="py-4 text-lg bg-red-600 hover:bg-red-500 shadow-red-900/40">
                        Acessar Painel
                    </Button>
                </form>
                
                <button onClick={() => { setStep(1); setName(''); }} className="w-full text-center text-slate-500 text-sm hover:text-white transition-colors">
                    Cancelar
                </button>
            </div>
        )}

      </div>

      <div className="relative z-10 w-full text-center py-4 opacity-50">
          <p className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">
              By: Maicon Coutinho
          </p>
      </div>
    </div>
  );
};
