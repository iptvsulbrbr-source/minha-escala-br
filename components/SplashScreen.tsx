import React, { useEffect, useState } from 'react';
import { Logo } from './Logo';

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    // Duração total do carregamento: 5000ms
    const duration = 5000;
    const intervalTime = 50; 
    const totalSteps = duration / intervalTime;
    const increment = 100 / totalSteps;

    const timer = setInterval(() => {
      setProgress((prev) => {
        const next = prev + increment;
        if (next >= 100) {
          clearInterval(timer);
          
          // Iniciar transição de saída
          setIsExiting(true);
          
          // Aguardar a animação de fade-out (1.2s) terminar antes de desmontar
          setTimeout(() => {
            onComplete();
          }, 1200);

          return 100;
        }
        return next;
      });
    }, intervalTime);

    return () => {
      clearInterval(timer);
    };
  }, [onComplete]);

  return (
    <div 
        className={`fixed inset-0 z-[9999] bg-[#020617] flex flex-col items-center justify-between py-12 px-6 overflow-hidden transition-opacity duration-1000 ease-in-out ${isExiting ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
    >
      
      {/* Luz de fundo ambiente (Glow azul no topo) */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
          <div className="absolute top-[-20%] left-[50%] -translate-x-1/2 w-[80%] h-[60%] bg-blue-600/10 blur-[120px] rounded-full animate-pulse" />
      </div>

      {/* Conteúdo Central */}
      <div className="flex-1 flex flex-col items-center justify-center w-full max-w-sm relative z-10">
        
        {/* Logo Grande */}
        <div className="mb-10 scale-110 animate-in zoom-in duration-700">
            <Logo size="2xl" animated={true} />
        </div>

        {/* Nome do App */}
        <div className="text-center space-y-2 mb-12 animate-in slide-in-from-bottom-4 fade-in duration-700 delay-200">
            <h1 className="text-4xl font-extrabold text-white tracking-tight">
                Minha <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">Escala</span>
            </h1>
            <p className="text-slate-400 text-sm font-medium tracking-wide">
                Organizando sua vida profissional
            </p>
        </div>

        {/* Barra de Progresso */}
        <div className="w-full space-y-3 animate-in fade-in duration-700 delay-500">
            {/* Barra */}
            <div className="w-full bg-slate-800/50 rounded-full h-2 overflow-hidden relative border border-slate-800">
                <div 
                    className="h-full bg-gradient-to-r from-blue-600 to-indigo-500 rounded-full transition-all duration-75 ease-linear shadow-[0_0_10px_rgba(59,130,246,0.6)]"
                    style={{ width: `${progress}%` }}
                />
            </div>
            
            {/* Textos da Barra */}
            <div className="flex justify-between w-full text-[10px] font-mono font-medium text-slate-500 uppercase tracking-wider">
                <span>Carregando recursos...</span>
                <span className="text-blue-400">{Math.round(progress)}%</span>
            </div>
        </div>
      </div>

      {/* Rodapé - Assinatura */}
      <div className="relative z-10 animate-in fade-in duration-1000 delay-700">
          <p className="text-[10px] uppercase tracking-[0.2em] text-slate-600 font-bold">
              By: Maicon Coutinho
          </p>
      </div>
    </div>
  );
};