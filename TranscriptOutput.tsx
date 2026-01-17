
import React, { useState } from 'react';
import { DownloadMenu } from './DownloadMenu.tsx';
import { SummaryModal } from './SummaryModal.tsx';
import { ReportModal } from './ReportModal.tsx';
import { FullscreenAnalysis } from './FullscreenAnalysis.tsx';

interface TranscriptOutputProps {
  t: any;
  status: string;
  isSearchExpanded: boolean;
  setIsSearchExpanded: (v: boolean) => void;
  transcriptSearchInputRef: React.RefObject<HTMLInputElement>;
  searchTerm: string;
  handleSearchChange: (e: any) => void;
  activeColors: any;
  downloadText: () => void;
  setStatus: (s: any) => void;
  setTranscript: (t: any) => void;
  mainBgColor: string;
  fileUrl: string | null;
  textColor: string;
  isDark: boolean;
  setIsSidebarOpen: (v: boolean) => void;
  fileMeta: any;
  processTranscription: () => void;
  scrollContainerRef: React.RefObject<HTMLDivElement>;
  handleScroll: () => void;
  transcriptCardBg: string;
  cardBorder: string;
  renderFormattedTranscript: (text: string) => any;
  transcript: string;
  showScrollTop: boolean;
  scrollToTop: () => void;
  showScrollBottom: boolean;
  scrollToBottom: () => void;
  fontSize: number;
  setFontSize: (v: number | ((p: number) => number)) => void;
  matchCount: number;
  currentMatchIndex: number;
  goToNextMatch: () => void;
  goToPrevMatch: () => void;
  errorMessage?: string;
  transformTranscript?: (type: 'translate' | 'encoding') => void;
  transformingType?: 'translate' | 'encoding' | null;
  scrollPercent?: number;
  addToast: (message: string, type: 'success' | 'error' | 'info' | 'warning') => void;
  appLang: 'bn' | 'en';
  history: any[];
  onSeek?: (time: string) => void;
  onModelUpdate?: () => void;
  setIsAiLoading?: (loading: boolean) => void;
}

export const TranscriptOutput: React.FC<TranscriptOutputProps> = ({
  t, status, isSearchExpanded, setIsSearchExpanded, transcriptSearchInputRef, searchTerm,
  handleSearchChange, activeColors, downloadText, setStatus, setTranscript,
  mainBgColor, fileUrl, textColor, isDark, setIsSidebarOpen, fileMeta, processTranscription,
  scrollContainerRef, handleScroll, transcriptCardBg, cardBorder, renderFormattedTranscript, transcript,
  showScrollTop, scrollToTop, showScrollBottom, scrollToBottom, fontSize, setFontSize,
  matchCount, currentMatchIndex, goToNextMatch, goToPrevMatch, errorMessage, 
  transformTranscript, transformingType, scrollPercent = 0, addToast, appLang, history, onSeek, onModelUpdate, setIsAiLoading
}) => {
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(false);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchTerm) {
      e.preventDefault();
      goToNextMatch();
    }
  };

  const clearSearch = () => {
    handleSearchChange({ target: { value: '' } } as any);
    transcriptSearchInputRef.current?.focus();
  };

  const handleSummaryClick = () => {
    setIsSummaryOpen(true);
  };

  const isDisabled = status !== 'completed';

  return (
    <section className="flex-1 flex flex-col overflow-hidden relative transition-all duration-500 ease-in-out">
      {/* Header with Tools - Always Visible */}
      <div className="px-8 py-5 border-b border-white/10 flex items-center justify-between bg-slate-900/95 backdrop-blur-md z-20 shrink-0">
        <div className="flex items-center space-x-3 group cursor-default">
          <div className={`w-3 h-3 rounded-full transition-all duration-300 group-hover:scale-150 ${status === 'completed' ? 'bg-green-400 shadow-[0_0_12px_rgba(74,222,128,0.8)]' : 'bg-white/20'}`}></div>
          <h2 className="text-xl font-bold text-white tracking-tight transition-colors group-hover:text-white/100 text-white/90">{t.outputTranscript}</h2>
        </div>
        
        <div className="flex items-center gap-3 lg:gap-4 flex-1 justify-end">
          {/* Summary and Report Action Buttons - Always Active to allow History Access */}
          <div className={`flex items-center gap-2 mr-2`}>
            <button 
              onClick={handleSummaryClick}
              className={`p-3 bg-white/5 border border-white/10 rounded-2xl text-white/60 hover:text-white hover:bg-white/10 transition-all hover:scale-110 active:scale-95 group/tool shadow-xl`}
              title={appLang === 'bn' ? 'সার্চ এনালাইসিস' : 'Search Analysis'}
            >
              <svg className="w-5 h-5 transition-transform group-hover/tool:rotate-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 6h16M4 10h16M4 14h10" />
              </svg>
            </button>
            <button 
              onClick={() => setIsReportOpen(true)}
              className={`p-3 bg-white/5 border border-white/10 rounded-2xl text-white/60 hover:text-white hover:bg-white/10 transition-all hover:scale-110 active:scale-95 group/tool shadow-xl`}
              title={appLang === 'bn' ? 'রিপোর্ট' : 'Report'}
            >
              <svg className="w-5 h-5 transition-transform group-hover/tool:-rotate-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </button>
          </div>

          {/* Enhanced Search Box - Visual status depends on isDisabled */}
          <div 
            className={`relative flex items-center bg-white/5 rounded-full border border-white/10 p-1 shadow-2xl transition-all duration-300 ring-offset-2 ring-offset-slate-900 focus-within:ring-2 focus-within:ring-white/20 w-full max-w-[360px] group ${isDisabled ? 'opacity-40 pointer-events-none' : ''}`}
          >
            <div className={`w-9 h-9 flex items-center justify-center transition-all duration-300 shrink-0 group-hover:scale-110 ${searchTerm ? activeColors.text : 'text-white/40'}`}>
              <svg className="w-5 h-5 transition-transform group-hover:rotate-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            
            <input 
              ref={transcriptSearchInputRef} 
              type="text" 
              placeholder={t.searchPlaceholder} 
              value={searchTerm} 
              onChange={handleSearchChange}
              onKeyDown={handleKeyDown}
              disabled={isDisabled}
              className="bg-transparent border-none outline-none focus:outline-none focus:ring-0 text-sm font-bold text-white flex-1 px-2 placeholder:text-white/20" 
            />

            {searchTerm && !isDisabled && (
              <div className="flex items-center gap-1 pr-1 animate-in fade-in duration-300">
                <button 
                  onClick={clearSearch}
                  className="w-8 h-8 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 rounded-full transition-all"
                  title="Clear Search"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>

                <div className="flex items-center bg-black/40 rounded-full px-2 py-1 gap-1 border border-white/10 shadow-lg">
                  <span className={`text-[9px] font-black ${activeColors.text} tabular-nums min-w-[32px] text-center`}>
                    {matchCount > 0 ? `${currentMatchIndex + 1}/${matchCount}` : '0/0'}
                  </span>
                  
                  <div className="flex items-center border-l border-white/10 pl-1 ml-1 gap-0.5">
                    <button 
                      onClick={goToPrevMatch}
                      disabled={matchCount === 0}
                      className="w-7 h-7 flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 rounded-full transition-all disabled:opacity-30"
                      title="Previous Match"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 15l7-7 7 7" />
                      </svg>
                    </button>
                    
                    <button 
                      onClick={goToNextMatch}
                      disabled={matchCount === 0}
                      className="w-7 h-7 flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 rounded-full transition-all disabled:opacity-30"
                      title="Next Match"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <button 
            onClick={() => transformTranscript?.('translate')}
            disabled={transformingType !== null || isDisabled}
            className={`flex items-center gap-2 px-1.5 py-1.5 bg-indigo-900/40 border border-white/10 rounded-2xl hover:bg-indigo-900/60 transition-all active:scale-95 group/trans relative ${transformingType !== null && transformingType !== 'translate' ? 'opacity-50' : ''} ${isDisabled ? 'opacity-40' : ''}`}
            title={t.translateBtn}
          >
            <div className="flex items-center gap-2 pr-3">
              <div className="bg-indigo-600 px-2 py-1.5 rounded-xl flex items-center justify-center min-w-[32px] shadow-lg transition-transform duration-500 group-hover/trans:scale-110 group-hover/trans:-rotate-3">
                <span className="text-[10px] font-black text-white tracking-tighter">EN</span>
              </div>
              <span className="text-[11px] font-bold text-white/90 font-stylish-bn">বাংলা</span>
            </div>
            {transformingType === 'translate' && (
              <div className="absolute inset-0 flex items-center justify-center bg-indigo-900/80 rounded-2xl">
                <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
              </div>
            )}
          </button>

          <button 
            onClick={() => transformTranscript?.('encoding')}
            disabled={transformingType !== null || isDisabled}
            className={`flex items-center gap-2 px-1.5 py-1.5 bg-slate-800/60 border border-white/10 rounded-2xl hover:bg-slate-800 transition-all active:scale-95 group/enc relative ${transformingType !== null && transformingType !== 'encoding' ? 'opacity-50' : ''} ${isDisabled ? 'opacity-40' : ''}`}
            title={t.convertBtn}
          >
            <div className="flex items-center gap-2 pr-3">
              <div className="bg-slate-700 px-2 py-1.5 rounded-xl flex items-center justify-center min-w-[32px] shadow-lg transition-transform duration-500 group-hover/enc:scale-110 group-hover/enc:rotate-3">
                <span className="text-[10px] font-black text-white tracking-tighter font-stylish-bn">ইউ</span>
              </div>
              <span className="text-[11px] font-bold text-white/90 font-stylish-bn">বি</span>
            </div>
            {transformingType === 'encoding' && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-900/80 rounded-2xl">
                <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
              </div>
            )}
          </button>

          <div className="flex items-center bg-white/5 rounded-full border border-white/10 p-1 shadow-inner shrink-0">
            <button 
              onClick={() => setFontSize(p => Math.max(12, p - 1))}
              className="w-9 h-9 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/5 rounded-full transition-all group/minus"
            >
              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M19 13H5v-2h14v2z"/></svg>
            </button>
            <span className="w-7 text-center text-[10px] font-black text-white/80 tabular-nums">{fontSize}</span>
            <button 
              onClick={() => setFontSize(p => Math.min(40, p + 1))}
              className="w-9 h-9 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/5 rounded-full transition-all group/plus"
            >
              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M19 13h-6v6-2v-6H5v-2h6V5h2v6h6v2z"/></svg>
            </button>
          </div>

          <div className={`${isDisabled ? 'opacity-40 pointer-events-none' : ''}`}>
            <DownloadMenu transcript={transcript} fileName={fileMeta.name || 'transcript'} activeColors={activeColors} t={t} searchTerm={searchTerm} addToast={addToast} />
          </div>
          
          <button 
            onClick={() => {setTranscript(''); setStatus('idle'); addToast(t.empty, 'warning');}} 
            disabled={isDisabled && !transcript}
            className={`p-3 bg-red-500/10 text-red-500 rounded-full hover:bg-red-600 hover:text-white transition-all border border-red-500/20 active:scale-90 shadow-sm shrink-0 group flex items-center justify-center disabled:opacity-30`}
            title="Clear Results"
          >
            <svg className="w-6 h-6 transition-all group-hover:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      <div className={`flex-1 overflow-hidden relative ${mainBgColor} transition-colors duration-700`}>
        {transformingType !== null && (
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm z-30 flex flex-col items-center justify-center animate-in fade-in duration-300">
            <div className="w-16 h-16 border-4 border-indigo-400/20 border-t-indigo-500 rounded-full animate-spin mb-6"></div>
            <p className="text-white font-black uppercase tracking-widest text-sm animate-pulse">{t.processingHeader}...</p>
          </div>
        )}

        {status === 'idle' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center select-none p-12 text-center animate-in fade-in duration-500">
            {!fileUrl ? (
              <>
                <div className={`w-36 h-36 rounded-full shadow-inner flex items-center justify-center mb-8 border opacity-30 animate-pulse group ${isDark ? 'bg-white/10 border-white/20' : 'bg-white border-slate-100'}`}><svg className={`w-16 h-16 transition-all duration-700 group-hover:scale-125 group-hover:rotate-12 ${isDark ? 'text-white' : 'text-slate-300'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg></div>
                <h3 className={`text-xl font-black uppercase tracking-[0.4em] mb-4 opacity-50 ${textColor}`}>{t.noMedia}</h3>
                <p className={`text-xs font-bold max-w-sm leading-relaxed opacity-50 ${textColor}`}>{t.noMediaDesc}</p>
                <button onClick={() => setIsSidebarOpen(true)} className={`mt-10 px-10 py-4 ${activeColors.primary} text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-2xl hover:brightness-110 active:scale-95 transition-all group`}><svg className="w-4 h-4 mr-2 inline-block transition-transform group-hover:scale-125" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M4 6h16M4 12h16m-7 6h7"/></svg>{t.openMenu}</button>
              </>
            ) : (
              <div className="flex flex-col items-center opacity-80 scale-110">
                <div className={`w-24 h-24 rounded-[2rem] flex items-center justify-center mb-6 border shadow-xl animate-bounce group ${isDark ? 'bg-green-400/20 border-green-400/40 text-green-300' : 'bg-green-50 border-green-100 text-green-500'}`}><svg className="w-10 h-10 transition-transform duration-500 group-hover:scale-125 group-hover:rotate-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" /></svg></div>
                <h3 className={`text-2xl font-black uppercase tracking-[0.2em] mb-3 ${textColor}`}>{t.fileReady}</h3>
                <p className={`text-[11px] font-black text-white/60 uppercase tracking-widest bg-white/10 px-3 py-1 rounded-full mb-8 max-w-md truncate shadow-sm border border-white/10`}>{fileMeta.name}</p>
                <button onClick={processTranscription} className={`px-16 py-5 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white rounded-full text-sm font-black uppercase tracking-[0.2em] shadow-[0_20px_40px_-15px_rgba(0,0,0,0.3)] hover:shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] transition-all active:scale-95 border border-white/10 relative overflow-hidden group`}><span className="relative z-10">{t.startTranscribe}</span><div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div></button>
              </div>
            )}
          </div>
        )}

        {status === 'completed' && (
          <div ref={scrollContainerRef} onScroll={handleScroll} className="h-full w-full overflow-y-auto custom-scrollbar p-8 lg:p-16 xl:p-24 scroll-smooth relative z-10 animate-in slide-in-from-bottom-8 duration-700">
            <div className="max-w-6xl mx-auto">
              <div className={`p-10 md:p-16 lg:p-20 rounded-[3rem] border shadow-[0_25px_60px_-15px_rgba(0,0,0,0.15)] transition-all duration-700 group/content ${transcriptCardBg} ${cardBorder}`}>
                <div className="font-sans leading-relaxed">{renderFormattedTranscript(transcript)}</div>
              </div>
              <div className="h-40"></div>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-12 text-center animate-in fade-in duration-500">
            <div className="w-24 h-24 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mb-6 border border-red-500/20"><svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg></div>
            <h3 className="text-2xl font-black text-red-500 uppercase tracking-widest mb-4">এরর হয়েছে!</h3>
            <p className="text-sm font-bold text-slate-500 max-w-md leading-relaxed">{errorMessage}</p>
            <button onClick={() => setStatus('idle')} className="mt-8 px-10 py-3 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-black transition-all">নতুন করে চেষ্টা করুন</button>
          </div>
        )}
      </div>

      {status === 'completed' && (
        <div className="absolute right-8 bottom-1/2 translate-y-1/2 flex flex-col items-center z-50 pointer-events-none">
          <div className={`pointer-events-auto flex flex-col items-center bg-slate-900/90 backdrop-blur-2xl border border-white/10 rounded-full py-2 px-1 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] transition-all duration-500 scale-90 md:scale-100 ${scrollPercent > 5 && scrollPercent < 95 ? 'opacity-100 translate-x-0' : 'opacity-40 translate-x-4 hover:opacity-100 hover:translate-x-0'}`}>
            <button 
              onClick={scrollToTop} 
              className={`w-12 h-12 flex items-center justify-center rounded-full transition-all duration-500 mb-1 ${showScrollTop ? 'opacity-100 scale-100 text-white hover:bg-white/10' : 'opacity-0 scale-50 pointer-events-none'}`}
              title="Scroll to Top"
            >
              <svg className="w-6 h-6 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 15l7-7 7 7" /></svg>
            </button>
            <div className="flex flex-col items-center py-2 relative">
               <div className="w-0.5 h-16 bg-white/10 rounded-full overflow-hidden relative">
                  <div 
                    className={`absolute top-0 left-0 w-full transition-all duration-300 ${activeColors.primary}`}
                    style={{ height: `${scrollPercent}%` }}
                  ></div>
               </div>
               <span className="text-[9px] font-black text-white/40 mt-2 rotate-90 whitespace-nowrap tabular-nums">{scrollPercent}%</span>
            </div>
            <button 
              onClick={scrollToBottom} 
              className={`w-12 h-12 flex items-center justify-center rounded-full transition-all duration-500 mt-1 ${showScrollBottom ? 'opacity-100 scale-100 text-white hover:bg-white/10' : 'opacity-0 scale-50 pointer-events-none'}`}
              title="Scroll to Bottom"
            >
              <svg className="w-6 h-6 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7" /></svg>
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      <SummaryModal 
        isOpen={isSummaryOpen} 
        onClose={() => setIsSummaryOpen(false)} 
        transcript={transcript} 
        activeColors={activeColors} 
        isDark={isDark} 
        appLang={appLang}
        searchTerm={searchTerm}
        matchCount={matchCount}
        fileMeta={fileMeta}
        addToast={addToast}
        onSeek={onSeek}
        onModelUpdate={onModelUpdate}
        setIsAiLoading={setIsAiLoading}
      />
      <ReportModal 
        isOpen={isReportOpen} 
        onClose={() => setIsReportOpen(false)} 
        transcript={transcript} 
        activeColors={activeColors} 
        isDark={isDark} 
        appLang={appLang} 
        fileMeta={fileMeta}
        searchTerm={searchTerm}
        addToast={addToast}
        onModelUpdate={onModelUpdate}
        setIsAiLoading={setIsAiLoading}
      />
      <FullscreenAnalysis 
        isOpen={isAnalysisOpen}
        onClose={() => setIsAnalysisOpen(false)}
        history={history}
        transcript={transcript}
        isDark={isDark}
        activeColors={activeColors}
        appLang={appLang}
        renderFormattedTranscript={renderFormattedTranscript}
        loadHistoryItem={(h) => {
          setTranscript(h.transcript);
          setStatus('completed');
          setIsAnalysisOpen(false);
          addToast(appLang === 'bn' ? "হিস্টোরি লোড হয়েছে" : "History loaded", 'info');
        }}
      />
    </section>
  );
};
