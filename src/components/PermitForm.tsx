import React, { useState } from 'react';
import { Permit, WorkCrewMember } from '../types';
import { ArrowRight, Save, Plus, Trash2, ShieldAlert, AlertTriangle, Zap, HardHat, FileCheck } from 'lucide-react';
import { formatJalali } from '../utils/dateUtils';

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

// Complete 32 hazards from Danial Steel PTW Form F-HS-04-00
const HAZARDS = [
  '۱. پرتوهای لیزر',
  '۲. الکتریسیته فشار قوی',
  '۳. الکتریسیته فشار ضعیف',
  '۴. گازها و بخارهای سمی',
  '۵. گرد و غبار',
  '۶. مواد خطرناک (اسید، باز...)',
  '۷. کلر',
  '۸. روشنایی نامناسب',
  '۹. سطوح داغ',
  '۱۰. پاشش مذاب / ریزش مواد',
  '۱۱. لیفتراک / ماشین‌آلات',
  '۱۲. اشیاء تیز و برنده',
  '۱۳. مواد قابل اشتعال / انفجار',
  '۱۴. انفجار باک‌های H2SO4',
  '۱۵. سطوح لغزنده و ناهموار',
  '۱۶. گرما / سرما شدید',
  '۱۷. برخورد با تجهیزات متحرک/ثابت',
  '۱۸. سیستم‌های تحت فشار (هیدرولیک/پنوماتیک/بخار)',
  '۱۹. کار در ارتفاع / پرتگاه',
  '۲۰. سقوط اشیاء / بار معلق / پرتاب',
  '۲۱. گیر کردن بین اجسام دوار و نوار نقاله',
  '۲۲. تصادف با مکانیزم‌ها و خودروها (ترافیک)',
  '۲۳. کار در مجاورت یا روی جرثقیل سقفی',
  '۲۴. گریس، روغن‌های معدنی و PCB',
  '۲۵. فضای بسته (پاساژ/مخزن)',
  '۲۶. کار روی بام',
  '۲۷. بلند کردن و حمل دستی بار',
  '۲۸. وضعیت نامناسب بدنی (ارگونومی)',
  '۲۹. خطرات ابزارهای فشنگی',
  '۳۰. صدا و ارتعاش',
  '۳۱. عوامل بیولوژیکی',
  '۳۲. گزیدگی حشرات/جانوران'
];

// Complete PPE list from Form Section 3-2
const PPE_LIST = [
  '۱. کلاه ایمنی',
  '۲. کفش ایمنی',
  '۳. گوشی حفاظتی',
  '۴. عینک ایمنی',
  '۵. لباس کار',
  '۶. فازمتر فشار قوی',
  '۷. کپسول اطفاء حریق',
  '۸. چراغ قوه مناسب / ضد انفجار',
  '۹. کمربندهای ایمنی (هارنس)',
  '۱۰. ماسک تنفسی / دستگاه تنفسی (SCBA)',
  '۱۱. فنس / نوارکشی / حصار / چراغ هشدار',
  '۱۲. لباس مخصوص با وضوح بالا و مقاوم به حرارت/مواد شیمیایی',
  '۱۳. دستگاه گازسنج',
  '۱۴. داربست ایمن',
  '۱۵. دستکش مخصوص (ضد مواد شیمیایی/عایق برق/برش)'
];

const ENERGY_SUPPLY_LOCATIONS = [
  'گاز',
  'آب',
  'برق',
  'هوا (پنوماتیک)',
  'اکسیژن'
];

const SUB_PERMITS_LIST = [
  'جوشکاری و برشکاری در زیرزمین نورد سرد و/یا خطوط تولید',
  'کار در ارتفاع بدون بالابر در نقاط خاص',
  'کار در مسیرهای عبور و مرور (ترافیکی)',
  'کار روی سیستم‌های اعلام و اطفاء حریق',
  'حفاری و گودبرداری',
  'کار در فضای بسته',
  'دستورالعمل انجام فعالیت خاص'
];

const ISOLATED_ENERGY_TYPES = [
  'آب',
  'گاز',
  'برق',
  'هیدرولیک',
  'پنوماتیک',
  'سایر'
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
    serialNumber: initialData?.serialNumber || `SN-${Math.floor(1000 + Math.random() * 9000)}`,
    formCode: initialData?.formCode || 'F-HS-04-00',
    title: initialData?.title || '',
    description: initialData?.description || '',
    location: initialData?.location || '',
    
    // Form fields from section 1
    applicantDepartment: initialData?.applicantDepartment || initialData?.unit || 'واحد نگهداری و تعمیرات (نت)',
    area: initialData?.area || '',
    unit: initialData?.unit || '',
    section: initialData?.section || '',
    equipmentCode: initialData?.equipmentCode || '',
    workOrderNumber: initialData?.workOrderNumber || '',
    companyName: initialData?.companyName || '',

    // Incident History
    hasIncidentHistory: initialData?.hasIncidentHistory || false,
    incidentCause: initialData?.incidentCause || '',

    // Selections
    workTypes: initialData?.workTypes || [],
    hazards: initialData?.hazards || [],
    ppe: initialData?.ppe || [],
    energySourcesSupply: initialData?.energySourcesSupply || [],
    subPermits: initialData?.subPermits || [],
    specialConditions: initialData?.specialConditions || '',

    // Revester & Issuer
    requestedBy: initialData?.requestedBy || '',
    supervisorPersonnelCode: initialData?.supervisorPersonnelCode || '',
    supervisorPhone: initialData?.supervisorPhone || '',
    supervisorDeclarationConfirmed: initialData?.supervisorDeclarationConfirmed ?? true,

    issuedBy: initialData?.issuedBy || '',
    issuedByRole: initialData?.issuedByRole || 'فورمن شیفت / صادرکننده',
    issuedByPhone: initialData?.issuedByPhone || '',

    hseApprovedBy: initialData?.hseApprovedBy || '',

    startTime: initialData?.startTime ? new Date(initialData.startTime).toISOString().slice(0, 16) : '',
    endTime: initialData?.endTime ? new Date(initialData.endTime).toISOString().slice(0, 16) : '',
  });

  const [loto, setLoto] = useState({
    required: initialData?.loto?.required || false,
    equipmentShutdownRequired: initialData?.loto?.equipmentShutdownRequired || false,
    equipment: initialData?.loto?.equipment || '',
    lockNumber: initialData?.loto?.lockNumber || '',
    safetyCardNumbers: initialData?.loto?.safetyCardNumbers || '',
    isolationPoints: initialData?.loto?.isolationPoints || [],
    isolatedEnergySources: initialData?.loto?.isolatedEnergySources || [],
  });

  const [workCrew, setWorkCrew] = useState<WorkCrewMember[]>(
    initialData?.workCrew || [
      { id: crypto.randomUUID(), fullName: '', personnelCode: '', phone: '' }
    ]
  );

  const [hazardSearch, setHazardSearch] = useState('');
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  // Load draft on mount
  React.useEffect(() => {
    if (!initialData) {
      const draft = localStorage.getItem('ptw_form_draft');
      if (draft) {
        try {
          const parsed = JSON.parse(draft);
          if (parsed.formData) setFormData(prev => ({ ...prev, ...parsed.formData }));
          if (parsed.loto) setLoto(prev => ({ ...prev, ...parsed.loto }));
          if (parsed.workCrew) setWorkCrew(parsed.workCrew);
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
        localStorage.setItem('ptw_form_draft', JSON.stringify({ formData, loto, workCrew }));
        setLastSaved(new Date());
      }, 5000);

      return () => clearInterval(timer);
    }
  }, [formData, loto, workCrew, initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleArrayToggle = (field: 'workTypes' | 'hazards' | 'ppe' | 'energySourcesSupply' | 'subPermits', value: string) => {
    setFormData(prev => {
      const current = prev[field] || [];
      if (current.includes(value)) {
        return { ...prev, [field]: current.filter(item => item !== value) };
      }
      return { ...prev, [field]: [...current, value] };
    });
  };

  const handleLotoEnergyToggle = (source: string) => {
    setLoto(prev => {
      const current = prev.isolatedEnergySources || [];
      if (current.includes(source)) {
        return { ...prev, isolatedEnergySources: current.filter(s => s !== source) };
      }
      return { ...prev, isolatedEnergySources: [...current, source] };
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

  const addCrewMember = () => {
    setWorkCrew(prev => [...prev, { id: crypto.randomUUID(), fullName: '', personnelCode: '', phone: '' }]);
  };

  const removeCrewMember = (id: string) => {
    setWorkCrew(prev => prev.filter(member => member.id !== id));
  };

  const handleCrewChange = (id: string, field: keyof WorkCrewMember, value: string) => {
    setWorkCrew(prev =>
      prev.map(member => (member.id === id ? { ...member, [field]: value } : member))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loto.required && loto.isolationPoints.length === 0) {
      alert('برای تجهیزاتی که نیاز به قفل و ایزولاسیون دارند، حداقل یک نقطه ایزولاسیون باید تایید شود.');
      return;
    }

    if (!formData.startTime || !formData.endTime) {
      alert('لطفاً زمان شروع و پایان اعتبار مجوز را مشخص کنید.');
      return;
    }

    if (!initialData) {
      localStorage.removeItem('ptw_form_draft');
    }

    onSave({
      ...formData,
      attachments: initialData?.attachments || [],
      auditLog: initialData?.auditLog || [],
      startTime: new Date(formData.startTime).toISOString(),
      endTime: new Date(formData.endTime).toISOString(),
      workCrew: workCrew.filter(c => c.fullName.trim() !== ''),
      loto: {
        required: loto.required,
        equipmentShutdownRequired: loto.equipmentShutdownRequired,
        equipment: loto.equipment,
        lockNumber: loto.lockNumber,
        safetyCardNumbers: loto.safetyCardNumbers,
        isolationPoints: loto.isolationPoints,
        isolatedEnergySources: loto.isolatedEnergySources,
        status: loto.required ? (initialData?.loto?.status || 'LOCKED') : 'NOT_REQUIRED',
        appliedBy: initialData?.loto?.appliedBy || formData.requestedBy,
        appliedAt: initialData?.loto?.appliedAt || new Date().toISOString(),
        removedBy: initialData?.loto?.removedBy || '',
        removedAt: initialData?.loto?.removedAt || ''
      }
    });
  };

  const filteredHazards = HAZARDS.filter(h => h.toLowerCase().includes(hazardSearch.toLowerCase()));

  return (
    <div className="max-w-5xl mx-auto bg-[#141417] text-[#e2e2e6] border border-white/10 p-6 md:p-8 relative mt-4 shadow-2xl">
      {/* Header bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 border-b border-white/10 pb-5">
        <div className="flex items-center gap-4">
          <button onClick={onCancel} className="text-[#e2e2e6] hover:bg-white/10 transition-colors bg-[#0c0c0e] p-2.5 border border-white/10 cursor-pointer">
            <ArrowRight className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 bg-[#ff4d00]/20 text-[#ff4d00] font-mono text-[10px] font-bold border border-[#ff4d00]/30">
                {formData.formCode}
              </span>
              <span className="text-xs font-mono text-white/50">سریال: {formData.serialNumber}</span>
            </div>
            <h1 className="text-2xl font-black text-white uppercase tracking-tight font-vazir mt-1">
              {initialData ? 'ویرایش پرمیت انجام کار' : 'صدور مجوز انجام کار (PTW)'}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {lastSaved && !initialData && (
            <div className="text-xs font-mono text-white/80 bg-[#0c0c0e] px-3 py-1.5 border border-white/10 flex items-center gap-2">
              <Save className="w-3.5 h-3.5 text-[#ff4d00]" /> ذخیره خودکار: {formatJalali(lastSaved, { includeSeconds: true })}
            </div>
          )}
          <div className="text-xs font-mono bg-[#ff4d00]/10 border border-[#ff4d00]/30 text-[#ff4d00] px-3 py-1.5 font-bold flex items-center gap-2">
            <span>📞 اورژانس: ۱۱۵ | آتش‌نشانی: ۱۲۵</span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="space-y-8">

          {/* Section 1: اطلاعات عمومی */}
          <section className="bg-[#0c0c0e] p-5 md:p-6 border border-white/10">
            <div className="mb-5 flex items-center gap-2 border-b border-white/10 pb-3">
              <span className="section-tag">۱</span>
              <h2 className="text-base font-bold text-white tracking-wide font-vazir">۱. اطلاعات عمومی و ساختار سازمانی</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
              <div>
                <label className="block font-mono text-xs text-[#ff4d00] uppercase mb-1 font-bold">۱-۰. واحد متقاضی پرمیت *</label>
                <select
                  name="applicantDepartment"
                  value={formData.applicantDepartment}
                  onChange={handleChange}
                  className="w-full p-2.5 bg-[#141417] border border-[#ff4d00]/50 text-white text-sm font-bold focus:outline-none focus:border-[#ff4d00]"
                >
                  <option value="واحد نگهداری و تعمیرات (نت)">واحد نگهداری و تعمیرات (نت)</option>
                  <option value="واحد تولید و نورد گرم / سرد">واحد تولید و نورد گرم / سرد</option>
                  <option value="واحد برق، کنترل و اتوماسیون">واحد برق، کنترل و اتوماسیون</option>
                  <option value="واحد مکانیک و هیدرولیک">واحد مکانیک و هیدرولیک</option>
                  <option value="واحد تاسیسات و سیالات">واحد تاسیسات و سیالات</option>
                  <option value="واحد انبارها و پشتیبانی">واحد انبارها و پشتیبانی</option>
                  <option value="واحد ساخت و ابزارسازی">واحد ساخت و ابزارسازی</option>
                  <option value="شرکت پیمانکار مقیم">شرکت پیمانکار مقیم</option>
                  <option value="سایر واحدها">سایر واحدها</option>
                </select>
              </div>
              <div>
                <label className="block font-mono text-xs text-white/60 uppercase mb-1 font-bold">۱-۱. ناحیه</label>
                <input type="text" name="area" value={formData.area} onChange={handleChange} placeholder="مثال: ناحیه نورد/ذوب" className="w-full p-2.5 bg-[#141417] border border-white/10 text-white text-sm font-bold focus:outline-none focus:border-[#ff4d00]" />
              </div>
              <div>
                <label className="block font-mono text-xs text-white/60 uppercase mb-1 font-bold">۱-۲. واحد / کارگاه</label>
                <input type="text" name="unit" value={formData.unit} onChange={handleChange} placeholder="مثال: کارگاه نورد سرد" className="w-full p-2.5 bg-[#141417] border border-white/10 text-white text-sm font-bold focus:outline-none focus:border-[#ff4d00]" />
              </div>
              <div>
                <label className="block font-mono text-xs text-white/60 uppercase mb-1 font-bold">۱-۳. قسمت</label>
                <input type="text" name="section" value={formData.section} onChange={handleChange} placeholder="مثال: خط قیچی/کوره" className="w-full p-2.5 bg-[#141417] border border-white/10 text-white text-sm font-bold focus:outline-none focus:border-[#ff4d00]" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block font-mono text-xs text-white/60 uppercase mb-1 font-bold">۱-۴. نام/کد تجهیز</label>
                <input type="text" name="equipmentCode" value={formData.equipmentCode} onChange={handleChange} placeholder="مثال: جرثقیل ۱۰ تن / کوره ۲" className="w-full p-2.5 bg-[#141417] border border-white/10 text-white text-sm font-bold focus:outline-none focus:border-[#ff4d00]" />
              </div>
              <div>
                <label className="block font-mono text-xs text-white/60 uppercase mb-1 font-bold">۱-۵. شماره دستور کار (WO)</label>
                <input type="text" name="workOrderNumber" value={formData.workOrderNumber} onChange={handleChange} placeholder="مثال: WO-98231" className="w-full p-2.5 bg-[#141417] border border-white/10 text-white text-sm font-mono font-bold focus:outline-none focus:border-[#ff4d00]" />
              </div>
              <div>
                <label className="block font-mono text-xs text-white/60 uppercase mb-1 font-bold">۱-۷. نام شرکت / پیمانکار</label>
                <input type="text" name="companyName" value={formData.companyName} onChange={handleChange} placeholder="نام شرکت پیمانکاری یا واحد مقیم" className="w-full p-2.5 bg-[#141417] border border-white/10 text-white text-sm font-bold focus:outline-none focus:border-[#ff4d00]" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block font-mono text-xs text-white/60 uppercase mb-1 font-bold">عنوان فعالیت / پروژه *</label>
                <input required type="text" name="title" value={formData.title} onChange={handleChange} placeholder="عنوان مشخص کار" className="w-full p-2.5 bg-[#141417] border border-white/10 text-white text-sm font-bold focus:outline-none focus:border-[#ff4d00]" />
              </div>
              <div>
                <label className="block font-mono text-xs text-white/60 uppercase mb-1 font-bold">مکان دقیق انجام کار *</label>
                <input required type="text" name="location" value={formData.location} onChange={handleChange} placeholder="موقعیت دقیق فیزیکی" className="w-full p-2.5 bg-[#141417] border border-white/10 text-white text-sm font-bold focus:outline-none focus:border-[#ff4d00]" />
              </div>
            </div>

            <div>
              <label className="block font-mono text-xs text-white/60 uppercase mb-1 font-bold">۱-۶. شرح دقیق عملیات *</label>
              <textarea required name="description" value={formData.description} onChange={handleChange} rows={3} placeholder="جزئیات گام به گام کار..." className="w-full p-3 bg-[#141417] border border-white/10 text-white text-sm font-medium focus:outline-none focus:border-[#ff4d00]" />
            </div>

            {/* Sabiqe haadese */}
            <div className="mt-4 pt-4 border-t border-white/10 flex flex-col md:flex-row md:items-center gap-4 bg-[#141417] p-3 border border-white/5">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="hasIncidentHistory"
                  checked={formData.hasIncidentHistory}
                  onChange={handleChange}
                  className="w-4 h-4 accent-[#ff4d00]"
                />
                <span className="text-xs font-bold text-white">آیا در این نوع فعالیت تاکنون حادثه‌ای رخ داده است؟</span>
              </label>

              {formData.hasIncidentHistory && (
                <div className="flex-1">
                  <input
                    type="text"
                    name="incidentCause"
                    value={formData.incidentCause}
                    onChange={handleChange}
                    placeholder="در صورت بروز حادثه قبلی، علت را قید نمایید..."
                    className="w-full p-2 bg-[#0c0c0e] border border-amber-500/50 text-amber-300 text-xs font-bold focus:outline-none"
                  />
                </div>
              )}
            </div>
          </section>

          {/* Section 2: زمان‌بندی و اعتبار مجوز */}
          <section className="bg-[#0c0c0e] p-5 md:p-6 border border-white/10">
            <div className="mb-4 flex items-center gap-2 border-b border-white/10 pb-3">
              <span className="section-tag">۲</span>
              <h2 className="text-base font-bold text-white tracking-wide font-vazir">۲. اعتبار مجوز کار</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block font-mono text-xs text-white/60 uppercase mb-2 font-bold">تاریخ و زمان شروع کار *</label>
                <input required type="datetime-local" name="startTime" value={formData.startTime} onChange={handleChange} className="w-full p-3 bg-[#141417] border border-white/10 text-white font-mono text-sm focus:outline-none focus:border-[#ff4d00] dir-ltr text-right font-bold" />
                {formData.startTime && (
                  <span className="text-xs font-mono text-[#ff4d00] mt-1.5 block font-bold">
                    📅 تاریخ شمسی: {formatJalali(formData.startTime)}
                  </span>
                )}
              </div>
              <div>
                <label className="block font-mono text-xs text-white/60 uppercase mb-2 font-bold">تاریخ و زمان پایان اعتبار اولیه *</label>
                <input required type="datetime-local" name="endTime" value={formData.endTime} onChange={handleChange} className="w-full p-3 bg-[#141417] border border-white/10 text-white font-mono text-sm focus:outline-none focus:border-[#ff4d00] dir-ltr text-right font-bold" />
                {formData.endTime && (
                  <span className="text-xs font-mono text-[#ff4d00] mt-1.5 block font-bold">
                    📅 تاریخ شمسی: {formatJalali(formData.endTime)}
                  </span>
                )}
              </div>
            </div>
          </section>

          {/* Section 3: نوع کار، خطرات 32 گانه، PPE و دستورالعمل‌ها */}
          <section className="bg-[#0c0c0e] p-5 md:p-6 border border-white/10 space-y-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <span className="section-tag">۳</span>
                <h2 className="text-base font-bold text-white tracking-wide font-vazir">۳. کنترلهای ایمنی، خطرات، و تجهیزات</h2>
              </div>
            </div>

            {/* 3-0 Work Types */}
            <div>
              <label className="block font-mono text-xs text-[#ff4d00] font-bold uppercase tracking-wider mb-3">// دسته پرمیت اصلی (انتخاب چندگانه)</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                {WORK_TYPES.map(type => (
                  <button
                    type="button"
                    key={type}
                    onClick={() => handleArrayToggle('workTypes', type)}
                    className={`p-2.5 border text-xs font-bold transition-colors text-right cursor-pointer flex items-center gap-2 ${
                      formData.workTypes.includes(type)
                        ? 'border-[#ff4d00] bg-[#ff4d00]/20 text-white'
                        : 'border-white/10 bg-[#141417] text-white/70 hover:border-white/30'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-sm border flex items-center justify-center ${formData.workTypes.includes(type) ? 'bg-[#ff4d00] border-[#ff4d00] text-black font-black' : 'border-white/30'}`}>
                      {formData.workTypes.includes(type) && '✓'}
                    </div>
                    <span className="truncate">{type}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 3-1 Hazards Grid (Full 32 items) */}
            <div className="pt-4 border-t border-white/10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <label className="font-mono text-xs text-[#ff4d00] font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4" />
                  <span>۳-۱. خطرات مربوط به فعالیت و محیط کار (لیست کامل ۳۲ خطر استاندارد)</span>
                </label>
                <input
                  type="text"
                  placeholder="جستجوی خطر..."
                  value={hazardSearch}
                  onChange={e => setHazardSearch(e.target.value)}
                  className="bg-[#141417] border border-white/10 text-white text-xs p-1.5 px-3 rounded-none focus:outline-none focus:border-[#ff4d00]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 max-h-80 overflow-y-auto p-1 bg-[#141417] border border-white/10">
                {filteredHazards.map(hazard => {
                  const isSelected = formData.hazards.includes(hazard);
                  return (
                    <label
                      key={hazard}
                      onClick={() => handleArrayToggle('hazards', hazard)}
                      className={`flex items-center gap-2 p-2 border cursor-pointer transition-colors text-xs font-bold ${
                        isSelected
                          ? 'border-[#ff4d00] bg-[#ff4d00]/15 text-white'
                          : 'border-white/5 bg-[#0c0c0e] text-white/80 hover:border-white/20'
                      }`}
                    >
                      <div className={`w-4 h-4 shrink-0 flex items-center justify-center border transition-colors ${
                        isSelected ? 'border-[#ff4d00] bg-[#ff4d00] text-black font-black' : 'border-white/20'
                      }`}>
                        {isSelected && '✓'}
                      </div>
                      <span className="leading-tight">{hazard}</span>
                    </label>
                  );
                })}
              </div>
              <p className="text-[11px] font-mono text-white/40 mt-1">
                تعداد خطرات انتخاب شده: <span className="text-[#ff4d00] font-bold">{formData.hazards.length}</span> مورد از ۳۲ خطر
              </p>
            </div>

            {/* 3-2 PPE List */}
            <div className="pt-4 border-t border-white/10">
              <label className="block font-mono text-xs text-[#ff4d00] font-bold uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <HardHat className="w-4 h-4" />
                <span>۳-۲. لوازم و تجهیزات حفاظت فردی و ایمنی مورد نیاز</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                {PPE_LIST.map(ppe => {
                  const isSelected = formData.ppe.includes(ppe);
                  return (
                    <label
                      key={ppe}
                      onClick={() => handleArrayToggle('ppe', ppe)}
                      className={`flex items-center gap-2.5 p-2.5 border cursor-pointer transition-colors text-xs font-bold ${
                        isSelected
                          ? 'border-[#ff4d00] bg-[#ff4d00]/15 text-white'
                          : 'border-white/10 bg-[#141417] text-white/80 hover:border-white/20'
                      }`}
                    >
                      <div className={`w-4 h-4 shrink-0 flex items-center justify-center border ${
                        isSelected ? 'border-[#ff4d00] bg-[#ff4d00] text-black font-black' : 'border-white/20'
                      }`}>
                        {isSelected && '✓'}
                      </div>
                      <span className="leading-tight">{ppe}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Energy Sources Supply */}
            <div className="pt-4 border-t border-white/10">
              <label className="block font-mono text-xs text-[#ff4d00] font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Zap className="w-4 h-4" />
                <span>محل تامین منابع انرژی در سایت</span>
              </label>
              <div className="flex flex-wrap gap-3">
                {ENERGY_SUPPLY_LOCATIONS.map(source => {
                  const isSelected = (formData.energySourcesSupply || []).includes(source);
                  return (
                    <label
                      key={source}
                      onClick={() => handleArrayToggle('energySourcesSupply', source)}
                      className={`flex items-center gap-2 px-3 py-1.5 border cursor-pointer text-xs font-bold ${
                        isSelected ? 'border-[#ff4d00] bg-[#ff4d00]/20 text-white' : 'border-white/10 bg-[#141417] text-white/70'
                      }`}
                    >
                      <div className={`w-3.5 h-3.5 flex items-center justify-center border ${isSelected ? 'bg-[#ff4d00] border-[#ff4d00] text-black' : 'border-white/30'}`}>
                        {isSelected && '✓'}
                      </div>
                      <span>منبع {source}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Sub-permits & guidelines */}
            <div className="pt-4 border-t border-white/10">
              <label className="block font-mono text-xs text-[#ff4d00] font-bold uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <FileCheck className="w-4 h-4" />
                <span>دستورالعمل‌ها و مجوزهای مکمل مورد نیاز برای شروع کار</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SUB_PERMITS_LIST.map(sub => {
                  const isSelected = (formData.subPermits || []).includes(sub);
                  return (
                    <label
                      key={sub}
                      onClick={() => handleArrayToggle('subPermits', sub)}
                      className={`flex items-center gap-2 p-2 border cursor-pointer text-xs font-bold ${
                        isSelected ? 'border-amber-500 bg-amber-500/15 text-amber-200' : 'border-white/10 bg-[#141417] text-white/70'
                      }`}
                    >
                      <div className={`w-4 h-4 shrink-0 flex items-center justify-center border ${isSelected ? 'bg-amber-500 border-amber-500 text-black font-black' : 'border-white/30'}`}>
                        {isSelected && '✓'}
                      </div>
                      <span>{sub}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Section 4: LOTO و ایزولاسیون انرژی (Lockout/Tagout) */}
          <section className={`p-5 md:p-6 border transition-colors ${loto.required ? 'bg-[#ff4d00]/10 border-[#ff4d00]' : 'bg-[#0c0c0e] border-white/10'}`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="section-tag">۴</span>
                <h2 className="text-base font-bold text-white tracking-wide font-vazir">۴. ایزولاسیون و کنترل انرژی‌های خطرناک (LOTO)</h2>
              </div>
            </div>

            <div className="space-y-4">
              <label className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={loto.required}
                  onChange={e => setLoto(prev => ({ ...prev, required: e.target.checked }))}
                  className="w-5 h-5 accent-[#ff4d00]"
                />
                <span className={`text-base font-black tracking-tight ${loto.required ? 'text-[#ff4d00]' : 'text-white'}`}>
                  آیا ایزولاسیون منابع انرژی (LOTO) برای این فعالیت الزام می‌باشد؟
                </span>
              </label>

              {loto.required && (
                <div className="space-y-5 pt-4 border-t border-[#ff4d00]/30">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={loto.equipmentShutdownRequired}
                      onChange={e => setLoto(prev => ({ ...prev, equipmentShutdownRequired: e.target.checked }))}
                      className="w-4 h-4 accent-[#ff4d00]"
                    />
                    <span className="text-xs font-bold text-white">آیا توقف کامل تجهیز و قطع کامل منابع انرژی لازم است؟</span>
                  </label>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block font-mono text-xs text-[#ff4d00] uppercase mb-1 font-bold">نام/کد تجهیز مورد ایزولاسیون *</label>
                      <input required={loto.required} type="text" value={loto.equipment} onChange={e => setLoto(prev => ({ ...prev, equipment: e.target.value }))} placeholder="نام دستگاه" className="w-full p-2.5 bg-[#141417] border border-[#ff4d00] text-white font-bold text-xs focus:outline-none" />
                    </div>
                    <div>
                      <label className="block font-mono text-xs text-[#ff4d00] uppercase mb-1 font-bold">شماره قفل ایمنی *</label>
                      <input required={loto.required} type="text" value={loto.lockNumber} onChange={e => setLoto(prev => ({ ...prev, lockNumber: e.target.value }))} placeholder="مثال: LOCK-882" className="w-full p-2.5 bg-[#141417] border border-[#ff4d00] text-white font-bold text-xs focus:outline-none" />
                    </div>
                    <div>
                      <label className="block font-mono text-xs text-[#ff4d00] uppercase mb-1 font-bold">شماره کارت‌های ایمنی / برچسب</label>
                      <input type="text" value={loto.safetyCardNumbers} onChange={e => setLoto(prev => ({ ...prev, safetyCardNumbers: e.target.value }))} placeholder="کارت‌های ایمنی..." className="w-full p-2.5 bg-[#141417] border border-[#ff4d00] text-white font-bold text-xs focus:outline-none" />
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-xs text-[#ff4d00] font-bold uppercase mb-2">// منابع انرژی قطع شده:</label>
                    <div className="flex flex-wrap gap-3">
                      {ISOLATED_ENERGY_TYPES.map(energy => (
                        <label
                          key={energy}
                          onClick={() => handleLotoEnergyToggle(energy)}
                          className={`flex items-center gap-2 px-3 py-1.5 border cursor-pointer text-xs font-bold ${
                            (loto.isolatedEnergySources || []).includes(energy)
                              ? 'border-[#ff4d00] bg-[#ff4d00] text-black'
                              : 'border-white/20 bg-[#141417] text-white/80'
                          }`}
                        >
                          {(loto.isolatedEnergySources || []).includes(energy) && '✓ '}
                          <span>انرژی {energy}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-mono text-xs font-bold text-[#ff4d00] mb-2 uppercase">// چک‌لیست نقاط ایزولاسیون:</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                      {ISOLATION_POINTS.map(point => (
                        <label
                          key={point}
                          onClick={() => handleIsolationPointToggle(point)}
                          className={`flex items-center gap-2 p-2 border cursor-pointer text-xs font-bold ${
                            loto.isolationPoints.includes(point)
                              ? 'border-[#ff4d00] bg-[#ff4d00]/20 text-white'
                              : 'border-white/10 bg-[#141417] text-white/70'
                          }`}
                        >
                          <div className={`w-3.5 h-3.5 flex items-center justify-center border ${loto.isolationPoints.includes(point) ? 'bg-[#ff4d00] border-[#ff4d00] text-black' : 'border-white/30'}`}>
                            {loto.isolationPoints.includes(point) && '✓'}
                          </div>
                          <span>{point}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Section 5: اظهارنامه‌ها و پرسنل مسئول */}
          <section className="bg-[#0c0c0e] p-5 md:p-6 border border-white/10">
            <div className="mb-4 flex items-center gap-2 border-b border-white/10 pb-3">
              <span className="section-tag">۵</span>
              <h2 className="text-base font-bold text-white tracking-wide font-vazir">۵. اظهارنامه و اطلاعات مسئولین پرمیت (مراحل ۱ و ۲)</h2>
            </div>

            <div className="p-3 bg-[#ff4d00]/10 border border-[#ff4d00]/30 mb-4 text-xs font-bold text-[#ff4d00]">
              مرحله ۱: درخواست پرمیت توسط سرپرست واحد متقاضی ({formData.applicantDepartment || 'تولید/نت/برق/مکانیک/...'})
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block font-mono text-xs text-white/60 uppercase mb-1 font-bold">مرحله ۱: نام سرپرست واحد متقاضی (درخواست‌کننده) *</label>
                <input required type="text" name="requestedBy" value={formData.requestedBy} onChange={handleChange} placeholder="مثال: مهندس علی محمدی / علیرضا کاظمی" className="w-full p-2.5 bg-[#141417] border border-white/10 text-white text-sm font-bold focus:outline-none focus:border-[#ff4d00]" />
              </div>
              <div>
                <label className="block font-mono text-xs text-white/60 uppercase mb-1 font-bold">شماره پرسنلی سرپرست متقاضی</label>
                <input type="text" name="supervisorPersonnelCode" value={formData.supervisorPersonnelCode} onChange={handleChange} placeholder="مثال: DS-2041" className="w-full p-2.5 bg-[#141417] border border-white/10 text-white text-sm font-mono focus:outline-none focus:border-[#ff4d00]" />
              </div>
              <div>
                <label className="block font-mono text-xs text-white/60 uppercase mb-1 font-bold">شماره تماس مستقیم سرپرست</label>
                <input type="text" name="supervisorPhone" value={formData.supervisorPhone} onChange={handleChange} placeholder="مثال: 09123456789" className="w-full p-2.5 bg-[#141417] border border-white/10 text-white text-sm font-mono focus:outline-none focus:border-[#ff4d00]" />
              </div>
            </div>

            <div className="p-3 bg-[#141417] border border-white/10 mb-5">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="supervisorDeclarationConfirmed"
                  checked={formData.supervisorDeclarationConfirmed}
                  onChange={handleChange}
                  className="w-4 h-4 mt-0.5 accent-[#ff4d00]"
                />
                <span className="text-xs text-white/80 leading-relaxed font-bold">
                  <strong className="text-white">تایید و اظهارنامه سرپرست واحد متقاضی:</strong> اینجانب دستورالعمل انجام فعالیت را برای پرسنل متقاضی کاملاً تشریح نمودم و متعهد می‌گردم بر نحوه فعالیت به‌صورت ایمن نظارت نمایم.
                </span>
              </label>
            </div>

            <div className="p-3 bg-[#00ffaa]/10 border border-[#00ffaa]/30 mb-4 text-xs font-bold text-[#00ffaa]">
              مرحله ۲: صادرکننده پرمیت و تاییدکننده آماده‌سازی عملیاتی (فورمن شیفت / بهره‌برداری)
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block font-mono text-xs text-white/60 uppercase mb-1 font-bold">مرحله ۲: نام صادرکننده / فورمن شیفت *</label>
                <input required type="text" name="issuedBy" value={formData.issuedBy} onChange={handleChange} placeholder="رضا اکبری (سرپرست شیفت بهره‌برداری)" className="w-full p-2.5 bg-[#141417] border border-white/10 text-white text-sm font-bold focus:outline-none focus:border-[#ff4d00]" />
              </div>
              <div>
                <label className="block font-mono text-xs text-white/60 uppercase mb-1 font-bold">سمت صادرکننده</label>
                <input type="text" name="issuedByRole" value={formData.issuedByRole} onChange={handleChange} className="w-full p-2.5 bg-[#141417] border border-white/10 text-white text-sm focus:outline-none focus:border-[#ff4d00]" />
              </div>
              <div>
                <label className="block font-mono text-xs text-white/60 uppercase mb-1 font-bold">تلفن همراه صادرکننده</label>
                <input type="text" name="issuedByPhone" value={formData.issuedByPhone} onChange={handleChange} className="w-full p-2.5 bg-[#141417] border border-white/10 text-white text-sm font-mono focus:outline-none focus:border-[#ff4d00]" />
              </div>
            </div>
          </section>

          {/* Section 6: جدول اعضای گروه اجرایی */}
          <section className="bg-[#0c0c0e] p-5 md:p-6 border border-white/10">
            <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <span className="section-tag">۶</span>
                <h2 className="text-base font-bold text-white tracking-wide font-vazir">۶. اظهارنامه و لیست اعضای گروه اجرایی</h2>
              </div>
              <button
                type="button"
                onClick={addCrewMember}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#ff4d00] text-black text-xs font-black uppercase hover:bg-[#e04400] transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> افزودن نفر جدید
              </button>
            </div>

            <p className="text-xs text-white/60 mb-3">
              اعضای گروه اجرایی اظهار می‌دارند که از نحوه انجام کار و خطرات آن آگاهی کامل داشته و موظف به رعایت تمام نکات ایمنی می‌باشند.
            </p>

            <div className="space-y-3">
              {workCrew.map((member, index) => (
                <div key={member.id} className="flex flex-col sm:flex-row items-center gap-3 bg-[#141417] p-3 border border-white/10">
                  <span className="w-6 h-6 flex items-center justify-center bg-[#0c0c0e] border border-white/10 font-mono text-xs font-bold text-[#ff4d00]">
                    {index + 1}
                  </span>
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2 w-full">
                    <input
                      type="text"
                      placeholder="نام و نام خانوادگی"
                      value={member.fullName}
                      onChange={e => handleCrewChange(member.id, 'fullName', e.target.value)}
                      className="p-2 bg-[#0c0c0e] border border-white/10 text-white text-xs font-bold focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="شماره پرسنلی"
                      value={member.personnelCode}
                      onChange={e => handleCrewChange(member.id, 'personnelCode', e.target.value)}
                      className="p-2 bg-[#0c0c0e] border border-white/10 text-white text-xs font-mono focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="شماره تماس"
                      value={member.phone}
                      onChange={e => handleCrewChange(member.id, 'phone', e.target.value)}
                      className="p-2 bg-[#0c0c0e] border border-white/10 text-white text-xs font-mono focus:outline-none"
                    />
                  </div>
                  {workCrew.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeCrewMember(member.id)}
                      className="p-2 text-red-400 hover:bg-red-500/10 transition-colors border border-red-500/20 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Section 7: شرایط خاص و توضیحات */}
          <section className="bg-[#0c0c0e] p-5 md:p-6 border border-white/10">
            <div className="mb-4 flex items-center gap-2">
              <span className="section-tag">۷</span>
              <h2 className="text-base font-bold text-white tracking-wide font-vazir">۷. شرایط خاص و الزامات ویژه HSE</h2>
            </div>
            <div>
              <textarea
                name="specialConditions"
                value={formData.specialConditions}
                onChange={handleChange}
                rows={3}
                placeholder="هرگونه شرایط خاص، میزان غلظت گازها در صورت تست، الزام ناظر مقیم، تهویه موضعی و..."
                className="w-full p-3.5 bg-[#141417] border border-white/10 text-white text-sm font-medium focus:outline-none focus:border-[#ff4d00]"
              />
            </div>
          </section>

        </div>

        {/* Action buttons */}
        <div className="mt-8 pt-6 border-t border-white/10 flex gap-4">
          <button type="button" onClick={onCancel} className="btn-outline flex-1 py-3.5 text-center text-xs tracking-wider cursor-pointer">
            انصراف
          </button>
          <button type="submit" className="btn-primary flex-[2] flex items-center justify-center gap-2 py-3.5 text-center text-xs font-black tracking-wider cursor-pointer">
            <Save className="w-4 h-4" />
            <span>ثبت و صدور رسمی مجوز</span>
          </button>
        </div>
      </form>
    </div>
  );
}
