
import React from 'react';

interface InformationModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDark: boolean;
  activeColors: any;
  appLang: 'bn' | 'en';
}

export const InformationModal: React.FC<InformationModalProps> = ({ isOpen, onClose, isDark, activeColors, appLang }) => {
  if (!isOpen) return null;

  const content = {
    title: appLang === 'bn' ? 'সিস্টেম ইনফরমেশন' : 'System Information',
    subtitle: appLang === 'bn' ? 'LI CELL TRANSCRIPTION STUDIO V4.0' : 'PREMIUM TRANSCRIPTION ENGINE',
    close: appLang === 'bn' ? 'বন্ধ করুন' : 'Close',
    features: [
      {
        title: appLang === 'bn' ? 'জেমিনি ৩ প্রো এআই' : 'Gemini 3 Pro AI',
        desc: appLang === 'bn' ? 'গুগলের লেটেস্ট এআই মডেল দ্বারা পরিচালিত যা অডিও থেকে নিখুঁত টেক্সট তৈরি করে।' : 'Powered by Google\'s latest AI model for high-accuracy verbatim transcription.'
      },
      {
        title: appLang === 'bn' ? 'স্মার্ট ল্যাঙ্গুয়েজ ডিটেকশন' : 'Smart Language Detection',
        desc: appLang === 'bn' ? 'বাংলা এবং ইংরেজি ভাষা স্বয়ংক্রিয়ভাবে শনাক্ত করার ক্ষমতা।' : 'Automatically detects and transcribes both Bengali and English speech.'
      },
      {
        title: appLang === 'bn' ? 'মাল্টি-ফরম্যাট এক্সপোর্ট' : 'Multi-format Export',
        desc: appLang === 'bn' ? 'আপনার ট্রান্সক্রিপ্ট সরাসরি PDF, Word, SRT বা TXT ফরম্যাটে ডাউনলোড করুন।' : 'Export your results directly to PDF, Word, SRT, or plain text formats.'
      }
    ],
    guideTitle: appLang === 'bn' ? 'ব্যবহার নির্দেশিকা' : 'Usage Guide',
    steps: [
      appLang === 'bn' ? '১. বামদিকের মেনু থেকে অডিও বা ভিডিও ফাইল সিলেক্ট করুন।' : '1. Select an audio or video file from the left menu.',
      appLang === 'bn' ? '২. "ট্রান্সক্রাইব শুরু করুন" বাটনে ক্লিক করে প্রসেসিং শুরু করুন।' : '2. Click "Start Transcribe" to begin the AI processing.',
      appLang === 'bn' ? '৩. আউটপুট টেক্সটটি চেক করে আপনার পছন্দমতো ফরম্যাটে ডাউনলোড করুন।' : '3. Review the transcript and download it in your preferred format.'
    ]
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 md:p-10 bg-slate-950/80 backdrop-blur-xl animate-in fade-in duration-500">
      <div className={`w-full max-w-4xl h-[85vh] rounded-[3.5rem] border shadow-[0_50px_100px_-20px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col relative ${isDark ? 'bg-[#877E7C]/90 border-white/20' : 'bg-white/95 border-slate-200'}`}>
        
        {/* Animated Background Element */}
        <div className={`absolute -top-40 -right-40 w-96 h-96 ${activeColors.primary} opacity-20 blur-[100px] rounded-full`}></div>
        <div className={`absolute -bottom-40 -left-40 w-96 h-96 bg-indigo-500 opacity-10 blur-[100px] rounded-full`}></div>

        <header className="px-12 py-10 bg-slate-950 text-white flex items-center justify-between shrink-0 relative z-10 shadow-2xl">
          <div className="flex items-center gap-6">
            <div className={`w-16 h-16 ${activeColors.primary} rounded-2xl flex items-center justify-center shadow-2xl rotate-3`}>
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
            <div>
              <h2 className="text-3xl font-black uppercase tracking-tight font-stylish-bn leading-none">{content.title}</h2>
              <p className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em] mt-2">{content.subtitle}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-14 h-14 flex items-center justify-center bg-white/5 hover:bg-red-500/20 hover:text-red-500 rounded-full transition-all border border-white/10 group">
            <svg className="w-8 h-8 transition-transform group-hover:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </header>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-12 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            
            {/* Features Column */}
            <div className="space-y-8">
              {content.features.map((f, i) => (
                <div key={i} className={`p-8 rounded-[2.5rem] border transition-all hover:scale-[1.02] ${isDark ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'}`}>
                  <h4 className={`text-lg font-black uppercase mb-3 ${isDark ? 'text-indigo-300' : activeColors.text}`}>{f.title}</h4>
                  <p className={`text-sm leading-relaxed font-medium ${isDark ? 'text-white/70' : 'text-slate-600'}`}>{f.desc}</p>
                </div>
              ))}
            </div>

            {/* Guide & Tech Info Column */}
            <div className="space-y-8">
              <div className={`p-10 rounded-[3rem] border ${isDark ? 'bg-slate-900 border-white/10' : 'bg-slate-900 text-white border-transparent shadow-2xl'}`}>
                <h4 className="text-xl font-black uppercase tracking-widest mb-6 font-stylish-bn text-indigo-400">{content.guideTitle}</h4>
                <ul className="space-y-6">
                  {content.steps.map((step, i) => (
                    <li key={i} className="flex gap-4 items-start">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-1 text-[10px] font-black ${activeColors.primary} text-white`}>{i + 1}</div>
                      <p className="text-sm font-bold opacity-90 leading-relaxed">{step}</p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className={`p-8 rounded-[2.5rem] border flex items-center gap-6 ${isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-indigo-50 border-indigo-100 text-indigo-900'}`}>
                 <div className="w-14 h-14 bg-indigo-500/20 rounded-2xl flex items-center justify-center shrink-0">
                    <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10zm0-2a8 8 0 100-16 8 8 0 000 16zM11 7h2v2h-2V7zm0 4h2v6h-2v-6z"/></svg>
                 </div>
                 <div>
                   <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Engine Status</p>
                   <p className="text-sm font-black uppercase tracking-tighter">Powered by DeepMind Systems</p>
                 </div>
              </div>
            </div>
          </div>
        </div>

        <footer className="px-12 py-8 bg-slate-950/5 border-t border-white/5 flex justify-end shrink-0">
           <button onClick={onClose} className={`px-12 py-4 ${activeColors.primary} text-white rounded-2xl text-xs font-black uppercase tracking-[0.2em] shadow-2xl hover:brightness-110 active:scale-95 transition-all`}>
             {content.close}
           </button>
        </footer>
      </div>
    </div>
  );
};
