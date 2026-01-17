
import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { initDB, getAllFromStore, addToStore, STORES, deleteFromStore } from './db.ts';

import { SpiderWebBackground } from './Background.tsx';
import { Header } from './Header.tsx';
import { Sidebar } from './Sidebar.tsx';
import { TranscriptOutput } from './TranscriptOutput.tsx';
import { ExpandedHistory } from './ExpandedHistory.tsx';
import { ProcessingView } from './ProcessingView.tsx';
import { Footer } from './Footer.tsx';
import { ChatBot } from './ChatBot.tsx';
import { SettingsModal } from './SettingsModal.tsx';
import { InformationModal } from './InformationModal.tsx';
import { DataManagementSystem } from './DataManagement/DataManagementSystem.tsx';
import { getActiveProvider, markKeyAsFailed, incrementTotalCalls, getTotalCalls } from './ApiKeyManager.ts';

// ... (Rest of interfaces remain same)
interface HistoryItem {
  id: string;
  fileName: string;
  transcript: string;
  date: string;
  timeTaken: string;
  size: string;
  duration: string;
  extension: string;
}

interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

const App = () => {
  // VIEW STATE: 'studio' = Transcription, 'admin' = Data Management
  const [currentView, setCurrentView] = useState<'studio' | 'admin'>('studio');

  // ... (Existing States)
  const [status, setStatus] = useState<'idle' | 'processing' | 'completed' | 'error'>('idle');
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState('');
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [fileMeta, setFileMeta] = useState({ size: '', duration: '', ext: '', name: '' });
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [progress, setProgress] = useState(0);
  const [currentStage, setCurrentStage] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [appLang, setAppLang] = useState<'bn' | 'en'>('bn');
  const [theme, setTheme] = useState<'default' | 'soft-dark'>('default');
  const [isHistoryFullscreen, setIsHistoryFullscreen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isInformationOpen, setIsInformationOpen] = useState(false);
  // Removed isDataManagementOpen modal state, replaced with view switching
  const [accentColor, setAccentColor] = useState<'indigo' | 'emerald' | 'rose' | 'amber' | 'slate'>('indigo');
  const [sidebarSide, setSidebarSide] = useState<'left' | 'right'>('left');
  const [glassEffect, setGlassEffect] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentMatchIndex, setCurrentMatchIndex] = useState(0);
  const [matchCount, setMatchCount] = useState(0);
  const [histSearch, setHistSearch] = useState('');
  const [histDateFilter, setHistDateFilter] = useState('');
  const [fontSize, setFontSize] = useState(19);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [showScrollBottom, setShowScrollBottom] = useState(true);
  const [scrollPercent, setScrollPercent] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [estimatedSeconds, setEstimatedSeconds] = useState(0);
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [finalTimeDisplay, setFinalTimeDisplay] = useState('');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [activeApiKeySource, setActiveApiKeySource] = useState('Checking...');
  const [activeModelName, setActiveModelName] = useState('Checking...');
  const [totalApiCalls, setTotalApiCalls] = useState(0);
  const [isAiLoading, setIsAiLoading] = useState(false);
  
  const [activeTranscriptSourceMeta, setActiveTranscriptSourceMeta] = useState<any>(null);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [transformingType, setTransformingType] = useState<'translate' | 'encoding' | null>(null);

  const timerRef = useRef<number | null>(null);
  const progressTimerRef = useRef<number | null>(null);
  const stageRotationTimerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const transcriptSearchInputRef = useRef<HTMLInputElement>(null);

  // ... (Theme logic)
  const isDark = theme === 'soft-dark';
  const bgColor = isDark ? 'bg-[#877E7C]' : 'bg-white';
  const mainBgColor = isDark ? 'bg-gradient-to-br from-[#877E7C] via-[#948b89] to-[#7a7270]' : 'bg-white';
  const textColor = isDark ? 'text-white' : 'text-slate-900';
  const subTextColor = isDark ? 'text-white/70' : 'text-slate-500';
  const cardBg = isDark ? 'bg-white/10' : 'bg-white';
  const cardBorder = isDark ? 'border-white/20' : 'border-slate-200';
  const transcriptCardBg = isDark ? (glassEffect ? 'bg-[#877E7C]/80 backdrop-blur-xl' : 'bg-[#877E7C]') : (glassEffect ? 'bg-white/80 backdrop-blur-md' : 'bg-white');

  const colorMap: any = {
    indigo: { primary: 'bg-indigo-600', hover: 'hover:bg-indigo-700', text: 'text-indigo-600', border: 'border-indigo-500', ring: 'ring-indigo-500', soft: 'bg-indigo-500/20' },
    emerald: { primary: 'bg-emerald-600', hover: 'hover:bg-emerald-700', text: 'text-emerald-600', border: 'border-emerald-500', ring: 'ring-emerald-500', soft: 'bg-emerald-500/20' },
    rose: { primary: 'bg-rose-600', hover: 'hover:bg-rose-700', text: 'text-rose-600', border: 'border-rose-500', ring: 'ring-rose-500', soft: 'bg-rose-500/20' },
    amber: { primary: 'bg-amber-600', hover: 'hover:bg-amber-700', text: 'text-amber-600', border: 'border-amber-500', ring: 'ring-amber-500', soft: 'bg-amber-500/20' },
    slate: { primary: 'bg-slate-700', hover: 'hover:bg-slate-800', text: 'text-slate-700', border: 'border-slate-600', ring: 'ring-slate-600', soft: 'bg-slate-600/20' },
  };
  const activeColors = colorMap[accentColor];

  // ... (Toast logic)
  const addToast = useCallback((message: string, type: Toast['type'] = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  }, []);

  // ... (API Key Logic)
  const updateApiKeyInfo = useCallback(async () => {
    const provider = await getActiveProvider();
    setActiveApiKeySource(provider.source);
    setActiveModelName(provider.model);
    const total = await getTotalCalls();
    setTotalApiCalls(total);
  }, []);

  useEffect(() => {
    updateApiKeyInfo();
  }, [isSettingsOpen, updateApiKeyInfo]);

  // ... (Audio Logic)
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const handleTimeUpdate = () => setAudioCurrentTime(audio.currentTime);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    return () => audio.removeEventListener('timeupdate', handleTimeUpdate);
  }, [fileUrl]);

  // ... (Translation Map)
  const t = useMemo(() => ({
    studio: "STUDIO", subTitle: "VERBATIM TRANSCRIPTION v4.0", systemStatus: appLang === 'bn' ? "সিস্টেম স্ট্যাটাস" : "System Status",
    online: appLang === 'bn' ? "• অনলাইন" : "• ONLINE", busy: appLang === 'bn' ? "• ব্যস্ত" : "• BUSY",
    audioVideoFile: appLang === 'bn' ? "অডিও/ভিডিও ফাইল" : "Audio/Video File", clickToUpload: appLang === 'bn' ? "এখানে ক্লিক করে ফাইল সিলেক্ট করুন" : "Click here to select file",
    fileInfo: appLang === 'bn' ? "ফাইল তথ্য" : "File Info", nameLabel: appLang === 'bn' ? "নাম:" : "Name:", sizeLabel: appLang === 'bn' ? "সাইজ:" : "Size:", durationLabel: appLang === 'bn' ? "দৈর্ঘ্য:" : "Duration:",
    startTranscribe: appLang === 'bn' ? "ট্রান্সক্রাইব শুরু করুন" : "Start Transcribe", processingTranscribe: appLang === 'bn' ? "ট্রান্সক্রাইবিং চলছে..." : "Transcribing...",
    history: appLang === 'bn' ? "হিস্টোরি" : "History", itemsLogged: "ITEMS LOGGED", empty: appLang === 'bn' ? "খালি" : "Empty",
    outputTranscript: appLang === 'bn' ? "আউটপুট ট্রান্সক্রিপ্ট" : "Output Transcript", searchPlaceholder: appLang === 'bn' ? "খুঁজুন..." : "Find...",
    download: appLang === 'bn' ? "ডাউনলোড" : "Download", noMedia: appLang === 'bn' ? "মিডিয়া পাওয়া যায়নি" : "No Media Detected",
    noMediaDesc: appLang === 'bn' ? "শুরু করতে সাইডবার থেকে অডিও বা ভিডিও ফাইল সিলেক্ট করুন।" : "Select a file to start.",
    openMenu: appLang === 'bn' ? "ফাইল মেনু" : "File Menu", heroText: appLang === 'bn' ? "সীমান্তের অতন্দ্র প্রহরী" : "The Sentinel",
    processingTitle: appLang === 'bn' ? "ট্রান্সক্রিপশন চলছে..." : "Transcription in Progress...", proMode: "PRO CORE ACTIVE", serverStatus: "SERVER: VITE STABLE",
    expand: "Expand", close: appLang === 'bn' ? "বন্ধ করুন" : "Close", fileReady: "File Ready", searchHist: appLang === 'bn' ? "হিস্টোরিতে খুঁজুন..." : "Search history...",
    toggleTheme: "Theme", settings: "Settings", accentLabel: "Accent", sidebarPosLabel: "Sidebar Position", glassLabel: "Glass Effect", historyLabelDate: "Date",
    deleteConfirm: "Confirm Delete?",
    processingHeader: appLang === 'bn' ? "প্রসেসিং" : "PROCESSING",
    completionTitle: appLang === 'bn' ? "ট্রান্সক্রিপশন সফল!" : "Transcription Success!",
    timeTakenLabel: appLang === 'bn' ? "মোট সময় লেগেছে:" : "Total Time Taken:",
    okBtn: appLang === 'bn' ? "ঠিক আছে" : "OK",
    translateBtn: appLang === 'bn' ? "অনুবাদ" : "Translate",
    convertBtn: appLang === 'bn' ? "কনভার্ট" : "Convert",
  }), [appLang]);

  // ... (Processing Messages)
  const processingMessages = useMemo(() => appLang === 'bn' ? [
    "অডিও বিশ্লেষণ করা হচ্ছে...", "ধ্বনি শনাক্তকরণ মডেল সক্রিয় হচ্ছে...", "ব্যাকগ্রাউন্ড নয়েজ ফিল্টারিং চলছে...", "ভাষা গঠনশৈলী পরীক্ষা করা হচ্ছে...", "ফাইনাল ট্রান্সক্রিপ্ট প্রস্তুত করা হচ্ছে...",
  ] : ["Analyzing audio...", "Activating model...", "Filtering noise...", "Checking structure...", "Finalizing transcript..."], [appLang]);

  // ... (History Refresh Logic - KEEP IndexedDB for Client Side History only)
  const refreshHistory = async () => {
    try {
      const data = await getAllFromStore(STORES.HISTORY);
      setHistory(data);
    } catch (err) {
      console.error("DB Refresh Error:", err);
    }
  };

  useEffect(() => {
    const startApp = async () => {
      try {
        await initDB();
        await refreshHistory();
        const total = await getTotalCalls();
        setTotalApiCalls(total);
        updateApiKeyInfo();
      } catch (e) {
        addToast(appLang === 'bn' ? "সিস্টেম লোড ব্যর্থ হয়েছে।" : "System loading failed.", 'error');
      }
    };
    startApp();
  }, [appLang, addToast, updateApiKeyInfo]);

  // ... (Helper Functions: saveHistory, deleteHistoryItem, formatTime, handleSeek, transformTranscript, processTranscription, handleFileChange, resetAll, search logic, scroll logic, renderFormattedTranscript)
  const saveHistory = async (item: HistoryItem) => {
    try {
      await addToStore(STORES.HISTORY, item);
      await refreshHistory();
    } catch (err) {
      console.error("Save Error:", err);
      addToast(appLang === 'bn' ? "হিস্টোরি সেভ করা যায়নি।" : "Failed to save history.", 'error');
    }
  };

  const deleteHistoryItem = async (id: string) => {
    try {
      await deleteFromStore(STORES.HISTORY, id);
      await refreshHistory();
      addToast(appLang === 'bn' ? "হিস্টোরি থেকে ডিলিট করা হয়েছে।" : "Deleted from history.", 'warning');
    } catch (err) {
      console.error("Delete Error:", err);
    }
  };

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSeek = (timeStr: string) => {
    if (!audioRef.current || !timeStr) return;
    const [m, s] = timeStr.split(':').map(Number);
    const totalSecs = (m * 60) + s;
    audioRef.current.currentTime = Math.max(0, totalSecs - 3);
    audioRef.current.play();
  };

  const transformTranscript = async (type: 'translate' | 'encoding') => {
    if (!transcript || transformingType) return;
    setTransformingType(type);
    setIsAiLoading(true);
    
    let retryCount = 0;
    const MAX_RETRIES = 12;

    const executeCall = async () => {
      let provider = await getActiveProvider();
      setActiveApiKeySource(provider.source);
      setActiveModelName(provider.model);
      
      const ai = new GoogleGenAI({ apiKey: provider.key });
      const prompt = type === 'translate' 
        ? `Translate this transcript between Bengali and English. Keep speakers/timestamps: \n\n${transcript}`
        : `Convert Bengali text between Unicode and Bijoy: \n\n${transcript}`;
      
      try {
        const response: GenerateContentResponse = await ai.models.generateContent({ 
          model: provider.model, 
          contents: prompt 
        });
        const calls = await incrementTotalCalls(type === 'translate' ? 'টেক্সট অনুবাদ' : 'এনকোডিং পরিবর্তন', provider.model, provider.source);
        setTotalApiCalls(calls);
        return response.text;
      } catch (e: any) {
        // Expanded error handling for 403 (Permission Denied) and 404 (Not Found)
        if ((e.message?.includes('400') || e.message?.includes('403') || e.message?.includes('404') || e.message?.includes('429')) && retryCount < MAX_RETRIES) {
          const typeStr = (e.message.includes('400') || e.message.includes('403') || e.message.includes('404')) ? 'invalid' : 'limited';
          await markKeyAsFailed(provider.key, typeStr);
          addToast(appLang === 'bn' ? `কি পরিবর্তন হচ্ছে... (${retryCount + 1})` : `Switching Key... (${retryCount + 1})`, 'warning');
          retryCount++;
          return executeCall(); 
        }
        throw e;
      }
    };

    try {
      const result = await executeCall();
      if (result) {
        setTranscript(result);
        addToast(appLang === 'bn' ? "সফলভাবে রূপান্তর করা হয়েছে" : "Transformed successfully", 'success');
      }
    } catch (e: any) {
      console.error(e);
      addToast(appLang === 'bn' ? "রূপান্তর ব্যর্থ হয়েছে (সকল কি লিমিট শেষ/অকার্যকর)" : "Transformation failed (All keys failed)", 'error');
    } finally {
      setTransformingType(null);
      setIsAiLoading(false);
      updateApiKeyInfo();
    }
  };

  const processTranscription = async () => {
    const file = fileInputRef.current?.files?.[0];
    if (!file) return;
    setStatus('processing');
    setIsAiLoading(true);
    setProgress(5);
    setSeconds(0);
    const startTime = Date.now();
    const fileSizeMB = file.size / (1024 * 1024);
    setEstimatedSeconds(Math.round(15 + (fileSizeMB * 5)));
    timerRef.current = window.setInterval(() => setSeconds(s => s + 1), 1000);
    let messageIndex = 0;
    setCurrentStage(processingMessages[0]);
    stageRotationTimerRef.current = window.setInterval(() => {
        messageIndex = (messageIndex + 1) % processingMessages.length;
        setCurrentStage(processingMessages[messageIndex]);
    }, 4000);

    try {
      const base64Data = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve((reader.result as string).split(',')[1]);
        reader.readAsDataURL(file);
      });
      
      progressTimerRef.current = window.setInterval(() => setProgress(p => p < 98 ? p + 0.3 : p), 600);

      let retryCount = 0;
      const MAX_RETRIES = 12;

      const executeTranscription = async (): Promise<string | undefined> => {
        const provider = await getActiveProvider();
        setActiveApiKeySource(provider.source);
        setActiveModelName(provider.model);
        
        const ai = new GoogleGenAI({ apiKey: provider.key });
        const requestData = {
          model: provider.model,
          contents: { parts: [{ inlineData: { mimeType: file.type, data: base64Data } }, { text: `Transcribe in ${appLang === 'bn' ? 'Bengali' : 'English'}. Format as "**Speaker X [MM:SS]:**".` }] }
        };

        try {
          const response: GenerateContentResponse = await ai.models.generateContent(requestData);
          const calls = await incrementTotalCalls('অডিও ট্রান্সক্রিপশন', provider.model, provider.source);
          setTotalApiCalls(calls);
          return response.text;
        } catch (e: any) {
          // Expanded error handling for 403 (Permission Denied) and 404 (Not Found)
          if ((e.message?.includes('400') || e.message?.includes('403') || e.message?.includes('404') || e.message?.includes('429')) && retryCount < MAX_RETRIES) {
            const errorType = (e.message.includes('400') || e.message.includes('403') || e.message.includes('404')) ? 'invalid' : 'limited';
            await markKeyAsFailed(provider.key, errorType);
            addToast(appLang === 'bn' ? `এপিআই কি সমস্যা (${retryCount + 1})। ব্যাকআপ কি ব্যবহার করা হচ্ছে...` : `API Key Issue (${retryCount + 1}). Switching...`, 'warning');
            retryCount++;
            return executeTranscription(); 
          }
          throw e; 
        }
      };

      const outputText = await executeTranscription();

      clearInterval(progressTimerRef.current!);
      clearInterval(timerRef.current!);
      clearInterval(stageRotationTimerRef.current!);
      
      const actualElapsedSeconds = Math.round((Date.now() - startTime) / 1000);
      const finalTimeStr = formatTime(actualElapsedSeconds);
      setFinalTimeDisplay(finalTimeStr);
      setProgress(100);
      setTranscript(outputText || '');
      setStatus('completed');
      setShowCompletionModal(true);
      
      const newHistoryItem = { 
        id: Date.now().toString(), 
        fileName: file.name, 
        transcript: outputText || '', 
        date: new Date().toISOString(), 
        timeTaken: finalTimeStr, 
        size: fileMeta.size, 
        duration: fileMeta.duration, 
        extension: fileMeta.ext 
      };
      
      setActiveTranscriptSourceMeta({
          name: file.name,
          size: fileMeta.size,
          duration: fileMeta.duration
      });
      
      await saveHistory(newHistoryItem);
    } catch (e: any) {
      if (progressTimerRef.current) clearInterval(progressTimerRef.current);
      if (timerRef.current) clearInterval(timerRef.current);
      if (stageRotationTimerRef.current) clearInterval(stageRotationTimerRef.current);
      let userMsg = e.message || 'Error occurred.';
      if (e.message?.includes('400') || e.message?.includes('403') || e.message?.includes('404') || e.message?.includes('429')) {
          userMsg = appLang === 'bn' ? "সকল এপিআই কি ব্যর্থ হয়েছে। দয়া করে নতুন কি যোগ করুন।" : "All API keys failed. Please add valid keys.";
      }
      setError(userMsg);
      setStatus('error');
    } finally {
      setIsAiLoading(false);
      updateApiKeyInfo();
    }
  };

  const handleFileChange = (e: any) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setFileUrl(url);
    const sizeStr = (file.size / 1e6).toFixed(2) + ' MB';
    setFileMeta({ name: file.name, size: sizeStr, ext: file.name.split('.').pop() || '', duration: '...' });
    const tempAudio = new Audio(url);
    tempAudio.onloadedmetadata = () => {
        const mins = Math.floor(tempAudio.duration / 60);
        const secs = Math.floor(tempAudio.duration % 60);
        const durStr = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        setFileMeta(prev => ({ ...prev, duration: durStr }));
    };
    setStatus('idle');
    setError('');
  };

  const resetAll = () => {
    setFileUrl(null);
    setTranscript('');
    setStatus('idle');
    setFileMeta({ name: '', size: '', ext: '', duration: '' });
    setActiveTranscriptSourceMeta(null);
  };

  useEffect(() => {
    if (!searchTerm || !transcript) {
      setMatchCount(0);
      return;
    }
    const matches = transcript.match(new RegExp(searchTerm, 'gi'));
    setMatchCount(matches ? matches.length : 0);
  }, [searchTerm, transcript]);

  const goToNextMatch = () => {
    if (matchCount === 0) return;
    const nextIdx = (currentMatchIndex + 1) % matchCount;
    setCurrentMatchIndex(nextIdx);
    scrollToMatch(nextIdx);
  };

  const goToPrevMatch = () => {
    if (matchCount === 0) return;
    const prevIdx = (currentMatchIndex - 1 + matchCount) % matchCount;
    setCurrentMatchIndex(prevIdx);
    scrollToMatch(prevIdx);
  };

  const scrollToMatch = (idx: number) => {
    const el = document.getElementById(`match-${idx}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    const totalScrollable = scrollHeight - clientHeight;
    setScrollPercent(totalScrollable > 0 ? Math.round((scrollTop / totalScrollable) * 100) : 0);
    setShowScrollTop(scrollTop > 200);
    setShowScrollBottom(scrollHeight - scrollTop - clientHeight > 200);
  };

  const filteredHistory = useMemo(() => history.filter(h => h.fileName.toLowerCase().includes(histSearch.toLowerCase()) || h.transcript.toLowerCase().includes(histSearch.toLowerCase())), [history, histSearch]);

  const renderFormattedTranscript = (text: string) => {
    const lines = text.split('\n');
    let globalMatchIdx = 0;
    
    const isMatchingAudio = fileUrl && activeTranscriptSourceMeta && 
                            fileMeta.name === activeTranscriptSourceMeta.name &&
                            fileMeta.size === activeTranscriptSourceMeta.size &&
                            fileMeta.duration === activeTranscriptSourceMeta.duration;

    const parseTime = (line: string) => {
      const match = line.match(/\[(\d{1,2}):(\d{2})\]/);
      if (match) return parseInt(match[1]) * 60 + parseInt(match[2]);
      return null;
    };

    const timeMarkedLines = lines.map(line => ({ text: line, time: parseTime(line) }));

    return timeMarkedLines.map((lineObj, i) => {
      const line = lineObj.text;
      const speakerMatch = line.match(/^\*\*(.*?)\*\*:(.*)$/);
      let content = line;
      let speakerNode = null;
      
      const nextLineTime = timeMarkedLines.slice(i + 1).find(l => l.time !== null)?.time ?? Infinity;
      const isActive = isMatchingAudio && status === 'completed' && lineObj.time !== null && audioCurrentTime >= lineObj.time && audioCurrentTime < nextLineTime;

      const baseTextClass = "text-black";

      if (speakerMatch) {
        speakerNode = <span className={`block font-black uppercase text-[10px] mb-0.5 tracking-widest ${baseTextClass} transition-colors duration-500`}>{speakerMatch[1]}</span>;
        content = speakerMatch[2].trim();
      }

      const highlightedContent = !searchTerm ? content : 
        content.split(new RegExp(`(${searchTerm})`, 'gi')).map((part, pidx) => {
          if (part.toLowerCase() === searchTerm.toLowerCase()) {
            const currentIdx = globalMatchIdx++;
            return <mark id={`match-${currentIdx}`} key={pidx} className={`rounded-sm px-0.5 transition-all ${currentIdx === currentMatchIndex ? 'bg-orange-500 text-white ring-2 ring-orange-300' : 'bg-yellow-200 text-slate-900'}`}>{part}</mark>;
          }
          return part;
        });

      return (
        <div 
          key={i} 
          id={isActive ? 'reading-active' : undefined}
          className={`mb-2 last:mb-0 transition-all duration-500 p-1 -mx-1 ${isActive ? 'bg-sky-400/5 ring-1 ring-sky-400/10 rounded-lg' : 'border border-transparent'}`}
        >
          {speakerNode}
          <div className="relative">
            <p 
              className={`leading-relaxed transition-all duration-500 px-0.5 py-0 rounded-md ${baseTextClass} ${isActive ? 'font-black bg-sky-400/5 underline decoration-sky-400/60 underline-offset-[4px] decoration-[1.5px]' : ''}`} 
              style={{ fontSize }}
            >
              {highlightedContent}
            </p>
            {isActive && (
              <div className="absolute -left-1.5 top-0 bottom-0 w-0.5 bg-sky-400 rounded-full"></div>
            )}
          </div>
        </div>
      );
    });
  };

  useEffect(() => {
    if (fileUrl && status === 'completed') {
      const activeEl = document.getElementById('reading-active');
      if (activeEl && scrollContainerRef.current) {
        activeEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [audioCurrentTime, fileUrl, status]);

  // --- SEPARATION LOGIC ---
  
  if (currentView === 'admin') {
    return (
      <div className="h-screen w-screen bg-slate-50 flex flex-col">
        {/* Simple Header for Admin Panel */}
        <div className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 shadow-sm z-50">
           <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-md">
                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"/></svg>
              </div>
              <h1 className="text-sm font-black uppercase text-slate-800 tracking-wide font-stylish-bn">ADMIN CONTROL PANEL</h1>
           </div>
           <button 
             onClick={() => setCurrentView('studio')}
             className="px-6 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-black uppercase tracking-widest transition-all shadow-lg active:scale-95 flex items-center gap-2"
           >
             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
             {appLang === 'bn' ? 'স্টুডিওতে ফিরুন' : 'Back to Studio'}
           </button>
        </div>
        
        {/* Independent Data Management System */}
        <div className="flex-1 overflow-hidden">
          <DataManagementSystem 
            isOpen={true} 
            onClose={() => setCurrentView('studio')} 
            activeColors={activeColors} 
            isDark={isDark} 
            addToast={addToast} 
            appLang={appLang} 
            isStandalone={true}
          />
        </div>
      </div>
    );
  }

  // --- TRANSCRIPTION STUDIO UI ---
  return (
    <div className={`flex flex-col h-screen ${bgColor} ${textColor} overflow-hidden font-sans transition-all duration-500`}>
      <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[100] flex flex-col items-center gap-4 pointer-events-none w-full max-w-sm px-4">
        {toasts.map(toast => (
          <div key={toast.id} className={`pointer-events-auto flex items-center gap-4 px-8 py-5 rounded-[2.5rem] shadow-2xl border backdrop-blur-3xl animate-in slide-in-from-top-6 fade-in duration-500 w-full ${toast.type === 'success' ? 'bg-emerald-500/30 border-emerald-500/50 text-emerald-100' : toast.type === 'error' ? 'bg-rose-500/30 border-rose-500/50 text-rose-100' : toast.type === 'warning' ? 'bg-amber-500/30 border-amber-500/50 text-amber-100' : 'bg-indigo-500/30 border-indigo-500/50 text-indigo-100'}`}>
            <div className={`w-3 h-3 rounded-full animate-pulse shrink-0 ${toast.type === 'success' ? 'bg-emerald-400' : toast.type === 'error' ? 'bg-rose-400' : toast.type === 'warning' ? 'bg-amber-400' : 'bg-indigo-400'}`}></div>
            <span className="text-[13px] font-black uppercase tracking-[0.15em] font-stylish-bn flex-1 text-center leading-tight">{toast.message}</span>
            <button onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))} className="ml-2 opacity-40 hover:opacity-100 p-1.5 hover:bg-white/10 rounded-full"><svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.5" d="M6 18L18 6M6 6l12 12" /></svg></button>
          </div>
        ))}
      </div>

      <Header 
        t={t} status={status} 
        isSidebarOpen={isSidebarOpen} setIsSidebarOpen={setIsSidebarOpen} 
        isSettingsOpen={isSettingsOpen} setIsSettingsOpen={setIsSettingsOpen} 
        isInformationOpen={isInformationOpen} setIsInformationOpen={setIsInformationOpen}
        // Removed separate modal state props for DataManagement
        setIsDataManagementOpen={() => setCurrentView('admin')} // Switching view instead
        isDark={isDark} setTheme={setTheme} appLang={appLang} setAppLang={setAppLang} activeColors={activeColors} 
      />
      <main className={`flex-1 flex overflow-hidden relative ${sidebarSide === 'right' ? 'flex-row-reverse' : 'flex-row'}`}>
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className={`fixed top-1/2 -translate-y-1/2 z-[45] w-7 h-20 ${activeColors.primary} text-white flex items-center justify-center shadow-2xl transition-all duration-700 ${sidebarSide === 'left' ? (isSidebarOpen ? 'left-[400px]' : 'left-0') : (isSidebarOpen ? 'right-[400px]' : 'right-0')} rounded-full hover:scale-110 active:scale-95 border border-white/20 hover:brightness-110`}><svg className={`w-5 h-5 transition-transform duration-700 ${sidebarSide === 'left' ? (isSidebarOpen ? 'rotate-180' : 'rotate-0') : (isSidebarOpen ? 'rotate-0' : 'rotate-180')}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.5" d="M9 5l7 7-7 7" /></svg></button>
        <Sidebar t={t} isSidebarOpen={isSidebarOpen} setIsSidebarOpen={setIsSidebarOpen} sidebarSide={sidebarSide} bgColor={bgColor} activeColors={activeColors} cardBg={cardBg} cardBorder={cardBorder} isDark={isDark} subTextColor={subTextColor} fileInputRef={fileInputRef} handleFileChange={handleFileChange} fileUrl={fileUrl} resetAll={resetAll} fileMeta={fileMeta} audioRef={audioRef} processTranscription={processTranscription} status={status} history={history} setIsHistoryFullscreen={setIsHistoryFullscreen} groupHistory={(items) => ({ "আর্কাইভ": items })} loadHistoryItem={(h) => { 
            setTranscript(h.transcript); 
            setStatus('completed'); 
            setIsSidebarOpen(false); 
            setActiveTranscriptSourceMeta({
                name: h.fileName,
                size: h.size,
                duration: h.duration
            });
            addToast(appLang === 'bn' ? "হিস্টোরি লোড হয়েছে" : "History loaded", 'info'); 
        }} appLang={appLang} />
        <div className="flex-1 flex flex-col relative overflow-hidden">
          <SpiderWebBackground opacity={isDark ? "opacity-[0.05]" : "opacity-[0.09]"} />
          {status === 'processing' && <ProcessingView t={t} isDark={isDark} textColor={textColor} activeColors={activeColors} progress={progress} currentStage={currentStage} elapsedSeconds={seconds} estimatedSeconds={estimatedSeconds} />}
          <TranscriptOutput 
            t={t} status={status} isSearchExpanded={false} setIsSearchExpanded={() => {}} 
            transcriptSearchInputRef={transcriptSearchInputRef} searchTerm={searchTerm} 
            handleSearchChange={(e) => setSearchTerm(e.target.value)} activeColors={activeColors} 
            downloadText={() => {}} setStatus={setStatus} setTranscript={setTranscript} 
            mainBgColor={mainBgColor} fileUrl={fileUrl} textColor={textColor} isDark={isDark} 
            setIsSidebarOpen={setIsSidebarOpen} fileMeta={fileMeta} processTranscription={processTranscription} 
            scrollContainerRef={scrollContainerRef} handleScroll={handleScroll} transcriptCardBg={transcriptCardBg} 
            cardBorder={cardBorder} renderFormattedTranscript={renderFormattedTranscript} transcript={transcript} 
            showScrollTop={showScrollTop} scrollToTop={() => scrollContainerRef.current?.scrollTo({top:0, behavior:'smooth'})} 
            showScrollBottom={showScrollBottom} scrollToBottom={() => scrollContainerRef.current?.scrollTo({top:scrollContainerRef.current.scrollHeight, behavior:'smooth'})}
            fontSize={fontSize} setFontSize={setFontSize} matchCount={matchCount} currentMatchIndex={currentMatchIndex}
            goToNextMatch={goToNextMatch} goToPrevMatch={goToPrevMatch} errorMessage={error}
            transformTranscript={transformTranscript} transformingType={transformingType} scrollPercent={scrollPercent}
            addToast={addToast} appLang={appLang} history={history} onSeek={handleSeek} onModelUpdate={updateApiKeyInfo} setIsAiLoading={setIsAiLoading}
          />
        </div>
      </main>
      {isHistoryFullscreen && <ExpandedHistory t={t} isDark={isDark} setIsHistoryFullscreen={setIsHistoryFullscreen} histSearch={histSearch} setHistSearch={setHistSearch} histDateFilter={histDateFilter} setHistDateFilter={setHistDateFilter} filteredHistory={filteredHistory} loadHistoryItem={(h) => { 
          setTranscript(h.transcript); 
          setStatus('completed'); 
          setIsHistoryFullscreen(false); 
          setActiveTranscriptSourceMeta({
              name: h.fileName,
              size: h.size,
              duration: h.duration
          });
          addToast(appLang === 'bn' ? "হিস্টোরি লোড হয়েছে" : "History loaded", 'info'); 
      }} activeColors={activeColors} />}
      {showCompletionModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-300"><div className="bg-slate-900 border border-white/10 rounded-[2.5rem] p-10 max-w-sm w-full shadow-2xl text-center animate-in zoom-in-95 duration-500"><div className="w-24 h-24 bg-green-500/20 text-green-400 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-inner ring-1 ring-green-400/20"><svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg></div><h2 className="text-2xl font-black text-white uppercase tracking-tight mb-4 font-stylish-bn">{t.completionTitle}</h2><div className="bg-white/5 rounded-2xl p-6 mb-8 border border-white/5"><p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-2">{t.timeTakenLabel}</p><p className="text-3xl font-black text-white tabular-nums">{finalTimeDisplay}</p></div><button onClick={() => setShowCompletionModal(false)} className={`w-full py-4 ${activeColors.primary} text-white rounded-2xl text-xs font-black uppercase tracking-[0.2em] shadow-2xl hover:brightness-110 active:scale-95 transition-all`}>{t.okBtn}</button></div></div>
      )}
      <Footer 
        t={t} 
        activeColors={activeColors} 
        activeApiKeySource={activeApiKeySource} 
        activeModelName={activeModelName} 
        totalApiCalls={totalApiCalls} 
        isAiLoading={isAiLoading}
        onKeyUpdate={updateApiKeyInfo} // Pass update callback
      />
      <ChatBot activeColors={activeColors} isDark={isDark} appLang={appLang} onModelUpdate={updateApiKeyInfo} setIsAiLoading={setIsAiLoading} />
      
      {/* Settings & Info Modals */}
      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        isDark={isDark} 
        activeColors={activeColors} 
        appLang={appLang} 
        addToast={addToast} 
      />
      <InformationModal 
        isOpen={isInformationOpen} 
        onClose={() => setIsInformationOpen(false)} 
        isDark={isDark} 
        activeColors={activeColors} 
        appLang={appLang} 
      />
    </div>
  );
};

export default App;
