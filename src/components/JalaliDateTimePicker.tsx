import React, { useState, useEffect, useRef } from 'react';
import { Calendar, Clock, ChevronRight, ChevronLeft, Check, Sparkles } from 'lucide-react';
import {
  gregorianToJalali,
  jalaliToGregorian,
  getJalaliMonthDays,
  JALALI_MONTH_NAMES,
  toPersianDigits,
  formatJalali
} from '../utils/dateUtils';

interface JalaliDateTimePickerProps {
  label: string;
  value: string; // ISO string or YYYY-MM-DDTHH:mm
  onChange: (value: string) => void;
  required?: boolean;
}

export default function JalaliDateTimePicker({
  label,
  value,
  onChange,
  required = false
}: JalaliDateTimePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Parse input value to Date
  const parseDate = (valString: string): Date => {
    if (!valString) return new Date();
    const parsed = new Date(valString);
    return isNaN(parsed.getTime()) ? new Date() : parsed;
  };

  const currentDate = parseDate(value);

  // Jalali state
  const initialJalali = gregorianToJalali(
    currentDate.getFullYear(),
    currentDate.getMonth() + 1,
    currentDate.getDate()
  );

  const [jYear, setJYear] = useState<number>(initialJalali.jy);
  const [jMonth, setJMonth] = useState<number>(initialJalali.jm);
  const [jDay, setJDay] = useState<number>(initialJalali.jd);
  const [hour, setHour] = useState<number>(currentDate.getHours());
  const [minute, setMinute] = useState<number>(currentDate.getMinutes());

  // Update internal states when external `value` changes
  useEffect(() => {
    const d = parseDate(value);
    const jal = gregorianToJalali(d.getFullYear(), d.getMonth() + 1, d.getDate());
    setJYear(jal.jy);
    setJMonth(jal.jm);
    setJDay(jal.jd);
    setHour(d.getHours());
    setMinute(d.getMinutes());
  }, [value]);

  // Click outside listener to close popup
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const commitDate = (jy: number, jm: number, jd: number, h: number, m: number) => {
    const maxDays = getJalaliMonthDays(jy, jm);
    const safeDay = Math.min(jd, maxDays);
    const { gy, gm, gd } = jalaliToGregorian(jy, jm, safeDay);
    const newDate = new Date(gy, gm - 1, gd, h, m, 0, 0);

    // Output formatted ISO datetime-local compatible format: YYYY-MM-DDTHH:mm
    const yearStr = newDate.getFullYear();
    const monthStr = String(newDate.getMonth() + 1).padStart(2, '0');
    const dayStr = String(newDate.getDate()).padStart(2, '0');
    const hourStr = String(h).padStart(2, '0');
    const minStr = String(m).padStart(2, '0');

    const formattedLocalIso = `${yearStr}-${monthStr}-${dayStr}T${hourStr}:${minStr}`;
    onChange(formattedLocalIso);
  };

  const handleDaySelect = (day: number) => {
    setJDay(day);
    commitDate(jYear, jMonth, day, hour, minute);
  };

  const handleMonthChange = (newMonth: number) => {
    let targetMonth = newMonth;
    let targetYear = jYear;

    if (newMonth < 1) {
      targetMonth = 12;
      targetYear -= 1;
    } else if (newMonth > 12) {
      targetMonth = 1;
      targetYear += 1;
    }

    setJMonth(targetMonth);
    setJYear(targetYear);
    const maxD = getJalaliMonthDays(targetYear, targetMonth);
    const safeD = Math.min(jDay, maxD);
    setJDay(safeD);
    commitDate(targetYear, targetMonth, safeD, hour, minute);
  };

  const handleTimeChange = (newHour: number, newMinute: number) => {
    setHour(newHour);
    setMinute(newMinute);
    commitDate(jYear, jMonth, jDay, newHour, newMinute);
  };

  // Quick Preset Handlers
  const setNow = () => {
    const now = new Date();
    const jal = gregorianToJalali(now.getFullYear(), now.getMonth() + 1, now.getDate());
    setJYear(jal.jy);
    setJMonth(jal.jm);
    setJDay(jal.jd);
    setHour(now.getHours());
    setMinute(now.getMinutes());
    commitDate(jal.jy, jal.jm, jal.jd, now.getHours(), now.getMinutes());
  };

  const setShiftPlus8 = () => {
    const future = new Date(currentDate.getTime() + 8 * 3600 * 1000);
    const jal = gregorianToJalali(future.getFullYear(), future.getMonth() + 1, future.getDate());
    setJYear(jal.jy);
    setJMonth(jal.jm);
    setJDay(jal.jd);
    setHour(future.getHours());
    setMinute(future.getMinutes());
    commitDate(jal.jy, jal.jm, jal.jd, future.getHours(), future.getMinutes());
  };

  const setPlus24Hours = () => {
    const future = new Date(currentDate.getTime() + 24 * 3600 * 1000);
    const jal = gregorianToJalali(future.getFullYear(), future.getMonth() + 1, future.getDate());
    setJYear(jal.jy);
    setJMonth(jal.jm);
    setJDay(jal.jd);
    setHour(future.getHours());
    setMinute(future.getMinutes());
    commitDate(jal.jy, jal.jm, jal.jd, future.getHours(), future.getMinutes());
  };

  // Calculate day grid for current Jalali month
  const totalDaysInMonth = getJalaliMonthDays(jYear, jMonth);
  // Get weekday of 1st day of month
  const firstDayGreg = jalaliToGregorian(jYear, jMonth, 1);
  const firstDayObj = new Date(firstDayGreg.gy, firstDayGreg.gm - 1, firstDayGreg.gd);
  // Saturday = 0 in Iranian Jalali calendar layout
  // JavaScript getDay(): Sun=0, Mon=1, Tue=2, Wed=3, Thu=4, Fri=5, Sat=6
  const jsDay = firstDayObj.getDay();
  const jalaliFirstWeekday = (jsDay + 1) % 7; // Saturday -> 0, Sunday -> 1, ...

  const formattedDisplayString = value
    ? `${toPersianDigits(jYear)}/${toPersianDigits(String(jMonth).padStart(2, '0'))}/${toPersianDigits(String(jDay).padStart(2, '0'))} - ساعت ${toPersianDigits(String(hour).padStart(2, '0'))}:${toPersianDigits(String(minute).padStart(2, '0'))}`
    : 'انتخاب تاریخ و زمان شمسی';

  return (
    <div className="relative" ref={dropdownRef}>
      <label className="block font-mono text-xs text-white/70 uppercase mb-1.5 font-bold flex items-center justify-between">
        <span>{label} {required && <strong className="text-[#ff4d00]">*</strong>}</span>
        <span className="text-[0.65rem] text-[#00e5ff] font-vazir">تقویم هجری شمسی</span>
      </label>

      {/* Main Trigger Field */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full p-3 bg-[#141417] border text-white font-vazir text-sm font-bold flex items-center justify-between transition-colors cursor-pointer text-right ${
          isOpen ? 'border-[#ff4d00] bg-[#1a1a20]' : 'border-white/15 hover:border-white/30'
        }`}
      >
        <span className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[#ff4d00]" />
          <span className="tracking-wide text-white font-bold">{formattedDisplayString}</span>
        </span>
        <Clock className="w-4 h-4 text-white/40" />
      </button>

      {/* Jalali Calendar Popover */}
      {isOpen && (
        <div className="absolute z-50 mt-1 right-0 w-full min-w-[320px] max-w-[360px] bg-[#18181c] border border-white/20 shadow-2xl p-4 text-white dir-rtl rounded-xs space-y-4">
          
          {/* Calendar Month & Year Controls */}
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <button
              type="button"
              onClick={() => handleMonthChange(jMonth + 1)}
              className="p-1.5 bg-[#222228] hover:bg-[#2e2e36] text-white/80 hover:text-white rounded cursor-pointer"
              title="ماه بعد"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2">
              <select
                value={jMonth}
                onChange={(e) => {
                  const m = Number(e.target.value);
                  setJMonth(m);
                  commitDate(jYear, m, jDay, hour, minute);
                }}
                className="bg-[#222228] border border-white/20 text-white font-vazir text-xs font-bold p-1.5 rounded outline-none cursor-pointer"
              >
                {JALALI_MONTH_NAMES.map((name, idx) => (
                  <option key={name} value={idx + 1}>
                    {name}
                  </option>
                ))}
              </select>

              <select
                value={jYear}
                onChange={(e) => {
                  const y = Number(e.target.value);
                  setJYear(y);
                  commitDate(y, jMonth, jDay, hour, minute);
                }}
                className="bg-[#222228] border border-white/20 text-white font-vazir text-xs font-bold p-1.5 rounded outline-none font-mono cursor-pointer"
              >
                {[1403, 1404, 1405, 1406, 1407].map((y) => (
                  <option key={y} value={y}>
                    {toPersianDigits(y)}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => handleMonthChange(jMonth - 1)}
              className="p-1.5 bg-[#222228] hover:bg-[#2e2e36] text-white/80 hover:text-white rounded cursor-pointer"
              title="ماه قبل"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>

          {/* Weekday headers */}
          <div className="grid grid-cols-7 gap-1 text-center font-vazir text-[0.65rem] text-white/50 font-bold">
            <div>ش</div>
            <div>ی</div>
            <div>د</div>
            <div>س</div>
            <div>چ</div>
            <div>پ</div>
            <div className="text-[#ff4d00]">ج</div>
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1 text-center">
            {/* Blank padding cells */}
            {Array.from({ length: jalaliFirstWeekday }).map((_, i) => (
              <div key={`blank-${i}`} className="h-8" />
            ))}

            {/* Month days */}
            {Array.from({ length: totalDaysInMonth }).map((_, i) => {
              const dayNum = i + 1;
              const isSelected = dayNum === jDay;

              return (
                <button
                  type="button"
                  key={`day-${dayNum}`}
                  onClick={() => handleDaySelect(dayNum)}
                  className={`h-8 w-full text-xs font-mono font-bold rounded flex items-center justify-center transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#ff4d00] text-black font-black shadow-lg scale-105'
                      : 'hover:bg-white/10 text-white/90'
                  }`}
                >
                  {toPersianDigits(dayNum)}
                </button>
              );
            })}
          </div>

          {/* Time Selector Controls */}
          <div className="border-t border-white/10 pt-3 flex items-center justify-between">
            <span className="text-xs text-white/70 font-vazir flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#00e5ff]" /> تنظیم ساعت و دقیقه:
            </span>

            <div className="flex items-center gap-1.5 dir-ltr">
              <select
                value={minute}
                onChange={(e) => handleTimeChange(hour, Number(e.target.value))}
                className="bg-[#222228] border border-white/20 text-white font-mono text-xs font-bold p-1 rounded outline-none"
              >
                {[0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map((m) => (
                  <option key={m} value={m}>
                    {String(m).padStart(2, '0')}
                  </option>
                ))}
              </select>
              <span className="text-white/60 font-bold">:</span>
              <select
                value={hour}
                onChange={(e) => handleTimeChange(Number(e.target.value), minute)}
                className="bg-[#222228] border border-white/20 text-white font-mono text-xs font-bold p-1 rounded outline-none"
              >
                {Array.from({ length: 24 }).map((_, h) => (
                  <option key={h} value={h}>
                    {String(h).padStart(2, '0')}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quick Preset Buttons */}
          <div className="grid grid-cols-3 gap-1.5 border-t border-white/10 pt-3 text-[0.65rem] font-vazir font-bold">
            <button
              type="button"
              onClick={setNow}
              className="py-1.5 bg-[#222228] hover:bg-[#2e2e36] text-[#00e5ff] rounded text-center cursor-pointer"
            >
              هم‌اکنون
            </button>
            <button
              type="button"
              onClick={setShiftPlus8}
              className="py-1.5 bg-[#222228] hover:bg-[#2e2e36] text-white/80 hover:text-white rounded text-center cursor-pointer"
            >
              + ۸ ساعت
            </button>
            <button
              type="button"
              onClick={setPlus24Hours}
              className="py-1.5 bg-[#222228] hover:bg-[#2e2e36] text-white/80 hover:text-white rounded text-center cursor-pointer"
            >
              + ۲۴ ساعت
            </button>
          </div>

          {/* Confirm Button */}
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="w-full py-2 bg-[#ff4d00] text-black text-xs font-black font-vazir rounded cursor-pointer hover:bg-[#e04400] flex items-center justify-center gap-1.5"
          >
            <Check className="w-4 h-4" /> تایید و ثبت زمان شمسی
          </button>
        </div>
      )}
    </div>
  );
}
