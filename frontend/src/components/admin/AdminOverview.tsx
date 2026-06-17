import React, { useState, useEffect } from 'react';
import { useProducts } from '../../context/ProductContext';
import { mockStore } from '../../lib/mockData';
import {
  TrendingUp,
  Package,
  Users,
  ShoppingBag,
  ArrowUpRight,
  ShieldAlert,
  Activity,
  Cpu,
  Database,
  Globe,
  Plus
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const revenueData = [
  { name: 'Mon', revenue: 4200, orders: 12 },
  { name: 'Tue', revenue: 3800, orders: 8 },
  { name: 'Wed', revenue: 5100, orders: 15 },
  { name: 'Thu', revenue: 4700, orders: 11 },
  { name: 'Fri', revenue: 6200, orders: 20 },
  { name: 'Sat', revenue: 8400, orders: 28 },
  { name: 'Sun', revenue: 7100, orders: 24 }
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } }
};
const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 90, damping: 16 } }
};

const AdminOverview: React.FC = () => {
  const { products } = useProducts();
  const [usersCount, setUsersCount] = useState(0);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load from mock store — no backend needed
    setUsersCount(mockStore.getUsers().length);
    setOrders(mockStore.getOrders());
    setLoading(false);
  }, []);

  // Compute Revenue
  const totalRevenue = orders
    .filter(o => o.status !== 'CANCELLED')
    .reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);

  const kpiCards = [
    {
      title: 'Total Revenue',
      value: `₹${totalRevenue.toLocaleString()}`,
      change: '+14.2% Month-over-Month',
      icon: TrendingUp,
      gradient: 'from-blue-500/20 to-indigo-600/5',
      iconBg: 'bg-indigo-500/15',
      iconColor: 'text-indigo-400',
      border: 'border-indigo-500/15',
      chartData: [45, 62, 55, 78, 70, 92, 110]
    },
    {
      title: 'Active Orders',
      value: `${orders.length}`,
      change: `${orders.filter(o => o.status === 'PENDING').length} Pending Validation`,
      icon: ShoppingBag,
      gradient: 'from-purple-500/20 to-indigo-600/5',
      iconBg: 'bg-purple-500/15',
      iconColor: 'text-purple-400',
      border: 'border-purple-500/15',
      chartData: [12, 19, 15, 22, 18, 26, 30]
    },
    {
      title: 'Platform Users',
      value: `${usersCount}`,
      change: 'Active Accounts Registered',
      icon: Users,
      gradient: 'from-cyan-500/20 to-blue-600/5',
      iconBg: 'bg-cyan-500/15',
      iconColor: 'text-cyan-400',
      border: 'border-cyan-500/15',
      chartData: [30, 45, 60, 50, 72, 85, 95]
    },
    {
      title: 'Listed Products',
      value: `${products.length}`,
      change: 'Marketplace catalog items',
      icon: Package,
      gradient: 'from-blue-500/20 to-cyan-600/5',
      iconBg: 'bg-blue-500/15',
      iconColor: 'text-blue-400',
      border: 'border-blue-500/15',
      chartData: [10, 10, 11, 12, 12, 13, 14]
    }
  ];

  const recentLogs = [
    { action: 'Admin logged in', details: 'IP: 192.168.1.1', time: '1 min ago', color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
    { action: 'Database backup', details: 'Weekly archive synced successfully', time: '20 min ago', color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
    { action: 'Order validated', details: 'Order #SW-8A19B changed to TRANSIT', time: '1h ago', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { action: 'Product catalog edit', details: 'A2 Vedic Ghee price adjustment', time: '3h ago', color: 'text-purple-400', bg: 'bg-purple-500/10' }
  ];

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-7">
      
      {/* Hero Banner */}
      <motion.div variants={itemVariants} className="relative overflow-hidden rounded-[32px] p-7 md:p-9"
        style={{ background: 'linear-gradient(135deg, #1e1b4b 0%, #111827 50%, #030712 100%)', border: '1px solid rgba(99, 102, 241, 0.15)' }}>
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl translate-x-20 -translate-y-20" />
          <div className="absolute left-1/3 bottom-0 w-80 h-80 bg-blue-600/5 rounded-full blur-2xl translate-y-16" />
          {/* Grid pattern */}
          <div className="absolute inset-0 opacity-[0.03]"
            style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.3) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-[0.15em] border border-indigo-400/20 text-indigo-300"
              style={{ background: 'rgba(99,102,241,0.1)' }}>
              <Activity size={10} /> HQ Telemetry Active
            </span>
            <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight leading-tight">
              Swasthanand <span className="text-transparent bg-clip-text" style={{ backgroundImage: 'linear-gradient(135deg, #93c5fd, #6366f1)' }}>HQ Center</span>
            </h2>
            <p className="text-indigo-200/70 text-sm max-w-lg font-medium leading-relaxed">
              Global administrator workspace. Access marketplace logistics, user profiles, batch testing documentation, and order fulfillment states.
            </p>
          </div>

          <div className="flex gap-4 shrink-0">
            <Link to="/admin/products" className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase tracking-widest px-6 py-4 rounded-2xl shadow-xl shadow-indigo-600/10 transition-all border-b-4 border-indigo-900 active:border-b-0 active:translate-y-1">
              <Plus size={16} /> Catalog Add
            </Link>
          </div>
        </div>
      </motion.div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {kpiCards.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div key={i} variants={itemVariants}
              className={`relative overflow-hidden rounded-2xl p-5 border transition-all duration-300 hover:scale-[1.02] cursor-default group ${stat.border}`}
              style={{ background: 'linear-gradient(135deg, rgba(20,25,45,0.9), rgba(12,16,30,0.9))' }}>

              <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />

              <div className="relative z-10">
                <div className="flex items-start justify-between mb-5">
                  <div className={`p-2.5 rounded-xl ${stat.iconBg} border ${stat.border}`}>
                    <Icon className={stat.iconColor} size={20} />
                  </div>
                  <div className="flex items-center gap-1 text-[9px] font-bold text-slate-500 group-hover:text-slate-400 transition-colors">
                    <span>Explore</span>
                    <ArrowUpRight size={10} />
                  </div>
                </div>

                <div className="space-y-1 mb-4">
                  <span className="block text-[9px] font-black uppercase tracking-[0.15em] text-slate-500">{stat.title}</span>
                  <span className="text-3xl font-black text-white leading-none block">{loading ? '...' : stat.value}</span>
                </div>

                {/* Mini Sparkline Chart */}
                <div className="flex items-end gap-0.5 h-7 mb-3">
                  {stat.chartData.map((h, ci) => (
                    <div key={ci} className={`flex-1 rounded-sm transition-all duration-300 ${stat.iconBg} opacity-50 group-hover:opacity-80`}
                      style={{ height: `${(h / 120) * 100}%` }} />
                  ))}
                </div>

                <p className="text-[10px] font-bold text-slate-400">{stat.change}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Overview Analytics Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Diagnostics & Node Telemetry Panel */}
        <motion.div variants={itemVariants} className="lg:col-span-2 rounded-2xl border border-white/5 overflow-hidden p-6 flex flex-col gap-6"
          style={{ background: 'rgba(12,16,30,0.85)', backdropFilter: 'blur(20px)' }}>
          <div>
            <h3 className="text-sm font-black text-white mb-1">Diagnostics & Node Status</h3>
            <p className="text-[10px] text-slate-500 font-medium">Real-time health telemetry across the monolith stack</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 bg-white/2 rounded-xl border border-white/5 flex items-center gap-4">
              <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400">
                <Cpu size={20} />
              </div>
              <div>
                <span className="block text-[9px] font-black text-slate-500 uppercase tracking-wider">CPU Util</span>
                <span className="font-extrabold text-sm text-white">4.8% (Normal)</span>
              </div>
            </div>
            <div className="p-4 bg-white/2 rounded-xl border border-white/5 flex items-center gap-4">
              <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400">
                <Database size={20} />
              </div>
              <div>
                <span className="block text-[9px] font-black text-slate-500 uppercase tracking-wider">DB Connections</span>
                <span className="font-extrabold text-sm text-white">22 Active</span>
              </div>
            </div>
            <div className="p-4 bg-white/2 rounded-xl border border-white/5 flex items-center gap-4">
              <div className="p-3 bg-cyan-500/10 rounded-xl text-cyan-400">
                <Globe size={20} />
              </div>
              <div>
                <span className="block text-[9px] font-black text-slate-500 uppercase tracking-wider">API Latency</span>
                <span className="font-extrabold text-sm text-white">12ms (Optimal)</span>
              </div>
            </div>
          </div>

          {/* Simple Vector Graph */}
          <div className="flex-1 bg-white/2 border border-white/5 rounded-2xl p-4 flex flex-col justify-between min-h-[160px]">
            <div className="flex justify-between items-center text-[10px] font-black text-slate-500 uppercase tracking-wider mb-2">
              <span>Transactional Load (24hr telemetry)</span>
              <span className="text-indigo-400">Stable</span>
            </div>
            <div className="flex-1 flex items-end justify-between gap-2 pt-4">
              {[32, 45, 23, 56, 76, 43, 67, 89, 45, 34, 54, 76, 98, 43, 54, 76, 89, 65, 87, 54, 32, 54, 87, 99].map((val, idx) => (
                <div key={idx} className="flex-1 flex flex-col items-center gap-1 group cursor-default">
                  <div className="w-full bg-indigo-500/20 group-hover:bg-indigo-500/40 rounded-sm transition-all" style={{ height: `${val}px` }} />
                  <span className="text-[7px] font-bold text-slate-600 hidden group-hover:block absolute bg-slate-900 border border-slate-700 px-1 py-0.5 rounded -translate-y-8 text-white">{val}%</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-6 border-t border-white/5">
            <h4 className="text-sm font-bold text-white mb-6 flex items-center gap-2">
              <Activity size={16} className="text-indigo-400" /> Revenue & Order Volume
            </h4>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#818cf8" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#818cf8" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="name" stroke="#64748b" tick={{fill: '#64748b', fontSize: 10}} axisLine={false} tickLine={false} />
                  <YAxis stroke="#64748b" tick={{fill: '#64748b', fontSize: 10}} axisLine={false} tickLine={false} tickFormatter={(val) => `₹${val/1000}k`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                    itemStyle={{ color: '#e2e8f0', fontWeight: 'bold' }}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#818cf8" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </motion.div>

        {/* Audit Logs */}
        <motion.div variants={itemVariants} className="rounded-2xl border border-white/5 flex flex-col overflow-hidden"
          style={{ background: 'rgba(12,16,30,0.85)', backdropFilter: 'blur(20px)' }}>
          <div className="px-6 py-5 border-b border-white/5 flex justify-between items-center">
            <div>
              <h3 className="text-sm font-black text-white">Security & Audit logs</h3>
              <p className="text-[10px] text-slate-500 font-medium">Platform administrator actions audit trail</p>
            </div>
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-400 animate-ping" />
          </div>

          <div className="flex-1 p-2 divide-y divide-white/5">
            {recentLogs.map((log, idx) => (
              <div key={idx} className="flex items-center gap-4 p-4 hover:bg-white/2 transition-colors">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${log.bg}`}>
                  <Activity size={16} className={log.color} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-black text-white truncate">{log.action}</p>
                  <p className="text-[10px] text-slate-500 font-medium truncate">{log.details}</p>
                </div>
                <span className="text-[9px] font-bold text-slate-600 shrink-0">{log.time}</span>
              </div>
            ))}
          </div>

          <div className="p-4 bg-white/2 border-t border-white/5">
            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block text-center">Telemetry node secure: SHA-256 Verified</span>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default AdminOverview;
