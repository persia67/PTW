import React, { useState } from 'react';
import { Palette, X, Check, Sun, Moon, Zap, Compass } from 'lucide-react';
import { ThemeMode, THEME_OPTIONS } from '../hooks/useTheme';

interface ThemeSelectorProps {
  currentTheme: ThemeMode;
  onSelectTheme: (theme: ThemeMode) => void;
}

const themeIcons: Record<ThemeMode, React.ReactNode> = {
  dark: <Moon className="w-4 h-4 text-[#ff4d00]" />,
  light: <Sun className="w-4 h-4 text-amber-500" />,
  cyber: <Zap className="w-4 h-4 text-[#00ffaa]" />,
  navy: <Compass className="w-4 h-4 text-sky-400" />
};

export default function ThemeSelector({ currentTheme, onSelectTheme }: ThemeSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="btn-outline px-3 py-2 text-xs flex items-center gap-2 cursor-pointer hover:border-[#ff4d00]/50 rounded-md transition-all"
        title="تغییر پوسته و رنگ‌بندی سامانه"
      >
        <Palette className="w-4 h-4 text-[#ff4d00]" />
        <span className="hidden sm:inline">پوسته:</span>
        <span className="font-bold text-white">
          {THEME_OPTIONS.find(t => t.id === currentTheme)?.name.split(' ')[0]}
        </span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="bg-[#141417] border border-white/15 rounded-xl p-6 w-full max-w-md flex flex-col shadow-2xl">
            <div className="flex justify-between items-center mb-5 border-b border-white/10 pb-4">
              <h3 className="text-lg font-bold text-white uppercase tracking-tight flex items-center gap-2 font-vazir">
                <Palette className="w-5 h-5 text-[#ff4d00]" /> تغییر پوسته ظاهر سامانه
              </h3>
              <button 
                onClick={() => setIsOpen(false)} 
                className="p-1.5 hover:bg-white/10 rounded-md transition-colors text-white border border-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-white/70 font-vazir mb-4">
              پوسته و رنگ‌بندی محیط کاربری سامانه پرمیت کاری را متناسب با محیط عملیاتی خود انتخاب کنید:
            </p>

            <div className="grid grid-cols-1 gap-3 mb-6">
              {THEME_OPTIONS.map((t) => {
                const isSelected = currentTheme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      onSelectTheme(t.id);
                      setIsOpen(false);
                    }}
                    className={`flex items-center justify-between p-3.5 rounded-lg border text-right transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#ff4d00] bg-[#ff4d00]/10 text-white shadow-[0_0_15px_rgba(255,77,0,0.15)]'
                        : 'border-white/10 bg-[#0c0c0e] hover:border-white/30 text-white/80 hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-md bg-white/5 border border-white/10">
                        {themeIcons[t.id]}
                      </div>
                      <div>
                        <div className="font-bold text-sm text-white flex items-center gap-2 font-vazir">
                          <span>{t.name}</span>
                          {isSelected && (
                            <span className="text-[0.65rem] bg-[#ff4d00] text-black px-2 py-0.2 rounded font-mono font-black">
                              فعال
                            </span>
                          )}
                        </div>
                        <div className="text-[0.7rem] text-white/50 font-vazir mt-0.5">
                          {t.description}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex items-center -space-x-1">
                        <span className={`w-4 h-4 rounded-full border border-white/20 ${t.bgPreview}`} />
                        <span className={`w-4 h-4 rounded-full border border-white/20 ${t.accentPreview}`} />
                      </div>
                      {isSelected && <Check className="w-5 h-5 text-[#ff4d00]" />}
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="btn-outline w-full py-2.5 rounded-lg text-xs font-bold text-center cursor-pointer"
            >
              بستن
            </button>
          </div>
        </div>
      )}
    </>
  );
}
