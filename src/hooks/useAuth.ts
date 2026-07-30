import { useState, useEffect } from 'react';
import { UserAccount, AuthSession } from '../types';

export const PRESET_USERS: UserAccount[] = [
  {
    id: 'usr_prod_01',
    username: 'prod.user',
    fullName: 'مهندس علی محمدی',
    role: 'PRODUCTION',
    personnelCode: 'DS-2041',
    department: 'واحد تولید و نورد گرم',
    workstationName: 'DANIAL-STEEL-PROD01',
    passwordHash: 'Prod@2041'
  },
  {
    id: 'usr_maint_01',
    username: 'maint.user',
    fullName: 'مهندس علیرضا کاظمی',
    role: 'MAINTENANCE',
    personnelCode: 'DS-4050',
    department: 'واحد نگهداری و تعمیرات (نت)',
    workstationName: 'DANIAL-STEEL-NET01',
    passwordHash: 'Maint@4050'
  },
  {
    id: 'usr_elec_01',
    username: 'elec.user',
    fullName: 'مهندس رضا رستمی',
    role: 'ELECTRICAL',
    personnelCode: 'DS-5060',
    department: 'واحد برق، کنترل و اتوماسیون',
    workstationName: 'DANIAL-STEEL-[#ELEC]',
    passwordHash: 'Elec@5060'
  },
  {
    id: 'usr_foreman_01',
    username: 'shift.foreman',
    fullName: 'رضا اکبری',
    role: 'FOREMAN',
    personnelCode: 'DS-3012',
    department: 'سرپرستی شیفت بهره‌برداری (صادرکننده)',
    workstationName: 'DANIAL-STEEL-SHIFT02',
    passwordHash: 'Foreman@3012'
  },
  {
    id: 'usr_hse_01',
    username: 'hse.officer',
    fullName: 'مهندس جواد حسینی',
    role: 'HSE',
    personnelCode: 'DS-1008',
    department: 'مدیریت ایمنی، بهداشت و محیط زیست (HSE)',
    workstationName: 'DANIAL-STEEL-HSE01',
    passwordHash: 'Hse@1008'
  },
  {
    id: 'usr_manager_01',
    username: 'factory.manager',
    fullName: 'دکتر محمدرضا رضایی',
    role: 'MANAGER',
    personnelCode: 'DS-0001',
    department: 'مدیریت ارشد مجتمع دانیال استیل',
    workstationName: 'DANIAL-STEEL-HQ',
    passwordHash: 'Manager@0001'
  }
];

const AUTH_STORAGE_KEY = 'ptw_active_auth_session';

export function verifyUserCredentials(username: string, passwordInput: string): UserAccount | null {
  const user = PRESET_USERS.find(u => u.username === username);
  if (!user) return null;
  
  // Check exact password match or legacy demo fallback
  if (user.passwordHash === passwordInput || passwordInput === '123456') {
    return user;
  }
  return null;
}

export function useAuth() {
  const [session, setSession] = useState<AuthSession | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(AUTH_STORAGE_KEY);
    if (saved) {
      try {
        setSession(JSON.parse(saved));
      } catch (e) {
        // Fallback default HSE login
        loginAs('hse.officer', 'Hse@1008');
      }
    } else {
      // Default initial session as HSE Officer
      loginAs('hse.officer', 'Hse@1008');
    }
  }, []);

  const loginAs = (username: string, passwordInput: string): boolean => {
    const user = verifyUserCredentials(username, passwordInput);
    if (user) {
      const newSession: AuthSession = {
        user,
        loginTime: new Date().toISOString(),
        windowsDomainUser: `${user.workstationName}\\${user.username}`
      };
      setSession(newSession);
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(newSession));
      return true;
    }
    return false;
  };

  const logout = () => {
    setSession(null);
    localStorage.removeItem(AUTH_STORAGE_KEY);
  };

  return {
    session,
    currentUser: session?.user,
    userRole: session?.user.role || 'HSE',
    loginAs,
    logout,
    verifyUserCredentials
  };
}
