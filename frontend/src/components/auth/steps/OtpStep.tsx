import React from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

interface OtpStepProps {
  otp: string[];
  setOtp: (otp: string[]) => void;
  isLoading: boolean;
  timer: number;
  onVerify: () => void;
  onResend: () => void;
}

export const OtpStep: React.FC<OtpStepProps> = ({ otp, setOtp, isLoading, timer, onVerify, onResend }) => {
  const handleOtpChange = (index: number, value: string) => {
    if (isNaN(Number(value))) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      prevInput?.focus();
    }
  };

  return (
    <motion.div key="otp" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
      <div className="flex justify-between gap-1.5">
        {otp.map((digit, index) => (
          <input 
            key={index} 
            id={`otp-${index}`} 
            type="text" 
            maxLength={1} 
            value={digit}
            onChange={(e) => handleOtpChange(index, e.target.value)} 
            onKeyDown={(e) => handleKeyDown(index, e)}
            className="w-12 h-14 bg-slate-50 border-2 border-transparent focus:border-emerald-500/20 focus:bg-white text-center text-2xl font-black rounded-xl transition-all focus:outline-none"
          />
        ))}
      </div>
      <div className="flex flex-col gap-3">
        <button 
          onClick={onVerify} 
          disabled={isLoading} 
          className="w-full btn-premium py-4 rounded-[20px] text-base font-bold shadow-lg shadow-emerald-100 disabled:opacity-70 flex items-center justify-center gap-2"
        >
          {isLoading ? <Loader2 size={20} className="animate-spin" /> : 'Confirm Identity'}
        </button>
        <div className="text-center">
          <button
            onClick={onResend}
            disabled={timer > 0 || isLoading}
            className="text-emerald-600 font-bold hover:underline disabled:text-slate-400 text-xs"
          >
            {timer > 0 ? `Resend OTP in ${timer}s` : 'Resend OTP'}
          </button>
        </div>
      </div>
    </motion.div>
  );
};
