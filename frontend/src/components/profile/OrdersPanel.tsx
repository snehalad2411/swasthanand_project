import React, { useState, useEffect } from 'react';
import { Package, Clock, Loader2, RefreshCw, AlertCircle, ChevronRight, Truck } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { mockStore } from '../../lib/mockData';

const S: Record<string, { label: string; pill: string; dot: string; icon: any }> = {
  PENDING:   { label: 'Pending',    pill: 'bg-amber-50 text-amber-700 border-amber-100',   dot: 'bg-amber-400',  icon: Clock },
  CONFIRMED: { label: 'Confirmed',  pill: 'bg-indigo-50 text-indigo-700 border-indigo-100', dot: 'bg-indigo-500', icon: Package },
  TRANSIT:   { label: 'In Transit', pill: 'bg-blue-50 text-blue-700 border-blue-100',       dot: 'bg-blue-500',   icon: Truck },
  DELIVERED: { label: 'Delivered',  pill: 'bg-emerald-50 text-emerald-700 border-emerald-100', dot: 'bg-emerald-500', icon: Package },
  CANCELLED: { label: 'Cancelled',  pill: 'bg-red-50 text-red-600 border-red-100',           dot: 'bg-red-400',    icon: AlertCircle },
};

const OrderCard = ({ order }: { order: any }) => {
  const cfg = S[order.status] ?? { label: order.status, pill: 'bg-slate-50 text-slate-600 border-slate-100', dot: 'bg-slate-400', icon: Package };
  const Icon = cfg.icon;
  return (
    <div className="group bg-white border border-slate-100 rounded-2xl overflow-hidden hover:shadow-md hover:border-slate-200 transition-all">
      <div className="p-4 flex items-center gap-4">
        <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center group-hover:bg-emerald-50 transition-colors shrink-0">
          <Package size={20} className="text-slate-300 group-hover:text-emerald-500 transition-colors" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className="font-black text-slate-800 text-sm">#SW-{order.id.substring(0, 8).toUpperCase()}</p>
            <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full border ${cfg.pill} flex items-center gap-1`}>
              <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} /> {cfg.label}
            </span>
          </div>
          <div className="flex items-center gap-3 mt-1.5">
            <p className="text-xs text-slate-400 font-semibold flex items-center gap-1">
              <Clock size={10} />
              {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            </p>
            <span className="w-1 h-1 bg-slate-200 rounded-full" />
            <p className="font-black text-emerald-600 text-sm">₹{order.totalAmount?.toLocaleString()}</p>
          </div>
        </div>
        <ChevronRight size={15} className="text-slate-200 group-hover:text-slate-400 transition-colors shrink-0" />
      </div>
      {order.status === 'CANCELLED' && order.cancellationReason && (
        <div className="mx-4 mb-3 flex items-start gap-2 bg-red-50 border border-red-100 rounded-xl p-3">
          <AlertCircle size={13} className="text-red-400 shrink-0 mt-0.5" />
          <p className="text-xs font-semibold text-red-700 leading-snug">{order.cancellationReason}</p>
        </div>
      )}
    </div>
  );
};

export const OrdersPanel: React.FC = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<'all' | 'active' | 'history'>('all');

  const load = () => {
    if (!user) return;
    setLoading(true);
    const userOrders = mockStore.getOrdersByUserId(user.id);
    setOrders(userOrders.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)));
    setLoading(false);
  };

  useEffect(() => { load(); }, [user]);

  const active_ = orders.filter(o => !['DELIVERED', 'CANCELLED'].includes(o.status));
  const history_ = orders.filter(o => ['DELIVERED', 'CANCELLED'].includes(o.status));
  const shown = filter === 'active' ? active_ : filter === 'history' ? history_ : orders;

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-black text-slate-800">My Orders</h2>
          <p className="text-xs text-slate-400 font-semibold">{orders.length} order{orders.length !== 1 ? 's' : ''} placed</p>
        </div>
        <button onClick={load} disabled={loading} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 transition-colors">
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Summary chips */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { key: 'all',     label: 'All',     count: orders.length,   bg: 'bg-slate-50  border-slate-150 text-slate-700' },
          { key: 'active',  label: 'Active',  count: active_.length,  bg: 'bg-blue-50   border-blue-100  text-blue-700' },
          { key: 'history', label: 'History', count: history_.length, bg: 'bg-emerald-50 border-emerald-100 text-emerald-700' },
        ].map(f => (
          <button key={f.key} onClick={() => setFilter(f.key as any)}
            className={`flex flex-col items-center py-3 rounded-xl border-2 font-bold text-xs transition-all ${filter === f.key ? `${f.bg} shadow-sm` : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200'}`}>
            <span className="text-xl font-black">{f.count}</span>
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex flex-col items-center py-16 gap-3">
          <Loader2 size={28} className="animate-spin text-emerald-500" />
          <p className="text-sm font-bold text-slate-400">Fetching your orders…</p>
        </div>
      ) : shown.length === 0 ? (
        <div className="text-center py-16 border-2 border-dashed border-slate-100 rounded-2xl">
          <Package size={36} strokeWidth={1} className="mx-auto text-slate-200 mb-3" />
          <p className="font-black text-slate-400 text-sm">No orders found</p>
          <p className="text-xs text-slate-300 mt-1 font-semibold">Your orders will appear here</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {shown.map((o, i) => <OrderCard key={i} order={o} />)}
        </div>
      )}
    </div>
  );
};
