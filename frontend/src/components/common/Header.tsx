import { Search, ShoppingCart, User as UserIcon, LogOut, UserPlus, Shield, ChevronDown } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../context/CartContext';
import React, { useState, useEffect, useRef } from 'react';
import ProfileModal from '../auth/ProfileModal';
import { Link } from 'react-router-dom';
import { ThemeToggle } from '../ui/ThemeToggle';
import { motion, AnimatePresence } from 'framer-motion';

interface HeaderProps {
  onOpenCart: () => void;
  onOpenLogin: () => void;
  onOpenRegister: () => void;
  onOpenDealerLogin: () => void;
}

const Header: React.FC<HeaderProps> = ({ onOpenCart, onOpenLogin, onOpenRegister, onOpenDealerLogin }) => {
  const { user, logout, isAuthenticated } = useAuth();
  const { totalItems } = useCart();
  const [profileOpen, setProfileOpen] = useState<{ isOpen: boolean; tab: 'info' | 'addresses' | 'cart' | 'orders' }>({ isOpen: false, tab: 'info' });
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <>
      <header className="glass-morphism fixed top-0 w-full z-50 px-2 md:px-6 py-2 flex items-center justify-between min-h-[80px] md:min-h-[90px]">
        <Link to="/" className="flex items-center gap-2 md:gap-3 hover:opacity-95 transition-all group shrink-0">
          <div className="w-14 h-14 md:w-20 md:h-20 flex items-center justify-center p-1 overflow-hidden transition-transform group-hover:scale-105 duration-300">
            <img 
              src="/logo.png" 
              alt="Swasthanand Logo" 
              className="h-full w-auto object-contain scale-150"
            />
          </div>
          <div className="flex flex-col -gap-1">
            <span className="text-xl md:text-3xl font-black tracking-tight text-slate-900 leading-none">Swasthanand</span>
            <span className="text-[8px] md:text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600 pl-0.5">Authentic & Pure</span>
          </div>
        </Link>

        <div className="hidden xl:flex items-center gap-6 text-[11px] font-black uppercase tracking-widest text-slate-500">
          <Link to="/" className="hover:text-emerald-600 transition-all relative group">
            Marketplace
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-emerald-500 group-hover:w-full transition-all duration-300"></span>
          </Link>
          <Link to="/traceability" className="hover:text-emerald-600 transition-all relative group">
            Traceability
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-emerald-500 group-hover:w-full transition-all duration-300"></span>
          </Link>
          <Link to="/contact" className="hover:text-emerald-600 transition-all relative group">
            Contact Us
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-emerald-500 group-hover:w-full transition-all duration-300"></span>
          </Link>
          {isAuthenticated && user?.role === 'ADMIN' && (
            <Link to="/admin" className="text-indigo-600 hover:text-indigo-700 font-extrabold transition-all relative group flex items-center gap-1">
              Admin Portal
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-indigo-600 group-hover:w-full transition-all duration-300"></span>
            </Link>
          )}
          {/* Dealer-only nav link — ADMIN does NOT see this */}
          {isAuthenticated && user?.role === 'DEALER' && (
            <Link to="/dealer" className="text-amber-600 hover:text-amber-700 font-extrabold transition-all relative group flex items-center gap-1">
              Dealer Portal
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-amber-600 group-hover:w-full transition-all duration-300"></span>
            </Link>
          )}
        </div>

        <div className="flex items-center gap-1 md:gap-3">
          <ThemeToggle />
          
          {!isAuthenticated && (
            <button className="p-2 text-slate-400 hover:bg-emerald-50 hover:text-emerald-600 rounded-full transition-colors hidden lg:block">
              <Search size={20} />
            </button>
          )}
          <button 
            onClick={onOpenCart}
            className="p-2 text-slate-400 hover:bg-emerald-50 hover:text-emerald-600 rounded-full transition-colors relative mr-1"
          >
            <ShoppingCart size={22} />
            {totalItems > 0 && (
              <span className="absolute top-0 right-0 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white text-[9px] font-bold text-white flex items-center justify-center shadow-lg">
                {totalItems}
              </span>
            )}
          </button>

          {isAuthenticated ? (
            <div className="flex items-center gap-1 md:gap-2 pl-2 md:pl-4 border-l border-slate-200">
              {isAuthenticated && user?.role === 'ADMIN' && (
                <Link 
                  to="/admin" 
                  className="p-1 md:p-2 text-indigo-600 hover:bg-indigo-50 rounded-full transition-all flex items-center mr-1"
                  title="Admin Portal"
                >
                  <span className="text-[9px] font-black uppercase px-2 py-0.5 bg-indigo-100 rounded text-indigo-800">Admin</span>
                </Link>
              )}
              {/* Dealer badge — DEALER only, not shown to ADMIN */}
              {isAuthenticated && user?.role === 'DEALER' && (
                <Link 
                  to="/dealer" 
                  className="p-1 md:p-2 text-amber-600 hover:bg-amber-50 rounded-full transition-all flex items-center"
                  title="Dealer Portal"
                >
                  <span className="text-[9px] font-black uppercase px-2 py-0.5 bg-amber-100 rounded text-amber-800">Dealer</span>
                </Link>
              )}
              <button
                onClick={() => setProfileOpen({ isOpen: true, tab: 'info' })}
                className="p-2 text-slate-400 hover:text-emerald-500 transition-colors bg-slate-50 rounded-full"
                title="My Account"
              >
                <UserIcon size={22} />
              </button>

              <div 
                className="hidden xl:flex flex-col items-end cursor-pointer group"
                onClick={() => setProfileOpen({ isOpen: true, tab: 'info' })}
              >
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter group-hover:text-emerald-500 transition-colors">My Account</span>
                <span className="text-xs font-black text-slate-800">{user?.name || 'User'}</span>
              </div>

              <button 
                onClick={logout}
                className="p-2 text-slate-300 hover:text-red-500 transition-colors"
                title="Logout"
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 py-2 px-4 rounded-full border border-emerald-500/20 hover:border-emerald-500/50 text-slate-700 hover:text-emerald-700 bg-white hover:bg-emerald-50/30 text-xs md:text-sm font-black transition-all duration-300 shadow-sm active:scale-95 group cursor-pointer"
                aria-expanded={dropdownOpen}
                aria-haspopup="true"
              >
                <UserIcon size={16} className="text-slate-400 group-hover:text-emerald-600 transition-colors" />
                <span>Account</span>
                <ChevronDown size={14} className={`text-slate-400 group-hover:text-emerald-600 transition-transform duration-300 ${dropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className="absolute right-0 mt-2 w-56 bg-white border border-emerald-500/10 rounded-[20px] shadow-xl shadow-emerald-950/5 overflow-hidden z-50 py-2 origin-top-right"
                  >
                    <div className="px-4 py-2 border-b border-slate-50">
                      <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">Welcome to Swasthanand</p>
                    </div>

                    <button
                      onClick={() => {
                        onOpenRegister();
                        setDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-3 text-left text-xs font-bold text-slate-700 hover:text-emerald-700 hover:bg-emerald-50/40 transition-colors group"
                    >
                      <UserPlus size={15} className="text-slate-400 group-hover:text-emerald-600 transition-colors" />
                      <div>
                        <span className="block font-black text-[13px]">Register</span>
                        <span className="block text-[9px] font-medium text-slate-400 group-hover:text-slate-500">Create a new customer account</span>
                      </div>
                    </button>

                    <button
                      onClick={() => {
                        onOpenLogin();
                        setDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-3 text-left text-xs font-bold text-slate-700 hover:text-emerald-700 hover:bg-emerald-50/40 transition-colors group"
                    >
                      <UserIcon size={15} className="text-slate-400 group-hover:text-emerald-600 transition-colors" />
                      <div>
                        <span className="block font-black text-[13px]">User Login</span>
                        <span className="block text-[9px] font-medium text-slate-400 group-hover:text-slate-500">Sign in to buy organic products</span>
                      </div>
                    </button>

                    <div className="h-px bg-slate-100 my-1" />

                    <button
                      onClick={() => {
                        onOpenDealerLogin();
                        setDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-3 text-left text-xs font-bold text-slate-700 hover:text-amber-700 hover:bg-amber-50/20 transition-colors group"
                    >
                      <Shield size={14} className="text-slate-400 group-hover:text-amber-600 transition-colors" />
                      <div>
                        <span className="block font-black text-[13px]">Dealer Login</span>
                        <span className="block text-[9px] font-medium text-slate-400 group-hover:text-slate-500">Access your dealer inventory</span>
                      </div>
                    </button>

                    <button
                      onClick={() => {
                        onOpenDealerLogin();
                        setDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-3 text-left text-xs font-bold text-slate-700 hover:text-indigo-700 hover:bg-indigo-50/20 transition-colors group"
                    >
                      <Shield size={14} className="text-slate-400 group-hover:text-indigo-600 transition-colors" />
                      <div>
                        <span className="block font-black text-[13px]">Admin Login</span>
                        <span className="block text-[9px] font-medium text-slate-400 group-hover:text-slate-500">Central HQ command console</span>
                      </div>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </header>
      <ProfileModal isOpen={profileOpen.isOpen} onClose={() => setProfileOpen({ ...profileOpen, isOpen: false })} initialTab={profileOpen.tab} />
    </>
  );
};

export default Header;
