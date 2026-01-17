
import React, { useState, useEffect } from 'react';
import { ApiKeyItem, getApiKeysFromDB, saveApiKeyToDB, removeApiKeyFromDB, resetFailedKeys } from './ApiKeyManager.ts';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDark: boolean;
  activeColors: any;
  appLang: 'bn' | 'en';
  addToast: (m: string, t: any) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, isDark, activeColors, appLang, addToast }) => {
  const [keys, setKeys] = useState<ApiKeyItem[]>([]);
  const [newKey, setNewKey] = useState('');
  const [newLabel, setNewLabel] = useState('');

  const loadKeys = async () => {
    const data = await getApiKeysFromDB();
    setKeys(data);
  };

  useEffect(() => {
    if (isOpen) loadKeys();
  }, [isOpen]);

  const handleAdd = async () => {
    if (!newKey.trim()) return;
    if (keys.length >= 10) {
      addToast(appLang === 'bn' ? 'সর্বোচ্চ ১০টি কি যোগ করা যাবে' : 'Maximum 10 keys allowed', 'warning');
      return;
    }
    const label = newLabel || `Key ${keys.length + 1}`;
    const updated = await saveApiKeyToDB(newKey, label);
    setKeys(updated);
    setNewKey('');
    setNewLabel('');
    addToast(appLang === 'bn' ? 'কি যোগ করা হয়েছে' : 'Key added successfully', 'success');
  };

  const handleDelete = async (id: string) => {
    const updated = await removeApiKeyFromDB(id);
    setKeys(updated);
    addToast(appLang === 'bn' ? 'কি ডিলিট করা হয়েছে' : 'Key deleted', 'info');
  };

  const handleReset = async () => {
    const updated = await resetFailedKeys();
    setKeys(updated);
    addToast(appLang === 'bn' ? 'লিমিট রিসেট করা হয়েছে' : 'Limits reset successfully', 'success');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xl animate-in fade-in duration-300">
      <div className={`w-full max-w-xl rounded-[3rem] border shadow-2xl overflow-hidden flex flex-col ${isDark ? 'bg-[#877E7C] border-white/20' : 'bg-white border-slate-200'}`}>
        <header className="px-10 py-8 bg-slate-950 text-white flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-2xl font-black uppercase tracking-tight font-stylish-bn">সিস্টেম সেটিংস</h2>
            <p className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em] mt-1">API KEY MANAGEMENT & ROTATION</p>
          </div>
          <button onClick={onClose} className="w-12 h-12 flex items-center justify-center hover:bg-white/10 rounded-full transition-all">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </header>

        <div className="flex-1 p-10 overflow-y-auto custom-scrollbar space-y-8">
          {/* Active Rotation Info */}
          <div className="bg-indigo-600/10 p-6 rounded-3xl border border-indigo-600/20">
             <div className="flex items-center gap-3 mb-2">
               <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></div>
               <span className="text-[11px] font-black uppercase tracking-widest text-indigo-600">Smart Rotation Enabled</span>
             </div>
             <p className="text-[10px] font-bold text-slate-500 leading-relaxed">আপনার যোগ করা প্রতিটি কি অটোমেটিক রোটেশন হবে। এতে কোটা লিমিট হওয়ার ঝুঁকি কমবে এবং কাজের গতি বাড়বে।</p>
          </div>

          {/* Add New Key */}
          <div className="space-y-4">
            <h4 className="text-[12px] font-black uppercase tracking-widest opacity-40 px-2">নতুন কি যোগ করুন</h4>
            <div className="flex flex-col gap-3">
               <input 
                type="text" 
                placeholder="এপিআই কি (API Key) এখানে দিন" 
                value={newKey}
                onChange={(e) => setNewKey(e.target.value)}
                className={`w-full px-6 py-4 rounded-2xl text-sm font-bold border transition-all ${isDark ? 'bg-white/5 border-white/10 text-white focus:bg-white/10' : 'bg-slate-50 border-slate-200 focus:bg-white'}`}
               />
               <div className="flex gap-3">
                  <input 
                    type="text" 
                    placeholder="নাম (যেমন: Key 1)" 
                    value={newLabel}
                    onChange={(e) => setNewLabel(e.target.value)}
                    className={`flex-1 px-6 py-4 rounded-2xl text-sm font-bold border transition-all ${isDark ? 'bg-white/5 border-white/10 text-white focus:bg-white/10' : 'bg-slate-50 border-slate-200 focus:bg-white'}`}
                  />
                  <button 
                    onClick={handleAdd}
                    disabled={!newKey.trim()}
                    className={`px-8 rounded-2xl ${activeColors.primary} text-white font-black uppercase text-xs tracking-widest transition-all hover:scale-105 active:scale-95 disabled:opacity-50`}
                  >
                    ADD
                  </button>
               </div>
            </div>
          </div>

          {/* Key List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between px-2">
              <h4 className="text-[12px] font-black uppercase tracking-widest opacity-40">ম্যানুয়াল কি লিস্ট ({keys.length}/10)</h4>
              <button onClick={handleReset} className="text-[10px] font-black text-indigo-500 hover:underline">রিসেট লিমিট</button>
            </div>
            
            <div className="space-y-3">
              {keys.length === 0 ? (
                <p className="text-center py-10 text-xs font-bold opacity-20 uppercase tracking-widest italic">কোন ম্যানুয়াল কি নেই</p>
              ) : (
                keys.map((k, idx) => (
                  <div key={k.id} className={`p-5 rounded-3xl border flex items-center justify-between transition-all group ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-slate-200 shadow-sm'}`}>
                    <div className="flex items-center gap-4">
                       <div className={`w-3 h-3 rounded-full ${k.status === 'active' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)]'}`}></div>
                       <div>
                         <p className="text-xs font-black uppercase tracking-wider">{k.label}</p>
                         <p className="text-[10px] font-mono opacity-30 mt-1">****{k.key.slice(-6)}</p>
                       </div>
                    </div>
                    <button onClick={() => handleDelete(k.id)} className="p-3 text-red-500 hover:bg-red-500/10 rounded-xl transition-all">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <footer className="p-8 border-t border-white/5 bg-slate-950/5 flex justify-end">
          <button onClick={onClose} className="px-10 py-4 bg-slate-900 text-white rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-black transition-all">বন্ধ করুন</button>
        </footer>
      </div>
    </div>
  );
};
