import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registrationSchema, type RegistrationFormData } from '../../../lib/validationSchemas';

interface RegistrationStepProps {
  initialData: Partial<RegistrationFormData>;
  states: string[];
  districts: string[];
  villages: string[];
  isLoading: boolean;
  onRegister: (data: RegistrationFormData) => void;
  onGoToLogin: () => void;
  onPincodeChange: (pincode: string) => void;
}

export const RegistrationStep: React.FC<RegistrationStepProps> = ({ 
  initialData, states, districts, villages, isLoading, onRegister, onGoToLogin, onPincodeChange 
}) => {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    setValue
  } = useForm<RegistrationFormData>({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      name: '',
      password: '',
      confirmPassword: '',
      pincode: initialData.pincode || '',
      state: initialData.state || '',
      district: initialData.district || '',
      village: initialData.village || '',
      landMark: '',
    }
  });

  const pincode = watch('pincode');
  const password = watch('password');
  const confirmPassword = watch('confirmPassword');
  const isPasswordMatch = password && confirmPassword && password === confirmPassword;

  // Auto-fetch data when pincode reaches 6 digits
  useEffect(() => {
    if (pincode?.length === 6) {
      onPincodeChange(pincode);
    }
  }, [pincode, onPincodeChange]);

  // Sync external props (like auto-filled state/district) into form
  useEffect(() => {
    if (initialData.state) setValue('state', initialData.state, { shouldValidate: true });
    if (initialData.district) setValue('district', initialData.district, { shouldValidate: true });
    if (initialData.village && villages.includes(initialData.village)) {
      setValue('village', initialData.village, { shouldValidate: true });
    }
  }, [initialData.state, initialData.district, initialData.village, villages, setValue]);

  const onSubmit = (data: RegistrationFormData) => {
    onRegister(data);
  };

  return (
    <motion.div key="register" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
        <div className="space-y-1">
          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Password *</label>
          <input 
            type="password" 
            placeholder="Create a password" 
            {...register('password')}
            className={`w-full bg-slate-50 p-3.5 rounded-xl text-sm font-medium transition-all ${errors.password ? 'border-2 border-red-400 focus:outline-red-500' : 'focus:outline-emerald-500'}`} 
          />
          {errors.password && <p className="text-[10px] font-bold text-red-500 ml-1">{errors.password.message}</p>}
        </div>

        <div className="space-y-1">
          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Confirm Password *</label>
          <div className="relative">
            <input 
              type="password" 
              placeholder="Repeat your password" 
              {...register('confirmPassword')}
              className={`w-full bg-slate-50 p-3.5 rounded-xl text-sm font-medium transition-all ${errors.confirmPassword ? 'border-2 border-red-400 focus:outline-red-500' : isPasswordMatch ? 'ring-2 ring-emerald-500 bg-emerald-50/50 outline-emerald-500' : 'focus:outline-emerald-500'}`} 
            />
            {isPasswordMatch && !errors.confirmPassword && (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-600">
                <ShieldCheck size={20} />
              </motion.div>
            )}
          </div>
          {errors.confirmPassword && <p className="text-[10px] font-bold text-red-500 ml-1">{errors.confirmPassword.message}</p>}
        </div>

        <div className="space-y-1">
          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name *</label>
          <input 
            type="text" 
            placeholder="e.g. John Doe" 
            {...register('name')}
            className={`w-full bg-slate-50 p-3.5 rounded-xl text-sm font-medium ${errors.name ? 'border-2 border-red-400 focus:outline-red-500' : 'focus:outline-emerald-500'}`} 
          />
          {errors.name && <p className="text-[10px] font-bold text-red-500 ml-1">{errors.name.message}</p>}
        </div>

        <div className="space-y-1">
          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">PIN Code *</label>
          <div className="relative group">
            <input 
              type="text" 
              placeholder="6 Digit Code" 
              maxLength={6} 
              {...register('pincode', { onChange: (e) => e.target.value = e.target.value.replace(/\D/g, '') })}
              className={`w-full bg-slate-50 p-3.5 rounded-xl text-sm font-medium border-b-2 ${errors.pincode ? 'border-red-500 focus:outline-red-500' : 'border-emerald-500/20 focus:outline-emerald-500'}`} 
            />
            {isLoading && <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 animate-spin text-emerald-500" size={16} />}
          </div>
          {errors.pincode && <p className="text-[10px] font-bold text-red-500 ml-1">{errors.pincode.message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">State *</label>
            <select {...register('state')} className={`w-full bg-slate-50 p-3.5 rounded-xl text-sm font-medium outline-none ${errors.state ? 'ring-2 ring-red-400' : 'border-0 ring-0'}`}>
              <option value="">State</option>
              {states.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            {errors.state && <p className="text-[10px] font-bold text-red-500 ml-1">{errors.state.message}</p>}
          </div>
          <div className="space-y-1">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">District *</label>
            <select {...register('district')} className={`w-full bg-slate-50 p-3.5 rounded-xl text-sm font-medium outline-none ${errors.district ? 'ring-2 ring-red-400' : 'border-0 ring-0'}`}>
              <option value="">District</option>
              {districts.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            {errors.district && <p className="text-[10px] font-bold text-red-500 ml-1">{errors.district.message}</p>}
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Village/Locality *</label>
          <div className="relative">
            {villages.length > 0 ? (
              <select {...register('village')} className={`w-full ${errors.village ? 'ring-2 ring-red-400 bg-red-50' : 'bg-emerald-50/50 border-2 border-emerald-500/20 outline-emerald-500'} p-3.5 rounded-xl text-sm font-bold`}>
                <option value="">Select Locality</option>
                {villages.map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            ) : (
              <input type="text" placeholder="Enter Village / Area" {...register('village')}
                className={`w-full bg-slate-50 p-3.5 rounded-xl text-sm font-medium ${errors.village ? 'border-2 border-red-400 focus:outline-red-500' : 'focus:outline-emerald-500'}`} />
            )}
          </div>
          {errors.village && <p className="text-[10px] font-bold text-red-500 ml-1">{errors.village.message}</p>}
        </div>

        <div className="space-y-1">
          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Landmark</label>
          <input 
            type="text" 
            placeholder="e.g. Near Main Temple" 
            {...register('landMark')}
            className={`w-full bg-slate-50 p-3.5 rounded-xl text-sm font-medium ${errors.landMark ? 'border-2 border-red-400 focus:outline-red-500' : 'focus:outline-emerald-500'}`} 
          />
        </div>

        <div className="pt-3 flex flex-col gap-3">
          <button type="submit" disabled={isLoading} className="w-full btn-premium py-4 rounded-[20px] text-base font-bold shadow-lg shadow-emerald-100 disabled:opacity-70">
            {isLoading ? <Loader2 className="animate-spin inline mr-2" /> : 'Complete Registration'}
          </button>
          <p className="text-center text-xs font-medium text-slate-400">
            Already have an account? <button type="button" onClick={onGoToLogin} className="text-emerald-600 font-black hover:underline ml-1">Login</button>
          </p>
        </div>
      </form>
    </motion.div>
  );
};
