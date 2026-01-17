
import React from 'react';

interface SidebarProps {
  t: any;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (v: boolean) => void;
  sidebarSide: 'left' | 'right';
  bgColor: string;
  activeColors: any;
  cardBg: string;
  cardBorder: string;
  isDark: boolean;
  subTextColor: string;
  fileInputRef: React.RefObject<HTMLInputElement>;
  handleFileChange: (e: any) => void;
  fileUrl: string | null;
  resetAll: () => void;
  fileMeta: any;
  audioRef: React.RefObject<HTMLAudioElement>;
  processTranscription: () => void;
  status: string;
  history: any[];
  setIsHistoryFullscreen: (v: boolean) => void;
  groupHistory: (items: any[]) => any;
  loadHistoryItem: (item: any) => void;
  appLang: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  t, isSidebarOpen, setIsSidebarOpen, sidebarSide, bgColor, activeColors,
  cardBg, cardBorder, isDark, subTextColor, fileInputRef, handleFileChange,
  fileUrl, resetAll, fileMeta, audioRef, processTranscription, status,
  history = [], setIsHistoryFullscreen, groupHistory, loadHistoryItem, appLang
}) => {
  return (
    <aside 
      className={`h-full ${bgColor} z-30 transition-all duration-500 ease-in-out transform flex flex-col overflow-hidden
        ${isSidebarOpen ? 'w-[400px] p-0 shadow-[25px_0_70px_-15px_rgba(0,0,0,0.5)]' : 'w-0 p-0'}
        ${sidebarSide === 'left' ? 'border-r border-slate-200/20' : 'border-l border-slate-200/20 shadow-[-25px_0_70px_-15px_rgba(0,0,0,0.5)]'}`}
    >
      <div className="flex flex-col h-full w-[400px] overflow-hidden">
        {/* Main Scrolling Container */}
        <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col">
          
          {/* Audio/Video Input Section */}
          <div className="px-6 pt-6 shrink-0">
            <div className="flex items-center gap-3 bg-slate-950 px-5 py-3 rounded-2xl shadow-[0_15px_35px_rgba(0,0,0,0.4)] border border-white/10 mb-4 h-[52px]">
                <div className={`w-2.5 h-2.5 rounded-full ${activeColors?.primary || 'bg-indigo-600'} shadow-[0_0_12px_rgba(255,255,255,0.4)] shrink-0 animate-pulse`}></div>
                <span className="text-[12px] font-black uppercase tracking-[0.15em] text-white truncate">{t.audioVideoFile}</span>
            </div>
            
            <div className={`${cardBg} p-1 rounded-3xl border ${cardBorder} shadow-[0_25px_50px_rgba(0,0,0,0.2)] overflow-hidden transition-all hover:translate-y-[-2px]`}>
              <div 
                onClick={() => fileInputRef.current?.click()}
                className={`group border-[4px] border-dashed ${isDark ? 'border-white/10' : 'border-slate-200'} rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 hover:border-[#800000] transition-all duration-300`}
              >
                <div className={`w-12 h-12 ${isDark ? 'bg-white/10' : activeColors?.soft || 'bg-indigo-100'} ${activeColors?.text || 'text-indigo-600'} rounded-full flex items-center justify-center mb-3 group-hover:scale-125 group-hover:bg-[#800000] group-hover:text-white group-hover:rotate-6 transition-all shadow-inner`}>
                  <svg className="w-6 h-6 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
                </div>
                <p className={`text-xs font-bold text-center group-hover:text-[#800000] transition-colors ${subTextColor}`}>{t.clickToUpload}</p>
                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="audio/*,video/*" />
              </div>
            </div>
          </div>

          {/* File Info Section */}
          {fileUrl && (
            <div className="px-6 py-6 animate-in fade-in slide-in-from-top-2 shrink-0">
              <div className="flex items-center gap-3 bg-slate-950 px-5 py-3 rounded-2xl shadow-[0_15px_35px_rgba(0,0,0,0.4)] border border-white/10 mb-4 h-[52px]">
                <div className={`w-2 h-2 rounded-full bg-indigo-400 shadow-[0_0_10px_rgba(129,140,248,0.4)] shrink-0 animate-pulse`}></div>
                <span className="text-[12px] font-black uppercase tracking-[0.15em] text-white truncate">{t.fileInfo}</span>
                <button onClick={resetAll} className="ml-auto text-red-400 hover:text-red-500 transition-all shrink-0 p-1 group"><svg className="w-4 h-4 transition-transform group-hover:scale-150 group-hover:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg></button>
              </div>
              <div className={`${cardBg} p-5 rounded-3xl border ${cardBorder} shadow-[0_25px_50px_rgba(0,0,0,0.2)] space-y-4 hover:translate-y-[-2px] transition-all`}>
                <div className={`${isDark ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-100'} p-4 rounded-2xl border text-xs font-bold ${subTextColor} space-y-3`}>
                  <div className="flex justify-between items-center gap-4">
                    <span className="opacity-60 shrink-0">{t.nameLabel}</span> 
                    <span className={`${isDark ? 'text-white' : 'text-slate-900'} truncate font-black bg-white/5 px-2 py-1 rounded-lg flex-1 text-right`}>{fileMeta?.name}</span>
                  </div>
                  <div className="flex justify-between items-center"><span className="opacity-60">{t.sizeLabel}</span> <span className={isDark ? 'text-white' : 'text-slate-900'}>{fileMeta?.size}</span></div>
                  <div className="flex justify-between items-center"><span className="opacity-60">{t.durationLabel}</span> <span className={`${isDark ? 'text-indigo-300' : (activeColors?.text || 'text-indigo-600')} font-black`}>{fileMeta?.duration}</span></div>
                </div>
                <audio ref={audioRef} src={fileUrl} controls className="w-full h-10 bg-slate-50 rounded-lg p-1" />
                <button onClick={() => { processTranscription(); setIsSidebarOpen(false); }} disabled={status === 'processing'} className={`w-full py-4 ${activeColors?.primary || 'bg-indigo-600'} text-white rounded-xl text-xs font-black uppercase tracking-[0.2em] shadow-2xl hover:brightness-110 disabled:opacity-50 transition-all flex items-center justify-center gap-2 active:scale-95 group`}>
                  {status === 'processing' ? t.processingTranscribe : <><svg className="w-4 h-4 transition-transform group-hover:rotate-12 group-hover:scale-125" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>{t.startTranscribe}</>}
                </button>
              </div>
            </div>
          )}

          {/* History Section */}
          <div className="flex flex-col">
            <div className="px-6 pt-6 sticky top-0 z-20 bg-inherit shrink-0">
              <div className="flex items-center gap-3 bg-slate-950 px-4 py-3 rounded-2xl shadow-[0_15px_35px_rgba(0,0,0,0.4)] border border-white/10 mb-4 h-[52px]">
                <div className={`w-2.5 h-2.5 rounded-full bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.5)] shrink-0 animate-pulse`}></div>
                <span className="text-[12px] font-black uppercase tracking-[0.15em] text-white truncate">{t.history}</span>
                <span className={`text-[9px] font-black px-2 py-0.5 rounded-full bg-white/10 text-white/60 border border-white/5 shrink-0`}>{(history?.length || 0)}</span>
                
                <button 
                  onClick={(e) => { e.stopPropagation(); setIsHistoryFullscreen(true); }} 
                  className="ml-auto w-8 h-8 flex items-center justify-center text-white/40 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-all border border-white/5 shadow-inner shrink-0 group" 
                  title={t.expand}
                >
                  <svg className="w-4 h-4 transition-transform group-hover:scale-150" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
                  </svg>
                </button>
              </div>
            </div>

            {/* History content */}
            <div className="px-6 pb-6">
              {!history || history.length === 0 ? (
                <div className="h-40 flex flex-col items-center justify-center opacity-30 text-slate-400 group cursor-default">
                  <svg className="w-10 h-10 mb-2 transition-transform duration-700 group-hover:rotate-180 group-hover:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  <p className="text-[10px] font-bold uppercase tracking-widest">{t.empty}</p>
                </div>
              ) : (
                <div className={`${cardBg} p-5 rounded-3xl border ${cardBorder} shadow-[0_30px_60px_rgba(0,0,0,0.25)] transition-all mb-4`}>
                  {Object.entries(groupHistory(history)).map(([group, items], groupIndex) => (
                    <div key={group} className={`space-y-3 ${groupIndex !== 0 ? 'mt-8' : ''}`}>
                      <div className="flex items-center gap-3 mb-3 px-1">
                        <h4 className={`text-[11px] font-black text-indigo-400 uppercase tracking-[0.25em] shrink-0`}>{group}</h4>
                        <div className="flex-1 h-[1px] bg-white/10 opacity-30"></div>
                      </div>
                      {(items as any[]).map(item => (
                        <div 
                          key={item.id} 
                          onClick={() => loadHistoryItem(item)} 
                          className={`p-4 border rounded-2xl transition-all group relative active:scale-[0.98] cursor-pointer shadow-md hover:shadow-xl ${isDark ? 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-indigo-400/50' : 'bg-white border-slate-100 hover:bg-indigo-50 hover:border-indigo-200'}`}
                        >
                          <p className={`text-[11px] font-bold ${isDark ? 'text-white/90' : 'text-slate-700'} truncate pr-6 mb-2 font-stylish-bn transition-colors group-hover:text-indigo-500`}>{item.fileName}</p>
                          <div className={`flex items-center justify-between text-[9px] ${isDark ? 'text-white/40' : 'text-slate-400'} font-black uppercase tracking-wider`}>
                             <div className="flex items-center gap-1.5"><svg className="w-3 h-3 transition-transform group-hover:scale-125" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg><span>{new Date(item.date).toLocaleDateString(appLang === 'bn' ? 'bn-BD' : 'en-US')}</span></div>
                             <div className="flex items-center gap-1.5"><svg className="w-3 h-3 transition-transform group-hover:rotate-45" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg><span>{item.duration || item.timeTaken}</span></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};
