import React, { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, Box, LogOut, Menu, X, User as UserIcon, Bell, Settings } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const menuItems = [
    { path: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/admin/users', label: 'Users', icon: Users },
    { path: '/admin/products', label: 'Products', icon: Box },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const currentPath = location.pathname;

  return (
    <div className="min-h-screen flex">
      <aside className="hidden md:flex md:w-64 flex-col border-r border-slate-200 bg-white">
        <div className="p-4 border-b">
          <h2 className="font-black text-lg">Admin Console</h2>
          <p className="text-sm text-slate-500">Site administration</p>
        </div>
        <nav className="p-4 space-y-2">
          {menuItems.map(item => {
            const Icon = item.icon as any;
            const active = currentPath === item.path || (item.path !== '/admin' && currentPath.startsWith(item.path));
            return (
              <Link key={item.path} to={item.path} className={`flex items-center gap-3 p-3 rounded ${active ? 'bg-emerald-50 text-emerald-700' : 'text-slate-700 hover:bg-slate-50'}`}>
                <Icon size={16} />
                <span className="font-bold">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto p-4 border-t">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold">{user?.name || 'Admin'}</p>
              <p className="text-[11px] text-slate-500">{user?.email}</p>
            </div>
            <button onClick={handleLogout} className="text-rose-500"><LogOut size={16} /></button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col">
        <header className="flex items-center justify-between p-4 border-b bg-white">
          <div className="flex items-center gap-3">
            <h1 className="font-black text-xl">Admin</h1>
            <div className="text-sm text-slate-500">{currentPath}</div>
          </div>
          <div className="flex items-center gap-3">
            <button className="p-2 rounded bg-slate-50"><Bell size={16} /></button>
            <button className="p-2 rounded bg-slate-50"><Settings size={16} /></button>
          </div>
        </header>

        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
