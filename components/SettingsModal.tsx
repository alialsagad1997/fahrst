import React, { useRef, useState } from 'react';
import { X, Download, Upload, Settings as SettingsIcon, FileSpreadsheet, CheckCircle, Loader2 } from 'lucide-react';
import { RecordItem } from '../types';
import { useTheme } from '../context/ThemeContext';
import * as XLSX from 'xlsx';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  records: RecordItem[];
  onImport: (newRecords: RecordItem[], updatedRecords: RecordItem[]) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, records, onImport }) => {
  const { isDarkMode } = useTheme();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importState, setImportState] = useState<{
    isLoading: boolean;
    progress: number;
    result: { added: number; updated: number; skipped: number } | null;
    type: 'import' | 'export'; // Track operation type
  }>({ isLoading: false, progress: 0, result: null, type: 'import' });

  if (!isOpen) return null;

  const getValueFromRow = (row: any, possibleKeys: string[]): string => {
    const normalizedRow = Object.keys(row).reduce((acc, key) => {
      acc[key.trim().toLowerCase()] = row[key];
      return acc;
    }, {} as any);

    for (const key of possibleKeys) {
      const normalizedKey = key.trim().toLowerCase();
      if (normalizedRow[normalizedKey] !== undefined && normalizedRow[normalizedKey] !== null) {
        return String(normalizedRow[normalizedKey]).trim();
      }
    }
    return "";
  };

  const handleExport = () => {
    if (records.length === 0) {
        alert("لا توجد سجلات لتصديرها");
        return;
    }

    // Start Export Loading
    setImportState({ isLoading: true, progress: 10, result: null, type: 'export' });

    setTimeout(() => {
        try {
            const data = records.map(r => ({
                "الاسم الكامل": r.fullName,
                "اسم الأم": r.motherName || "",
                "المواليد": r.birthDate || "",
                "رقم السجل": r.registryNumber,
                "رقم القيد": r.recordNumber,
                "تاريخ الإضافة": new Date(r.createdAt).toLocaleDateString('ar-EG'),
                "وقت الإضافة": new Date(r.createdAt).toLocaleTimeString('ar-EG')
            }));
            
            setImportState(prev => ({ ...prev, progress: 50 }));

            const worksheet = XLSX.utils.json_to_sheet(data);
            
            // Set column widths
            const wscols = [
                { wch: 30 }, { wch: 20 }, { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 20 }, { wch: 15 },
            ];
            worksheet['!cols'] = wscols;

            // Set Sheet Direction to RTL
            if(!worksheet['!views']) worksheet['!views'] = [];
            worksheet['!views'].push({ rightToLeft: true });

            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, "البيانات");
            
            setImportState(prev => ({ ...prev, progress: 80 }));
            
            const dateStr = new Date().toISOString().split('T')[0];
            XLSX.writeFile(workbook, `سجل_القيود_${dateStr}.xlsx`);
            
            // Finish
            setImportState(prev => ({ ...prev, isLoading: false, progress: 100 }));
            
        } catch (e) {
            console.error(e);
            alert("حدث خطأ أثناء إنشاء ملف التصدير");
            setImportState(prev => ({ ...prev, isLoading: false, progress: 0 }));
        }
    }, 500);
  };

  const triggerImport = () => {
    setImportState({ isLoading: false, progress: 0, result: null, type: 'import' });
    fileInputRef.current?.click();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Start Loading UI for Import
    setImportState({ isLoading: true, progress: 10, result: null, type: 'import' });

    const reader = new FileReader();
    reader.readAsArrayBuffer(file);

    reader.onload = (evt) => {
      try {
        setImportState(prev => ({ ...prev, progress: 40 }));
        
        const buffer = evt.target?.result;
        const wb = XLSX.read(buffer, { type: 'array' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        
        setTimeout(() => {
            const data = XLSX.utils.sheet_to_json(ws);
            setImportState(prev => ({ ...prev, progress: 70 }));

            // Column Mapping (Same as before)
            const nameKeys = ["الاسم الكامل", "الاسم", "اسم", "الإسم", "الإسم الكامل", "اسم الطالب", "Full Name", "Name", "FullName"];
            const motherKeys = ["اسم الأم", "الأم", "والدة", "اسم الوالدة", "Mother Name", "Mother"];
            const birthKeys = ["المواليد", "مواليد", "تاريخ الميلاد", "سنة الميلاد", "Birth Date", "BirthYear", "DOB"];
            const recordKeys = ["رقم القيد", "القيد", "رقم القيد العام", "قيد", "مسلسل", "Record Number", "Record No", "RecordNo"];
            const registryKeys = ["رقم السجل", "السجل", "رقم السجل المدني", "سجل", "Registry Number", "Registry No", "Registry"];

            let addedCount = 0;
            let skippedCount = 0;
            let updatedCount = 0;
            
            const newRecordsToAdd: RecordItem[] = [];
            const existingRecordsToUpdate: RecordItem[] = [];

            data.forEach((row: any) => {
              const name = getValueFromRow(row, nameKeys);
              const motherName = getValueFromRow(row, motherKeys);
              const birthDate = getValueFromRow(row, birthKeys);
              const recordNo = getValueFromRow(row, recordKeys);
              const registryNo = getValueFromRow(row, registryKeys);

              if (!name) return; 

              const existingRecord = records.find(r => 
                r.fullName.trim() === name.trim() && 
                r.recordNumber.trim() === (recordNo || "").trim() &&
                r.registryNumber.trim() === (registryNo || "").trim()
              );

              const isDuplicateInBatch = newRecordsToAdd.some(r => 
                 r.fullName.trim() === name.trim() && 
                 r.recordNumber.trim() === (recordNo || "").trim() &&
                 r.registryNumber.trim() === (registryNo || "").trim()
              );

              if (existingRecord) {
                let hasChanges = false;
                const updatedRecord = { ...existingRecord };
                if (!updatedRecord.motherName && motherName) { updatedRecord.motherName = motherName; hasChanges = true; }
                if (!updatedRecord.birthDate && birthDate) { updatedRecord.birthDate = birthDate; hasChanges = true; }

                if (hasChanges) { existingRecordsToUpdate.push(updatedRecord); updatedCount++; } 
                else { skippedCount++; }
              } else if (!isDuplicateInBatch) {
                newRecordsToAdd.push({
                  id: Math.random().toString(36).substr(2, 9) + Date.now().toString(36),
                  fullName: name,
                  motherName: motherName || "",
                  birthDate: birthDate || "",
                  recordNumber: recordNo || "", 
                  registryNumber: registryNo || "",
                  createdAt: new Date().toISOString()
                });
                addedCount++;
              } else { skippedCount++; }
            });

            if (newRecordsToAdd.length > 0 || existingRecordsToUpdate.length > 0) {
              onImport(newRecordsToAdd, existingRecordsToUpdate);
            }

            setImportState({ 
              isLoading: false, 
              progress: 100, 
              result: { added: addedCount, updated: updatedCount, skipped: skippedCount },
              type: 'import'
            });

        }, 800);
      } catch (error) {
        console.error(error);
        alert("الملف تالف أو غير مدعوم");
        setImportState({ isLoading: false, progress: 0, result: null, type: 'import' });
      }
    };

    e.target.value = '';
  };

  // Dynamic Styles
  const modalBg = isDarkMode ? "bg-[#1e1b4b]" : "bg-[#F0F4F9]";
  const headerBg = isDarkMode ? "bg-[#312e81]" : "bg-white";
  const textPrimary = isDarkMode ? "text-white" : "text-slate-800";
  const textSecondary = isDarkMode ? "text-indigo-300" : "text-slate-500";
  const headerBtnClass = isDarkMode ? "bg-white/10 text-white hover:bg-white/20" : "bg-slate-100 text-slate-600 hover:bg-slate-200";
  const itemClass = isDarkMode ? "bg-[#312e81]/40 border-white/5 hover:bg-[#312e81]/60 text-white" : "bg-white border-transparent hover:bg-slate-50 shadow-sm text-slate-700";
  const iconBoxClass = isDarkMode ? "bg-indigo-500/20 text-indigo-300" : "bg-blue-50 text-blue-500";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md animate-fade-in p-4">
      <input type="file" accept=".xlsx, .xls, .csv, .ods, .xlsm, .xlsb" ref={fileInputRef} onChange={handleFileUpload} className="hidden" />

      {/* Loading Overlay */}
      {importState.isLoading && (
        <div className="absolute inset-0 z-[60] flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm rounded-[2.5rem]">
          <div className={`p-8 rounded-3xl shadow-2xl flex flex-col items-center w-64 ${isDarkMode ? 'bg-[#312e81]' : 'bg-white'}`}>
            <Loader2 size={48} className="animate-spin text-amber-500 mb-4" />
            <h3 className={`font-bold mb-2 ${textPrimary}`}>
              {importState.type === 'export' ? 'جاري التصدير...' : 'جاري الاستيراد...'}
            </h3>
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden mt-2">
              <div 
                className="h-full bg-amber-500 transition-all duration-300" 
                style={{ width: `${importState.progress}%` }}
              ></div>
            </div>
          </div>
        </div>
      )}

      {/* Import Result Popup Overlay */}
      {!importState.isLoading && importState.result && (
         <div className="absolute inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in rounded-[2.5rem]">
             <div className={`w-[85%] max-w-sm p-6 rounded-[2rem] shadow-2xl transform scale-100 animate-slide-up ${isDarkMode ? 'bg-[#1e1b4b] border border-white/10' : 'bg-white'}`}>
                <div className="flex flex-col items-center text-center">
                   <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mb-4 text-green-500">
                     <CheckCircle size={32} />
                   </div>
                   <h2 className={`text-xl font-bold mb-1 ${textPrimary}`}>اكتملت العملية</h2>
                   <p className={`text-sm mb-6 ${textSecondary}`}>تقرير استيراد البيانات</p>
                   
                   <div className="w-full space-y-3 mb-6">
                      <div className={`flex justify-between items-center p-3 rounded-xl ${isDarkMode ? 'bg-white/5' : 'bg-slate-50'}`}>
                         <span className="text-green-500 font-bold">{importState.result.added}</span>
                         <span className={`text-sm ${textPrimary}`}>تمت إضافتها</span>
                      </div>
                      <div className={`flex justify-between items-center p-3 rounded-xl ${isDarkMode ? 'bg-white/5' : 'bg-slate-50'}`}>
                         <span className="text-blue-500 font-bold">{importState.result.updated}</span>
                         <span className={`text-sm ${textPrimary}`}>تم تحديث معلوماتها</span>
                      </div>
                      <div className={`flex justify-between items-center p-3 rounded-xl ${isDarkMode ? 'bg-white/5' : 'bg-slate-50'}`}>
                         <span className="text-amber-500 font-bold">{importState.result.skipped}</span>
                         <span className={`text-sm ${textPrimary}`}>مكررة (لم تتغير)</span>
                      </div>
                   </div>

                   <button 
                     onClick={() => {
                        setImportState({ isLoading: false, progress: 0, result: null, type: 'import' });
                        onClose();
                     }}
                     className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold transition-colors"
                   >
                     موافق
                   </button>
                </div>
             </div>
         </div>
      )}

      {/* Main Settings Modal Content */}
      <div 
        className={`w-full max-w-sm shadow-2xl flex flex-col overflow-hidden animate-scale-up rounded-[2.5rem] ${modalBg}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`p-6 pb-4 shadow-lg z-10 ${headerBg}`}>
          <div className="flex justify-between items-center">
             <div className="flex items-center gap-2">
               <div className="bg-amber-500/20 p-1.5 rounded-lg">
                  <SettingsIcon className="text-amber-500" size={20} />
               </div>
               <span className={`font-bold text-lg ${textPrimary}`}>الإعدادات</span>
             </div>

             <button onClick={onClose} className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${headerBtnClass}`}>
               <X size={20} />
             </button>
          </div>
        </div>

        <div className="p-6 space-y-4">
            <h3 className={`text-sm font-bold px-2 ${textSecondary}`}>البيانات والنسخ الاحتياطي</h3>
            
            <button onClick={triggerImport} className={`w-full p-4 rounded-2xl flex items-center justify-between group transition-all border ${itemClass}`}>
               <div className={`w-10 h-10 rounded-full flex items-center justify-center ${iconBoxClass} group-hover:scale-110 transition-transform`}>
                 <Upload size={20} />
               </div>
               <div className="flex-1 text-right mr-4">
                 <div className="font-bold text-base">استيراد بيانات</div>
                 <div className={`text-xs ${textSecondary}`}>يدعم دمج وتحديث البيانات</div>
               </div>
            </button>

            <button onClick={handleExport} className={`w-full p-4 rounded-2xl flex items-center justify-between group transition-all border ${itemClass}`}>
               <div className={`w-10 h-10 rounded-full flex items-center justify-center ${iconBoxClass} group-hover:scale-110 transition-transform`}>
                 <Download size={20} />
               </div>
               <div className="flex-1 text-right mr-4">
                 <div className="font-bold text-base">تصدير بيانات</div>
                 <div className={`text-xs ${textSecondary}`}>حفظ نسخة احتياطية (Excel)</div>
               </div>
            </button>

            <div className={`mt-8 text-center text-xs ${textSecondary}`}>
                <div className="flex justify-center mb-2 opacity-50"><FileSpreadsheet size={32} /></div>
                <p>يدعم ملفات إكسل بجميع الصيغ</p>
            </div>
        </div>
      </div>
    </div>
  );
};