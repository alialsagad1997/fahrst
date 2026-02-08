import React, { useState, useEffect, useRef } from 'react';
import { User, FileText, Hash, Plus, Mic, MicOff } from 'lucide-react';
import { FormData } from '../types';
import { useTheme } from '../context/ThemeContext';

interface RecordFormProps {
  onAdd: (data: FormData) => void;
  initialNextRecordNumber: string;
}

export const RecordForm: React.FC<RecordFormProps> = ({ onAdd, initialNextRecordNumber }) => {
  const { isDarkMode } = useTheme();
  const [form, setForm] = useState<FormData>({
    fullName: '',
    motherName: '',
    birthDate: '',
    recordNumber: initialNextRecordNumber,
    registryNumber: ''
  });
  
  // Voice State
  const [isListening, setIsListening] = useState(false);
  const [showVoiceModal, setShowVoiceModal] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Auto-fill record number when initialNextRecordNumber changes or on form reset
  useEffect(() => {
    setForm(prev => {
      // Only update if the field is empty or matches the previous auto-calculated value
      return { ...prev, recordNumber: initialNextRecordNumber };
    });
  }, [initialNextRecordNumber]);

  useEffect(() => {
      return () => {
          if (recognitionRef.current) recognitionRef.current.stop();
      };
  }, []);

  const handleSubmit = () => {
    if (form.fullName && form.recordNumber && form.registryNumber) {
      onAdd(form);
      setForm({ fullName: '', motherName: '', birthDate: '', recordNumber: '', registryNumber: '' });
      // The useEffect will catch the new initialNextRecordNumber prop change and fill it again
    }
  };

  const startVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window)) {
      alert("عذراً، متصفحك لا يدعم الإدخال الصوتي.");
      return;
    }

    setShowVoiceModal(true);
    const SpeechRecognition = (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'ar-SA';
    recognition.continuous = true;
    recognition.interimResults = true; 

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    
    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results)
        .map((result: any) => result[0].transcript)
        .join('');
      setForm(prev => ({ ...prev, fullName: transcript }));
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const stopVoiceInput = () => {
    if (recognitionRef.current) recognitionRef.current.stop();
    setIsListening(false);
    setShowVoiceModal(false);
  };

  const toggleVoiceInput = () => {
      if (isListening) {
        if (recognitionRef.current) recognitionRef.current.stop();
        setIsListening(false);
      } else {
        // Re-start logic if strictly needed, but simplest is to close and reopen or just call start
        // However, standard start() might throw if already started.
        // For simplicity in this modal flow:
        startVoiceInput();
      }
  };

  // Dynamic Styles
  const panelClass = isDarkMode
    ? "bg-[#1e1b4b]/60 border-white/10 shadow-lg shadow-black/20"
    : "bg-white/65 border-white shadow-xl";

  const labelClass = isDarkMode ? "text-indigo-200" : "text-slate-500";
  const titleClass = isDarkMode ? "text-white" : "text-slate-600";
  
  const inputClass = isDarkMode
    ? "bg-[#312e81]/50 text-white placeholder-indigo-400/50 border-indigo-500/20 focus:ring-amber-500/50"
    : "bg-slate-100/80 text-slate-700 placeholder-slate-400 border-transparent focus:ring-amber-400/50";

  const iconClass = isDarkMode ? "text-indigo-400" : "text-slate-400";

  return (
    <>
    <div className={`backdrop-blur-xl mx-4 rounded-[2rem] p-6 border-t transition-colors duration-500 ${panelClass}`}>
      <h2 className={`font-bold text-lg mb-6 text-right transition-colors ${titleClass}`}>إضافة قيد جديد</h2>

      <div className="space-y-4">
        {/* Full Name Input */}
        <div>
          <label className={`text-xs font-bold mb-2 block text-right pr-2 transition-colors ${labelClass}`}>الاسم الكامل</label>
          <div className="relative group">
            <input
              type="text"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              placeholder="ادخل الاسم هنا..."
              className={`w-full rounded-2xl py-4 pr-12 pl-12 text-right border focus:outline-none focus:ring-2 transition-all ${inputClass}`}
            />
            <User className="absolute right-4 top-1/2 -translate-y-1/2 text-amber-500" size={20} />
            <button 
              onClick={startVoiceInput}
              className={`absolute left-4 top-1/2 -translate-y-1/2 hover:scale-110 transition-transform ${iconClass}`}
            >
              <Mic size={20} />
            </button>
          </div>
        </div>
        
        {/* Numbers Row */}
        <div className="flex gap-4">
          <div className="flex-1">
            <label className={`text-xs font-bold mb-2 block text-right pr-2 transition-colors ${labelClass}`}>رقم السجل</label>
            <div className="relative">
              <input
                type="number"
                value={form.registryNumber}
                onChange={(e) => setForm({ ...form, registryNumber: e.target.value })}
                placeholder="0000"
                className={`w-full rounded-2xl py-4 pr-4 pl-10 text-center border focus:outline-none focus:ring-2 transition-all ${inputClass}`}
              />
              <FileText className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-500 opacity-70" size={18} />
            </div>
          </div>

          <div className="flex-1">
            <label className={`text-xs font-bold mb-2 block text-right pr-2 transition-colors ${labelClass}`}>رقم القيد</label>
            <div className="relative">
              <input
                type="number"
                value={form.recordNumber}
                onChange={(e) => setForm({ ...form, recordNumber: e.target.value })}
                placeholder="تلقائي"
                className={`w-full rounded-2xl py-4 pr-4 pl-10 text-center border focus:outline-none focus:ring-2 transition-all ${inputClass}`}
              />
              <Hash className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-500 opacity-70" size={18} />
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <button
          onClick={handleSubmit}
          className="w-full mt-6 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-2xl py-4 font-bold text-lg shadow-lg shadow-amber-500/30 active:scale-95 transition-transform flex items-center justify-center gap-2 hover:from-amber-400 hover:to-amber-500"
        >
          <Plus size={24} strokeWidth={3} />
          <span>حفظ القيد</span>
        </button>
      </div>
    </div>

    {/* VOICE INPUT POPUP MODAL (Consistent with Search) */}
    {showVoiceModal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 backdrop-blur-lg animate-fade-in p-6">
            <div className="w-full max-w-xs flex flex-col items-center">
                
                {/* Visualizer / Icon */}
                <div 
                  onClick={toggleVoiceInput}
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
                    {form.fullName ? (
                        <p className={`text-2xl font-bold leading-relaxed ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                            "{form.fullName}"
                        </p>
                    ) : (
                        <p className="text-slate-400">تحدث لإدخال الاسم...</p>
                    )}
                </div>

                {/* Close Button */}
                <button 
                   onClick={stopVoiceInput}
                   className="mt-8 bg-white/10 hover:bg-white/20 text-white px-8 py-3 rounded-full font-bold backdrop-blur-md transition-colors border border-white/10"
                >
                    حفظ وإغلاق
                </button>
            </div>
        </div>
      )}
    </>
  );
};