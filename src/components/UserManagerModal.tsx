import React, { useState, useRef } from 'react';
import { UserAccount, UserPermissionType, UserRole } from '../types';
import { 
  Users, 
  UserPlus, 
  Upload, 
  Download, 
  Trash2, 
  Edit3, 
  Check, 
  ShieldCheck, 
  Lock, 
  FileSpreadsheet, 
  CheckCircle2, 
  X, 
  AlertCircle, 
  Search,
  Fingerprint,
  ScanFace,
  Building2
} from 'lucide-react';

interface UserManagerModalProps {
  usersList: UserAccount[];
  onSaveUsersList: (users: UserAccount[]) => void;
  onClose: () => void;
}

export default function UserManagerModal({
  usersList,
  onSaveUsersList,
  onClose
}: UserManagerModalProps) {
  const [users, setUsers] = useState<UserAccount[]>(usersList);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // New user form state
  const [newUser, setNewUser] = useState<Omit<UserAccount, 'id'>>({
    username: '',
    fullName: '',
    role: 'APPLICANT',
    personnelCode: '',
    nationalId: '',
    permissionType: 'BOTH',
    isSignatory: true,
    canCreatePermit: true,
    department: 'واحد تولید و نورد',
    workstationName: 'DANIAL-STEEL-WS',
    passwordHash: '123456',
    biometricRegistered: true,
    faceRegistered: true
  });

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUser.fullName.trim() || !newUser.personnelCode.trim() || !newUser.nationalId.trim()) {
      setStatusMessage({ type: 'error', text: 'لطفاً نام کامل، کد پرسنلی و کد ملی را به صورت کامل وارد نمایید.' });
      return;
    }

    const created: UserAccount = {
      ...newUser,
      id: `usr_${Date.now()}`,
      username: newUser.username.trim() || `user.${newUser.personnelCode}`,
      isSignatory: newUser.permissionType === 'APPROVER_SIGNATORY' || newUser.permissionType === 'BOTH',
      canCreatePermit: newUser.permissionType === 'REQUESTER' || newUser.permissionType === 'BOTH'
    };

    const updated = [created, ...users];
    setUsers(updated);
    onSaveUsersList(updated);
    setIsAddingUser(false);
    setStatusMessage({ type: 'success', text: `کاربر «${created.fullName}» با موفقیت اضافه شد.` });
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleDeleteUser = (id: string, name: string) => {
    if (users.length <= 1) {
      alert('حداقل یک کاربر در سیستم باید باقی بماند.');
      return;
    }
    if (window.confirm(`آیا از حذف کاربر «${name}» اطمینان دارید؟`)) {
      const updated = users.filter(u => u.id !== id);
      setUsers(updated);
      onSaveUsersList(updated);
      setStatusMessage({ type: 'success', text: `کاربر با موفقیت حذف شد.` });
      setTimeout(() => setStatusMessage(null), 3000);
    }
  };

  const handleToggleSignatory = (id: string) => {
    const updated = users.map(u => {
      if (u.id === id) {
        const nextIsSignatory = !u.isSignatory;
        return {
          ...u,
          isSignatory: nextIsSignatory,
          permissionType: nextIsSignatory ? (u.canCreatePermit ? 'BOTH' : 'APPROVER_SIGNATORY') : 'REQUESTER'
        } as UserAccount;
      }
      return u;
    });
    setUsers(updated);
    onSaveUsersList(updated);
  };

  const handleToggleCanCreate = (id: string) => {
    const updated = users.map(u => {
      if (u.id === id) {
        const nextCanCreate = !u.canCreatePermit;
        return {
          ...u,
          canCreatePermit: nextCanCreate,
          permissionType: nextCanCreate ? (u.isSignatory ? 'BOTH' : 'REQUESTER') : 'APPROVER_SIGNATORY'
        } as UserAccount;
      }
      return u;
    });
    setUsers(updated);
    onSaveUsersList(updated);
  };

  // Export JSON / CSV
  const handleExportUsers = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(users, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `danial_steel_authorized_users_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Import JSON list
  const handleImportUsers = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const parsed = JSON.parse(content);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const validated: UserAccount[] = parsed.map((item, idx) => ({
            id: item.id || `usr_imp_${Date.now()}_${idx}`,
            username: item.username || `user_${idx}`,
            fullName: item.fullName || 'کاربر بدون نام',
            role: item.role || 'APPLICANT',
            personnelCode: String(item.personnelCode || `100${idx}`),
            nationalId: String(item.nationalId || `000000000${idx}`),
            permissionType: item.permissionType || (item.isSignatory ? 'BOTH' : 'REQUESTER'),
            isSignatory: item.isSignatory ?? true,
            canCreatePermit: item.canCreatePermit ?? true,
            department: item.department || 'واحد کارخانه',
            workstationName: item.workstationName || 'WS-CLIENT',
            passwordHash: item.passwordHash || '123456',
            biometricRegistered: item.biometricRegistered ?? true,
            faceRegistered: item.faceRegistered ?? true
          }));

          setUsers(validated);
          onSaveUsersList(validated);
          setStatusMessage({ type: 'success', text: `تعداد ${validated.length} نفر با موفقیت از فایل بارگذاری و ثبت شدند.` });
        } else {
          setStatusMessage({ type: 'error', text: 'ساختار فایل JSON معتبر نیست یا آرایه خالی است.' });
        }
      } catch (err) {
        setStatusMessage({ type: 'error', text: 'خطا در تحلیل و خواندن فایل JSON.' });
      }
    };
    reader.readAsText(file);
  };

  const filteredUsers = users.filter(u => 
    u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.personnelCode.includes(searchTerm) ||
    u.nationalId.includes(searchTerm) ||
    u.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 z-50 dir-rtl font-vazir animate-fade-in overflow-y-auto">
      <div className="bg-[#141417] border border-white/15 w-full max-w-4xl rounded-md shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-white/10 bg-[#0c0c0e] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#00e5ff] text-black rounded font-black">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-white">
                مدیریت لیست پرسنل مجاز، متقاضیان و صاحبان امضا
              </h2>
              <p className="text-xs text-white/50 font-mono">
                AUTHORIZED PERSONNEL & SIGNATORIES DATABASE
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-white/60 hover:text-white text-xs font-bold px-3 py-1.5 border border-white/10 hover:border-white/30 rounded cursor-pointer transition-colors"
          >
            بستن
          </button>
        </div>

        {/* Toolbar */}
        <div className="p-4 bg-[#141417] border-b border-white/10 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 flex-1 max-w-md">
            <div className="relative w-full">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="جستجو در نام، کد پرسنلی، کد ملی یا واحد سازمانی..."
                className="w-full pl-3 pr-8 py-2 bg-[#0c0c0e] border border-white/15 text-xs text-white rounded outline-none focus:border-[#00e5ff]"
              />
              <Search className="w-4 h-4 text-white/40 absolute right-2.5 top-2.5" />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsAddingUser(!isAddingUser)}
              className="px-3 py-2 bg-[#ff4d00] hover:bg-[#e04400] text-black font-black text-xs rounded cursor-pointer flex items-center gap-1.5 transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              <span>افزودن فرد جدید</span>
            </button>

            <button
              type="button"
              onClick={handleExportUsers}
              className="px-3 py-2 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded cursor-pointer flex items-center gap-1.5 transition-colors"
              title="خروجی فایل JSON از کل پرسنل مجاز"
            >
              <Download className="w-3.5 h-3.5 text-[#00e5ff]" />
              <span>خروجی لیست</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-2 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded cursor-pointer flex items-center gap-1.5 transition-colors"
              title="بارگذاری لیست پرسنل از فایل اکسل یا JSON"
            >
              <Upload className="w-3.5 h-3.5 text-[#00ffaa]" />
              <span>بارگذاری فایل لیست</span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImportUsers}
              accept=".json"
              className="hidden"
            />
          </div>
        </div>

        {/* Feedback Alert */}
        {statusMessage && (
          <div className={`p-3 text-xs font-bold flex items-center gap-2 shrink-0 ${
            statusMessage.type === 'success' ? 'bg-emerald-500/15 text-emerald-300 border-b border-emerald-500/30' : 'bg-rose-500/15 text-rose-300 border-b border-rose-500/30'
          }`}>
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{statusMessage.text}</span>
          </div>
        )}

        {/* Form to add new User */}
        {isAddingUser && (
          <form onSubmit={handleAddUser} className="p-4 bg-[#0c0c0e] border-b border-white/15 space-y-3 shrink-0">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <span className="text-xs font-bold text-[#ff4d00] flex items-center gap-1.5">
                <UserPlus className="w-4 h-4" /> فرم ثبت مشخصات فرد متقاضی یا صاحب امضا:
              </span>
              <button
                type="button"
                onClick={() => setIsAddingUser(false)}
                className="text-xs text-white/50 hover:text-white"
              >
                انصراف
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] font-bold text-white/70 block mb-1">نام و نام خانوادگی *</label>
                <input
                  type="text"
                  required
                  value={newUser.fullName}
                  onChange={(e) => setNewUser(prev => ({ ...prev, fullName: e.target.value }))}
                  placeholder="مثال: مهندس بهرام کریمی"
                  className="w-full p-2 bg-[#141417] border border-white/15 text-white text-xs rounded outline-none focus:border-[#ff4d00]"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-[#ff4d00] block mb-1">کد پرسنلی *</label>
                <input
                  type="text"
                  required
                  value={newUser.personnelCode}
                  onChange={(e) => setNewUser(prev => ({ ...prev, personnelCode: e.target.value }))}
                  placeholder="مثال: 4090 یا DS-4090"
                  className="w-full p-2 bg-[#141417] border border-white/15 text-white font-mono text-xs rounded outline-none focus:border-[#ff4d00]"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-[#ff4d00] block mb-1">کد ملی ۱۰ رقمی *</label>
                <input
                  type="text"
                  required
                  maxLength={10}
                  value={newUser.nationalId}
                  onChange={(e) => setNewUser(prev => ({ ...prev, nationalId: e.target.value }))}
                  placeholder="مثال: 0012345678"
                  className="w-full p-2 bg-[#141417] border border-white/15 text-white font-mono text-xs rounded outline-none focus:border-[#ff4d00]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] font-bold text-white/70 block mb-1">واحد سازمانی / دپارتمان</label>
                <input
                  type="text"
                  value={newUser.department}
                  onChange={(e) => setNewUser(prev => ({ ...prev, department: e.target.value }))}
                  placeholder="مثال: واحد نورد سرد / نت"
                  className="w-full p-2 bg-[#141417] border border-white/15 text-white text-xs rounded outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-white/70 block mb-1">نقش سازمانی در پرمیت</label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser(prev => ({ ...prev, role: e.target.value as UserRole }))}
                  className="w-full p-2 bg-[#141417] border border-white/15 text-white text-xs rounded outline-none"
                >
                  <option value="APPLICANT">متقاضی کار (APPLICANT)</option>
                  <option value="PRODUCTION">سرپرست تولید (PRODUCTION)</option>
                  <option value="MAINTENANCE">سرپرست نت / مکانیک (MAINTENANCE)</option>
                  <option value="ELECTRICAL">سرپرست برق و کنترل (ELECTRICAL)</option>
                  <option value="FOREMAN">فورمن شیفت / صادرکننده (FOREMAN)</option>
                  <option value="HSE">کارشناس ایمنی (HSE)</option>
                  <option value="MANAGER">مدیریت ارشد (MANAGER)</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-bold text-white/70 block mb-1">سطح دسترسی و امضا</label>
                <select
                  value={newUser.permissionType}
                  onChange={(e) => setNewUser(prev => ({ ...prev, permissionType: e.target.value as UserPermissionType }))}
                  className="w-full p-2 bg-[#141417] border border-white/15 text-white text-xs rounded outline-none"
                >
                  <option value="BOTH">هم درخواست‌کننده و هم صاحب امضا</option>
                  <option value="APPROVER_SIGNATORY">فقط تاییدکننده و صاحب امضا</option>
                  <option value="REQUESTER">فقط متقاضی ثبت پرمیت</option>
                </select>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsAddingUser(false)}
                className="px-4 py-1.5 border border-white/10 text-xs font-bold text-white/70 hover:text-white rounded"
              >
                انصراف
              </button>
              <button
                type="submit"
                className="px-5 py-1.5 bg-[#ff4d00] hover:bg-[#e04400] text-black text-xs font-bold rounded flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>ذخیره و ثبت کاربر</span>
              </button>
            </div>
          </form>
        )}

        {/* Table list */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="border border-white/10 rounded overflow-hidden">
            <table className="w-full text-right border-collapse text-xs">
              <thead>
                <tr className="bg-[#0c0c0e] text-white/60 font-mono text-[11px] border-b border-white/10">
                  <th className="p-3">نام و نام خانوادگی</th>
                  <th className="p-3">کد پرسنلی</th>
                  <th className="p-3">کد ملی ۱۰ رقمی</th>
                  <th className="p-3">واحد سازمانی</th>
                  <th className="p-3 text-center">اجازه درخواست</th>
                  <th className="p-3 text-center">صاحب امضا رسمی</th>
                  <th className="p-3 text-center">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 bg-[#141417]">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-white/40 font-mono">
                      هیچ کاربری با این مشخصات یافت نشد.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-white/5 transition-colors">
                      <td className="p-3 font-bold text-white">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-[#00ffaa]"></span>
                          <span>{user.fullName}</span>
                        </div>
                      </td>
                      <td className="p-3 font-mono font-bold text-[#00e5ff]">
                        {user.personnelCode}
                      </td>
                      <td className="p-3 font-mono text-white/80">
                        {user.nationalId}
                      </td>
                      <td className="p-3 text-white/70">
                        {user.department}
                      </td>
                      <td className="p-3 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleCanCreate(user.id)}
                          className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer transition-colors ${
                            user.canCreatePermit
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'bg-white/5 text-white/40 border border-white/10'
                          }`}
                        >
                          {user.canCreatePermit ? '✅ مجاز' : '❌ غیرمجاز'}
                        </button>
                      </td>
                      <td className="p-3 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleSignatory(user.id)}
                          className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer transition-colors ${
                            user.isSignatory
                              ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                              : 'bg-white/5 text-white/40 border border-white/10'
                          }`}
                        >
                          {user.isSignatory ? '✍️ صاحب امضا' : '❌ بدون امضا'}
                        </button>
                      </td>
                      <td className="p-3 text-center">
                        <button
                          type="button"
                          onClick={() => handleDeleteUser(user.id, user.fullName)}
                          className="p-1.5 bg-rose-500/10 hover:bg-rose-500/30 text-rose-400 border border-rose-500/30 rounded cursor-pointer transition-colors"
                          title="حذف این کاربر از سامانه"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer info */}
        <div className="p-3 bg-[#0c0c0e] border-t border-white/10 flex items-center justify-between text-xs text-white/50 font-mono shrink-0">
          <span>تعداد پرسنل ثبت‌شده: <strong className="text-white">{users.length}</strong> نفر</span>
          <span>صاحبان امضای فعال: <strong className="text-[#00ffaa]">{users.filter(u => u.isSignatory).length}</strong> نفر</span>
        </div>

      </div>
    </div>
  );
}
