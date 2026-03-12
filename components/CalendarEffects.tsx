import React from 'react';
import { AnimationTheme } from '../types';

interface CalendarEffectsProps {
    theme: AnimationTheme;
}

// Simple Particle Component to reuse logic
const Particle: React.FC<{ emoji: string; count: number }> = ({ emoji, count }) => {
    const particles = Array.from({ length: count });
    
    return (
        <>
            {particles.map((_, i) => {
                const left = Math.random() * 100;
                const delay = Math.random() * 5;
                const duration = 5 + Math.random() * 10;
                const size = 0.5 + Math.random() * 1.5;
                
                return (
                    <div 
                        key={i}
                        className="absolute -top-10 text-xl animate-fall opacity-70 pointer-events-none select-none"
                        style={{
                            left: `${left}%`,
                            animationDelay: `${delay}s`,
                            animationDuration: `${duration}s`,
                            fontSize: `${size}rem`
                        }}
                    >
                        {emoji}
                    </div>
                );
            })}
        </>
    );
};

export const CalendarEffects: React.FC<CalendarEffectsProps> = ({ theme }) => {
    if (theme === 'none') return null;

    // Define CSS Keyframes for falling/floating animations if not present
    // We inject a style tag only once
    React.useEffect(() => {
        if (document.getElementById('calendar-fx-styles')) return;
        
        const style = document.createElement('style');
        style.id = 'calendar-fx-styles';
        style.innerHTML = `
            @keyframes fall {
                0% { transform: translateY(-10px) rotate(0deg); opacity: 0; }
                10% { opacity: 1; }
                100% { transform: translateY(100vh) rotate(360deg); opacity: 0; }
            }
            @keyframes floatUp {
                0% { transform: translateY(100%) scale(0.5); opacity: 0; }
                50% { opacity: 0.8; }
                100% { transform: translateY(-100px) scale(1.2); opacity: 0; }
            }
            @keyframes matrixRain {
                0% { transform: translateY(-100%); opacity: 0; }
                50% { opacity: 1; }
                100% { transform: translateY(1000%); opacity: 0; }
            }
            .animate-fall { animation-name: fall; animation-timing-function: linear; animation-iteration-count: infinite; }
            .animate-float-up { animation-name: floatUp; animation-timing-function: ease-out; animation-iteration-count: infinite; }
        `;
        document.head.appendChild(style);
    }, []);

    // RENDER LOGIC BASED ON THEME
    let content = null;
    let overlayClass = "";

    switch (theme) {
        case 'christmas':
            content = <Particle emoji="❄️" count={20} />;
            overlayClass = "bg-gradient-to-b from-blue-900/10 to-transparent";
            break;
        case 'new_year':
            content = (
                <>
                   <Particle emoji="✨" count={15} />
                   <Particle emoji="🥂" count={5} />
                </>
            );
            overlayClass = "bg-gradient-to-t from-amber-500/5 to-transparent";
            break;
        case 'carnival':
            content = <Particle emoji="🎭" count={15} />;
            overlayClass = "bg-gradient-to-r from-purple-500/5 via-yellow-500/5 to-green-500/5";
            break;
        case 'easter':
            content = <Particle emoji="🐰" count={10} />;
            overlayClass = "bg-pink-100/10";
            break;
        case 'valentines':
            content = <Particle emoji="❤️" count={15} />;
            overlayClass = "bg-red-500/5";
            break;
        case 'mothers_day':
            content = <Particle emoji="🌹" count={15} />;
            overlayClass = "bg-rose-500/5";
            break;
        case 'fathers_day':
            content = <Particle emoji="👔" count={10} />;
            overlayClass = "bg-blue-600/5";
            break;
        case 'festa_junina':
            content = <Particle emoji="🚩" count={15} />; // Flags
            overlayClass = "bg-orange-500/5";
            break;
        case 'halloween':
            content = <Particle emoji="🎃" count={10} />;
            overlayClass = "bg-purple-900/10";
            break;
        case 'pink_october':
            content = <Particle emoji="🎀" count={10} />;
            overlayClass = "bg-pink-500/10";
            break;
        case 'blue_november':
            content = <Particle emoji="💙" count={10} />;
            overlayClass = "bg-blue-800/10";
            break;
        case 'pride':
             content = <Particle emoji="🌈" count={10} />;
             overlayClass = "bg-gradient-to-br from-red-500/5 via-green-500/5 to-blue-500/5";
             break;
        case 'sakura':
            content = <Particle emoji="🌸" count={20} />;
            overlayClass = "bg-pink-200/5";
            break;
        case 'matrix':
            // Custom Matrix Rain logic simplified
            content = Array.from({ length: 15 }).map((_, i) => (
                <div 
                    key={i} 
                    className="absolute text-green-500 opacity-0 text-xs font-mono"
                    style={{
                        left: `${Math.random() * 100}%`,
                        animation: `matrixRain ${2 + Math.random() * 3}s linear infinite`,
                        animationDelay: `${Math.random() * 2}s`
                    }}
                >
                    101010
                </div>
            ));
            overlayClass = "bg-black/20";
            break;
        case 'space':
            content = <Particle emoji="⭐" count={25} />;
            overlayClass = "bg-slate-900/20";
            break;
        default:
            return null;
    }

    return (
        <div className={`absolute inset-0 pointer-events-none overflow-hidden rounded-2xl z-0 ${overlayClass}`}>
            {content}
        </div>
    );
};
