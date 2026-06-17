import React, { useState, useEffect } from 'react';
import { mockStore } from '../../lib/mockData';
import { X, Search, Loader2, RefreshCw, CheckCircle, Truck, Package, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmingCancelId, setConfirmingCancelId] = useState<string | null>(null);

  const fetchOrders = () => {
    setIsLoading(true);
    setOrders(mockStore.getOrders());
    setIsLoading(false);
  };

  const handleUpdateStatus = (orderId: string, newStatus: string, reason?: string) => {
    mockStore.updateOrderStatus(orderId, newStatus as any, reason);
    setOrders(mockStore.getOrders());
    setConfirmingCancelId(null);
    toast.success(`Order status updated to ${newStatus}`);
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const filteredOrders = orders.filter(o =>
    o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    o.user?.phone?.includes(searchQuery) ||
    o.user?.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Search Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white/2 border border-white/5 p-6 rounded-[24px]">
        <div>
          <h2 className="text-2xl font-black text-white uppercase tracking-tight">Order Lifecycle</h2>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{orders.length} transactions processed</p>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search order ID, name, or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 focus:border-indigo-500/30 text-white rounded-xl outline-none font-bold text-sm transition-all placeholder:text-slate-500"
            />
          </div>
          <button onClick={fetchOrders} className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all text-slate-400 hover:text-indigo-400">
            <RefreshCw size={18} className={isLoading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Orders List */}
      <div className="grid gap-4">
        <div className="hidden md:flex text-[10px] font-black text-slate-500 uppercase tracking-widest px-6 pb-2 border-b border-white/5">
          <span className="w-16">Status</span>
          <span className="flex-1">Order Details</span>
          <span className="flex-1 text-center">Customer Name</span>
          <span className="w-32 text-right">Invoice Value</span>
          <span className="w-40 text-center">Actions</span>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-indigo-500" size={40} />
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center p-20 bg-white/2 border-2 border-dashed border-white/10 rounded-[32px]">
            <Package size={48} className="mx-auto text-slate-700 mb-4" />
            <p className="text-sm font-bold text-slate-500">No active orders found.</p>
          </div>
        ) : (
          filteredOrders.map((o, idx) => (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              key={o.id}
              className="p-6 bg-white/2 border border-white/5 hover:border-white/10 hover:bg-white/5 transition-all rounded-[24px] flex flex-col md:flex-row items-center gap-6"
            >
              {/* Status Bar Indicator */}
              <div className={`w-2 h-14 rounded-full shrink-0 ${
                o.status === 'DELIVERED' ? 'bg-emerald-500' :
                o.status === 'CANCELLED' ? 'bg-rose-500' :
                o.status === 'TRANSIT' ? 'bg-blue-500' :
                o.status === 'CONFIRMED' ? 'bg-indigo-500' :
                'bg-amber-500'
              }`} />

              {/* Order Identity & Date */}
              <div className="flex-1 min-w-0 text-center md:text-left">
                <div className="flex flex-col md:flex-row items-center gap-2 mb-1.5">
                  <p className="font-black text-white text-base tracking-tight truncate">Order #{o.id.substring(0, 8).toUpperCase()}</p>
                  <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider ${
                    o.status === 'DELIVERED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                    o.status === 'CANCELLED' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                    'bg-slate-500/15 text-slate-400 border border-white/5'
                  }`}>{o.status}</span>
                </div>
                <div className="flex items-center justify-center md:justify-start gap-1.5 text-[10px] font-bold text-slate-500">
                  <Clock size={12} />
                  <span>{new Date(o.createdAt).toLocaleDateString()} at {new Date(o.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>

              {/* Customer */}
              <div className="flex-1 text-center hidden md:block">
                <p className="font-extrabold text-white text-sm uppercase">{o.user?.name || 'Customer Profile'}</p>
                <p className="text-xs font-bold text-slate-500">{o.user?.phone}</p>
              </div>

              {/* Total Billing */}
              <div className="text-center md:text-right shrink-0">
                <p className="font-black text-indigo-400 text-lg tracking-tight">₹{o.totalAmount}</p>
                <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block">
                  {o.razorpayOrderId?.startsWith('COD') ? 'Cash On Delivery' : 'Prepaid Online'}
                </span>
              </div>

              {/* Supply Chain Actions */}
              <div className="flex items-center justify-center gap-2 ml-0 md:ml-4 border-t md:border-t-0 md:border-l border-white/5 pt-4 md:pt-0 pl-0 md:pl-6 shrink-0 w-full md:w-auto">
                {o.status !== 'DELIVERED' && o.status !== 'CANCELLED' && (
                  <>
                    {(o.status === 'PAID' || o.status === 'PENDING') && (
                      <button
                        onClick={() => handleUpdateStatus(o.id, 'CONFIRMED')}
                        className="p-3 bg-white/5 border border-white/10 hover:border-indigo-500/30 text-slate-400 hover:text-indigo-400 rounded-xl transition-all"
                        title="Confirm Order"
                      >
                        <CheckCircle size={18} />
                      </button>
                    )}

                    {o.status === 'CONFIRMED' && (
                      <button
                        onClick={() => handleUpdateStatus(o.id, 'TRANSIT')}
                        className="p-3 bg-white/5 border border-white/10 hover:border-blue-500/30 text-slate-400 hover:text-blue-400 rounded-xl transition-all"
                        title="Dispatch Shipment"
                      >
                        <Truck size={18} />
                      </button>
                    )}

                    {o.status === 'TRANSIT' && (
                      <button
                        onClick={() => handleUpdateStatus(o.id, 'DELIVERED')}
                        className="p-3 bg-white/5 border border-white/10 hover:border-emerald-500/30 text-slate-400 hover:text-emerald-400 rounded-xl transition-all"
                        title="Confirm Delivery"
                      >
                        <Package size={18} />
                      </button>
                    )}

                    {confirmingCancelId === o.id ? (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleUpdateStatus(o.id, 'CANCELLED', 'Order cancelled by administrator due to product stock depletion.')}
                          className="px-3 py-2 bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-black rounded-lg transition-all uppercase tracking-wider"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => setConfirmingCancelId(null)}
                          className="px-3 py-2 bg-white/5 border border-white/10 text-slate-400 text-[10px] font-black rounded-lg hover:bg-white/10 transition-all uppercase tracking-wider"
                        >
                          Keep
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setConfirmingCancelId(o.id)}
                        className="p-3 bg-white/5 border border-white/10 hover:border-rose-500/30 text-slate-400 hover:text-rose-400 rounded-xl transition-all"
                        title="Cancel Order"
                      >
                        <X size={18} />
                      </button>
                    )}
                  </>
                )}

                {o.status === 'DELIVERED' && (
                  <div className="w-10 h-10 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl flex items-center justify-center font-black text-xs">
                    ✓ Done
                  </div>
                )}
                {o.status === 'CANCELLED' && (
                  <div className="w-10 h-10 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-xl flex items-center justify-center font-black text-xs">
                    ✕ Void
                  </div>
                )}
              </div>

            </motion.div>
          ))
        )}
      </div>

    </div>
  );
};

export default AdminOrders;
