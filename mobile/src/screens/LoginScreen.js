// src/screens/LoginScreen.js
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, Alert, ActivityIndicator, ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../utils/theme';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen({ navigation }) {
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendOTP = async () => {
    if (phone.length < 9 || phone.length > 11) {
      Alert.alert('Lỗi', 'Số điện thoại không hợp lệ.');
      return;
    }
    setLoading(true);
    try {
      navigation.navigate('OTP', { phone });
    } catch (e) {
      Alert.alert('Lỗi', 'Có lỗi xảy ra.');
    } finally {
      setLoading(false);
    }
  };


  return (
    <LinearGradient colors={COLORS.gradientDark} style={{ flex: 1 }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          {/* Logo */}
          <View style={styles.header}>
            <View style={styles.logoCircle}>
              <Ionicons name="heart-half" size={44} color={COLORS.white} />
            </View>
            <Text style={styles.appName}>MEDCARE</Text>
            <Text style={styles.tagline}>Sức khỏe gia đình trong tầm tay</Text>
          </View>

          {/* Card */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Đăng nhập</Text>
            <Text style={styles.cardSub}>Nhập số điện thoại để nhận mã OTP</Text>

            <View style={styles.inputWrapper}>
              <View style={styles.prefix}><Text style={styles.prefixText}>🇻🇳 +84</Text></View>
              <TextInput
                style={styles.input}
                placeholder="Số điện thoại"
                placeholderTextColor={COLORS.textMuted}
                keyboardType="phone-pad"
                value={phone}
                onChangeText={(t) => setPhone(t.replace(/\D/g, ''))}
                maxLength={11}
                returnKeyType="done"
                onSubmitEditing={handleSendOTP}
              />
            </View>

            <TouchableOpacity style={[styles.btn, loading  && { opacity: 0.7 }]} onPress={handleSendOTP} disabled={loading}>
              {loading ? <ActivityIndicator color={COLORS.white} /> : (
                <><Text style={styles.btnText}>Gửi mã OTP</Text><Ionicons name="arrow-forward" size={18} color={COLORS.white} /></>
              )}
            </TouchableOpacity>

            <Text style={styles.disclaimer}>
              Bằng việc đăng nhập, bạn đồng ý với{' '}
              <Text style={styles.link}>Điều khoản</Text> và <Text style={styles.link}>Chính sách bảo mật</Text>.
            </Text>
          </View>

          <View style={styles.features}>
            {[
              { icon: 'shield-checkmark', label: 'Thẻ khẩn cấp' },
              { icon: 'people', label: 'Quản lý gia đình' },
              { icon: 'alarm', label: 'Nhắc thuốc' },
              { icon: 'medkit', label: 'Tủ thuốc' },
            ].map((f) => (
              <View key={f.label} style={styles.feat}>
                <Ionicons name={f.icon} size={22} color={COLORS.accentLight} />
                <Text style={styles.featText}>{f.label}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, paddingHorizontal: SPACING.xl, paddingTop: 80, paddingBottom: 40, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: SPACING.xxxl },
  logoCircle: { width: 88, height: 88, borderRadius: 44, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center', marginBottom: SPACING.lg, borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)' },
  appName: { fontSize: FONTS.sizes.display, fontWeight: '800', color: COLORS.white, letterSpacing: 1 },
  tagline: { fontSize: FONTS.sizes.md, color: 'rgba(255,255,255,0.65)', marginTop: 4 },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.xxl, padding: SPACING.xxl, ...SHADOWS.lg },
  cardTitle: { fontSize: FONTS.sizes.xxl, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 4 },
  cardSub: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginBottom: SPACING.xl },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.background, borderRadius: RADIUS.md, borderWidth: 1.5, borderColor: COLORS.border, marginBottom: SPACING.lg, overflow: 'hidden' },
  prefix: { paddingHorizontal: SPACING.md, paddingVertical: SPACING.lg, borderRightWidth: 1, borderRightColor: COLORS.border, backgroundColor: COLORS.divider },
  prefixText: { fontSize: FONTS.sizes.md, color: COLORS.textPrimary },
  input: { flex: 1, paddingHorizontal: SPACING.md, paddingVertical: SPACING.lg, fontSize: FONTS.sizes.lg, color: COLORS.textPrimary },
  btn: { flexDirection: 'row', backgroundColor: COLORS.primary, borderRadius: RADIUS.md, paddingVertical: SPACING.lg, justifyContent: 'center', alignItems: 'center', gap: 8 },
  btnText: { color: COLORS.white, fontSize: FONTS.sizes.lg, fontWeight: '700' },
  disclaimer: { fontSize: FONTS.sizes.xs, color: COLORS.textMuted, textAlign: 'center', marginTop: SPACING.lg, lineHeight: 18 },
  link: { color: COLORS.primary, fontWeight: '600' },
  features: { flexDirection: 'row', justifyContent: 'space-around', marginTop: SPACING.xxl, flexWrap: 'wrap', gap: SPACING.md },
  feat: { alignItems: 'center', gap: 6 },
  featText: { fontSize: FONTS.sizes.xs, color: 'rgba(255,255,255,0.75)', textAlign: 'center' },
});