import React from 'react';
import { Settings, Moon, Sun, BookOpen, Smartphone } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface HeaderProps {
  onOpenList: () => void;
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenList, onOpenSettings }) => {
  const { mode, isDarkMode, toggleTheme } = useTheme();

  // Dynamic Styles
  const buttonClass = isDarkMode
    ? "bg-white/10 text-indigo-200 hover:bg-white/20 hover:text-white border-white/5"
    : "bg-slate-100/50 text-slate-600 hover:bg-white/80 border-transparent";

  const subTextClass = isDarkMode ? "text-indigo-300" : "text-slate-400";

  // Icon Logic
  const getThemeIcon = () => {
    if (mode === 'auto') return <Smartphone size={18} />;
    if (mode === 'dark') return <Moon size={18} />;
    return <Sun size={18} />;
  };

  return (
    <div className="flex justify-between items-start px-6 pt-8 pb-4">
      {/* Right Title - Clickable to open list */}
      <button 
        onClick={onOpenList}
        className="flex flex-col items-start cursor-pointer group active:scale-95 transition-transform"
      >
        <div className="flex items-center gap-2 mb-1">
          <div className="bg-gradient-to-br from-amber-400 to-amber-600 rounded-lg p-1.5 shadow-lg shadow-amber-500/20 group-hover:shadow-amber-500/40 transition-all duration-300">
             <BookOpen className="text-white" size={20} />
          </div>
          <h1 className="text-xl font-extrabold bg-gradient-to-l from-amber-500 to-amber-700 bg-clip-text text-transparent drop-shadow-sm group-hover:drop-shadow-md transition-all duration-300">
            فهرس القيود
          </h1>
        </div>
        <span className={`text-xs font-semibold pr-1 transition-colors ${subTextClass} group-hover:text-amber-500/80`}>إضغط لعرض السجلات</span>
      </button>

      {/* Left Actions */}
      <div className="flex gap-4">
        <button 
          onClick={toggleTheme}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-sm border ${buttonClass}`}
          title={`الوضع الحالي: ${mode === 'auto' ? 'تلقائي' : mode === 'dark' ? 'ليلي' : 'نهاري'}`}
        >
          {getThemeIcon()}
        </button>
        <button 
          onClick={onOpenSettings}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-sm border ${buttonClass}`}
        >
          <Settings size={20} />
        </button>
      </div>
    </div>
  );
};