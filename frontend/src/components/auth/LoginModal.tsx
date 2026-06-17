import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { API_BASE_URL } from '../../config/api';
import { X, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';

// Step Components
import { PhoneStep } from './steps/PhoneStep';
import { OtpStep } from './steps/OtpStep';
import { PasswordStep } from './steps/PasswordStep';
import { RegistrationStep } from './steps/RegistrationStep';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'register' | 'dealer';
}

const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose, initialMode = 'login' }) => {
  const { checkPhone, sendOtp, verifyOtp, register, login } = useAuth();

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  
  // step: 1=Phone entry, 2=OTP verify, 3=Registration form, 4=Password login
  const [step, setStep] = useState(1);
  const [mode, setMode] = useState<'login' | 'register' | 'dealer'>(initialMode);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [timer, setTimer] = useState(30);
  const [registrationData, setRegistrationData] = useState({
    name: '',
    phone: '',
    pincode: '',
    country: 'India',
    state: '',
    district: '',
    village: '',
    landMark: '',
    password: '',
    confirmPassword: ''
  });
  const [states, setStates] = useState<string[]>([]);
  const [districts, setDistricts] = useState<string[]>([]);
  const [villages, setVillages] = useState<string[]>([]);

  useEffect(() => {
    let interval: any;
    if (step === 2 && timer > 0) {
      interval = setInterval(() => setTimer((t) => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [step, timer]);

  useEffect(() => {
    if (isOpen) {
      setPhone('');
      setOtp(['', '', '', '', '', '']);
      setStep(1);
      setMode(initialMode);
      setIsLoading(false);
      setError('');
      setTimer(30);
      setPassword('');
      setRegistrationData({ name: '', phone: '', pincode: '', country: 'India', state: '', district: '', village: '', landMark: '', password: '', confirmPassword: '' });
    }
  }, [isOpen, initialMode]);

  // Fetch states on step 3
  useEffect(() => {
    if (step === 3) {
      fetch(`${API_BASE_URL}/api/locations/states`)
        .then(res => res.json())
        .then(data => setStates(data))
        .catch(err => console.error('Error fetching states:', err));
    }
  }, [step]);

  // Fetch districts when state changes
  useEffect(() => {
    if (registrationData.state) {
      fetch(`${API_BASE_URL}/api/locations/districts/${registrationData.state}`)
        .then(res => res.json())
        .then(data => setDistricts(data))
        .catch(err => console.error('Error fetching districts:', err));
    } else {
      setDistricts([]);
    }
  }, [registrationData.state]);

  // PIN code lookup
  useEffect(() => {
    if (registrationData.pincode.length === 6) {
      setIsLoading(true);
      fetch(`https://api.postalpincode.in/pincode/${registrationData.pincode}`)
        .then(res => res.json())
        .then(data => {
          setIsLoading(false);
          if (data[0].Status === 'Success') {
            const postOffices = data[0].PostOffice;
            const first = postOffices[0];
            setRegistrationData(prev => ({
              ...prev,
              state: first.State,
              district: first.District
            }));
            setVillages(postOffices.map((po: any) => po.Name));
          }
        })
        .catch(() => setIsLoading(false));
    }
  }, [registrationData.pincode]);

  const handleActionFirstStep = async () => {
    if (phone.length < 10) {
      setError('Please enter a valid 10-digit mobile number');
      return;
    }
    
    // If user tries to register (new phone), skip checkPhone and go straight to OTP
    if (mode === 'register') {
      setIsLoading(true);
      setError('');
      try {
        const registered = await checkPhone(phone);
        if (registered) {
          setError('This phone number is already registered. Please login instead.');
          setMode('login');
          setIsLoading(false);
          return;
        }
        const result = await sendOtp(phone);
        if (result.success) {
          setStep(2);
        } else {
          setError(result.error || 'Failed to send OTP. Please try again.');
        }
      } catch (err: any) {
        setError(err.message || 'Connection failed.');
      } finally {
        setIsLoading(false);
      }
      return;
    }

    // Otherwise standard login flow (User or Dealer)
    setIsLoading(true);
    setError('');
    try {
      const registered = await checkPhone(phone);
      if (registered) {
        setStep(4); // Go to password login
      } else {
        setError('This phone number is not registered. Please switch to the Register tab above to sign up.');
      }
    } catch (err: any) {
      console.error('Login Step 1 Error:', err);
      setError(err.message || 'Connection failed. Ensure backend is running.');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordLogin = async () => {
    if (!password) {
      setError('Please enter your password');
      return;
    }
    setIsLoading(true);
    setError('');
    const success = await login(phone, password);
    setIsLoading(false);
    if (success) {
      onClose();
    } else {
      setError('Invalid password. Please try again.');
    }
  };

  const handleSendOtp = async () => {
    if (timer > 0) return;
    setIsLoading(true);
    setError('');
    try {
      const { success } = await sendOtp(phone);
      if (success) {
        setTimer(30);
      } else {
        setError('Failed to send OTP. Please try again.');
      }
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    const fullOtp = otp.join('');
    if (fullOtp.length < 6) {
      setError('Please enter the complete 6-digit OTP');
      return;
    }
    setIsLoading(true);
    setError('');
    const { success, isRegistered: isUserRegistered } = await verifyOtp(phone, fullOtp);
    setIsLoading(false);
    if (success) {
      if (isUserRegistered) {
        onClose();
      } else {
        setRegistrationData(prev => ({ ...prev, phone }));
        setStep(3);
      }
    } else {
      setError('Invalid OTP. Please use 123456 for demo.');
    }
  };

  const handleCompleteRegistration = async (finalData: any) => {
    setIsLoading(true);
    setError('');
    
    const success = await register(finalData);
    setIsLoading(false);
    
    if (success) {
      toast.success('Registration successful!');
      onClose();
    } else {
      setError('Registration failed. Please try again.');
    }
  };

  const handleRegistrationChange = (field: keyof typeof registrationData, value: string) => {
    setRegistrationData(prev => ({ ...prev, [field]: value }));
  };
  // ── Handlers previously here are now passed down or managed above ──

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[200]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-white rounded-[40px] shadow-2xl z-[201] flex flex-col max-h-[90vh]"
          >
            <div className="p-8 md:p-10 overflow-y-auto custom-scrollbar">
              <div className="flex justify-between items-start mb-6">
                <div className="w-14 h-14 flex items-center justify-center p-1 rounded-2xl bg-emerald-50">
                  <img src="/logo.png" alt="Logo" className="w-full h-full object-contain" />
                </div>
                <button onClick={onClose} className="p-2.5 bg-slate-100 hover:bg-red-50 hover:text-red-600 rounded-full transition-all border-2 border-slate-200 hover:border-red-100 shadow-sm active:scale-95" title="Close">
                  <X size={20} strokeWidth={3} />
                </button>
              </div>

              {/* ── Tabs Switcher (Only on step 1) ── */}
              {step === 1 && (
                <div className="flex mb-6 bg-slate-100 rounded-2xl p-1 gap-1">
                  <button
                    onClick={() => { setMode('login'); setError(''); }}
                    className={`flex-1 py-2 rounded-xl text-xs font-black transition-all ${
                      mode === 'login' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    User Login
                  </button>
                  <button
                    onClick={() => { setMode('register'); setError(''); }}
                    className={`flex-1 py-2 rounded-xl text-xs font-black transition-all ${
                      mode === 'register' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    Register
                  </button>
                  <button
                    onClick={() => { setMode('dealer'); setError(''); }}
                    className={`flex-1 py-2 rounded-xl text-xs font-black transition-all ${
                      mode === 'dealer' ? 'bg-white text-amber-700 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    Dealer & Admin
                  </button>
                </div>
              )}

              <div className="mb-6">
                <h2 className="text-3xl font-black text-slate-900 tracking-tight leading-tight mb-2">
                  {step === 1 && mode === 'login' && 'User Sign In'}
                  {step === 1 && mode === 'register' && 'New Registration'}
                  {step === 1 && mode === 'dealer' && 'Dealer / Admin Access'}
                  {step === 2 && 'Verify Code'}
                  {step === 3 && 'Create Profile'}
                  {step === 4 && 'Enter Password'}
                </h2>
                <p className="text-slate-500 font-medium text-sm leading-relaxed">
                  {step === 1 && mode === 'login' && 'Log in using your registered mobile number.'}
                  {step === 1 && mode === 'register' && 'Register your mobile number to get started with Swasthanand.'}
                  {step === 1 && mode === 'dealer' && 'Authorized personnel only. Please input credentials.'}
                  {step === 2 && `We sent a code to +91 ${phone}.`}
                  {step === 3 && 'Complete the form below to register.'}
                  {step === 4 && 'Enter the password associated with this number.'}
                </p>
              </div>

              {error && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                  className="p-3.5 bg-red-50 text-red-600 rounded-2xl font-bold text-xs mb-5 border border-red-100 flex items-center gap-2"
                >
                  <ShieldAlert size={16} className="text-red-400 shrink-0" />
                  <span>{error}</span>
                </motion.div>
              )}

              <AnimatePresence mode="wait">
                {step === 1 && (
                  <PhoneStep 
                    phone={phone} 
                    setPhone={setPhone} 
                    mode={mode} 
                    setMode={setMode} 
                    isLoading={isLoading} 
                    setError={setError} 
                    onContinue={handleActionFirstStep} 
                  />
                )}

                {step === 2 && (
                  <OtpStep 
                    otp={otp} 
                    setOtp={setOtp} 
                    isLoading={isLoading} 
                    timer={timer} 
                    onVerify={handleVerifyOtp} 
                    onResend={handleSendOtp} 
                  />
                )}

                {step === 3 && (
                  <RegistrationStep 
                    initialData={registrationData} 
                    states={states} 
                    districts={districts} 
                    villages={villages} 
                    isLoading={isLoading} 
                    onRegister={(data) => handleCompleteRegistration({...data, phone, role: mode === 'dealer' ? 'DEALER' : 'CUSTOMER', addresses: [{ label: 'Home', pincode: data.pincode, state: data.state, district: data.district, village: data.village, landMark: data.landMark || '', isDefault: true }]})}
                    onGoToLogin={() => setStep(1)} 
                    onPincodeChange={(pincode) => handleRegistrationChange('pincode', pincode)}
                  />
                )}

                {step === 4 && (
                  <PasswordStep 
                    password={password} 
                    setPassword={setPassword} 
                    isLoading={isLoading} 
                    onLogin={handlePasswordLogin} 
                    onChangeMobile={() => setStep(1)} 
                  />
                )}
              </AnimatePresence>
            </div>
            <div className="bg-emerald-500 py-3 text-center rounded-b-[40px]">
              <p className="text-white/80 text-[9px] uppercase font-black tracking-[0.3em]">Authenticity Verified by Swasthanand</p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default LoginModal;
