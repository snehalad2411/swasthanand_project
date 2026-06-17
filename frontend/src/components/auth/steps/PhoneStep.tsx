import React from 'react';
import { motion } from 'framer-motion';
import { Phone, Loader2, ArrowRight } from 'lucide-react';

interface PhoneStepProps {
  phone: string;
  setPhone: (phone: string) => void;
  mode: 'login' | 'register' | 'dealer';
  setMode: (mode: 'login' | 'register' | 'dealer') => void;
  isLoading: boolean;
  setError: (error: string) => void;
  onContinue: () => void;
}

export const PhoneStep: React.FC<PhoneStepProps> = ({ phone, setPhone, mode, setMode, isLoading, setError, onContinue }) => {
  return (
    <motion.div key="phone" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
      <div className="relative group">
        <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
          <Phone size={18} className="text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
        </div>
        <input 
          type="tel" 
          value={phone} 
          onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
          placeholder="10-digit Mobile Number"
          onKeyDown={e => e.key === 'Enter' && onContinue()}
          className="w-full bg-slate-50 border-2 border-transparent focus:border-emerald-500/20 focus:bg-white p-5 pl-12 rounded-2xl text-lg font-bold transition-all focus:outline-none"
        />
      </div>
      <button 
        onClick={onContinue} 
        disabled={isLoading} 
        className="w-full btn-premium py-4 rounded-[20px] text-base font-bold shadow-lg shadow-emerald-100 disabled:opacity-70 flex items-center justify-center gap-2"
      >
        {isLoading ? <Loader2 size={20} className="animate-spin" /> : mode === 'register' ? 'Register Now' : 'Continue'}
        {!isLoading && <ArrowRight size={18} />}
      </button>
      
      {/* Quick switch hint */}
      <p className="text-center text-xs text-slate-400 font-medium">
        {mode === 'login' ? (
          <>New user? <button onClick={() => { setMode('register'); setError(''); }} className="text-emerald-600 font-black hover:underline">Register an account</button></>
        ) : mode === 'register' ? (
          <>Already registered? <button onClick={() => { setMode('login'); setError(''); }} className="text-emerald-600 font-black hover:underline">Login instead</button></>
        ) : (
          <>Standard User? <button onClick={() => { setMode('login'); setError(''); }} className="text-emerald-600 font-black hover:underline">Return to User Login</button></>
        )}
      </p>
    </motion.div>
  );
};
