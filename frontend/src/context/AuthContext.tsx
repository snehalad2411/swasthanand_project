import React, { createContext, useState, type ReactNode } from 'react';
import toast from 'react-hot-toast';
import { mockStore, type MockUser } from '../lib/mockData';

const SESSION_KEY = 'swasthanand_auth_v1';
const SESSION_DURATION = 60 * 60 * 1000; // 1 Hour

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

// ─── Helper: Convert MockUser → User ─────────────────────────────────────────
const toUser = (mu: MockUser): User => ({
  id: mu.id,
  name: mu.name,
  phone: mu.phone,
  role: mu.role,
  addresses: mu.addresses,
  email: mu.email,
});

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem(SESSION_KEY);
    if (!saved) return null;
    try {
      const { user: savedUser, expiry } = JSON.parse(saved);
      if (new Date().getTime() < expiry) return savedUser;
      localStorage.removeItem(SESSION_KEY);
    } catch {
      localStorage.removeItem(SESSION_KEY);
    }
    return null;
  });

  const saveUserSession = (userData: User | null) => {
    setUser(userData);
    if (userData) {
      const expiry = new Date().getTime() + SESSION_DURATION;
      localStorage.setItem(SESSION_KEY, JSON.stringify({ user: userData, expiry }));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  };

  // ── Mock: Check if phone is registered ──────────────────────────────────────
  const checkPhone = async (phone: string): Promise<boolean> => {
    await new Promise(r => setTimeout(r, 400)); // simulate network
    return mockStore.getUserByPhone(phone) !== null;
  };

  // ── Mock: Send OTP (always succeeds; OTP is always 123456) ──────────────────
  const sendOtp = async (_phone: string) => {
    await new Promise(r => setTimeout(r, 500));
    toast.success('OTP sent! Use 123456 for demo.');
    return { success: true, isRegistered: false };
  };

  // ── Mock: Verify OTP ─────────────────────────────────────────────────────────
  const verifyOtp = async (phone: string, otp: string) => {
    await new Promise(r => setTimeout(r, 400));
    if (otp !== '123456') return { success: false, isRegistered: false };
    const existing = mockStore.getUserByPhone(phone);
    if (existing) {
      saveUserSession(toUser(existing));
      return { success: true, isRegistered: true };
    }
    return { success: true, isRegistered: false };
  };

  // ── Mock: Register ───────────────────────────────────────────────────────────
  const register = async (data: RegisterData): Promise<boolean> => {
    await new Promise(r => setTimeout(r, 600));
    const exists = mockStore.getUserByPhone(data.phone);
    if (exists) {
      toast.error('Phone already registered.');
      return false;
    }
    const newUser: MockUser = {
      id: `user-cust-${Date.now()}`,
      name: data.name,
      phone: data.phone,
      password: data.password || '',
      role: 'CUSTOMER',
      addresses: [{
        label: 'Home',
        pincode: data.pincode,
        state: data.state,
        district: data.district,
        village: data.village,
        landMark: data.landMark,
        isDefault: true,
      }],
    };
    mockStore.addUser(newUser);
    saveUserSession(toUser(newUser));
    return true;
  };

  // ── Mock: Login with password ────────────────────────────────────────────────
  const login = async (phone: string, password: string): Promise<boolean> => {
    await new Promise(r => setTimeout(r, 500));
    const found = mockStore.getUserByPhone(phone);
    if (!found || found.password !== password) {
      toast.error('Invalid phone or password.');
      return false;
    }
    saveUserSession(toUser(found));
    return true;
  };

  // ── Mock: Update profile ─────────────────────────────────────────────────────
  const updateProfile = async (userData: User): Promise<boolean> => {
    await new Promise(r => setTimeout(r, 300));
    mockStore.updateUser(userData.id, {
      name: userData.name,
      email: userData.email,
      addresses: userData.addresses,
    });
    saveUserSession(userData);
    return true;
  };

  const logout = () => saveUserSession(null);

  return (
    <AuthContext.Provider value={{ user, checkPhone, sendOtp, verifyOtp, register, login, updateProfile, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};
