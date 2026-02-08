import React, { useState, useEffect, useMemo } from 'react';
import { Header } from './components/Header';
import { RecordForm } from './components/RecordForm';
import { RecordList } from './components/RecordList';
import { SettingsModal } from './components/SettingsModal';
import { RecordItem, FormData } from './types';
import { BookOpen, Loader2, CheckCircle2 } from 'lucide-react';
import { ThemeProvider, useTheme } from './context/ThemeContext';

function AppContent() {
  // Initialize from LocalStorage
  const [records, setRecords] = useState<RecordItem[]>(() => {
    try {
      const saved = localStorage.getItem('sijillat_records');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Failed to load records", e);
      return [];
    }
  });

  const { isDarkMode } = useTheme();
  
  // UI State
  const [isListOpen, setIsListOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showSaveIndicator, setShowSaveIndicator] = useState(false);
  
  // Loading State
  const [isLoading, setIsLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);

  // Auto-Calculate Next Record Number
  const nextRecordNumber = useMemo(() => {
    if (records.length === 0) return "1";
    // Find the max record number currently in the list
    const maxNum = records.reduce((max, record) => {
      const num = parseInt(record.recordNumber);
      return !isNaN(num) && num > max ? num : max;
    }, 0);
    return (maxNum + 1).toString();
  }, [records]);

  // Persist to LocalStorage whenever records change
  useEffect(() => {
    try {
      localStorage.setItem('sijillat_records', JSON.stringify(records));
      
      // Show save indicator briefly if not initial load
      if (!isLoading && records.length > 0) {
        setShowSaveIndicator(true);
        const timer = setTimeout(() => setShowSaveIndicator(false), 2000);
        return () => clearTimeout(timer);
      }
    } catch (e) {
      console.error("Failed to save records", e);
    }
  }, [records, isLoading]);

  useEffect(() => {
    // Simulate Loading Process
    const duration = 2500;
    const interval = 20;
    const step = 100 / (duration / interval);

    const timer = setInterval(() => {
      setLoadingProgress((prev) => {
        const next = prev + step;
        if (next >= 100) {
          clearInterval(timer);
          setTimeout(() => setIsLoading(false), 500);
          return 100;
        }
        return next;
      });
    }, interval);

    return () => clearInterval(timer);
  }, []);

  const handleAddRecord = (data: FormData) => {
    const newRecord: RecordItem = {
      id: Math.random().toString(36).substr(2, 9),
      ...data,
      createdAt: new Date().toISOString()
    };
    setRecords(prev => [newRecord, ...prev]);
  };

  const handleUpdateRecord = (updatedRecord: RecordItem) => {
    setRecords(prev => prev.map(r => r.id === updatedRecord.id ? updatedRecord : r));
  };

  const handleImportRecords = (newRecords: RecordItem[], updatedRecords: RecordItem[]) => {
    setRecords((prev) => {
      let recordsAfterUpdate = prev;
      if (updatedRecords.length > 0) {
        recordsAfterUpdate = prev.map(existingRecord => {
          const update = updatedRecords.find(u => u.id === existingRecord.id);
          return update ? update : existingRecord;
        });
      }
      return [...newRecords, ...recordsAfterUpdate];
    });
  };

  const handleDelete = (id: string) => {
    setRecords(records.filter(r => r.id !== id));
  };

  // --- RENDER: SPLASH SCREEN ---
  if (isLoading) {
    return (
      <div className={`fixed inset-0 z-50 flex flex-col items-center justify-center transition-colors duration-500 ${isDarkMode ? 'bg-[#1e1b4b] text-white' : 'bg-slate-900 text-white'}`} dir="rtl">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-amber-500/20 rounded-full blur-[80px] pointer-events-none" />
        
        <div className="relative z-10 flex flex-col items-center">
          <div className="mb-6 relative">
             <div className="absolute inset-0 bg-amber-500 blur-md opacity-30 animate-pulse rounded-2xl"></div>
             <div className={`p-6 rounded-2xl border shadow-2xl ${isDarkMode ? 'bg-[#312e81] border-indigo-500/30' : 'bg-slate-800 border-slate-700'}`}>
               <BookOpen size={48} className="text-amber-500" />
             </div>
          </div>

          <h1 className="text-3xl font-bold mb-2 tracking-tight">فهرس القيود</h1>
          <p className={`${isDarkMode ? 'text-indigo-300' : 'text-slate-400'} text-sm mb-12 font-light`}>نظام إدارة السجلات الرقمي</p>

          <div className={`w-64 h-1.5 rounded-full overflow-hidden relative shadow-inner ${isDarkMode ? 'bg-indigo-950' : 'bg-slate-800'}`}>
            <div 
              className="h-full bg-gradient-to-r from-amber-600 to-amber-400 rounded-full shadow-[0_0_10px_rgba(245,158,11,0.5)] transition-all duration-75 ease-out"
              style={{ width: `${loadingProgress}%` }}
            />
          </div>

          <div className={`mt-4 flex items-center gap-2 text-xs font-mono h-5 ${isDarkMode ? 'text-indigo-300' : 'text-slate-500'}`}>
            {loadingProgress < 100 ? (
              <>
                <Loader2 size={12} className="animate-spin text-amber-500" />
                <span>جاري تهيئة النظام... {Math.round(loadingProgress)}%</span>
              </>
            ) : (
              <span className="text-emerald-500 font-bold">اكتمل التحميل</span>
            )}
          </div>
        </div>
        
        <div className={`absolute bottom-8 text-[10px] ${isDarkMode ? 'text-indigo-400/50' : 'text-slate-600'}`}>
          v1.0.0 &copy; 2024 جميع الحقوق محفوظة
        </div>
      </div>
    );
  }

  // --- RENDER: MAIN APP ---
  const mainBgClass = isDarkMode 
    ? "bg-gradient-to-br from-[#1e1b4b] via-[#312e81] to-[#1e1b4b]" 
    : "bg-gradient-to-br from-[#E8EEF5] via-[#F0F4F9] to-[#E2E8F0]";

  return (
    <div className={`min-h-screen flex justify-center animate-fade-in-up transition-colors duration-500 ${mainBgClass}`}>
      {/* Mobile Container */}
      <div className="w-full max-w-md bg-transparent relative flex flex-col min-h-screen shadow-2xl overflow-hidden">
        
        <div className="absolute top-[-100px] right-[-100px] w-64 h-64 bg-amber-400/20 rounded-full blur-[80px] pointer-events-none" />
        <div className={`absolute top-[20%] left-[-50px] w-48 h-48 rounded-full blur-[60px] pointer-events-none ${isDarkMode ? 'bg-indigo-500/20' : 'bg-blue-400/10'}`} />

        <Header 
          onOpenList={() => setIsListOpen(true)} 
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
        
        {/* Main Content */}
        <div className="flex-1 flex flex-col justify-start pt-4">
           <RecordForm onAdd={handleAddRecord} initialNextRecordNumber={nextRecordNumber} />
           
           <div className={`mt-12 text-center text-sm ${isDarkMode ? 'text-indigo-300/50' : 'text-slate-400'}`}>
             <p>اضغط على أيقونة "فهرس القيود" في الأعلى</p>
             <p>لعرض والبحث في السجلات المحفوظة</p>
           </div>
        </div>

        {/* Save Indicator (New) */}
        <div className={`fixed bottom-8 left-1/2 -translate-x-1/2 transition-all duration-300 z-50 ${showSaveIndicator ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <div className={`flex items-center gap-2 px-4 py-2 rounded-full shadow-lg backdrop-blur-md ${isDarkMode ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-white text-emerald-600 border border-emerald-100'}`}>
            <CheckCircle2 size={16} />
            <span className="text-xs font-bold">تم حفظ البيانات تلقائياً</span>
          </div>
        </div>

        <RecordList 
          records={records} 
          onDelete={handleDelete}
          onUpdate={handleUpdateRecord}
          isOpen={isListOpen}
          onClose={() => setIsListOpen(false)}
        />

        <SettingsModal
          records={records}
          onImport={handleImportRecords}
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
        />

      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}