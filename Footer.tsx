
import React, { useState, useEffect } from 'react';
import { initDB } from './db.ts';
import { getApiCallLogs, ApiCallLog, getApiKeysFromDB, setManualKeyId, getManualKeyId, ApiKeyItem } from './ApiKeyManager.ts';
import { getApiUrl, setApiBaseUrl, getApiBaseUrl } from './services/api.ts';

interface FooterProps {
  t: any;
  activeColors: any;
  activeApiKeySource?: string;
  activeModelName?: string;
  totalApiCalls?: number;
  isAiLoading?: boolean;
  onKeyUpdate?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ 
  t, 
  activeColors, 
  activeApiKeySource = 'Master Key', 
  activeModelName = 'Checking...',
  totalApiCalls = 0,
  isAiLoading = false,
  onKeyUpdate
}) => {
  const [showProfile, setShowProfile] = useState(false);
  const [showLogs, setShowLogs] = useState(false);
  const [showKeyMenu, setShowKeyMenu] = useState(false);
  const [dbStatus, setDbStatus] = useState<'connecting' | 'active' | 'error'>('connecting');
  const [serverStatus, setServerStatus] = useState<'checking' | 'online' | 'offline' | 'mixed_content'>('checking');
  const [logs, setLogs] = useState<ApiCallLog[]>([]);
  const [availableKeys, setAvailableKeys] = useState<ApiKeyItem[]>([]);
  const [currentManualId, setCurrentManualId] = useState<string | null>(null);

  // Function to check server status
  const checkServer = async () => {
    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3000);
        
        // Use the centralized API URL
        const url = getApiUrl('get_personnel.php');
        
        const res = await fetch(url, { 
            method: 'GET', 
            signal: controller.signal,
            headers: { 'Accept': 'application/json' }
        });
        
        clearTimeout(timeoutId);
        
        if (res.ok) {
            setServerStatus('online');
        } else {
            setServerStatus('offline');
        }
    } catch (e: any) {
        // Detect Mixed Content Error (HTTPS trying to access HTTP)
        const currentProtocol = window.location.protocol;
        const apiProtocol = getApiBaseUrl().split(':')[0];
        
        if (currentProtocol === 'https:' && apiProtocol === 'http') {
            setServerStatus('mixed_content');
        } else {
            setServerStatus('offline');
        }
    }
  };

  useEffect(() => {
    initDB()
      .then(() => setDbStatus('active'))
      .catch(() => setDbStatus('error'));

    checkServer();
    const interval = setInterval(checkServer, 5000); // Check every 5 seconds
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (showLogs) {
      getApiCallLogs().then(setLogs);
    }
  }, [showLogs, totalApiCalls]);

  useEffect(() => {
      if (showKeyMenu) {
          getApiKeysFromDB().then(setAvailableKeys);
          setCurrentManualId(getManualKeyId());
      }
  }, [showKeyMenu]);

  const handleConfigureServer = () => {
    const currentUrl = getApiBaseUrl();
    let promptMsg = "XAMPP API URL কনফিগার করুন:\n(উদাহরণ: http://localhost/licell_api)";
    
    if (serverStatus === 'mixed_content') {
        promptMsg = "⚠️ সমস্যা: আপনি অনলাইনে (HTTPS) আছেন কিন্তু লোকালহোস্ট (HTTP) ব্যবহার করছেন।\n\nসমাধান: Ngrok ব্যবহার করে HTTPS লিংক দিন।\nউদাহরণ: https://xxxx.ngrok-free.app/licell_api";
    }

    const newUrl = window.prompt(promptMsg, currentUrl);
    
    if (newUrl && newUrl.trim() !== "") {
        setApiBaseUrl(newUrl.trim());
        setServerStatus('checking');
        checkServer(); // Immediate re-check
    }
  };

  const handleKeySelect = (id: string | null) => {
      setManualKeyId(id);
      setCurrentManualId(id);
      if (onKeyUpdate) onKeyUpdate();
      setShowKeyMenu(false);
  };

  const isKeyExhausted = activeApiKeySource === 'No Active Keys Found';

  const getServerStatusText = () => {
      switch(serverStatus) {
          case 'online': return 'CONNECTED';
          case 'checking': return 'CHECKING...';
          case 'mixed_content': return 'SSL ERROR (USE NGROK)';
          default: return 'DISCONNECTED (CLICK)';
      }
  };

  const getServerStatusColor = () => {
      switch(serverStatus) {
          case 'online': return 'text-emerald-400/80';
          case 'checking': return 'text-amber-500';
          case 'mixed_content': return 'text-rose-400 font-black animate-pulse';
          default: return 'text-red-500 font-bold';
      }
  };

  return (
    <footer className="bg-slate-950 px-8 py-5 flex flex-col md:flex-row items-center justify-between text-[10px] font-black tracking-widest text-slate-500 uppercase gap-4 z-40 border-t border-white/5 shrink-0 shadow-[0_-10px_30px_rgba(0,0,0,0.3)] relative">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
           <div className={`w-1.5 h-1.5 ${activeColors.primary} rounded-full animate-pulse shadow-[0_0_8px_rgba(255,255,255,0.4)]`}></div>
           <span className="text-white/80">{t.proMode}</span>
        </div>
        <span className="opacity-20 text-white">|</span>
        
        {/* Clickable Server Status */}
        <div 
            className="flex items-center gap-2 cursor-pointer hover:bg-white/5 px-2 py-1 rounded-lg transition-all group/server" 
            title={serverStatus === 'offline' ? "Click to configure API URL" : "Server Online - Click to change URL"}
            onClick={handleConfigureServer}
        >
           <div className={`w-1.5 h-1.5 rounded-full ${serverStatus === 'online' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-red-500 animate-pulse'}`}></div>
           <span className={`${getServerStatusColor()} group-hover/server:underline`}>
             SERVER: {getServerStatusText()}
           </span>
        </div>

        <span className="opacity-20 text-white">|</span>
        
        {/* API Source Selection Menu */}
        <div className="relative">
            <div 
                className="flex items-center gap-2 cursor-pointer hover:bg-white/5 px-2 py-1 rounded-lg transition-all"
                onClick={() => setShowKeyMenu(!showKeyMenu)}
            >
                <div className={`w-1.5 h-1.5 rounded-full ${isKeyExhausted ? 'bg-red-500 animate-ping' : 'bg-indigo-400'}`}></div>
                <span className={`${isKeyExhausted ? 'text-red-500 text-[11px] font-black' : 'text-indigo-400/80'} uppercase transition-all duration-300 hover:text-white`}>
                    API: {activeApiKeySource} {currentManualId && '(Manual)'}
                </span>
                <svg className="w-3 h-3 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
            </div>

            {/* Key Dropdown */}
            {showKeyMenu && (
                <div className="absolute bottom-full left-0 mb-2 w-56 bg-slate-900 border border-white/10 rounded-xl shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-bottom-2">
                    <div className="p-2 border-b border-white/5">
                        <span className="text-[9px] font-black text-slate-500 px-2">SELECT KEY SOURCE</span>
                    </div>
                    <div className="max-h-48 overflow-y-auto custom-scrollbar p-1">
                        <button 
                            onClick={() => handleKeySelect(null)}
                            className={`w-full text-left px-3 py-2 rounded-lg text-[10px] font-bold transition-all flex items-center justify-between ${!currentManualId ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
                        >
                            <span>AUTO ROTATE (RECOMMENDED)</span>
                            {!currentManualId && <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>}
                        </button>
                        
                        {availableKeys.map(k => (
                            <button 
                                key={k.id}
                                onClick={() => handleKeySelect(k.id)}
                                className={`w-full text-left px-3 py-2 rounded-lg text-[10px] font-bold transition-all flex items-center justify-between ${currentManualId === k.id ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white'} ${k.status !== 'active' ? 'opacity-50' : ''}`}
                            >
                                <div className="flex flex-col">
                                    <span>{k.label}</span>
                                    <span className="text-[8px] opacity-60">****{k.key.slice(-4)}</span>
                                </div>
                                {k.status !== 'active' && <span className="text-[8px] text-red-400 border border-red-500/30 px-1 rounded">{k.status.toUpperCase()}</span>}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>

        <span className="opacity-20 text-white">|</span>
        
        {/* Dynamic Model Info */}
        <div className="flex items-center gap-3 group relative px-3 py-1.5 rounded-full transition-all duration-500">
           <div className="relative">
             <div className={`w-2 h-2 rounded-full transition-all duration-500 ${isAiLoading ? 'bg-rose-500 shadow-[0_0_15px_rgba(244,63,94,1)]' : 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.5)]'}`}></div>
             {isAiLoading && (
               <>
                 <div className="absolute inset-0 w-2 h-2 rounded-full bg-rose-500 animate-ping opacity-75"></div>
                 <div className="absolute -inset-1 border border-rose-500/50 rounded-full animate-[spin_3s_linear_infinite]"></div>
               </>
             )}
           </div>
           
           <div className="flex flex-col">
              <span className={`text-[8px] font-black tracking-widest transition-all duration-300 ${isAiLoading ? 'text-rose-400' : 'text-amber-400/40'}`}>
                {isAiLoading ? 'NEURAL ENGINE PROCESSING...' : 'ENGINE STABLE'}
              </span>
              <span className={`text-[10px] font-black uppercase transition-all duration-500 ${isAiLoading ? 'text-white translate-x-1' : 'text-amber-400/80'}`}>
                {isAiLoading ? 'ANALYZING:' : 'MODEL:'} <span className={isAiLoading ? 'text-rose-400' : ''}>{activeModelName}</span>
              </span>
           </div>
        </div>

        <span className="opacity-20 text-white">|</span>
        
        {/* API Calls Section */}
        <div 
          className="flex items-center gap-2 group cursor-pointer relative py-2"
          onMouseEnter={() => setShowLogs(true)}
          onMouseLeave={() => setShowLogs(false)}
        >
           <div className={`w-1.5 h-1.5 rounded-full ${totalApiCalls > 0 ? 'bg-rose-400 animate-pulse' : 'bg-slate-700'}`}></div>
           <span className="text-white/40 group-hover:text-rose-400 transition-colors">
             GEMINI API CALLS: <span className="text-white font-black tabular-nums">{totalApiCalls}</span>
           </span>

           {/* Logs Popup */}
           <div 
             className={`absolute bottom-full left-0 w-80 transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] pb-4 ${showLogs ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto' : 'opacity-0 translate-y-4 scale-95 pointer-events-none'}`}
           >
              <div className="bg-slate-900/90 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] p-6 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.8)] flex flex-col">
                <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-3">
                  <h4 className="text-[10px] font-black text-white/60 tracking-[0.2em]">API CALL HISTORY</h4>
                  <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></div>
                </div>
                
                <div className="overflow-y-auto custom-scrollbar space-y-3 pr-2 max-h-[280px]">
                  {logs.length === 0 ? (
                    <div className="py-10 text-center opacity-20">লগ পাওয়া যায়নি</div>
                  ) : (
                    logs.map(log => (
                      <div key={log.id} className="p-3 bg-white/5 rounded-xl border border-white/5 hover:bg-white/10 transition-colors group/logitem">
                        <div className="flex justify-between items-start mb-1">
                          <span className="text-[10px] font-black text-indigo-400 leading-tight group-hover/logitem:text-indigo-300">{log.purpose}</span>
                          <span className="text-[8px] text-white/50 tabular-nums">
                            {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                          </span>
                        </div>
                        <div className="flex flex-col gap-1 mt-1">
                           <div className="flex justify-between items-center">
                              <span className="text-[9px] text-white font-bold tracking-tight">Model: {log.model}</span>
                           </div>
                           <div className="flex justify-between items-center">
                              <span className="text-[9px] text-white/90">Key: {log.keyLabel || 'N/A'}</span>
                              <span className="text-[8px] text-white/40 tabular-nums">{new Date(log.timestamp).toLocaleDateString()}</span>
                           </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                
                <div className="absolute top-full left-8 -mt-2 w-4 h-4 bg-slate-900/95 rotate-45 border-r border-b border-white/10 z-0"></div>
              </div>
           </div>
        </div>
      </div>
      
      <div className="flex items-center gap-10 relative">
        <div 
          className="relative group py-2"
          onMouseEnter={() => setShowProfile(true)}
          onMouseLeave={() => setShowProfile(false)}
        >
          {/* Profile Popup */}
          <div 
            className={`absolute bottom-full right-0 w-80 transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] pb-6 ${showProfile ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto' : 'opacity-0 translate-y-4 scale-95 pointer-events-none'}`}
          >
            <div className="bg-slate-900/90 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] p-8 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.8)] overflow-hidden">
              <div className={`absolute -top-20 -right-20 w-40 h-40 ${activeColors.primary} opacity-20 blur-[80px] rounded-full`}></div>
              
              <div className="relative z-10">
                <div className="flex items-center gap-4 mb-6">
                  <div className={`w-14 h-14 rounded-2xl ${activeColors.primary} flex items-center justify-center text-white shadow-2xl transition-transform duration-500 group-hover:rotate-6`}>
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                  </div>
                  <div>
                    <h4 className="text-[13px] font-black text-white leading-tight font-stylish-bn">ল্যাঃ নাঃ সিটি রাকিব</h4>
                    <p className={`text-[10px] font-black tracking-widest ${activeColors.text} mt-1`}>LNK CT R@KIB</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <a href="tel:01829300000" className="flex items-center gap-4 bg-white/5 hover:bg-white/10 p-4 rounded-2xl border border-white/5 transition-all group/item no-underline">
                    <div className="w-8 h-8 bg-green-500/20 text-green-400 rounded-lg flex items-center justify-center group-hover/item:scale-110 transition-transform group-hover/item:bg-green-500 group-hover/item:text-white">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6.62 10.79a15.1 15.1 0 006.59 6.59l2.2-2.2a1 1 0 011.11-.27 11.72 11.72 0 003.7.59 1 1 0 011 1V20a1 1 0 01-1 1A19 19 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1 11.72 11.72 0 00.59 3.7 1 1 0 01-.27 1.11l-2.2 2.2z"/></svg>
                    </div>
                    <div>
                      <span className="block text-[8px] text-white/40 font-black tracking-tighter uppercase mb-0.5">Mobile Number</span>
                      <span className="text-white text-[11px] font-bold tracking-widest tabular-nums group-hover/item:text-green-400 transition-colors">01829300000</span>
                    </div>
                  </a>

                  <a href="mailto:biduth79@gmail.com" className="flex items-center gap-4 bg-white/5 hover:bg-white/10 p-4 rounded-2xl border border-white/5 transition-all group/item no-underline">
                    <div className="w-8 h-8 bg-blue-500/20 text-blue-400 rounded-lg flex items-center justify-center group-hover/item:scale-110 transition-transform group-hover/item:bg-blue-500 group-hover/item:text-white">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 00-2-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
                    </div>
                    <div>
                      <span className="block text-[8px] text-white/40 font-black tracking-tighter uppercase mb-0.5">Email Address</span>
                      <span className="text-white text-[10px] font-bold tracking-tight lowercase group-hover/item:text-blue-400 transition-colors">biduth79@gmail.com</span>
                    </div>
                  </a>
                </div>
                
                <div className="absolute top-full right-8 -mt-2 w-4 h-4 bg-slate-900/95 rotate-45 border-r border-b border-white/10 z-0"></div>
              </div>
            </div>
          </div>

          <a 
            href="https://wa.me/8801829300000" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center text-indigo-400 cursor-pointer transition-all group active:scale-95 no-underline"
          >
            <span className="mr-4 group-hover:text-white transition-all text-[9px] text-white/60 font-black">PROJECT BY R@KIB</span>
            <div className={`w-9 h-9 bg-white/5 rounded-xl flex items-center justify-center group-hover:${activeColors.primary} group-hover:text-white group-hover:rotate-12 transition-all border border-white/10 shadow-inner ring-offset-slate-950 group-hover:ring-2 group-hover:ring-white/20`}>
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.407 3.481 2.242 2.242 3.48 5.23 3.481 8.411-.003 6.557-5.338 11.892-11.893 11.892-1.997 0-3.951-.5-5.688-1.448l-6.3 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.438 9.889-9.886.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884 0 2.225.569 3.967 1.751 5.634l-.999 3.648 3.737-.981z"/></svg>
            </div>
          </a>
        </div>

        <div 
            className="group/status flex items-center gap-3 bg-white/5 px-4 py-2 rounded-xl border border-white/10 hidden sm:flex cursor-pointer hover:bg-white/10 hover:border-white/20 hover:scale-105 transition-all duration-300"
            onClick={handleConfigureServer}
        >
          <span className={`w-2 h-2 rounded-full ${serverStatus === 'online' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,1)]' : 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,1)]'} group-hover/status:scale-125 transition-transform`}></span>
          <span className="text-white/60 group-hover/status:text-white font-black tracking-widest text-[9px] uppercase transition-colors">
            {serverStatus === 'online' ? t.serverStatus : 'SERVER OFF'}
          </span>
        </div>
      </div>
    </footer>
  );
};
