// src/context/AuthContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import { authAPI } from '../services/api';

// ─────────────────────────────────────────────────────────────────────────────
export const DEMO_MODE = false;

export const DEMO_USER = {
  id: 'demo-001',
  fullName: 'Nguyễn Văn An',
  phone: '0987654321',
  bloodType: 'O+',
  dob: '1985-03-15',
  email: 'an.nguyen@email.com',
};

export const DEMO_OTP = '123456';
// ─────────────────────────────────────────────────────────────────────────────

const AuthContext = createContext(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth phải dùng trong AuthProvider');
  return ctx;
};

// Map user từ BE (snake_case) → FE (camelCase)
const mapUser = (raw, phone) => ({
  id: raw?.id || null,
  fullName: raw?.full_name || raw?.fullName || 'Người dùng',
  phone: raw?.phone || phone || '',
  dob: raw?.date_of_birth || raw?.dob || '',
  bloodType: raw?.blood_type || raw?.bloodType || '',
  email: raw?.email || '',
  avatarUrl: raw?.avatar_url || raw?.avatarUrl || '',
});

const clearAllTokens = async () => {
  await SecureStore.deleteItemAsync('token').catch(() => {});
  await SecureStore.deleteItemAsync('current_user').catch(() => {});
  await SecureStore.deleteItemAsync('demo_user').catch(() => {});
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => { checkAuth(); }, []);

  const checkAuth = async () => {
    try {
      const token = await SecureStore.getItemAsync('token');
      if (!token) { setLoading(false); return; }

      // Có token → dùng cached user (KHÔNG gọi /user/profile vì BE chưa ready)
      const stored = await SecureStore.getItemAsync(DEMO_MODE ? 'demo_user' : 'current_user');
      if (stored) {
        setUser(JSON.parse(stored));
        setIsAuthenticated(true);
      } else {
        // Có token nhưng không có cached user → xoá, về login
        await clearAllTokens();
      }
    } catch (_) {
      await clearAllTokens();
    } finally {
      setLoading(false);
    }
  };

  // ── Login thật qua OTP ──────────────────────────────────────────────────────
  const login = async (phone, otp) => {
    if (DEMO_MODE) {
      await new Promise((r) => setTimeout(r, 600));
      const userData = { ...DEMO_USER, phone };
      await SecureStore.setItemAsync('token', 'DEMO_TOKEN');
      await SecureStore.setItemAsync('demo_user', JSON.stringify(userData));
      setUser(userData);
      setIsAuthenticated(true);
      return userData;
    }

    const res = await authAPI.verifyOTP(phone, otp);
    console.log('VERIFY OTP RESPONSE:', JSON.stringify(res.data));
    const body = res.data;

    console.log("LOGIN RESPONSE:", body);

    const token = body.access_token;

    if (!token) throw new Error('Không nhận được token từ server');

    // Lấy user từ response OTP luôn, không gọi thêm API
    const rawUser = body.user || {};

    const userData = mapUser(rawUser, phone);

    // Lưu token trước
await SecureStore.setItemAsync('token', token);

// Kiểm tra token đã lưu chưa
const savedToken = await SecureStore.getItemAsync('token');

console.log("TOKEN SAVED:", savedToken);

// Nếu chưa lưu được thì báo lỗi
if (!savedToken) {
  throw new Error("Không thể lưu token");
}

// Lưu user cache
await SecureStore.setItemAsync(
  'current_user',
  JSON.stringify(userData)
);

// Chờ chút để SecureStore ổn định
await new Promise(resolve => setTimeout(resolve, 200));

// Cập nhật state
setUser(userData);
setIsAuthenticated(true);

return userData;
  };


  const logout = async () => {
    try { if (!DEMO_MODE) await authAPI.logout(); } catch (_) {}
    await clearAllTokens();
    setUser(null);
    setIsAuthenticated(false);
  };

  const updateUser = (data) => {
    setUser((prev) => ({ ...prev, ...data }));
    SecureStore.getItemAsync('current_user').then((stored) => {
      const current = stored ? JSON.parse(stored) : {};
      SecureStore.setItemAsync('current_user', JSON.stringify({ ...current, ...data }));
    }).catch(() => {});
  };

  return (
    <AuthContext.Provider value={{
      user, loading, isAuthenticated,
      login, logout, updateUser, checkAuth,
      DEMO_MODE,
    }}>
      {children}
    </AuthContext.Provider>
  );
};