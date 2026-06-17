import React from 'react';
import { LogOut, Bell, Lock, Shield, ChevronRight, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

interface Props { onClose: () => void; }

const SettingRow = ({ icon: Icon, label, sub, onClick, danger }: { icon: any; label: string; sub?: string; onClick?: () => void; danger?: boolean }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-4 p-4 rounded-2xl border transition-all text-left group ${danger ? 'border-red-100 hover:bg-red-50 hover:border-red-200' : 'border-slate-100 hover:bg-slate-50 bg-white'}`}
  >
    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${danger ? 'bg-red-50 text-red-400' : 'bg-slate-50 text-slate-500 group-hover:bg-emerald-50 group-hover:text-emerald-600'} transition-colors`}>
      <Icon size={18} />
    </div>
    <div className="flex-1 min-w-0">
      <p className={`text-sm font-black ${danger ? 'text-red-600' : 'text-slate-800'}`}>{label}</p>
      {sub && <p className="text-xs text-slate-400 font-semibold mt-0.5">{sub}</p>}
    </div>
    <ChevronRight size={16} className={`${danger ? 'text-red-300' : 'text-slate-300'} group-hover:translate-x-0.5 transition-transform`} />
  </button>
);

export const SettingsPanel: React.FC<Props> = ({ onClose }) => {
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    onClose();
  };

  return (
    <div className="p-8 space-y-8 max-w-2xl">
      <div>
        <h3 className="text-lg font-black text-slate-800">Settings</h3>
        <p className="text-xs text-slate-400 font-semibold">Manage your account preferences</p>
      </div>

      <div className="space-y-3">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-1">Security</p>
        <SettingRow icon={Lock} label="Change Password" sub="Update your login credentials" />
        <SettingRow icon={Shield} label="Privacy Settings" sub="Control what data we store" />
      </div>

      <div className="space-y-3">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-1">Notifications</p>
        <SettingRow icon={Bell} label="Notification Preferences" sub="Choose what you hear from us" />
      </div>

      <div className="space-y-3">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-1">Account</p>
        <SettingRow icon={AlertTriangle} label="Deactivate Account" sub="Temporarily disable your account" danger />
        <SettingRow icon={LogOut} label="Logout" sub="Sign out of your account" onClick={handleLogout} danger />
      </div>

      <div className="border border-slate-100 rounded-2xl p-5 bg-slate-50/50">
        <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">App Version</p>
        <p className="text-sm font-bold text-slate-600">Swasthanand v1.0.0</p>
        <p className="text-xs text-slate-400 mt-1 font-semibold">© 2024 Swasthanand. All rights reserved.</p>
      </div>
    </div>
  );
};
