import React from 'react';
import {
  LayoutDashboard, User, MapPin, Package,
  Settings, ShieldCheck, X, BadgeCheck,
  LifeBuoy, Star
} from 'lucide-react';

export type ProfileTab = 'dashboard' | 'profile' | 'addresses' | 'orders' | 'settings' | 'support';

const NAV_SECTIONS = [
  {
    label: 'Overview',
    items: [
      { id: 'dashboard' as ProfileTab, label: 'Dashboard', icon: LayoutDashboard },
    ]
  },
  {
    label: 'Account',
    items: [
      { id: 'profile'   as ProfileTab, label: 'My Profile', icon: User },
      { id: 'addresses' as ProfileTab, label: 'Addresses',  icon: MapPin },
      { id: 'orders'    as ProfileTab, label: 'My Orders',  icon: Package },
    ]
  },
  {
    label: 'More',
    items: [
      { id: 'settings' as ProfileTab, label: 'Settings', icon: Settings },
      { id: 'support'  as ProfileTab, label: 'Support',  icon: LifeBuoy },
    ]
  }
];

interface Props {
  active: ProfileTab;
  onChange: (tab: ProfileTab) => void;
  user: { name: string; phone: string; role: string; email?: string };
  onClose: () => void;
  onNavigateAdmin: () => void;
  orders: number;
}

const ROLE_BADGE: Record<string, { label: string; color: string }> = {
  ADMIN:    { label: 'Admin',    color: 'bg-indigo-100 text-indigo-700' },
  DEALER:   { label: 'Dealer',   color: 'bg-amber-100 text-amber-700' },
  CUSTOMER: { label: 'Customer', color: 'bg-emerald-100 text-emerald-700' },
  FARMER:   { label: 'Farmer',   color: 'bg-lime-100 text-lime-700' },
};

export const ProfileSidebar: React.FC<Props> = ({ active, onChange, user, onClose, onNavigateAdmin, orders }) => {
  const initials = (user.name || 'U').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const role = ROLE_BADGE[user.role] ?? ROLE_BADGE.CUSTOMER;

  return (
    <aside className="w-[220px] bg-white border-r border-slate-100 flex flex-col shrink-0 h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-5 pb-3">
        <span className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-400">My Account</span>
        <button onClick={onClose} className="w-6 h-6 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 transition-colors">
          <X size={14} />
        </button>
      </div>

      {/* Avatar Card */}
      <div className="mx-3 mb-2 p-4 rounded-2xl bg-gradient-to-br from-slate-50 to-slate-50/0 border border-slate-100">
        <div className="flex flex-col items-center text-center gap-2">
          <div className="relative">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-100/60">
              <span className="text-white font-black text-base tracking-wide">{initials}</span>
            </div>
            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full border-2 border-white flex items-center justify-center">
              <BadgeCheck size={10} className="text-white" strokeWidth={3} />
            </div>
          </div>
          <div>
            <p className="font-black text-slate-800 text-sm leading-tight truncate max-w-[140px]">{user.name || 'User'}</p>
            <p className="text-[10px] text-slate-400 font-semibold mt-0.5">+91 {user.phone}</p>
          </div>
          <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full ${role.color}`}>
            {role.label}
          </span>
        </div>

        {/* Mini stats */}
        <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-center">
          <div>
            <p className="text-sm font-black text-slate-800">{orders}</p>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Orders</p>
          </div>
          <div>
            <p className="text-sm font-black text-emerald-600">0</p>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Points</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 pb-2 overflow-y-auto space-y-4">
        {NAV_SECTIONS.map(section => (
          <div key={section.label}>
            <p className="text-[9px] font-black uppercase tracking-[0.15em] text-slate-300 px-2 mb-1">{section.label}</p>
            <div className="space-y-0.5">
              {section.items.map(({ id, label, icon: Icon }) => (
                <button key={id} onClick={() => onChange(id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-bold transition-all ${
                    active === id
                      ? 'bg-emerald-50 text-emerald-700 shadow-sm shadow-emerald-100/50'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                  }`}
                >
                  <Icon size={15} className={active === id ? 'text-emerald-600' : 'text-slate-400'} />
                  {label}
                  {active === id && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-500" />}
                </button>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom */}
      <div className="p-3 border-t border-slate-50 space-y-0.5">
        {(user.role === 'ADMIN' || user.role === 'DEALER') && (
          <button onClick={onNavigateAdmin}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-bold text-indigo-600 hover:bg-indigo-50 transition-all">
            <ShieldCheck size={15} className="text-indigo-500" />
            {user.role === 'ADMIN' ? 'Admin Panel' : 'Dealer Console'}
          </button>
        )}
        <div className="px-3 py-2 flex items-center gap-2 text-[11px] text-slate-400 font-semibold">
          <Star size={11} className="text-amber-400 fill-amber-400" />
          Swasthanand Premium
        </div>
      </div>
    </aside>
  );
};
