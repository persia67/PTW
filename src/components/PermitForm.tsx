import React, { useState } from 'react';
import { Permit, LotoStatus } from '../types';
import { ArrowRight, Save } from 'lucide-react';

interface PermitFormProps {
  initialData?: Permit;
  onSave: (permit: Omit<Permit, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => void;
  onCancel: () => void;
}

const WORK_TYPES = [
  'کار گرم (Hot Work)',
  'کار در ارتفاع (Work at Height)',
  'فضای بسته (Confined Space)',
  'کار برقی (Electrical Work)',
  'کار سرد (Cold Work)'
];

const HAZARDS = [
  'گازهای قابل اشتعال',
  'سقوط اشیاء',
  'برق گرفتگی',
  'مواد شیمیایی خطرناک',
  'دمای شدید',
  'سروصدا',
  'قطعات متحرک دستگاه'
];

const PPE_LIST = [
  'کلاه ایمنی',
  'عینک ایمنی',
  'محافظ گوش',
  'دستکش ایمنی',
  'کفش ایمنی',
  'هارنس (کمربند ایمنی)',
  'ماسک تنفسی',
  'لباس کار مقاوم در برابر حریق'
];

const ISOLATION_POINTS = [
  'قطع تغذیه اصلی برق (تابلو قدرت)',
  'تخلیه فشار پنوماتیک / هیدرولیک',
  'بستن شیرهای ورودی مواد خطرناک',
  'تخلیه مواد باقیمانده در خطوط',
  'نصب موانع فیزیکی (Blind/Spade)',
  'قفل کردن مکانیزم‌های متحرک'
];

export default function PermitForm({ initialData, onSave, onCancel }: PermitFormProps) {
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    description: initialData?.description || '',
    location: initialData?.location || '',
    workTypes: initialData?.workTypes || [],
    hazards: initialData?.hazards || [],
    ppe: initialData?.ppe || [],
    specialConditions: initialData?.specialConditions || '',
    requestedBy: initialData?.requestedBy || '',
    issuedBy: initialData?.issuedBy || '',
    hseApprovedBy: initialData?.hseApprovedBy || '',
    startTime: initialData?.startTime ? new Date(initialData.startTime).toISOString().slice(0,16) : '',
    endTime: initialData?.endTime ? new Date(initialData.endTime).toISOString().slice(0,16) : '',
  });

  const [loto, setLoto] = useState({
    required: initialData?.loto.required || false,
    equipment: initialData?.loto.equipment || '',
    lockNumber: initialData?.loto.lockNumber || '',
    isolationPoints: initialData?.loto.isolationPoints || [],
  });

  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  // Load draft on mount
  React.useEffect(() => {
    if (!initialData) {
      const draft = localStorage.getItem('ptw_form_draft');
      if (draft) {
        try {
          const parsed = JSON.parse(draft);
          if (parsed.formData) setFormData(parsed.formData);
          if (parsed.loto) setLoto(parsed.loto);
        } catch (e) {
          console.error('Error loading draft', e);
        }
      }
    }
  }, [initialData]);

  // Scheduled autosave
  React.useEffect(() => {
    if (!initialData) {
      const timer = setInterval(() => {
        localStorage.setItem('ptw_form_draft', JSON.stringify({ formData, loto }));
        setLastSaved(new Date());
      }, 5000); // Save every 5 seconds

      return () => clearInterval(timer);
    }
  }, [formData, loto, initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (field: 'workTypes' | 'hazards' | 'ppe', value: string) => {
    setFormData(prev => {
      const current = prev[field];
      if (current.includes(value)) {
        return { ...prev, [field]: current.filter(item => item !== value) };
      }
      return { ...prev, [field]: [...current, value] };
    });
  };

  const handleIsolationPointToggle = (point: string) => {
    setLoto(prev => {
      const current = prev.isolationPoints;
      if (current.includes(point)) {
        return { ...prev, isolationPoints: current.filter(p => p !== point) };
      }
      return { ...prev, isolationPoints: [...current, point] };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loto.required && loto.isolationPoints.length === 0) {
      alert('برای تجهیزاتی که نیاز به قفل دارند، حداقل یک نقطه ایزولاسیون باید تایید شود.');
      return;
    }
    
    // Clear draft on successful submit
    if (!initialData) {
      localStorage.removeItem('ptw_form_draft');
    }

    onSave({
      ...formData,
      startTime: new Date(formData.startTime).toISOString(),
      endTime: new Date(formData.endTime).toISOString(),
      loto: {
        required: loto.required,
        equipment: loto.equipment,
        lockNumber: loto.lockNumber,
        isolationPoints: loto.isolationPoints,
        status: loto.required ? 'NOT_REQUIRED' : 'NOT_REQUIRED', // Initial status
        appliedBy: '',
        appliedAt: '',
        removedBy: '',
        removedAt: ''
      }
    });
  };

  return (
    <div className="max-w-4xl mx-auto bg-slate-50 text-slate-900 rounded-3xl p-6 md:p-8 shadow-2xl relative mt-4">
      <div className="flex items-center gap-4 mb-8 border-b-2 border-slate-200 pb-4">
        <button onClick={onCancel} className="text-slate-500 hover:text-slate-900 transition-colors bg-white p-2 rounded-xl border-2 border-slate-200">
          <ArrowRight className="w-6 h-6" />
        </button>
        <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tight flex-1">
          {initialData ? 'ویرایش مجوز' : 'صدور مجوز جدید'}
        </h1>
        {lastSaved && !initialData && (
          <div className="text-sm font-bold text-slate-500 bg-slate-200 px-3 py-1.5 rounded-lg flex items-center gap-2">
            <Save className="w-4 h-4" /> ذخیره خودکار: {lastSaved.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit}>
        <div className="space-y-10">
          
          {/* General Info */}
          <section>
            <h2 className="text-xl font-black text-slate-800 border-r-4 border-slate-900 pr-3 mb-6 tracking-wide">اطلاعات پایه</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">عنوان کار *</label>
                <input required type="text" name="title" value={formData.title} onChange={handleChange} className="w-full p-3 bg-white border-2 border-slate-200 rounded-xl font-bold focus:ring-0 focus:border-slate-800 transition-colors outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">مکان دقیق انجام کار *</label>
                <input required type="text" name="location" value={formData.location} onChange={handleChange} className="w-full p-3 bg-white border-2 border-slate-200 rounded-xl font-bold focus:ring-0 focus:border-slate-800 transition-colors outline-none" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">شرح دقیق عملیات *</label>
                <textarea required name="description" value={formData.description} onChange={handleChange} rows={3} className="w-full p-3 bg-white border-2 border-slate-200 rounded-xl font-medium focus:ring-0 focus:border-slate-800 transition-colors outline-none" />
              </div>
            </div>
          </section>

          {/* Types and Hazards */}
          <section>
            <h2 className="text-xl font-black text-slate-800 border-r-4 border-slate-900 pr-3 mb-6 tracking-wide">نوع کار و خطرات</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white p-6 rounded-2xl border-2 border-slate-100">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">نوع پرمیت (چند انتخاب)</label>
                <div className="space-y-3">
                  {WORK_TYPES.map(type => (
                    <label key={type} className="flex items-center gap-3 cursor-pointer group" onClick={() => handleCheckboxChange('workTypes', type)}>
                      <div className={`w-6 h-6 rounded flex items-center justify-center border-2 transition-colors ${formData.workTypes.includes(type) ? 'border-emerald-500 bg-emerald-100 text-emerald-600' : 'border-slate-300 bg-slate-50 group-hover:border-slate-400'}`}>
                        {formData.workTypes.includes(type) && <span className="font-bold text-xs">✓</span>}
                      </div>
                      <span className="text-sm font-bold text-slate-700">{type}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl border-2 border-slate-100">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">خطرات بالقوه</label>
                <div className="space-y-3">
                  {HAZARDS.map(hazard => (
                    <label key={hazard} className="flex items-center gap-3 cursor-pointer group" onClick={() => handleCheckboxChange('hazards', hazard)}>
                      <div className={`w-6 h-6 rounded flex items-center justify-center border-2 transition-colors ${formData.hazards.includes(hazard) ? 'border-amber-500 bg-amber-100 text-amber-600' : 'border-slate-300 bg-slate-50 group-hover:border-slate-400'}`}>
                        {formData.hazards.includes(hazard) && <span className="font-bold text-xs">✓</span>}
                      </div>
                      <span className="text-sm font-bold text-slate-700">{hazard}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border-2 border-slate-100 mt-8">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">تجهیزات حفاظت فردی (PPE)</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {PPE_LIST.map(ppe => (
                  <label key={ppe} className="flex items-center gap-3 cursor-pointer group" onClick={() => handleCheckboxChange('ppe', ppe)}>
                    <div className={`w-6 h-6 rounded flex items-center justify-center border-2 transition-colors ${formData.ppe.includes(ppe) ? 'border-indigo-500 bg-indigo-100 text-indigo-600' : 'border-slate-300 bg-slate-50 group-hover:border-slate-400'}`}>
                      {formData.ppe.includes(ppe) && <span className="font-bold text-xs">✓</span>}
                    </div>
                    <span className="text-sm font-bold text-slate-700">{ppe}</span>
                  </label>
                ))}
              </div>
            </div>
          </section>

          {/* Time & Personnel */}
          <section>
            <h2 className="text-xl font-black text-slate-800 border-r-4 border-slate-900 pr-3 mb-6 tracking-wide">زمان‌بندی و پرسنل مسئول</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-6 rounded-2xl border-2 border-slate-100">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">زمان شروع *</label>
                <input required type="datetime-local" name="startTime" value={formData.startTime} onChange={handleChange} className="w-full p-3 bg-slate-50 border-2 border-slate-200 rounded-xl font-bold focus:ring-0 focus:border-slate-800 transition-colors outline-none dir-ltr text-right" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">زمان پایان (اعتبار اولیه) *</label>
                <input required type="datetime-local" name="endTime" value={formData.endTime} onChange={handleChange} className="w-full p-3 bg-slate-50 border-2 border-slate-200 rounded-xl font-bold focus:ring-0 focus:border-slate-800 transition-colors outline-none dir-ltr text-right" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">درخواست کننده (سرپرست کار) *</label>
                <input required type="text" name="requestedBy" value={formData.requestedBy} onChange={handleChange} className="w-full p-3 bg-slate-50 border-2 border-slate-200 rounded-xl font-bold focus:ring-0 focus:border-slate-800 transition-colors outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">صادر کننده پرمیت (بهره‌برداری)</label>
                <input type="text" name="issuedBy" value={formData.issuedBy} onChange={handleChange} className="w-full p-3 bg-slate-50 border-2 border-slate-200 rounded-xl font-bold focus:ring-0 focus:border-slate-800 transition-colors outline-none" />
              </div>
            </div>
          </section>

          {/* LOTO */}
          <section className={`p-6 rounded-2xl border-4 transition-colors ${loto.required ? 'bg-red-50/50 border-red-500' : 'bg-slate-100 border-slate-200'}`}>
            <label className="flex items-center gap-4 cursor-pointer group">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center border-4 transition-colors ${loto.required ? 'border-red-500 bg-red-100 text-red-600' : 'border-slate-400 bg-white group-hover:border-slate-500'}`} onClick={() => setLoto(prev => ({ ...prev, required: !prev.required }))}>
                {loto.required && <span className="font-black">!</span>}
              </div>
              <span className={`text-xl font-black tracking-tight ${loto.required ? 'text-red-700' : 'text-slate-600'}`}>نیاز به قفل و برچسب ایمنی (LOTO)</span>
            </label>
            
            {loto.required && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 pt-6 border-t-2 border-red-200">
                  <div>
                    <label className="block text-xs font-bold text-red-700 uppercase tracking-widest mb-2">نام/کد تجهیز *</label>
                    <input required={loto.required} type="text" value={loto.equipment} onChange={(e) => setLoto(prev => ({ ...prev, equipment: e.target.value }))} className="w-full p-3 bg-white border-2 border-red-300 rounded-xl font-bold focus:ring-0 focus:border-red-500 transition-colors outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-red-700 uppercase tracking-widest mb-2">شماره قفل ایمنی *</label>
                    <input required={loto.required} type="text" value={loto.lockNumber} onChange={(e) => setLoto(prev => ({ ...prev, lockNumber: e.target.value }))} className="w-full p-3 bg-white border-2 border-red-300 rounded-xl font-bold focus:ring-0 focus:border-red-500 transition-colors outline-none" />
                  </div>
                </div>
                <div className="mt-6 pt-6 border-t-2 border-red-200">
                  <h4 className="text-sm font-black text-red-800 mb-4 tracking-wide uppercase">چک‌لیست نقاط ایزولاسیون و کنترل انرژی</h4>
                  <p className="text-xs font-bold text-red-600 mb-4 opacity-80">
                    برای صدور مجوز، حداقل یک نقطه ایزولاسیون باید تایید شود.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {ISOLATION_POINTS.map(point => (
                      <label key={point} className="flex items-center gap-3 cursor-pointer group bg-white/50 p-3 rounded-xl border-2 border-transparent hover:border-red-200 transition-colors">
                        <div className={`w-6 h-6 rounded flex items-center justify-center border-2 transition-colors ${loto.isolationPoints.includes(point) ? 'border-red-500 bg-red-100 text-red-600' : 'border-slate-300 bg-white group-hover:border-red-300'}`} onClick={() => handleIsolationPointToggle(point)}>
                          {loto.isolationPoints.includes(point) && <span className="font-bold text-xs">✓</span>}
                        </div>
                        <span className="text-sm font-bold text-slate-700">{point}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </>
            )}
          </section>

          {/* Extra */}
          <section>
            <h2 className="text-xl font-black text-slate-800 border-r-4 border-slate-900 pr-3 mb-4 tracking-wide">شرایط خاص و الزامات ویژه</h2>
            <div>
              <textarea name="specialConditions" value={formData.specialConditions} onChange={handleChange} rows={3} placeholder="هرگونه شرایط خاص، تجهیزات حفاظت فردی ویژه یا تست‌های گاز مورد نیاز را اینجا بنویسید..." className="w-full p-4 bg-white border-2 border-slate-200 rounded-xl font-medium focus:ring-0 focus:border-slate-800 transition-colors outline-none" />
            </div>
          </section>

        </div>
        
        <div className="mt-10 pt-6 border-t-2 border-slate-200 flex gap-4">
          <button type="button" onClick={onCancel} className="flex-1 py-4 border-2 border-slate-900 text-slate-900 rounded-xl font-black hover:bg-slate-100 transition-colors text-lg tracking-wide">
            انصراف
          </button>
          <button type="submit" className="flex-[2] flex items-center justify-center gap-3 py-4 bg-slate-900 text-white rounded-xl font-black hover:bg-black transition-colors text-lg tracking-wide shadow-xl">
            <Save className="w-6 h-6" />
            <span>ثبت و صدور مجوز</span>
          </button>
        </div>
      </form>
    </div>
  );
}
