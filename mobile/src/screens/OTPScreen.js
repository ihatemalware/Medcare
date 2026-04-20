// src/screens/OTPScreen.js
import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../utils/theme';
import { useAuth, DEMO_MODE, DEMO_OTP } from '../context/AuthContext';
import { authAPI } from '../services/api';
import { registerForPushNotifications } from '../services/notificationService';
import apiClient from '../services/api';

const OTP_LENGTH = 6;

export default function OTPScreen({ route, navigation }) {
  const { phone } = route.params;
  const { login } = useAuth();

  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(''));
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const inputs = useRef([]);

  // Đếm ngược
  useEffect(() => {
    if (DEMO_MODE) setOtp(DEMO_OTP.split(''));
    const timer = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) { clearInterval(timer); setCanResend(true); return 0; }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleChange = (val, idx) => {
    const newOtp = [...otp];
    newOtp[idx] = val;
    setOtp(newOtp);
    if (val && idx < OTP_LENGTH - 1) inputs.current[idx + 1]?.focus();
    if (!val && idx > 0) inputs.current[idx - 1]?.focus();
  };

  const handlePaste = (text) => {
    const digits = text.replace(/\D/g, '').slice(0, OTP_LENGTH).split('');
    const newOtp = [...Array(OTP_LENGTH).fill('')];
    digits.forEach((d, i) => (newOtp[i] = d));
    setOtp(newOtp);
    inputs.current[Math.min(digits.length, OTP_LENGTH - 1)]?.focus();
  };

  const handleVerify = async () => {
  const code = otp.join('');

  if (code.length < OTP_LENGTH) {
    Alert.alert('Lỗi', 'Vui lòng nhập đủ mã OTP');
    return;
  }

  if (DEMO_MODE) {
    setLoading(true);
    await login(phone, code);
    setLoading(false);
    return;
  }

  setLoading(true);
try {
  await login(phone, code);
} catch (error) {
  console.log("OTP ERROR:", error.response?.data);
  const msg = error.response?.data?.message || 'Mã OTP không đúng hoặc đã hết hạn.';
  Alert.alert('Xác thực thất bại', msg);
  setOtp(Array(OTP_LENGTH).fill(''));
  inputs.current[0]?.focus();
  setLoading(false);
  return;
}
setLoading(false);

// Push notification — bọc riêng, không ảnh hưởng login
try {
  const pushToken = await registerForPushNotifications();
  if (pushToken) {
    await apiClient.post('/user/push-token', { token: pushToken });
  }
} catch (_) {}
};

  const handleResend = async () => {
    if (!canResend) return;
    setLoading(true);
    try {
      if (!DEMO_MODE) await authAPI.sendOTP(phone);
      setOtp(Array(OTP_LENGTH).fill(''));
      setCountdown(60);
      setCanResend(false);
      inputs.current[0]?.focus();
      // Khởi lại đếm ngược
      const timer = setInterval(() => {
        setCountdown((c) => {
          if (c <= 1) { clearInterval(timer); setCanResend(true); return 0; }
          return c - 1;
        });
      }, 1000);
    } catch (e) {
      Alert.alert('Lỗi', 'Không thể gửi lại OTP.');
    } finally {
      setLoading(false);
    }
  };

  const maskedPhone = phone.replace(/(\d{3})\d{4}(\d+)/, '$1****$2');

  return (
    <LinearGradient colors={COLORS.gradientDark} style={{ flex: 1 }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <View style={styles.container}>
          <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={COLORS.white} />
          </TouchableOpacity>

          <View style={styles.header}>
            <View style={styles.iconCircle}>
              <Ionicons name="phone-portrait" size={32} color={COLORS.white} />
            </View>
            <Text style={styles.title}>Xác thực OTP</Text>
            <Text style={styles.subtitle}>
              {DEMO_MODE
                ? 'Demo mode · Mã OTP đã được điền sẵn'
                : `Mã OTP đã được gửi đến\n`}
              {!DEMO_MODE && (
                <Text style={{ fontWeight: '700', color: COLORS.white }}>{maskedPhone}</Text>
              )}
            </Text>
          </View>

          <View style={styles.card}>
            <View style={styles.otpRow}>
              {otp.map((digit, idx) => (
                <TextInput
                  key={idx}
                  ref={(r) => (inputs.current[idx] = r)}
                  style={[styles.otpBox, digit ? styles.otpBoxFilled : null]}
                  value={digit}
                  onChangeText={(v) => {
                    if (v.length > 1) { handlePaste(v); return; }
                    handleChange(v, idx);
                  }}
                  keyboardType="number-pad"
                  maxLength={OTP_LENGTH}
                  textAlign="center"
                  selectTextOnFocus
                  autoFocus={idx === 0}
                />
              ))}
            </View>

            <TouchableOpacity
              style={[styles.btn, loading && { opacity: 0.7 }]}
              onPress={handleVerify}
              disabled={loading}
            >
              {loading
                ? <ActivityIndicator color={COLORS.white} />
                : <Text style={styles.btnText}>Xác nhận</Text>
              }
            </TouchableOpacity>

            <TouchableOpacity onPress={handleResend} disabled={!canResend || loading}>
              <Text style={[styles.resend, !canResend && { opacity: 0.5 }]}>
                {canResend
                  ? 'Gửi lại mã OTP'
                  : `Gửi lại sau ${countdown}s`}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: SPACING.xl },
  back: {
    width: 44, height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Platform.OS === 'ios' ? 40 : 16,
  },
  header: { alignItems: 'center', marginVertical: SPACING.xxxl },
  iconCircle: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center', alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  title: { fontSize: FONTS.sizes.xxl, fontWeight: '800', color: COLORS.white },
  subtitle: {
    fontSize: FONTS.sizes.md, color: 'rgba(255,255,255,0.7)',
    textAlign: 'center', marginTop: 8, lineHeight: 22,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xxl,
    padding: SPACING.xxl,
    ...SHADOWS.lg,
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.xl,
  },
  otpBox: {
    width: 46, height: 56,
    borderWidth: 2, borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    fontSize: FONTS.sizes.xxl,
    fontWeight: '700',
    color: COLORS.textPrimary,
    backgroundColor: COLORS.background,
  },
  otpBoxFilled: {
    borderColor: COLORS.primary,
    backgroundColor: '#EBF3FC',
  },
  btn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  btnText: { color: COLORS.white, fontSize: FONTS.sizes.lg, fontWeight: '700' },
  resend: {
    textAlign: 'center',
    color: COLORS.primary,
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    paddingVertical: SPACING.sm,
  },
});
