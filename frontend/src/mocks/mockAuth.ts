// Lightweight in-memory auth + OTP mock for frontend testing
type Role = 'CUSTOMER' | 'DEALER' | 'ADMIN';
type User = { id: string; name: string; phone: string; role: Role; addresses: any[] };

const delay = (ms = 300) => new Promise(res => setTimeout(res, ms));

const users: Record<string, User> = {
  '9999999999': { id: 'demo-1', name: 'Demo User', phone: '9999999999', role: 'CUSTOMER', addresses: [] }
};

const otps: Record<string, string> = {};

const genId = () => Math.random().toString(36).slice(2, 9);

export const checkPhone = async (phone: string): Promise<boolean> => {
  await delay(150);
  return !!users[phone];
};

export const requestOtp = async (phone: string): Promise<{ success: boolean; isRegistered: boolean }> => {
  await delay(250);
  const isRegistered = !!users[phone];
  const otp = '123456';
  otps[phone] = otp;
  // Log OTP for developer testing
  // eslint-disable-next-line no-console
  console.info(`[MOCK AUTH] OTP for ${phone}: ${otp}`);
  return { success: true, isRegistered };
};

export const verifyOtp = async (phone: string, otp: string): Promise<{ success: boolean; isRegistered: boolean; user?: User }> => {
  await delay(200);
  const expected = otps[phone] || '123456';
  if (otp !== expected) return { success: false, isRegistered: false };
  if (users[phone]) return { success: true, isRegistered: true, user: users[phone] };
  return { success: true, isRegistered: false };
};

export const register = async (data: { name: string; phone: string; password?: string; pincode?: string; country?: string; state?: string; district?: string; village?: string; landMark?: string }): Promise<{ success: boolean; user?: User }> => {
  await delay(300);
  if (users[data.phone]) return { success: false };
  const newUser: User = { id: genId(), name: data.name, phone: data.phone, role: 'CUSTOMER', addresses: [] };
  users[data.phone] = newUser;
  return { success: true, user: newUser };
};

export const login = async (phone: string, password?: string): Promise<{ success: boolean; user?: User }> => {
  await delay(200);
  const u = users[phone];
  if (!u) return { success: false };
  return { success: true, user: u };
};

export default {
  checkPhone,
  requestOtp,
  verifyOtp,
  register,
  login,
};
