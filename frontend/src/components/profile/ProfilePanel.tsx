import React, { useState } from 'react';
import { Save, Loader2, Check, User, Phone, Mail, Calendar, Users, TrendingUp, Package, MapPin, Gift } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { motion } from 'framer-motion';

interface Props { onTabChange: (tab: any) => void; ordersCount: number; }

const completionFields = (u: any) => [
  { label: 'Full Name',     done: !!u?.name },
  { label: 'Phone Number',  done: !!u?.phone },
  { label: 'Email Address', done: !!u?.email },
  { label: 'Saved Address', done: (u?.addresses?.length ?? 0) > 0 },
];

const StatCard = ({ icon: Icon, label, value, color, tab, onTabChange }: any) => (
  <motion.button whileHover={{ y: -2 }} onClick={() => tab && onTabChange(tab)}
    className="bg-white border border-slate-100 rounded-2xl p-4 text-left hover:shadow-md hover:border-slate-200 transition-all w-full">
    <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${color}`}>
      <Icon size={18} />
    </div>
    <p className="text-xl font-black text-slate-800">{value}</p>
    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">{label}</p>
  </motion.button>
);

const Field = ({ icon: Icon, label, value, onChange, disabled, type = 'text', placeholder }: any) => (
  <div className="space-y-1.5">
    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</label>
    <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all ${
      disabled ? 'bg-slate-50 border-slate-100' : 'bg-white border-slate-150 focus-within:border-emerald-400 focus-within:shadow-sm focus-within:shadow-emerald-50'
    }`}>
      <Icon size={15} className={disabled ? 'text-slate-300' : 'text-slate-400'} strokeWidth={2} />
      <input type={type} value={value} onChange={onChange} disabled={disabled} placeholder={placeholder}
        className={`flex-1 text-sm font-bold outline-none bg-transparent placeholder:font-normal placeholder:text-slate-300 ${disabled ? 'text-slate-400 cursor-not-allowed' : 'text-slate-800'}`} />
    </div>
  </div>
);

export const ProfilePanel: React.FC<Props> = ({ onTabChange, ordersCount }) => {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', dob: '', gender: '' });
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  const fields = completionFields(user);
  const pct = Math.round((fields.filter(f => f.done).length / fields.length) * 100);

  const handleSave = async () => {
    if (!user) return;
    setLoading(true);
    await updateProfile({ ...user, name: form.name, email: form.email } as any);
    setLoading(false); setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Greeting */}
      <div>
        <h2 className="text-xl font-black text-slate-800">
          Good day, <span className="text-emerald-600">{(user?.name || 'there').split(' ')[0]}</span> 👋
        </h2>
        <p className="text-xs text-slate-400 font-semibold mt-0.5">Manage your Swasthanand account from here</p>
      </div>

      {/* Profile Completion */}
      <div className="relative overflow-hidden bg-gradient-to-r from-emerald-600 to-teal-500 rounded-2xl p-5 text-white">
        <div className="absolute right-0 top-0 w-32 h-32 bg-white/5 rounded-full -translate-y-8 translate-x-8" />
        <div className="relative">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="font-black text-base">Profile Completion</p>
              <p className="text-xs text-emerald-100 font-semibold mt-0.5">
                {pct === 100 ? '🎉 Your profile is complete!' : 'Complete to unlock all features'}
              </p>
            </div>
            <span className="text-4xl font-black">{pct}%</span>
          </div>
          <div className="h-2 bg-white/20 rounded-full overflow-hidden">
            <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, ease: 'easeOut' }}
              className="h-full bg-white rounded-full" />
          </div>
          {pct < 100 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {fields.filter(f => !f.done).map(f => (
                <span key={f.label} className="text-[10px] font-black bg-white/20 text-white px-2.5 py-1 rounded-full">+ {f.label}</span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard icon={Package}    label="Total Orders"     value={ordersCount}                   color="bg-emerald-50 text-emerald-600" tab="orders"    onTabChange={onTabChange} />
        <StatCard icon={MapPin}     label="Saved Addresses"  value={user?.addresses?.length ?? 0}  color="bg-indigo-50 text-indigo-600"   tab="addresses" onTabChange={onTabChange} />
        <StatCard icon={Gift}       label="Reward Points"    value="0"                             color="bg-amber-50 text-amber-600"     tab={null}      onTabChange={onTabChange} />
        <StatCard icon={TrendingUp} label="Member Since"     value="2024"                          color="bg-rose-50 text-rose-500"       tab={null}      onTabChange={onTabChange} />
      </div>

      {/* Personal Info Form */}
      <div className="bg-white border border-slate-100 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between mb-1">
          <h3 className="font-black text-slate-800 text-sm">Personal Information</h3>
          <span className="text-[10px] text-slate-400 font-semibold">Visible only to you</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field icon={User}     label="Full Name"      value={form.name}  onChange={(e: any) => setForm({ ...form, name: e.target.value })}  placeholder="Your full name" />
          <Field icon={Phone}    label="Mobile Number"  value={user?.phone || ''} disabled placeholder="Phone" />
          <Field icon={Mail}     label="Email Address"  type="email" value={form.email} onChange={(e: any) => setForm({ ...form, email: e.target.value })} placeholder="your@email.com" />
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Gender</label>
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl border-2 border-slate-150 bg-white focus-within:border-emerald-400 focus-within:shadow-sm focus-within:shadow-emerald-50 transition-all">
              <Users size={15} className="text-slate-400" strokeWidth={2} />
              <select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })} className="flex-1 text-sm font-bold outline-none bg-transparent text-slate-800">
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Prefer not to say</option>
              </select>
            </div>
          </div>
          <Field icon={Calendar} label="Date of Birth"  type="date" value={form.dob} onChange={(e: any) => setForm({ ...form, dob: e.target.value })} />
        </div>

        <button onClick={handleSave} disabled={loading}
          className="flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-700 hover:to-teal-600 text-white font-black py-3 px-7 rounded-xl shadow-md shadow-emerald-100/70 transition-all hover:-translate-y-0.5 active:translate-y-0 text-sm mt-1">
          {loading ? <Loader2 size={15} className="animate-spin" /> : saved ? <Check size={15} /> : <Save size={15} />}
          {saved ? 'Changes Saved!' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
};
