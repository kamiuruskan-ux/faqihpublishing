import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface ThemeToggleProps {
  variant?: 'icon' | 'pill' | 'row';
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ variant = 'icon', className = '' }) => {
  const { theme, toggleTheme, isDark } = useTheme();

  if (variant === 'pill') {
    return (
      <button
        onClick={toggleTheme}
        type="button"
        role="switch"
        aria-checked={!isDark}
        aria-label={isDark ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap'}
        className={`relative inline-flex items-center h-8 rounded-full w-16 p-1 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-amber-500/50 ${
          isDark ? 'bg-slate-800 border border-slate-700' : 'bg-amber-100 border border-amber-300'
        } ${className}`}
        title={isDark ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
      >
        <span
          className={`flex items-center justify-center w-6 h-6 rounded-full transform transition-all duration-300 shadow-md ${
            isDark
              ? 'translate-x-0 bg-slate-900 text-amber-400 border border-slate-700'
              : 'translate-x-8 bg-amber-500 text-white'
          }`}
        >
          {isDark ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
        </span>
      </button>
    );
  }

  if (variant === 'row') {
    return (
      <button
        onClick={toggleTheme}
        type="button"
        role="switch"
        aria-checked={!isDark}
        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
          isDark 
            ? 'bg-slate-800/70 hover:bg-slate-800 text-slate-200 border border-slate-700/60' 
            : 'bg-slate-100 hover:bg-slate-200/80 text-slate-800 border border-slate-200'
        } ${className}`}
        title={isDark ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
      >
        <div className="flex items-center gap-2.5">
          <div className={`p-1.5 rounded-lg ${
            isDark ? 'bg-amber-500/10 text-amber-400' : 'bg-amber-500/20 text-amber-600'
          }`}>
            {isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </div>
          <div className="text-left">
            <p className="text-xs font-semibold">
              {isDark ? 'Mode Gelap' : 'Mode Terang'}
            </p>
            <p className="text-[10px] opacity-70">
              {isDark ? 'Klik untuk beralih ke Mode Terang' : 'Klik untuk beralih ke Mode Gelap'}
            </p>
          </div>
        </div>

        <div className={`relative inline-flex items-center h-6 rounded-full w-11 p-0.5 transition-colors ${
          isDark ? 'bg-slate-700' : 'bg-amber-500'
        }`}>
          <span
            className={`w-5 h-5 rounded-full bg-white shadow transform transition-transform duration-200 flex items-center justify-center ${
              isDark ? 'translate-x-0' : 'translate-x-5'
            }`}
          >
            {isDark ? (
              <Moon className="w-3 h-3 text-slate-700" />
            ) : (
              <Sun className="w-3 h-3 text-amber-500" />
            )}
          </span>
        </div>
      </button>
    );
  }

  // Default: 'icon'
  return (
    <button
      onClick={toggleTheme}
      type="button"
      className={`relative p-2.5 rounded-xl transition-all duration-300 flex items-center justify-center border group ${
        isDark
          ? 'bg-slate-800 hover:bg-slate-700 text-amber-400 border-slate-700 hover:border-amber-500/40 shadow-sm'
          : 'bg-white hover:bg-slate-100 text-amber-600 border-slate-200 hover:border-amber-400 shadow-sm'
      } ${className}`}
      title={isDark ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
      aria-label={isDark ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
      id="btn-theme-toggle"
    >
      <div className="relative w-4 h-4 flex items-center justify-center">
        {isDark ? (
          <Sun className="w-4 h-4 text-amber-400 group-hover:rotate-45 transition-transform duration-300" />
        ) : (
          <Moon className="w-4 h-4 text-amber-600 group-hover:-rotate-12 transition-transform duration-300" />
        )}
      </div>
      <span className="sr-only">{isDark ? 'Mode Terang' : 'Mode Gelap'}</span>
    </button>
  );
};
