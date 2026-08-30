import { UserAccount, AuthSession } from '../types';

export const INITIAL_PRESET_USERS: UserAccount[] = [
  {
    id: 'usr_prod_01',
    username: 'prod.user',
    fullName: 'مهندس علی محمدی',
    role: 'PRODUCTION',
    personnelCode: '2041',
    nationalId: '0019876543',
    permissionType: 'BOTH',
    isSignatory: true,
    canCreatePermit: true,
    department: 'واحد تولید و نورد گرم',
    workstationName: 'DANIAL-STEEL-PROD01',
    passwordHash: 'Prod@2041',
    biometricRegistered: true,
    faceRegistered: true
  },
  {
    id: 'usr_maint_01',
    username: 'maint.user',
    fullName: 'مهندس علیرضا کاظمی',
    role: 'MAINTENANCE',
    personnelCode: '4050',
    nationalId: '0028765432',
    permissionType: 'BOTH',
    isSignatory: true,
    canCreatePermit: true,
    department: 'واحد نگهداری و تعمیرات (نت)',
    workstationName: 'DANIAL-STEEL-NET01',
    passwordHash: 'Maint@4050',
    biometricRegistered: true,
    faceRegistered: true
  },
  {
    id: 'usr_elec_01',
    username: 'elec.user',
    fullName: 'مهندس رضا رستمی',
    role: 'ELECTRICAL',
    personnelCode: '5060',
    nationalId: '0037654321',
    permissionType: 'REQUESTER',
    isSignatory: false,
    canCreatePermit: true,
    department: 'واحد برق، کنترل و اتوماسیون',
    workstationName: 'DANIAL-STEEL-ELEC',
    passwordHash: 'Elec@5060',
    biometricRegistered: true,
    faceRegistered: false
  },
  {
    id: 'usr_foreman_01',
    username: 'shift.foreman',
    fullName: 'رضا اکبری',
    role: 'FOREMAN',
    personnelCode: '3012',
    nationalId: '0046543210',
    permissionType: 'APPROVER_SIGNATORY',
    isSignatory: true,
    canCreatePermit: false,
    department: 'سرپرستی شیفت بهره‌برداری (صادرکننده)',
    workstationName: 'DANIAL-STEEL-SHIFT02',
    passwordHash: 'Foreman@3012',
    biometricRegistered: true,
    faceRegistered: true
  },
  {
    id: 'usr_hse_01',
    username: 'hse.officer',
    fullName: 'مهندس جواد حسینی',
    role: 'HSE',
    personnelCode: '1008',
    nationalId: '0055432109',
    permissionType: 'APPROVER_SIGNATORY',
    isSignatory: true,
    canCreatePermit: false,
    department: 'مدیریت ایمنی، بهداشت و محیط زیست (HSE)',
    workstationName: 'DANIAL-STEEL-HSE01',
    passwordHash: 'Hse@1008',
    biometricRegistered: true,
    faceRegistered: true
  },
  {
    id: 'usr_manager_01',
    username: 'factory.manager',
    fullName: 'دکتر محمدرضا رضایی',
    role: 'MANAGER',
    personnelCode: '0001',
    nationalId: '0064321098',
    permissionType: 'APPROVER_SIGNATORY',
    isSignatory: true,
    canCreatePermit: false,
    department: 'مدیریت ارشد مجتمع دانیال استیل',
    workstationName: 'DANIAL-STEEL-HQ',
    passwordHash: 'Manager@0001',
    biometricRegistered: true,
    faceRegistered: true
  },
  {
    id: 'usr_dev_01',
    username: 'dev.admin',
    fullName: 'مهندس توسعه‌دهنده (سامانه ناوگان)',
    role: 'DEVELOPER',
    personnelCode: '9999',
    nationalId: '0099999999',
    permissionType: 'DEVELOPER_FULL_ACCESS',
    isSignatory: true,
    canCreatePermit: true,
    department: 'واحد فناوری اطلاعات و توسعه نرم‌افزار (IT & Dev)',
    workstationName: 'DANIAL-STEEL-DEV-STATION',
    passwordHash: 'Dev@9999',
    biometricRegistered: true,
    faceRegistered: true
  },
  {
    id: 'usr_worker_01',
    username: 'work.crew1',
    fullName: 'محسن کریمی',
    role: 'APPLICANT',
    personnelCode: '7022',
    nationalId: '0073210987',
    permissionType: 'REQUESTER',
    isSignatory: false,
    canCreatePermit: true,
    department: 'واحد تعمیرات مکانیک و هیدرولیک',
    workstationName: 'DANIAL-STEEL-TECH',
    passwordHash: 'Crew@7022',
    biometricRegistered: false,
    faceRegistered: false
  }
];

const USERS_STORAGE_KEY = 'ptw_authorized_users_list_v2';

export function getStoredUsers(): UserAccount[] {
  if (typeof window === 'undefined') return INITIAL_PRESET_USERS;
  try {
    const saved = localStorage.getItem(USERS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Error reading stored users list', e);
  }
  return INITIAL_PRESET_USERS;
}

export function saveStoredUsers(users: UserAccount[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}
