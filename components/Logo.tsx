import React from 'react';
import { Calendar, Clock, Star } from 'lucide-react';

interface LogoProps {
    size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
    animated?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ size = 'md', animated = false }) => {
    
    let containerSize = 'w-12 h-12';
    let iconSize = 24;
    let badgeSize = 'w-5 h-5';
    let textSize = 'text-2xl';

    if (size === 'sm') {
        containerSize = 'w-8 h-8';
        iconSize = 16;
        badgeSize = 'w-3 h-3';
        textSize = 'text-lg';
    } else if (size === 'lg') {
        containerSize = 'w-20 h-20';
        iconSize = 40;
        badgeSize = 'w-8 h-8';
        textSize = 'text-4xl';
    } else if (size === 'xl') {
        containerSize = 'w-32 h-32';
        iconSize = 64;
        badgeSize = 'w-10 h-10';
        textSize = 'text-5xl';
    } else if (size === '2xl') {
        containerSize = 'w-48 h-48';
        iconSize = 96;
        badgeSize = 'w-14 h-14';
        textSize = 'text-6xl';
    }

    return (
        <div className="flex flex-col items-center justify-center">
            <div className={`relative ${containerSize} bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl shadow-2xl shadow-blue-900/40 flex items-center justify-center transform ${animated ? 'animate-bounce-slow' : ''}`}>
                <Calendar size={iconSize} className="text-white relative z-10" strokeWidth={1.5} />
                
                {/* Decorative Elements */}
                <div className={`absolute -top-2 -right-2 ${badgeSize} bg-emerald-500 rounded-full border-4 border-slate-900 flex items-center justify-center shadow-lg`}>
                    <Clock size={iconSize * 0.4} className="text-white" />
                </div>
                
                {/* Shine effect */}
                <div className="absolute inset-0 rounded-3xl bg-white/10 overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1/2 bg-white/20 -skew-y-12 transform -translate-y-1/2" />
                </div>
            </div>
        </div>
    );
};