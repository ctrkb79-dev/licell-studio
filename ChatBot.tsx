
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { getActiveProvider, markProviderAsLimited, incrementTotalCalls } from './ApiKeyManager.ts';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
}

export const ChatBot: React.FC<{ activeColors: any; isDark: boolean; appLang: 'bn' | 'en'; onModelUpdate?: () => void; setIsAiLoading?: (loading: boolean) => void }> = ({ activeColors, isDark, appLang, onModelUpdate, setIsAiLoading }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [imgError, setImgError] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: appLang === 'bn' ? 'আসসালামু আলাইকুম! আমি আপনার ডিজিটাল অ্যাসিস্ট্যান্ট। আমি আপনাকে কীভাবে সাহায্য করতে পারি?' : 'Assalamu Alaikum! I am your Digital Assistant. How can I help you today?',
      sender: 'ai',
      timestamp: new Date()
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const ASSISTANT_LOGO_URL = "https://cdn-icons-png.flaticon.com/512/4712/4712139.png";

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSendMessage = async () => {
    if (!input.trim() || isTyping) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      text: input,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    const currentInput = input;
    setInput('');
    setIsTyping(true);
    if (setIsAiLoading) setIsAiLoading(true);

    const prompt = `You are a professional digital assistant for this Transcription Studio application. 
    Your task is to help users with audio/video transcription queries, app features, and technical support.
    
    IDENTITY GUIDELINES:
    - Name: Digital Assistant (ডিজিটাল অ্যাসিস্ট্যান্ট).
    - Do NOT mention any specific organizations or external identities.
    - If asked who you are, say you are the assistant for this studio.
    - Be polite, concise, and professional.
    - Language: Match the user's language (Bengali or English).
    
    User's query: ${currentInput}`;

    const executeChatCall = async (retryCount = 0): Promise<string> => {
      const MAX_RETRIES = 12; // Allow trying multiple keys/models
      const provider = await getActiveProvider();
      const ai = new GoogleGenAI({ apiKey: provider.key });
      
      try {
        const response: GenerateContentResponse = await ai.models.generateContent({
          model: provider.model,
          contents: prompt
        });
        
        // Successful call - increment global stats with purpose
        await incrementTotalCalls('ডিজিটাল অ্যাসিস্ট্যান্ট', provider.model, provider.source);
        if (onModelUpdate) onModelUpdate();
        return response.text || "";
      } catch (e: any) {
        // If 429 quota error, mark as limited and try the next available provider
        if (e.message?.includes('429') && retryCount < MAX_RETRIES) {
          await markProviderAsLimited(provider.key, provider.model);
          return executeChatCall(retryCount + 1);
        }
        throw e;
      }
    };

    try {
      const aiResponseText = await executeChatCall();
      
      const aiMsg: Message = {
        id: Date.now().toString(),
        text: aiResponseText || (appLang === 'bn' ? 'দুঃখিত, আমি বুঝতে পারিনি।' : 'Sorry, I could not understand.'),
        sender: 'ai',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (error: any) {
      console.error("ChatBot Error:", error);
      const errorMsg: Message = {
        id: Date.now().toString(),
        text: appLang === 'bn' 
          ? 'দুঃখিত, বর্তমানে সব এপিআই কি-র লিমিট শেষ হয়ে গেছে। দয়া করে কিছুক্ষণ পর চেষ্টা করুন।' 
          : 'Sorry, all API key limits are exhausted. Please try again later.',
        sender: 'ai',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
      if (setIsAiLoading) setIsAiLoading(false);
    }
  };

  const FallbackIcon = () => (
    <svg className={`w-10 h-10 ${activeColors.text}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  );

  return (
    <div className="fixed bottom-24 right-8 z-[100] flex flex-col items-end">
      {isOpen && (
        <div className={`mb-6 w-[400px] h-[600px] rounded-[3rem] border shadow-[0_40px_100px_-20px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden animate-in slide-in-from-bottom-12 duration-500 ease-out ${isDark ? 'bg-slate-900/90 border-white/10 backdrop-blur-2xl' : 'bg-white/95 border-slate-200 backdrop-blur-2xl'}`}>
          <header className="px-10 py-8 flex items-center justify-between bg-slate-950 text-white shrink-0 shadow-2xl relative overflow-hidden">
            <div className={`absolute top-0 right-0 w-32 h-32 ${activeColors.primary} opacity-20 blur-[60px] rounded-full`}></div>
            <div className="flex items-center gap-5 relative z-10">
              <div className="w-12 h-12 rounded-2xl bg-white/10 p-2 flex items-center justify-center border border-white/10 shadow-inner overflow-hidden">
                {!imgError ? (
                  <img 
                    src={ASSISTANT_LOGO_URL} 
                    alt="Bot" 
                    className="w-full h-full object-contain"
                    onError={() => setImgError(true)}
                  />
                ) : <FallbackIcon />}
              </div>
              <div>
                <h4 className="text-[14px] font-black uppercase tracking-[0.2em] font-stylish-bn leading-none">অ্যাসিস্ট্যান্ট</h4>
                <div className="flex items-center gap-2 mt-2">
                   <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                   <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">এআই সক্রিয়</span>
                </div>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="w-10 h-10 flex items-center justify-center hover:bg-white/10 rounded-full transition-all border border-white/5">
              <svg className="w-5 h-5 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </header>

          <div ref={scrollRef} className="flex-1 overflow-y-auto custom-scrollbar p-8 space-y-8 bg-transparent">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
                <div className={`max-w-[88%] px-6 py-4 rounded-[2.2rem] text-[14px] font-bold leading-relaxed shadow-sm font-stylish-bn ${
                  msg.sender === 'user' 
                  ? `${activeColors.primary} text-white rounded-tr-none shadow-indigo-500/20 shadow-lg` 
                  : `${isDark ? 'bg-white/5 border-white/10' : 'bg-slate-100 border-slate-200'} ${isDark ? 'text-white' : 'text-slate-800'} border rounded-tl-none`
                }`}>
                  {msg.text}
                </div>
                <span className="text-[9px] font-black uppercase tracking-widest mt-2.5 opacity-20 px-3 tabular-nums">
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
            {isTyping && (
              <div className="flex items-center gap-2.5 px-6 py-3 bg-slate-100/50 dark:bg-white/5 rounded-full w-fit">
                <div className="flex gap-1.5">
                  <div className={`w-2 h-2 ${activeColors.text.replace('text-', 'bg-')} rounded-full animate-bounce`}></div>
                  <div className={`w-2 h-2 ${activeColors.text.replace('text-', 'bg-')} rounded-full animate-bounce [animation-delay:0.2s]`}></div>
                  <div className={`w-2 h-2 ${activeColors.text.replace('text-', 'bg-')} rounded-full animate-bounce [animation-delay:0.4s]`}></div>
                </div>
              </div>
            )}
          </div>

          <div className={`p-8 border-t ${isDark ? 'border-white/10 bg-black/20' : 'border-slate-100 bg-slate-50/50'} shrink-0`}>
            <div className="relative flex items-center bg-white dark:bg-white/5 rounded-[1.8rem] border border-slate-200 dark:border-white/10 p-1.5 shadow-2xl focus-within:ring-4 focus-within:ring-indigo-500/10 transition-all duration-300">
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder={appLang === 'bn' ? 'এখানে মেসেজ লিখুন...' : 'Type your message...'}
                className="bg-transparent border-none outline-none focus:ring-0 text-sm font-bold px-5 py-3.5 flex-1 placeholder:opacity-30 placeholder:uppercase placeholder:text-[10px]"
              />
              <button 
                onClick={handleSendMessage}
                disabled={!input.trim() || isTyping}
                className={`w-12 h-12 flex items-center justify-center rounded-2xl transition-all shadow-xl shrink-0 group/send ${input.trim() ? activeColors.primary + ' text-white hover:scale-105 active:scale-95' : 'bg-slate-100 text-slate-300'}`}
              >
                <svg className="w-5 h-5 transform rotate-90" fill="currentColor" viewBox="0 0 24 24"><path d="M2 21l21-9L2 3v7l15 2-15 2v7z"/></svg>
              </button>
            </div>
          </div>
        </div>
      )}

      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`w-18 h-18 rounded-full flex items-center justify-center shadow-[0_25px_60px_-15px_rgba(0,0,0,0.6)] transition-all active:scale-90 group relative overflow-hidden ring-4 ring-white/10 z-[110] ${isOpen ? 'bg-slate-950 scale-110' : 'bg-white hover:scale-110'}`}
        style={{ width: '72px', height: '72px' }}
      >
        {!isOpen ? (
          <>
            <div className="absolute inset-0 bg-indigo-600 opacity-0 group-hover:opacity-10 transition-opacity"></div>
            <div className="w-12 h-12 flex items-center justify-center relative z-10 p-1 animate-in zoom-in duration-700">
              {!imgError ? (
                <img 
                  src={ASSISTANT_LOGO_URL} 
                  alt="Assistant" 
                  className="w-full h-full object-contain"
                  onError={() => setImgError(true)}
                />
              ) : <FallbackIcon />}
            </div>
            <div className="absolute top-1 right-1 w-5 h-5 bg-indigo-600 rounded-full border-4 border-white animate-pulse shadow-lg flex items-center justify-center">
               <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
            </div>
          </>
        ) : (
          <svg className="w-10 h-10 text-white animate-in zoom-in duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7" />
          </svg>
        )}
      </button>
    </div>
  );
};
