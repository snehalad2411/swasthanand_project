import React from 'react';
import { motion } from 'framer-motion';
import { KeyRound, Loader2, ArrowRight } from 'lucide-react';

interface PasswordStepProps {
  password: string;
  setPassword: (password: string) => void;
  isLoading: boolean;
  onLogin: () => void;
  onChangeMobile: () => void;
}

export const PasswordStep: React.FC<PasswordStepProps> = ({ password, setPassword, isLoading, onLogin, onChangeMobile }) => {
  return (
    <motion.div key="password-login" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
      <div className="space-y-1">
        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Password</label>
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
            <KeyRound size={18} className="text-slate-400" />
          </div>
          <input 
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            className="w-full bg-slate-50 border-2 border-transparent focus:border-emerald-500/20 focus:bg-white p-5 pl-12 rounded-2xl text-lg font-bold transition-all focus:outline-none"
            onKeyDown={e => e.key === 'Enter' && onLogin()}
          />
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <button 
          onClick={onLogin} 
          disabled={isLoading} 
          className="w-full btn-premium py-4 rounded-[20px] text-base font-bold shadow-lg shadow-emerald-100 disabled:opacity-70 flex items-center justify-center gap-2"
        >
          {isLoading ? <Loader2 size={20} className="animate-spin" /> : 'Sign In'}
          {!isLoading && <ArrowRight size={18} />}
        </button>
        <button 
          onClick={onChangeMobile} 
          className="text-slate-400 font-bold hover:text-emerald-600 transition-colors text-xs"
        >
          Change Mobile Number
        </button>
      </div>
    </motion.div>
  );
};
