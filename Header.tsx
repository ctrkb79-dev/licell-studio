
import React from 'react';

interface HeaderProps {
  t: any;
  status: string;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (v: boolean) => void;
  isSettingsOpen: boolean;
  setIsSettingsOpen: (v: boolean) => void;
  isInformationOpen: boolean;
  setIsInformationOpen: (v: boolean) => void;
  // New props for Data Management
  isDataManagementOpen?: boolean;
  setIsDataManagementOpen?: (v: boolean) => void;
  isDark: boolean;
  setTheme: (f: (p: any) => any) => void;
  appLang: string;
  setAppLang: (f: (p: any) => any) => void;
  activeColors: any;
}

export const Header: React.FC<HeaderProps> = ({ 
  t, status, isSidebarOpen, setIsSidebarOpen, 
  isSettingsOpen, setIsSettingsOpen, 
  isInformationOpen, setIsInformationOpen,
  isDataManagementOpen, setIsDataManagementOpen,
  isDark, setTheme,
  appLang, setAppLang, activeColors 
}) => {
  return (
    <header className="px-8 py-5 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-800 border-b border-white/10 flex items-center justify-between z-40 shadow-sm shrink-0">
      <div className="flex items-center space-x-4">
        <button 
          type="button"
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className={`p-2.5 rounded-xl transition-all border border-white/10 group ${isSidebarOpen ? activeColors.primary + ' text-white border-white/20' : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/10'}`}
          title={t.openMenu}
        >
          <svg className="w-6 h-6 transition-transform duration-300 group-hover:scale-125 group-hover:rotate-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 6h16M4 12h16m-7 6h7" />
          </svg>
        </button>
        <div className="bg-white p-2.5 rounded-xl shadow-lg shadow-black/20 group cursor-default">
          <svg className={`w-6 h-6 ${activeColors.text} transition-all duration-500 group-hover:scale-125 group-hover:rotate-12`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
        </div>
        <div className="hidden sm:block">
          <h1 className="text-xl font-bold tracking-tight text-white leading-tight">LI CELL <span className={`font-black ${isDark ? 'text-indigo-400' : activeColors.text}`}>{t.studio}</span></h1>
          <p className="text-[9px] text-white/50 font-black uppercase tracking-widest leading-none mt-1">{t.subTitle}</p>
        </div>
      </div>

      <div className="flex items-center space-x-3">
        {/* Data Management Link Button - Now opens as Modal */}
        <button 
          type="button"
          onClick={() => setIsDataManagementOpen && setIsDataManagementOpen(true)}
          className={`p-2.5 rounded-xl transition-all border border-white/10 bg-white/5 hover:bg-white/10 text-white/60 hover:text-white group ${isDataManagementOpen ? 'ring-2 ring-indigo-400/50 text-white bg-white/20 border-indigo-400/30' : ''}`}
          title={appLang === 'bn' ? 'ডাটা ম্যানেজমেন্ট' : 'Data Management'}
        >
          <svg className="w-6 h-6 transition-transform duration-500 group-hover:scale-125" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
          </svg>
        </button>

        <button 
          type="button"
          onClick={() => setIsInformationOpen(!isInformationOpen)} 
          className={`p-2.5 rounded-xl transition-all border border-white/10 bg-white/5 hover:bg-white/10 text-white/60 hover:text-white group ${isInformationOpen ? 'ring-2 ring-indigo-400/50 text-white bg-white/20 border-indigo-400/30' : ''}`} 
          title="Information"
        >
          <svg className="w-6 h-6 transition-transform duration-500 group-hover:scale-125 group-hover:rotate-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </button>

        <button type="button" onClick={() => setIsSettingsOpen(!isSettingsOpen)} className={`p-2.5 rounded-xl transition-all border border-white/10 bg-white/5 hover:bg-white/10 text-white/60 hover:text-white group ${isSettingsOpen ? 'ring-2 ring-white/30 text-white bg-white/20' : ''}`} title={t.settings}>
          <svg className={`w-6 h-6 ${isSettingsOpen ? 'rotate-180' : ''} transition-transform duration-500 group-hover:scale-125 group-hover:rotate-90`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
        </button>
        <button type="button" onClick={() => setTheme(prev => prev === 'default' ? 'soft-dark' : 'default')} className={`p-2.5 rounded-xl transition-all border border-white/10 bg-white/5 hover:bg-white/10 text-white/60 hover:text-white group`} title={t.toggleTheme}>
          {isDark ? <svg className="w-6 h-6 text-amber-400 transition-all duration-500 group-hover:scale-125 group-hover:rotate-[30deg]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 3v1m0 16v1m9-9h1M3 12h1m15.364-6.364l.707.707M6.343 17.657l.707.707M17.657 17.657l-.707.707M6.343 6.343l-.707.707M12 5a7 7 0 100 14 7 7 0 000-14z" /></svg> : <svg className="w-6 h-6 transition-all duration-500 group-hover:scale-125 group-hover:-rotate-12 group-hover:text-amber-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>}
        </button>
        <button type="button" onClick={() => setAppLang(prev => prev === 'bn' ? 'en' : 'bn')} className={`flex items-center gap-2 ${activeColors.soft} border ${activeColors.border}/20 px-4 py-2 rounded-xl hover:opacity-100 group transition-all active:scale-95 mr-2`}>
          <div className={`${activeColors.primary} w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-black text-white shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6`}>{appLang === 'bn' ? "EN" : "ব"}</div>
          <span className="text-[11px] font-black text-white uppercase tracking-wider transition-colors group-hover:text-white/100 text-white/80">{appLang === 'bn' ? 'বাংলা' : 'EN'}</span>
        </button>
        <div className="flex flex-col items-end mr-4 text-right hidden md:flex cursor-default group">
          <span className="text-[10px] font-bold text-white/60 uppercase leading-none mb-1 tracking-wider group-hover:text-white/90 transition-colors">{t.systemStatus}</span>
          <span className={`text-[11px] font-black leading-none transition-transform group-hover:scale-105 ${status === 'processing' ? 'text-amber-400' : 'text-green-400'}`}>{status === 'processing' ? t.busy : t.online}</span>
        </div>
        <button type="button" onClick={() => window.location.reload()} className="p-2.5 hover:bg-white/10 rounded-xl transition-all text-white/60 hover:text-white border border-transparent hover:border-white/20 group" title="Refresh">
          <svg className="w-5 h-5 transition-transform duration-500 group-hover:rotate-180 group-hover:scale-125" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
        </button>
      </div>
    </header>
  );
};
