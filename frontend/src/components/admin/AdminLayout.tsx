import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  ShoppingBag,
  Package,
  Home,
  LogOut,
  Bell,
  Settings,
  Zap,
  Activity,
  Shield,
  Menu,
  X,
  ChevronDown
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { motion, AnimatePresence } from 'framer-motion';

const AdminLayout: React.FC = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [activeSite, setActiveSite] = useState('Central HQ (Satara)');
  const [siteDropOpen, setSiteDropOpen] = useState(false);

  // Security check: ADMIN role ONLY. Dealers are redirected to their own portal.
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/');
    } else if (user?.role === 'DEALER') {
      // Dealers have their own separate portal
      navigate('/dealer');
    } else if (user?.role !== 'ADMIN') {
      // Regular customers go back to shop
      navigate('/');
    }
  }, [isAuthenticated, user, navigate]);

  if (!user || user.role !== 'ADMIN') {
    return null;
  }

  const sites = [
    'Central HQ (Satara)',
    'Western Region Hub (Pune)',
    'Logistics Center (Mumbai)',
    'Traceability Audit Point'
  ];

  const menuItems = [
    { path: '/admin', label: 'Overview', icon: LayoutDashboard, desc: 'Command metrics & KPIs' },
    { path: '/admin/users', label: 'Users', icon: Users, desc: 'Manage user profiles' },
    { path: '/admin/orders', label: 'Orders', icon: ShoppingBag, desc: 'Lifecycle & delivery' },
    { path: '/admin/products', label: 'Products', icon: Package, desc: 'Marketplace catalog' }
  ];

  const notifications = [
    { title: 'New Registration', desc: 'User +91 98765 43210 signed up', time: '5m ago', color: 'bg-indigo-500' },
    { title: 'Payment Confirmed', desc: 'Order #SW-9A3F2 received ₹12,850', time: '20m ago', color: 'bg-emerald-500' },
    { title: 'Low Stock Trigger', desc: 'Moringa Powder batch alert', time: '2h ago', color: 'bg-amber-500' }
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const currentPath = location.pathname;

  return (
    <div className="min-h-screen flex flex-col md:flex-row text-slate-100" style={{ background: 'linear-gradient(135deg, #090a12 0%, #0e1224 50%, #090a12 100%)' }}>
      
      {/* ===== DESKTOP SIDEBAR ===== */}
      <aside className="hidden md:flex md:w-72 flex-col justify-between shrink-0 relative z-20 border-r border-white/5"
        style={{ background: 'rgba(12, 16, 30, 0.95)', backdropFilter: 'blur(20px)' }}>

        {/* Animated Background Glow */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl" />
          <div className="absolute bottom-1/3 -left-8 w-40 h-40 bg-indigo-600/8 rounded-full blur-2xl" />
        </div>

        <div className="relative z-10">
          {/* Branding */}
          <div className="px-6 py-7 border-b border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg border border-indigo-500/20 shadow-indigo-500/10"
                style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)' }}>
                <Shield size={20} className="text-white" />
              </div>
              <div>
                <h2 className="font-black text-base tracking-tight leading-none text-white">Admin Console</h2>
                <span className="text-[9px] font-black uppercase tracking-[0.15em] text-indigo-400">Control Center</span>
              </div>
            </div>
          </div>

          {/* Active Site Selector */}
          <div className="px-4 py-4 border-b border-white/5">
            <label className="block text-[9px] font-black text-indigo-400/85 uppercase tracking-[0.15em] mb-2 flex items-center gap-1.5">
              <Activity size={10} /> Active Node
            </label>
            <div className="relative">
              <button
                onClick={() => setSiteDropOpen(!siteDropOpen)}
                className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold text-white border border-white/8 hover:border-indigo-500/30 transition-all"
                style={{ background: 'rgba(255,255,255,0.03)' }}>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse shrink-0" />
                  <span className="truncate text-left">{activeSite}</span>
                </div>
                <ChevronDown size={12} className={`shrink-0 text-indigo-400 transition-transform ${siteDropOpen ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence>
                {siteDropOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.96 }}
                    className="absolute top-full mt-2 left-0 right-0 rounded-xl border border-white/10 overflow-hidden z-50 shadow-2xl"
                    style={{ background: 'rgba(12, 16, 30, 0.98)', backdropFilter: 'blur(20px)' }}>
                    {sites.map(s => (
                      <button key={s} onClick={() => { setActiveSite(s); setSiteDropOpen(false); }}
                        className={`w-full text-left px-4 py-2.5 text-xs font-bold transition-colors hover:bg-indigo-500/10 ${activeSite === s ? 'text-indigo-400' : 'text-slate-300'}`}>
                        {s}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Navigation */}
          <nav className="px-4 py-5 space-y-1">
            <span className="block text-[9px] font-black text-slate-500 uppercase tracking-[0.15em] px-2 mb-3">Navigation</span>
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPath === item.path || (item.path !== '/admin' && currentPath.startsWith(item.path));
              return (
                <Link key={item.path} to={item.path}
                  className={`relative flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-bold transition-all duration-200 group overflow-hidden ${
                    isActive ? 'text-white' : 'text-slate-400 hover:text-white hover:bg-white/4'
                  }`}>
                  {isActive && (
                    <motion.div layoutId="activeAdminNav" className="absolute inset-0 rounded-xl border border-indigo-500/30"
                      style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.3) 0%, rgba(99,102,241,0.15) 100%)' }}
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }} />
                  )}
                  <div className={`relative z-10 flex items-center justify-center w-8 h-8 rounded-lg transition-all ${
                    isActive ? 'bg-indigo-500/20 text-indigo-400' : 'text-slate-500 group-hover:text-indigo-400'
                  }`}>
                    <Icon size={17} />
                  </div>
                  <div className="relative z-10 flex-1 min-w-0">
                    <span className="block text-sm font-extrabold leading-tight">{item.label}</span>
                    <span className="block text-[9px] font-medium text-slate-500 group-hover:text-slate-400 transition-colors">{item.desc}</span>
                  </div>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Footer */}
        <div className="relative z-10 p-4 border-t border-white/5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center border border-indigo-500/30 text-indigo-400"
              style={{ background: 'rgba(99,102,241,0.1)' }}>
              <Shield size={16} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[9px] font-black text-indigo-400/80 uppercase tracking-[0.12em]">Authorized Admin</p>
              <p className="text-xs font-extrabold text-white truncate">{user?.name || 'Swasthanand Admin'}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Link to="/" className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-300 border border-white/8 hover:border-indigo-500/30 hover:text-indigo-400 transition-all"
              style={{ background: 'rgba(255,255,255,0.02)' }}>
              <Home size={12} /> Shop
            </Link>
            <button onClick={handleLogout}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-rose-400 border border-rose-500/15 hover:bg-rose-500/10 transition-all"
              style={{ background: 'rgba(239,68,68,0.03)' }}>
              <LogOut size={12} /> Exit
            </button>
          </div>
        </div>
      </aside>

      {/* ===== MOBILE TOP BAR ===== */}
      <div className="md:hidden flex items-center justify-between p-4 border-b border-white/5 relative z-30"
        style={{ background: 'rgba(12,16,30,0.98)', backdropFilter: 'blur(20px)' }}>
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center border border-indigo-500/30"
            style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
            <Shield size={16} className="text-white" />
          </div>
          <span className="font-black text-base text-white">Admin Console</span>
        </div>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-xl border border-white/10 text-white" style={{ background: 'rgba(255,255,255,0.05)' }}>
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* ===== MOBILE DRAWER ===== */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.7 }} exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black z-10 md:hidden" />
            <motion.div
              initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 200 }}
              className="fixed top-0 left-0 bottom-0 w-72 z-20 p-5 flex flex-col justify-between shadow-2xl md:hidden border-r border-white/8"
              style={{ background: 'rgba(9,10,18,0.98)', backdropFilter: 'blur(24px)' }}>
              <div>
                <div className="flex justify-between items-center pb-5 border-b border-white/8 mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
                      <Shield size={14} className="text-white" />
                    </div>
                    <span className="font-black text-white">Admin Portal</span>
                  </div>
                  <button onClick={() => setMobileMenuOpen(false)} className="p-1.5 rounded-lg bg-white/5"><X size={16} className="text-white" /></button>
                </div>
                <select value={activeSite} onChange={(e) => setActiveSite(e.target.value)}
                  className="w-full mb-4 bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-xs font-bold text-white outline-none">
                  {sites.map(s => <option key={s} value={s} className="bg-slate-900">{s}</option>)}
                </select>
                <nav className="space-y-1">
                  {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = currentPath === item.path || (item.path !== '/admin' && currentPath.startsWith(item.path));
                    return (
                      <Link key={item.path} to={item.path} onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                          isActive ? 'text-white border border-indigo-500/30' : 'text-slate-400 hover:text-white'
                        }`}
                        style={isActive ? { background: 'linear-gradient(135deg, rgba(59,130,246,0.4), rgba(99,102,241,0.15))' } : {}}>
                        <Icon size={18} className={isActive ? 'text-indigo-400' : ''} />
                        {item.label}
                      </Link>
                    );
                  })}
                </nav>
              </div>
              <div className="pt-4 border-t border-white/8">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 rounded-xl bg-indigo-500/15 border border-indigo-500/25 flex items-center justify-center"><Shield size={14} className="text-indigo-400" /></div>
                  <div>
                    <p className="text-[9px] text-indigo-400 font-bold uppercase tracking-wider">Admin</p>
                    <p className="text-xs font-black text-white">{user?.name || 'Swasthanand'}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Link to="/" onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-center gap-1.5 py-2 bg-white/5 border border-white/8 rounded-xl text-xs font-bold text-white"><Home size={12} /> Shop</Link>
                  <button onClick={handleLogout} className="flex items-center justify-center gap-1.5 py-2 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs font-bold text-rose-400"><LogOut size={12} /> Exit</button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ===== MAIN CONTENT ===== */}
      <div className="flex-1 flex flex-col min-h-0 min-w-0">

        {/* Top Header Bar */}
        <header className="hidden md:flex justify-between items-center px-8 py-4 border-b border-white/5 relative z-10 shrink-0"
          style={{ background: 'rgba(12,16,30,0.90)', backdropFilter: 'blur(20px)' }}>

          {/* Page Title Area */}
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <Shield size={13} className="text-indigo-400" />
              <span className="text-[9px] font-black text-indigo-400 uppercase tracking-[0.15em]">HQ Dashboard</span>
            </div>
            <h1 className="text-xl font-black text-white">Welcome, Admin <span className="text-transparent bg-clip-text" style={{ backgroundImage: 'linear-gradient(135deg,#60a5fa,#818cf8)' }}>{user?.name || 'System'}</span></h1>
          </div>

          <div className="flex items-center gap-3">
            {/* Active site indicator */}
            <div className="flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-xl border border-white/8 text-slate-300"
              style={{ background: 'rgba(255,255,255,0.02)' }}>
              <Activity size={13} className="text-indigo-400 shrink-0" />
              <span className="text-slate-400 hidden lg:inline">Node:</span>
              <span className="font-extrabold text-white">{activeSite}</span>
            </div>

            {/* Notifications */}
            <div className="relative">
              <button onClick={() => setNotifOpen(!notifOpen)}
                className="relative w-9 h-9 flex items-center justify-center rounded-xl border border-white/8 text-slate-400 hover:text-white hover:border-indigo-500/30 transition-all"
                style={{ background: 'rgba(255,255,255,0.02)' }}>
                <Bell size={16} />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-indigo-500 rounded-full border border-slate-900 animate-pulse" />
              </button>
              <AnimatePresence>
                {notifOpen && (
                  <motion.div initial={{ opacity: 0, y: 8, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.95 }}
                    className="absolute top-full right-0 mt-2 w-72 rounded-2xl border border-white/10 shadow-2xl z-50 overflow-hidden"
                    style={{ background: 'rgba(12,16,30,0.98)', backdropFilter: 'blur(20px)' }}>
                    <div className="p-4 border-b border-white/5">
                      <span className="text-xs font-black text-white">Admin Logs</span>
                    </div>
                    {notifications.map((n, i) => (
                      <div key={i} className="flex items-start gap-3 p-4 hover:bg-white/3 transition-colors border-b border-white/3 last:border-0">
                        <div className={`w-2 h-2 rounded-full mt-1 shrink-0 ${n.color}`} />
                        <div>
                          <p className="text-xs font-black text-white">{n.title}</p>
                          <p className="text-[10px] text-slate-400 font-medium">{n.desc}</p>
                          <p className="text-[9px] text-slate-500 font-bold mt-1">{n.time}</p>
                        </div>
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Settings */}
            <button className="w-9 h-9 flex items-center justify-center rounded-xl border border-white/8 text-slate-400 hover:text-white hover:border-indigo-500/30 transition-all"
              style={{ background: 'rgba(255,255,255,0.02)' }}>
              <Settings size={16} />
            </button>

            {/* Status Pill */}
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-indigo-500/20"
              style={{ background: 'rgba(99,102,241,0.08)' }}>
              <Zap size={12} className="text-indigo-400" />
              <span className="text-[10px] font-black text-indigo-400">ONLINE</span>
            </div>
          </div>
        </header>

        {/* Content Outlet */}
        <main className="flex-1 p-4 md:p-7 overflow-y-auto custom-scrollbar"
          style={{ background: 'linear-gradient(160deg, rgba(99,102,241,0.02) 0%, transparent 50%)' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
