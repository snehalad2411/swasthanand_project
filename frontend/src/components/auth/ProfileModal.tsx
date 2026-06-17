import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

import { ProfileSidebar, type ProfileTab } from '../profile/ProfileSidebar';
import { ProfilePanel } from '../profile/ProfilePanel';
import { AddressesPanel } from '../profile/AddressesPanel';
import { OrdersPanel } from '../profile/OrdersPanel';
import { SettingsPanel } from '../profile/SettingsPanel';

const ORDERS_COUNT = 0; // placeholder until orders API is wired

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'info' | 'addresses' | 'cart' | 'orders';
}

// Map legacy tab names to new names
const TAB_MAP: Record<string, ProfileTab> = {
  info: 'profile', addresses: 'addresses', cart: 'profile', orders: 'orders',
};

const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose, initialTab = 'info' }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<ProfileTab>(TAB_MAP[initialTab] ?? 'profile');

  useEffect(() => {
    if (isOpen && initialTab) setActiveTab(TAB_MAP[initialTab] ?? 'profile');
  }, [isOpen, initialTab]);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  if (!user) return null;

  const handleNavigateAdmin = () => {
    onClose();
    navigate(user.role === 'ADMIN' ? '/admin' : '/dealer');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
      case 'profile':   return <ProfilePanel onTabChange={setActiveTab} ordersCount={ORDERS_COUNT} />;
      case 'addresses': return <AddressesPanel />;
      case 'orders':    return <OrdersPanel />;
      case 'settings':  return <SettingsPanel onClose={onClose} />;
      default:          return <ProfilePanel onTabChange={setActiveTab} ordersCount={ORDERS_COUNT} />;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-white/80 z-[300]"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl z-[301] rounded-[28px] overflow-hidden shadow-2xl shadow-slate-900/20"
            style={{ maxHeight: '88vh' }}
          >
            <div className="flex h-full" style={{ minHeight: '560px', maxHeight: '88vh' }}>
              {/* Left Sidebar */}
              <ProfileSidebar
                active={activeTab}
                onChange={setActiveTab}
                user={user}
                onClose={onClose}
                onNavigateAdmin={handleNavigateAdmin}
                orders={ORDERS_COUNT}
              />

              {/* Right Content */}
              <div className="flex-1 bg-[#FAFAF8] overflow-y-auto custom-scrollbar">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                  >
                    {renderContent()}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ProfileModal;
