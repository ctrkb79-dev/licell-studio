
import React from 'react';

interface ProcessingViewProps {
  t: any;
  isDark: boolean;
  textColor: string;
  activeColors: any;
  progress: number;
  currentStage: string;
  elapsedSeconds: number;
  estimatedSeconds: number;
}

export const ProcessingView: React.FC<ProcessingViewProps> = ({
  t, isDark, textColor, activeColors, progress, currentStage, elapsedSeconds, estimatedSeconds
}) => {
  // Updated to show 00:00 format
  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const remainingSeconds = Math.max(0, estimatedSeconds - elapsedSeconds);

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center z-50 p-6 overflow-hidden bg-white/95 backdrop-blur-sm animate-in fade-in duration-500">
      <div className="relative flex flex-col items-center w-full max-w-2xl">
        
        {/* Floating Central Icon */}
        <div className="relative mb-12 animate-float">
           <div className="w-32 h-32 bg-white rounded-[2.5rem] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.15)] flex items-center justify-center border border-slate-50 relative">
              <div className="w-12 h-12 border-4 border-slate-100 border-t-indigo-600 rounded-full animate-spin"></div>
              
              {/* Bolt Badge */}
              <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-xl shadow-indigo-200 rotate-12 transition-transform hover:rotate-0">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
           </div>
        </div>

        {/* Localized Header */}
        <h3 className="text-5xl font-black tracking-tight mb-10 uppercase font-stylish-bn bg-clip-text text-transparent bg-gradient-to-b from-slate-900 to-slate-600">
          {t.processingHeader}
        </h3>

        {/* Progress Bar Pill */}
        <div className="w-full max-w-md mb-6">
           <div className="bg-slate-100 h-6 rounded-full p-1 shadow-inner border border-slate-200 relative overflow-hidden">
              <div 
                className="h-full bg-indigo-600 rounded-full transition-all duration-700 ease-out flex items-center justify-center shadow-lg relative"
                style={{ width: `${progress}%` }}
              >
                 {/* Shine effect on bar */}
                 <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-[shimmer_2s_infinite]"></div>
                 <span className="text-[10px] font-black text-white relative z-10">{Math.round(progress)}%</span>
              </div>
           </div>
        </div>

        {/* Current Stage Message */}
        <div className="mb-12">
           <div className="bg-white px-8 py-3 rounded-full shadow-[0_5px_20px_-5px_rgba(0,0,0,0.05)] border border-slate-100 flex items-center gap-3">
              <div className="w-2 h-2 bg-indigo-600 rounded-full animate-pulse"></div>
              <p className="text-[14px] font-bold text-slate-700 tracking-wide font-stylish-bn">
                {currentStage || "প্রসেসিং চলছে . . ."}
              </p>
           </div>
        </div>

        {/* Time Stats Container */}
        <div className="w-full max-w-md bg-slate-950 rounded-[2.5rem] p-10 flex items-center justify-between shadow-2xl relative overflow-hidden group">
           <div className="flex flex-col items-center flex-1">
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2">ESTIMATED</span>
              <span className="text-2xl font-black text-white tabular-nums">{formatTime(estimatedSeconds)}</span>
           </div>
           
           <div className="w-px h-12 bg-white/10 mx-4"></div>
           
           <div className="flex flex-col items-center flex-1">
              <span className="text-[9px] font-black text-amber-500 uppercase tracking-widest mb-2">REMAINING</span>
              <span className="text-2xl font-black text-white tabular-nums">~{formatTime(remainingSeconds)}</span>
           </div>
           
           {/* Ambient glow inside container */}
           <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-indigo-500/10 blur-3xl rounded-full group-hover:bg-indigo-500/20 transition-all duration-500"></div>
        </div>

        {/* Neural Engine Footer */}
        <div className="mt-10">
           <div className="bg-indigo-600 px-10 py-3 rounded-full flex items-center gap-4 shadow-xl shadow-indigo-200 active:scale-95 transition-all cursor-default border border-white/10">
              <div className="flex gap-1.5">
                 <div className="w-2 h-2 bg-white rounded-full animate-bounce"></div>
                 <div className="w-2 h-2 bg-white rounded-full animate-bounce [animation-delay:0.2s]"></div>
                 <div className="w-2 h-2 bg-white rounded-full animate-bounce [animation-delay:0.4s]"></div>
              </div>
              <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">NEURAL ENGINE ACTIVE</span>
           </div>
        </div>
      </div>
      
      <style>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
};
