import React, { useState, useRef, useEffect } from 'react';
import { Trash2, Edit2, List, User, X, Search, Mic, Save, Calendar, Baby, FileText, Hash, MicOff } from 'lucide-react';
import { RecordItem } from '../types';
import { useTheme } from '../context/ThemeContext';

interface RecordListProps {
  records: RecordItem[];
  onDelete: (id: string) => void;
  onUpdate: (record: RecordItem) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const RecordList: React.FC<RecordListProps> = ({ records, onDelete, onUpdate, isOpen, onClose }) => {
  const { isDarkMode } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  
  // Voice State
  const [isListening, setIsListening] = useState(false);
  const [showVoiceModal, setShowVoiceModal] = useState(false);
  const recognitionRef = useRef<any>(null);

  const [selectedRecord, setSelectedRecord] = useState<RecordItem | null>(null);
  const [editForm, setEditForm] = useState<RecordItem | null>(null);

  // Stop voice when component unmounts or modal closes unexpectedly
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  if (!isOpen) return null;

  const filteredRecords = records.filter(r => 
    r.fullName.includes(searchQuery) || 
    r.recordNumber.includes(searchQuery) ||
    r.registryNumber.includes(searchQuery)
  );

  // --- Voice Search Logic ---
  const startVoiceSearch = () => {
    if (!('webkitSpeechRecognition' in window)) {
      alert("عذراً، متصفحك لا يدعم البحث الصوتي.");
      return;
    }

    setShowVoiceModal(true);
    const SpeechRecognition = (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'ar-SA';
    recognition.continuous = true; // Keep listening until stopped manually
    recognition.interimResults = true; // Show text as it's being spoken

    recognition.onstart = () => setIsListening(true);
    
    recognition.onend = () => {
       // If modal is still open but recognition stopped (e.g. silence), restart or just update state
       // For this requirement, we want manual stop, so we just update state visually
       // but typically we let the user restart if they want.
       setIsListening(false);
    };
    
    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results)
        .map((result: any) => result[0].transcript)
        .join('');
      setSearchQuery(transcript);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const stopVoiceSearch = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
    setShowVoiceModal(false);
  };

  const toggleVoiceSearch = () => {
      if (isListening) {
          stopVoiceSearch();
      } else {
          startVoiceSearch();
      }
  };

  const handleOpenDetail = (record: RecordItem) => {
    setSelectedRecord(record);
    setEditForm({ ...record });
  };

  const handleSaveUpdate = () => {
    if (editForm) {
      onUpdate(editForm);
      setSelectedRecord(null);
      setEditForm(null);
    }
  };

  const handleDeleteFromCard = () => {
    if (editForm) {
        if(confirm("هل أنت متأكد من حذف هذا السجل؟")) {
            onDelete(editForm.id);
            setSelectedRecord(null);
            setEditForm(null);
        }
    }
  };

  // Dynamic Styles
  const modalBg = isDarkMode ? "bg-[#1e1b4b]" : "bg-[#F0F4F9]";
  const headerBg = isDarkMode ? "bg-[#312e81]" : "bg-white";
  const textPrimary = isDarkMode ? "text-white" : "text-slate-800";
  const textSecondary = isDarkMode ? "text-indigo-300" : "text-slate-500";
  
  const cardClass = isDarkMode
    ? "bg-[#312e81]/40 border-white/5 hover:bg-[#312e81]/60"
    : "bg-white border-transparent hover:bg-slate-50 shadow-sm";

  const pillClass = isDarkMode
    ? "bg-[#1e1b4b]/50 text-amber-500 border border-indigo-500/20"
    : "bg-slate-100 text-slate-700 border-slate-200";

  const dividerClass = isDarkMode ? "border-indigo-500/30" : "border-slate-200";
  
  const searchInputClass = isDarkMode
    ? "bg-[#1e1b4b]/60 border-indigo-500/20 text-white placeholder-indigo-400/50 focus:ring-amber-500/50"
    : "bg-slate-100 border-slate-200 text-slate-700 placeholder-slate-400 focus:ring-amber-400/30";
    
  const inputClass = isDarkMode
    ? "bg-[#1e1b4b]/50 text-white border-indigo-500/20 focus:ring-amber-500/50"
    : "bg-slate-50 text-slate-700 border-slate-200 focus:ring-amber-400/30";

  const headerBtnClass = isDarkMode
    ? "bg-white/10 text-white hover:bg-white/20"
    : "bg-slate-100 text-slate-600 hover:bg-slate-200";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md animate-fade-in p-4">
      {/* Centered Modal Container */}
      <div 
        className={`w-full max-w-md h-[85%] max-h-[800px] shadow-2xl flex flex-col overflow-hidden animate-scale-up rounded-[2.5rem] ${modalBg}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className={`p-6 pb-4 shadow-lg z-10 ${headerBg}`}>
          <div className="flex justify-between items-center mb-6">
             {/* Title */}
             <div className="flex items-center gap-2">
               <div className="bg-amber-500/20 p-1.5 rounded-lg">
                  <List className="text-amber-500" size={20} />
               </div>
               <span className={`font-bold text-lg ${textPrimary}`}>سجل القيود</span>
             </div>

             {/* Close Button */}
             <div className="flex gap-2">
                <button 
                  onClick={onClose}
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${headerBtnClass}`}
                >
                  <X size={20} />
                </button>
             </div>
          </div>

          {/* Search Bar */}
          <div className="relative group">
             <input 
                type="text" 
                placeholder="بحث عن اسم، قيد..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full border rounded-2xl py-3 pr-12 pl-4 text-right focus:outline-none focus:ring-2 transition-all shadow-inner ${searchInputClass}`}
              />
             <div className={`absolute right-4 top-1/2 -translate-y-1/2 transition-colors ${isDarkMode ? 'text-indigo-400 group-focus-within:text-amber-500' : 'text-slate-400 group-focus-within:text-amber-500'}`}>
               <Search size={20} />
             </div>
             <div 
               onClick={startVoiceSearch}
               className={`absolute left-4 top-1/2 -translate-y-1/2 cursor-pointer transition-colors hover:scale-110 ${isDarkMode ? 'text-indigo-400 hover:text-amber-400' : 'text-slate-400 hover:text-amber-600'}`}
             >
               <Mic size={18} />
             </div>
           </div>
        </div>

        {/* Scrollable List Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 no-scrollbar">
          {filteredRecords.length > 0 ? (
            filteredRecords.map((record) => (
              <div 
                key={record.id} 
                onClick={() => handleOpenDetail(record)}
                className={`rounded-3xl p-4 flex justify-between items-center transition-all border cursor-pointer active:scale-95 ${cardClass}`}
              >
                <div className="pl-2 text-slate-400">
                    <Edit2 size={16} className="opacity-50" />
                </div>
                <div className={`flex-1 text-right pr-4 border-r-2 mr-2 ${dividerClass}`}>
                  <div className="flex items-center justify-start gap-2 mb-2">
                    <User size={16} className="text-amber-500" />
                    <h3 className={`font-bold text-lg ${textPrimary}`}>{record.fullName}</h3>
                  </div>
                  
                  <div className="flex justify-start gap-6 text-xs">
                    <div className="flex flex-col items-center">
                      <span className={`mb-1 ${textSecondary}`}>رقم السجل</span>
                      <span className={`font-bold px-2 py-0.5 rounded-md min-w-[30px] text-center ${pillClass}`}>
                        {record.registryNumber}
                      </span>
                    </div>
                    <div className="flex flex-col items-center">
                      <span className={`mb-1 ${textSecondary}`}>رقم القيد</span>
                      <span className={`font-bold px-2 py-0.5 rounded-md min-w-[30px] text-center ${pillClass}`}>
                        {record.recordNumber}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className={`flex flex-col items-center justify-center h-48 ${textSecondary}`}>
              <Search size={48} className="mb-4 opacity-20" />
              <p>لا توجد سجلات مطابقة</p>
            </div>
          )}
          <div className="h-4"></div>
        </div>
        
        <div className={`py-3 text-center text-[10px] ${textSecondary} border-t ${isDarkMode ? 'border-white/5' : 'border-slate-200'}`}>
           عدد السجلات: {filteredRecords.length}
        </div>
      </div>

      {/* DETAIL CARD MODAL */}
      {selectedRecord && editForm && (
        <div className="absolute inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-md animate-fade-in p-4">
             <div 
               className={`w-full max-w-sm rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden animate-scale-up ${modalBg}`}
               onClick={(e) => e.stopPropagation()}
             >
                <div className={`p-6 pb-4 ${headerBg} flex justify-between items-center`}>
                    <button 
                       onClick={() => setSelectedRecord(null)}
                       className={`w-10 h-10 rounded-full flex items-center justify-center ${headerBtnClass}`}
                    >
                        <X size={20} />
                    </button>
                    <h2 className={`text-lg font-bold ${textPrimary}`}>بطاقة القيد</h2>
                </div>

                <div className="p-6 space-y-4 overflow-y-auto no-scrollbar max-h-[70vh]">
                    <div className="flex gap-4">
                         <div className={`flex-1 p-3 rounded-2xl border flex flex-col items-center gap-1 ${isDarkMode ? 'bg-indigo-950/30 border-indigo-500/20' : 'bg-slate-50 border-slate-200'}`}>
                            <span className={`text-xs ${textSecondary}`}>رقم السجل</span>
                            <div className="flex items-center gap-2">
                                <input 
                                    type="text" 
                                    value={editForm.registryNumber}
                                    onChange={(e) => setEditForm({...editForm, registryNumber: e.target.value})}
                                    className={`w-full bg-transparent text-center font-bold outline-none ${textPrimary}`} 
                                />
                                <FileText size={14} className="text-amber-500" />
                            </div>
                         </div>
                         <div className={`flex-1 p-3 rounded-2xl border flex flex-col items-center gap-1 ${isDarkMode ? 'bg-indigo-950/30 border-indigo-500/20' : 'bg-slate-50 border-slate-200'}`}>
                            <span className={`text-xs ${textSecondary}`}>رقم القيد</span>
                            <div className="flex items-center gap-2">
                                <input 
                                    type="text" 
                                    value={editForm.recordNumber}
                                    onChange={(e) => setEditForm({...editForm, recordNumber: e.target.value})}
                                    className={`w-full bg-transparent text-center font-bold outline-none ${textPrimary}`} 
                                />
                                <Hash size={14} className="text-amber-500" />
                            </div>
                         </div>
                    </div>
                    <div>
                        <label className={`block text-right text-xs font-bold mb-2 pr-2 ${textSecondary}`}>الاسم الكامل</label>
                        <div className="relative">
                            <input 
                                type="text" 
                                value={editForm.fullName}
                                onChange={(e) => setEditForm({...editForm, fullName: e.target.value})}
                                className={`w-full rounded-xl py-3 pr-10 pl-4 text-right border outline-none focus:ring-2 transition-all ${inputClass}`}
                            />
                            <User size={18} className={`absolute right-3 top-1/2 -translate-y-1/2 ${textSecondary}`} />
                        </div>
                    </div>
                    <div>
                        <label className={`block text-right text-xs font-bold mb-2 pr-2 ${textSecondary}`}>اسم الأم</label>
                        <div className="relative">
                            <input 
                                type="text" 
                                value={editForm.motherName || ''}
                                onChange={(e) => setEditForm({...editForm, motherName: e.target.value})}
                                placeholder="إضافة اسم الأم"
                                className={`w-full rounded-xl py-3 pr-10 pl-4 text-right border outline-none focus:ring-2 transition-all ${inputClass}`}
                            />
                            <Baby size={18} className={`absolute right-3 top-1/2 -translate-y-1/2 ${textSecondary}`} />
                        </div>
                    </div>
                    <div>
                        <label className={`block text-right text-xs font-bold mb-2 pr-2 ${textSecondary}`}>المواليد</label>
                        <div className="relative">
                            <input 
                                type="text" 
                                value={editForm.birthDate || ''}
                                onChange={(e) => setEditForm({...editForm, birthDate: e.target.value})}
                                placeholder="إضافة المواليد"
                                className={`w-full rounded-xl py-3 pr-10 pl-4 text-right border outline-none focus:ring-2 transition-all ${inputClass}`}
                            />
                            <Calendar size={18} className={`absolute right-3 top-1/2 -translate-y-1/2 ${textSecondary}`} />
                        </div>
                    </div>
                    <div className="pt-4 flex gap-3">
                        <button 
                           onClick={handleDeleteFromCard}
                           className={`flex-1 py-3 rounded-xl flex items-center justify-center gap-2 text-red-500 bg-red-500/10 hover:bg-red-500 hover:text-white transition-colors`}
                        >
                            <Trash2 size={18} />
                            <span className="font-bold">حذف</span>
                        </button>
                        <button 
                           onClick={handleSaveUpdate}
                           className="flex-[2] py-3 rounded-xl flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 text-white font-bold shadow-lg shadow-amber-500/20 active:scale-95 transition-transform"
                        >
                            <Save size={18} />
                            <span>حفظ التعديلات</span>
                        </button>
                    </div>
                </div>
             </div>
        </div>
      )}

      {/* VOICE SEARCH POPUP MODAL */}
      {showVoiceModal && (
        <div className="absolute inset-0 z-[70] flex items-center justify-center bg-black/80 backdrop-blur-lg animate-fade-in p-6">
            <div className="w-full max-w-xs flex flex-col items-center">
                
                {/* Visualizer / Icon */}
                <div 
                  onClick={toggleVoiceSearch}
                  className={`relative w-24 h-24 rounded-full flex items-center justify-center cursor-pointer mb-8 transition-all duration-300 ${isListening ? 'bg-red-500 shadow-[0_0_50px_rgba(239,68,68,0.5)] scale-110' : 'bg-slate-700'}`}
                >
                   {isListening && (
                     <div className="absolute inset-0 rounded-full border-4 border-white/20 animate-ping"></div>
                   )}
                   {isListening ? <Mic size={40} className="text-white" /> : <MicOff size={40} className="text-slate-400" />}
                </div>

                {/* Status Text */}
                <h3 className="text-white font-bold text-xl mb-2">
                    {isListening ? "جاري الاستماع..." : "تم الإيقاف المؤقت"}
                </h3>
                <p className="text-slate-400 text-sm mb-8">اضغط على الأيقونة للإيقاف/التشغيل</p>

                {/* Result Display Box */}
                <div className={`w-full p-6 rounded-3xl min-h-[150px] flex items-center justify-center text-center border relative overflow-hidden ${isDarkMode ? 'bg-[#1e1b4b] border-indigo-500/30' : 'bg-white border-slate-200'}`}>
                    {searchQuery ? (
                        <p className={`text-2xl font-bold leading-relaxed ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                            "{searchQuery}"
                        </p>
                    ) : (
                        <p className="text-slate-400">تحدث للبحث...</p>
                    )}
                </div>

                {/* Close Button */}
                <button 
                   onClick={stopVoiceSearch}
                   className="mt-8 bg-white/10 hover:bg-white/20 text-white px-8 py-3 rounded-full font-bold backdrop-blur-md transition-colors border border-white/10"
                >
                    إغلاق واعتماد النص
                </button>
            </div>
        </div>
      )}
    </div>
  );
};