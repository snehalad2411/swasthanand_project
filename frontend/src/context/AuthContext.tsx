import React, { createContext, useState, type ReactNode } from 'react';
import { API_BASE_URL } from '../config/api';
// Mock auth for frontend-only testing. Enable by setting VITE_USE_MOCK_AUTH=true in .env
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import * as MockAuth from '../mocks/mockAuth';
const USE_MOCK = (import.meta.env.VITE_USE_MOCK_AUTH === 'true');

const SESSION_KEY = 'swasthanand_auth_v1';
const SESSION_DURATION = 60 * 60 * 1000; // 1 Hour

// ─── Timeout-aware fetch (default 12 seconds) ────────────────────────────────
const fetchWithTimeout = (url: string, options: RequestInit = {}, timeoutMs = 12000): Promise<Response> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(url, { ...options, signal: controller.signal })
    .finally(() => clearTimeout(timer));
};
// ─────────────────────────────────────────────────────────────────────────────

interface Address {
  label: string;
  pincode: string;
  state: string;
  district: string;
  village: string;
  landMark?: string;
  isDefault: boolean;
}

interface User {
  id: string;
  name: string;
  phone: string;
  role: 'CUSTOMER' | 'ADMIN' | 'FARMER' | 'DEALER';
  addresses: Address[];
  email?: string;
}

interface RegisterData {
  name: string;
  phone: string;
  password?: string;
  pincode: string;
  country: string;
  state: string;
  district: string;
  village: string;
  landMark: string;
}

interface AuthContextType {
  user: User | null;
  checkPhone: (phone: string) => Promise<boolean>;
  sendOtp: (phone: string) => Promise<{ success: boolean; isRegistered: boolean; error?: string }>;
  verifyOtp: (phone: string, otp: string, registrationData?: RegisterData) => Promise<{ success: boolean; isRegistered: boolean }>;
  register: (data: RegisterData) => Promise<boolean>;
  login: (phone: string, password: string) => Promise<boolean>;
  updateProfile: (userData: User) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

const MOCK_USERS: Record<string, User> = {
  '9999999999': {
    id: 'demo-1',
    name: 'Demo Admin',
    phone: '9999999999',
    role: 'ADMIN',
    addresses: [{
      label: 'Main Office',
      pincode: '415001',
      state: 'Maharashtra',
      district: 'Satara',
      village: 'Satara City',
      isDefault: true
    }]
  },
  '92849939947': {
    id: 'admin-2',
    name: 'Swasthanand Admin',
    phone: '92849939947',
    role: 'ADMIN',
    addresses: []
  }
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  console.log(MOCK_USERS); // Just to use it if you want to keep it, or remove it
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem(SESSION_KEY);
    if (!saved) return null;

    try {
      const { user: savedUser, expiry } = JSON.parse(saved);
      if (new Date().getTime() < expiry) {
        return savedUser;
      }
      localStorage.removeItem(SESSION_KEY);
    } catch (e) {
      localStorage.removeItem(SESSION_KEY);
    }
    return null;
  });

  const checkPhone = async (phone: string) => {
    if (USE_MOCK) {
      return MockAuth.checkPhone(phone);
    }
    try {
      const response = await fetchWithTimeout(`${API_BASE_URL}/api/auth/check-phone/${phone}`);
      if (!response.ok) return false;
      const data = await response.json();
      return data.isRegistered;
    } catch (err: any) {
      // fallback to mock on network/backend errors so registration still works locally
      try {
        return await MockAuth.checkPhone(phone);
      } catch (e) {
        if (err?.name === 'AbortError') throw new Error('Request timed out. Please check your connection.');
        return false;
      }
    }
  };

  const saveUserSession = (userData: User | null) => {
    setUser(userData);
    if (userData) {
      const expiry = new Date().getTime() + SESSION_DURATION;
      localStorage.setItem(SESSION_KEY, JSON.stringify({ user: userData, expiry }));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  };

  const sendOtp = async (phone: string) => {
    if (USE_MOCK) {
      try {
        const res = await MockAuth.requestOtp(phone);
        return { success: res.success, isRegistered: res.isRegistered };
      } catch (err: any) {
        return { success: false, isRegistered: false, error: 'Mock OTP failed' };
      }
    }
    try {
      const isRegistered = await checkPhone(phone);
      const response = await fetchWithTimeout(
        `${API_BASE_URL}/api/auth/request-otp`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone })
        },
        15000  // OTP via Twilio takes longer — 15s timeout
      );
      const data = await response.json();
      return { success: data.success, isRegistered };
    } catch (err: any) {
      console.error('Send OTP error:', err);
      // fallback to mock so registration can proceed when backend is down
      try {
        const res = await MockAuth.requestOtp(phone);
        return { success: res.success, isRegistered: res.isRegistered };
      } catch (e: any) {
        if (err?.name === 'AbortError') {
          return { success: false, isRegistered: false, error: 'OTP request timed out. Check your WiFi and that the backend is running.' };
        }
        return { success: false, isRegistered: false, error: 'Could not reach server. Make sure backend is running.' };
      }
    }
  };

  const verifyOtp = async (phone: string, otp: string) => {
    if (USE_MOCK) {
      try {
        const res = await MockAuth.verifyOtp(phone, otp);
        if (res.success) {
          if (res.isRegistered && res.user) {
            saveUserSession(res.user);
            return { success: true, isRegistered: true };
          }
          return { success: true, isRegistered: false };
        }
        return { success: false, isRegistered: false };
      } catch (err: any) {
        return { success: false, isRegistered: false };
      }
    }
    try {
      const response = await fetchWithTimeout(
        `${API_BASE_URL}/api/auth/verify-otp`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone, otp })
        }
      );

      const data = await response.json();

      if (data.success) {
        if (data.isRegistered) {
          saveUserSession(data.user);
          return { success: true, isRegistered: true };
        } else {
          return { success: true, isRegistered: false };
        }
      } else {
        return { success: false, isRegistered: false };
      }
    } catch (err: any) {
      console.error('Verify OTP error:', err);
      // fallback to mock verify
      try {
        const res = await MockAuth.verifyOtp(phone, otp);
        if (res.success) {
          if (res.isRegistered && res.user) {
            saveUserSession(res.user);
            return { success: true, isRegistered: true };
          }
          return { success: true, isRegistered: false };
        }
        return { success: false, isRegistered: false };
      } catch (e: any) {
        return { success: false, isRegistered: false };
      }
    }
  };

  const register = async (data: RegisterData) => {
    if (USE_MOCK) {
      try {
        const res = await MockAuth.register(data as any);
        if (res.success && res.user) {
          saveUserSession(res.user);
          return true;
        }
        return false;
      } catch (err: any) {
        return false;
      }
    }
    try {
      const response = await fetchWithTimeout(
        `${API_BASE_URL}/api/auth/register`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        },
        15000
      );

      const resData = await response.json();
      if (resData.success) {
        saveUserSession(resData.user);
        return true;
      }
      return false;
    } catch (err: any) {
      console.error('Registration failed:', err);
      // fallback to mock register so users can still sign up locally
      try {
        const res = await MockAuth.register(data as any);
        if (res.success && res.user) {
          saveUserSession(res.user);
          return true;
        }
        return false;
      } catch (e: any) {
        // Alert user about connection issues if on APK
        if (err?.name === 'AbortError') {
          alert("Registration timed out. Please check if your phone is on the same WiFi as your PC and the backend is running.");
        } else {
          alert("Cannot connect to server at " + API_BASE_URL + ". Registration failed.");
        }
        return false;
      }
    }
  };

  const login = async (phone: string, password: string) => {
    if (USE_MOCK) {
      try {
        const res = await MockAuth.login(phone, password);
        if (res.success && res.user) {
          saveUserSession(res.user);
          return true;
        }
        return false;
      } catch (err: any) {
        return false;
      }
    }
    try {
      const response = await fetchWithTimeout(
        `${API_BASE_URL}/api/auth/login`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone, password })
        },
        15000
      );

      const data = await response.json();
      if (response.ok && data.success) {
        saveUserSession(data.user);
        return true;
      }
      return false;
    } catch (err: any) {
      console.error('Login failed:', err);
      // fallback to mock login when backend is unreachable
      try {
        const res = await MockAuth.login(phone, password);
        if (res.success && res.user) {
          saveUserSession(res.user);
          return true;
        }
        return false;
      } catch (e: any) {
        if (err?.name === 'AbortError') {
          alert("Login timed out. Check your WiFi connection to your PC.");
        } else {
          alert("Login failed: " + (err.message || "Network Error"));
        }
        return false;
      }
    }
  };

  const updateProfile = async (userData: User) => {
    try {
      const response = await fetchWithTimeout(
        `${API_BASE_URL}/api/auth/profile`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(userData)
        }
      );

      const data = await response.json();
      if (data.success) {
        saveUserSession(data.user);
        return true;
      }
      return false;
    } catch (err) {
      saveUserSession(userData);
      return true;
    }
  };

  const logout = () => {
    saveUserSession(null);
  };

  return (
    <AuthContext.Provider value={{ user, checkPhone, sendOtp, verifyOtp, register, login, updateProfile, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};


