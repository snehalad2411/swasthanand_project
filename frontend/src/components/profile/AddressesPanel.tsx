import React, { useState, useEffect } from 'react';
import { Plus, MapPin, Edit3, Trash2, Check, Loader2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const EMPTY_ADDR = { label: '', pincode: '', state: '', district: '', village: '', landMark: '', isDefault: false };

export const AddressesPanel: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const [addresses, setAddresses] = useState<any[]>(user?.addresses || []);
  const [showForm, setShowForm] = useState(false);
  const [editIdx, setEditIdx] = useState<number | null>(null);
  const [form, setForm] = useState({ ...EMPTY_ADDR });
  const [loading, setLoading] = useState(false);

  useEffect(() => { setAddresses(user?.addresses || []); }, [user]);

  const save = async () => {
    if (!user) return;
    setLoading(true);
    const updated = editIdx !== null
      ? addresses.map((a, i) => i === editIdx ? { ...form } : a)
      : [...addresses, { ...form, isDefault: addresses.length === 0 }];
    const ok = await updateProfile({ ...user, addresses: updated });
    setLoading(false);
    if (ok) { setAddresses(updated); setShowForm(false); setEditIdx(null); setForm({ ...EMPTY_ADDR }); }
  };

  const del = async (idx: number) => {
    if (!user || !window.confirm('Delete this address?')) return;
    const updated = addresses.filter((_, i) => i !== idx);
    const ok = await updateProfile({ ...user, addresses: updated });
    if (ok) setAddresses(updated);
  };

  const setDefault = async (idx: number) => {
    if (!user) return;
    const updated = addresses.map((a, i) => ({ ...a, isDefault: i === idx }));
    const ok = await updateProfile({ ...user, addresses: updated });
    if (ok) setAddresses(updated);
  };

  const inp = (placeholder: string, key: keyof typeof form, half?: boolean) => (
    <input
      placeholder={placeholder} value={form[key] as string}
      onChange={e => setForm({ ...form, [key]: e.target.value })}
      className={`${half ? '' : 'col-span-2'} p-3 text-sm font-bold bg-white border border-slate-200 rounded-xl outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-50 transition-all`}
    />
  );

  return (
    <div className="p-8 space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-black text-slate-800">Saved Addresses</h3>
          <p className="text-xs text-slate-400 font-semibold">{addresses.length} address{addresses.length !== 1 ? 'es' : ''} saved</p>
        </div>
        {!showForm && (
          <button onClick={() => { setShowForm(true); setEditIdx(null); setForm({ ...EMPTY_ADDR }); }}
            className="flex items-center gap-2 text-sm font-black text-emerald-600 border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 px-4 py-2 rounded-xl transition-colors">
            <Plus size={16} /> Add Address
          </button>
        )}
      </div>

      {showForm && (
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
          <h4 className="text-sm font-black text-slate-700">{editIdx !== null ? 'Edit Address' : 'New Address'}</h4>
          <div className="grid grid-cols-2 gap-3">
            {inp('Label (e.g. Home)', 'label', true)}
            {inp('PIN Code', 'pincode', true)}
            {inp('Village / Area', 'village', true)}
            {inp('District', 'district', true)}
            {inp('State', 'state', true)}
            {inp('Landmark (optional)', 'landMark', true)}
          </div>
          <div className="flex gap-3 pt-1">
            <button onClick={save} disabled={loading}
              className="flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-500 text-white font-black text-sm py-2.5 px-6 rounded-xl shadow-md shadow-emerald-100 transition-all hover:-translate-y-0.5">
              {loading ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
              {editIdx !== null ? 'Update' : 'Save'}
            </button>
            <button onClick={() => { setShowForm(false); setEditIdx(null); }}
              className="text-sm font-bold text-slate-400 hover:text-slate-600 px-4 py-2.5 rounded-xl hover:bg-slate-100 transition-colors">
              Cancel
            </button>
          </div>
        </div>
      )}

      {addresses.length === 0 && !showForm ? (
        <div className="text-center py-16 border-2 border-dashed border-slate-100 rounded-2xl">
          <MapPin size={40} strokeWidth={1.2} className="mx-auto text-slate-200 mb-4" />
          <p className="font-black text-slate-400">No addresses saved yet</p>
          <p className="text-xs text-slate-300 mt-1 font-semibold">Add your delivery address to get started</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {addresses.map((addr, idx) => (
            <div key={idx} className={`p-5 rounded-2xl border-2 transition-all ${addr.isDefault ? 'border-emerald-400/40 bg-emerald-50/30' : 'border-slate-100 bg-white'}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex gap-3 items-start">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${addr.isDefault ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
                    <MapPin size={16} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-black text-slate-800 text-sm">{addr.label || 'Address'}</span>
                      {addr.isDefault && <span className="text-[9px] font-black uppercase tracking-widest bg-emerald-500 text-white px-2 py-0.5 rounded-full">Default</span>}
                    </div>
                    <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                      {[addr.village, addr.district, addr.state, addr.pincode].filter(Boolean).join(', ')}
                    </p>
                    {addr.landMark && <p className="text-[11px] text-slate-400 mt-0.5">Near: {addr.landMark}</p>}
                  </div>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button onClick={() => { setForm({ ...addr }); setEditIdx(idx); setShowForm(true); }} title="Edit" className="p-1.5 rounded-lg hover:bg-white hover:text-emerald-600 text-slate-400 transition-colors"><Edit3 size={15} /></button>
                  {!addr.isDefault && (
                    <button onClick={() => setDefault(idx)} title="Set default" className="p-1.5 rounded-lg hover:bg-white hover:text-emerald-600 text-slate-400 transition-colors"><Check size={15} /></button>
                  )}
                  <button onClick={() => del(idx)} title="Delete" className="p-1.5 rounded-lg hover:bg-white hover:text-red-500 text-slate-300 transition-colors"><Trash2 size={15} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
