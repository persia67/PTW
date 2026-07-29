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
    workstationName: 'DANIAL-STEEL-PROD01'
  },
  {
    id: 'usr_hse_01',
    username: 'hse.officer',
    fullName: 'مهندس جواد حسینی',
    role: 'HSE',
    personnelCode: 'DS-1008',
    department: 'مدیریت ایمنی، بهداشت و محیط زیست (HSE)',
    workstationName: 'DANIAL-STEEL-HSE01'
  },
  {
    id: 'usr_foreman_01',
    username: 'shift.foreman',
    fullName: 'رضا اکبری',
    role: 'FOREMAN',
    personnelCode: 'DS-3012',
    department: 'سرپرستی شیفت بهره‌برداری',
    workstationName: 'DANIAL-STEEL-SHIFT02'
  },
  {
    id: 'usr_manager_01',
    username: 'factory.manager',
    fullName: 'دکتر محمدرضا رضایی',
    role: 'MANAGER',
    personnelCode: 'DS-0001',
    department: 'مدیریت ارشد مجتمع دانیال استیل',
    workstationName: 'DANIAL-STEEL-HQ'
  }
];

const AUTH_STORAGE_KEY = 'ptw_active_auth_session';

export function useAuth() {
  const [session, setSession] = useState<AuthSession | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(AUTH_STORAGE_KEY);
    if (saved) {
      try {
        setSession(JSON.parse(saved));
      } catch (e) {
        // Fallback default HSE login
        loginAs('hse.officer', '123456');
      }
    } else {
      // Default initial session as HSE Officer
      loginAs('hse.officer', '123456');
    }
  }, []);

  const loginAs = (username: string, passwordHash: string): boolean => {
    const user = PRESET_USERS.find(u => u.username === username);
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
    logout
  };
}
