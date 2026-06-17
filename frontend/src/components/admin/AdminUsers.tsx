import React, { useState, useEffect } from 'react';
import { mockStore } from '../../lib/mockData';
import { X, Loader2, Phone, Mail, MapPin, ShoppingBag, Clock, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { DebouncedSearch } from '../ui/DebouncedSearch';

const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [selectedUserOrders, setSelectedUserOrders] = useState<any[]>([]);
  const [isUserModalLoading, setIsUserModalLoading] = useState(false);

  const fetchUsers = () => {
    setIsLoading(true);
    setUsers(mockStore.getUsers());
    setIsLoading(false);
  };

  const fetchUserOrders = (userId: string) => {
    setIsUserModalLoading(true);
    setSelectedUserOrders(mockStore.getOrdersByUserId(userId));
    setIsUserModalLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = users.filter(u =>
    u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.phone?.includes(searchQuery) ||
    u.role?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Header and Search */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white/2 border border-white/5 p-6 rounded-[24px]">
        <div>
          <h2 className="text-2xl font-black text-white uppercase tracking-tight">User Accounts</h2>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{users.length} registered profiles</p>
        </div>
        <div className="w-full md:w-96">
          <DebouncedSearch
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search name, phone, or role..."
            className="w-full"
            inputClassName="bg-white/5 border-white/10 focus:border-indigo-500/30 text-white placeholder:text-slate-500"
          />
        </div>
      </div>

      {/* Users List */}
      <div className="grid gap-4">
        <div className="hidden md:flex text-[10px] font-black text-slate-500 uppercase tracking-widest px-6 pb-2 border-b border-white/5">
          <span className="w-12">Avatar</span>
          <span className="flex-1">Name & Account Role</span>
          <span className="flex-1 text-center">Registered Mobile</span>
          <span className="w-32 text-center">Action Detail</span>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-indigo-500" size={40} />
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="text-center p-20 bg-white/2 border-2 border-dashed border-white/10 rounded-[32px]">
            <Users size={48} className="mx-auto text-slate-700 mb-4" />
            <p className="text-sm font-bold text-slate-500">No users found matching query.</p>
          </div>
        ) : (
          filteredUsers.map((u, idx) => (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              key={u.id}
              className="p-4 bg-white/2 hover:bg-white/5 hover:border-white/10 border border-white/5 transition-all rounded-[24px] flex flex-col md:flex-row items-center gap-4 md:gap-0 group"
            >
              <div className="w-12 h-12 bg-indigo-500/10 rounded-2xl flex items-center justify-center text-indigo-400 font-black text-lg">
                {u.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="flex-1 text-center md:text-left ml-0 md:ml-4">
                <p className="font-black text-white text-base tracking-tight">{u.name || 'Unknown User'}</p>
                <span className={`inline-block px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider ${
                  u.role === 'ADMIN' ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/20' :
                  u.role === 'DEALER' ? 'bg-amber-500/15 text-amber-400 border border-amber-500/20' :
                  'bg-slate-500/15 text-slate-400 border border-white/5'
                }`}>{u.role || 'CUSTOMER'}</span>
              </div>
              <div className="flex-1 text-center font-bold text-slate-300">
                {u.phone}
              </div>
              <div className="w-full md:w-32 text-center">
                <button
                  onClick={() => { setSelectedUser(u); fetchUserOrders(u.id); }}
                  className="w-full md:w-auto px-4 py-2 border border-indigo-500/20 hover:border-indigo-500/40 text-indigo-400 bg-indigo-500/5 hover:bg-indigo-500/10 rounded-xl transition-all font-black text-[10px] uppercase tracking-widest"
                >
                  View Profile
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* User Detail Slide-out Drawer */}
      <AnimatePresence>
        {selectedUser && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedUser(null)}
              className="fixed inset-0 bg-black z-40"
            />
            <motion.div
              initial={{ opacity: 0, x: '100%' }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: '100%' }}
              transition={{ type: 'spring', damping: 26, stiffness: 220 }}
              className="fixed right-0 top-0 h-full w-full max-w-2xl bg-[#0d1020] shadow-2xl z-50 flex flex-col border-l border-white/5 text-slate-100"
            >
              {/* Drawer Header */}
              <div className="p-8 border-b border-white/5 flex justify-between items-center bg-white/2">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-indigo-600/25 border border-indigo-500/30 rounded-2xl flex items-center justify-center text-indigo-400 text-2xl font-black">
                    {selectedUser.name?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-white uppercase tracking-tight">{selectedUser.name}</h3>
                    <p className="text-xs font-bold text-indigo-400 uppercase tracking-widest">{selectedUser.role} Profile</p>
                  </div>
                </div>
                <button onClick={() => setSelectedUser(null)} className="p-3 bg-white/5 hover:bg-white/10 rounded-full transition-colors border border-white/10">
                  <X size={20} />
                </button>
              </div>

              {/* Drawer Content */}
              <div className="flex-1 overflow-y-auto p-8 space-y-10 custom-scrollbar">
                
                {/* Meta details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-5 bg-white/2 rounded-2xl border border-white/5">
                    <div className="flex items-center gap-2 text-indigo-400 mb-2">
                      <Phone size={16} />
                      <span className="text-[9px] font-black uppercase tracking-wider">Mobile Contact</span>
                    </div>
                    <p className="font-extrabold text-white text-base">{selectedUser.phone}</p>
                  </div>
                  <div className="p-5 bg-white/2 rounded-2xl border border-white/5">
                    <div className="flex items-center gap-2 text-indigo-400 mb-2">
                      <Mail size={16} />
                      <span className="text-[9px] font-black uppercase tracking-wider">Email Address</span>
                    </div>
                    <p className="font-extrabold text-white text-sm truncate">{selectedUser.email || 'No email specified'}</p>
                  </div>
                </div>

                {/* Addresses */}
                <div className="space-y-4">
                  <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest">Registered Addresses</h4>
                  <div className="grid gap-3">
                    {selectedUser.addresses?.length > 0 ? (
                      selectedUser.addresses.map((addr: any, idx: number) => (
                        <div key={idx} className="p-5 bg-white/2 border border-white/5 rounded-2xl flex items-start gap-4">
                          <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/20">
                            <MapPin size={18} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-extrabold text-white text-sm">{addr.label || 'Delivery Address'}</p>
                              {addr.isDefault && <span className="text-[7px] bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 font-black px-1.5 py-0.5 rounded">DEFAULT</span>}
                            </div>
                            <p className="text-xs font-semibold text-slate-400 mt-1">{addr.village}, {addr.district}, {addr.state} - {addr.pincode}</p>
                            {addr.landMark && <p className="text-[10px] font-medium text-slate-500 mt-1">Ref: {addr.landMark}</p>}
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-slate-500 font-bold italic text-sm">No saved shipping addresses.</p>
                    )}
                  </div>
                </div>

                {/* Orders History */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest">Transaction Tally</h4>
                    <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2.5 py-1 rounded-full text-[9px] font-black">{selectedUserOrders.length} Orders</span>
                  </div>

                  {isUserModalLoading ? (
                    <div className="flex justify-center p-10">
                      <Loader2 className="animate-spin text-indigo-500" />
                    </div>
                  ) : selectedUserOrders.length > 0 ? (
                    <div className="grid gap-4">
                      {selectedUserOrders.map((o: any) => (
                        <div key={o.id} className="p-5 bg-white/2 border border-white/5 rounded-2xl flex flex-col gap-4">
                          <div className="flex justify-between items-center">
                            <div>
                              <span className="text-[8px] font-black text-slate-500 uppercase tracking-wider">Transaction ID</span>
                              <p className="font-black text-white text-sm">#SW-{o.id.substring(0, 8).toUpperCase()}</p>
                            </div>
                            <span className={`px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-wider border ${
                              o.status === 'DELIVERED' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                              o.status === 'CANCELLED' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                              'bg-amber-500/10 text-amber-400 border-amber-500/20'
                            }`}>{o.status}</span>
                          </div>

                          <div className="flex items-center justify-between pt-3 border-t border-white/5 text-[10px] font-bold text-slate-400">
                            <span className="flex items-center gap-1"><Clock size={12} /> {new Date(o.createdAt).toLocaleDateString()}</span>
                            <span className="flex items-center gap-1 font-black text-emerald-400"><ShoppingBag size={12} /> ₹{o.totalAmount}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-10 text-center bg-white/2 border border-white/5 rounded-2xl">
                      <p className="text-slate-500 text-sm font-bold">This profile has not placed any orders yet.</p>
                    </div>
                  )}
                </div>

              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminUsers;
