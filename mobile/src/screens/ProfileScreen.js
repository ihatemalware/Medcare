// src/screens/ProfileScreen.js
import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView, Switch,
  Alert, TextInput, Modal, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../utils/theme';
import { useAuth, DEMO_MODE } from '../context/AuthContext';
import { cancelAllNotifications } from '../services/notificationService';
import { userAPI } from '../services/api';

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

export default function ProfileScreen({ navigation }) {
  const { user, logout, updateUser } = useAuth();
  const [notifEnabled, setNotifEnabled] = useState(true);
  const [editVisible, setEditVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    dob: user?.dob || '',
    bloodType: user?.bloodType || '',
    email: user?.email || '',
    address: user?.address || '',
    height: user?.height ? String(user.height) : '',
    weight: user?.weight ? String(user.weight) : '',
  });

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleLogout = () => {
    Alert.alert('Đăng xuất', 'Bạn có chắc muốn đăng xuất?', [
      { text: 'Huỷ', style: 'cancel' },
      {
        text: 'Đăng xuất', style: 'destructive', onPress: async () => {
          try { await cancelAllNotifications(); } catch (_) {}
          try { await logout(); } catch (_) {}
        }
      },
    ]);
  };

  const openEdit = () => {
    // Reset form về data hiện tại mỗi lần mở
    setForm({
      fullName: user?.fullName || '',
      dob: user?.dob || '',
      bloodType: user?.bloodType || '',
      email: user?.email || '',
      address: user?.address || '',
      height: user?.height ? String(user.height) : '',
      weight: user?.weight ? String(user.weight) : '',
    });
    setEditVisible(true);
  };

  const handleSave = async () => {
    if (!form.fullName.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập họ tên');
      return;
    }
    setSaving(true);
    try {
      if (!DEMO_MODE) {
        await userAPI.updateProfile(form);
      }
      // Cập nhật local state ngay lập tức (cả demo lẫn real)
      updateUser(form);
      setEditVisible(false);
      Alert.alert('✅ Thành công', 'Đã cập nhật thông tin cá nhân');
    } catch (_) {
      Alert.alert('Lỗi', 'Không thể lưu. Vui lòng thử lại.');
    } finally {
      setSaving(false);
    }
  };

  const toggleNotif = async (val) => {
    setNotifEnabled(val);
    if (!val) {
      try { await cancelAllNotifications(); } catch (_) {}
    }
  };

  const age = (() => {
  if (!user?.dob) return null;
  let dobStr = user.dob;

  // Nếu là ISO datetime (có chữ T) → lấy phần date thôi
  if (dobStr.includes('T')) dobStr = dobStr.slice(0, 10);

  // Nếu là DD-MM-YYYY → convert sang YYYY-MM-DD
  if (/^\d{2}-\d{2}-\d{4}$/.test(dobStr)) {
    const [d, m, y] = dobStr.split('-');
    dobStr = `${y}-${m}-${d}`;
  }

  const diff = Date.now() - new Date(dobStr).getTime();
  if (diff < 0) return null;
  return Math.floor(diff / (365.25 * 24 * 3600 * 1000));
})();

  const bmi = (() => {
    const h = parseFloat(user?.height);
    const w = parseFloat(user?.weight);
    if (!h || !w || h <= 0) return null;
    return (w / ((h / 100) ** 2)).toFixed(1);
  })();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Header */}
        <LinearGradient colors={COLORS.gradientPrimary} style={styles.header}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarLetter}>
              {(user?.fullName || 'U')[0].toUpperCase()}
            </Text>
          </View>
          <Text style={styles.userName}>{user?.fullName || 'Người dùng'}</Text>
          <Text style={styles.userPhone}>{user?.phone || ''}</Text>
          <TouchableOpacity style={styles.editProfileBtn} onPress={openEdit}>
            <Ionicons name="create-outline" size={16} color={COLORS.white} />
            <Text style={styles.editProfileText}>Chỉnh sửa hồ sơ</Text>
          </TouchableOpacity>
        </LinearGradient>

        {/* Health summary */}
        <View style={[styles.healthCard, SHADOWS.lg]}>
          <View style={styles.healthStat}>
            <Text style={[styles.statValue, { color: COLORS.emergency }]}>
              {user?.bloodType || '--'}
            </Text>
            <Text style={styles.statLabel}>Nhóm máu</Text>
          </View>
          <View style={styles.dividerV} />
          <View style={styles.healthStat}>
            <Text style={[styles.statValue, { color: COLORS.primary }]}>
              {age ?? '--'}
            </Text>
            <Text style={styles.statLabel}>Tuổi</Text>
          </View>
          <View style={styles.dividerV} />
          <View style={styles.healthStat}>
            <Text style={[styles.statValue, { color: COLORS.accent }]}>
              {bmi || '--'}
            </Text>
            <Text style={styles.statLabel}>BMI</Text>
          </View>
        </View>

        <View style={{ padding: SPACING.xl }}>

          {/* Tài khoản */}
          <Text style={styles.sectionLabel}>Tài khoản</Text>
          <View style={[styles.menuCard, SHADOWS.sm]}>
            <MenuItem
              icon="person-outline"
              label="Thông tin cá nhân"
              onPress={openEdit}
            />
            <MenuItem
              icon="shield-outline"
              label="Chỉnh sửa thẻ khẩn cấp"
              onPress={() => navigation.navigate('Main', { screen: 'Emergency' })}
              border
            />
          </View>

          {/* Cài đặt */}
          <Text style={styles.sectionLabel}>Cài đặt</Text>
          <View style={[styles.menuCard, SHADOWS.sm]}>
            <View style={[styles.menuItem]}>
              <View style={styles.menuIcon}>
                <Ionicons name="notifications-outline" size={18} color={COLORS.primary} />
              </View>
              <Text style={styles.menuLabel}>Thông báo nhắc nhở</Text>
              <Switch
                value={notifEnabled}
                onValueChange={toggleNotif}
                trackColor={{ false: COLORS.border, true: COLORS.primary + '80' }}
                thumbColor={notifEnabled ? COLORS.primary : COLORS.textMuted}
                ios_backgroundColor={COLORS.border}
              />
            </View>
            <MenuItem
              icon="people-outline"
              label="Quản lý gia đình"
              onPress={() => navigation.navigate('Main', { screen: 'Family' })}
              border
            />
            <MenuItem
              icon="medkit-outline"
              label="Tủ thuốc"
              onPress={() => navigation.navigate('Main', { screen: 'Medicine' })}
              border
            />
          </View>

          {/* Khác */}
          <Text style={styles.sectionLabel}>Khác</Text>
          <View style={[styles.menuCard, SHADOWS.sm]}>
            <MenuItem
              icon="information-circle-outline"
              label="Về ứng dụng"
              onPress={() => Alert.alert('MedFam v1.0.0', 'Ứng dụng quản lý sức khoẻ gia đình\nDevWeb Team 2026')}
            />
          </View>

          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={20} color={COLORS.emergency} />
            <Text style={styles.logoutText}>Đăng xuất</Text>
          </TouchableOpacity>

          <Text style={styles.footer}>MedFam v1.0.0 · DevWeb 2026</Text>
        </View>
      </ScrollView>

      {/* ── Modal chỉnh sửa hồ sơ ─────────────────────────────── */}
      <Modal visible={editVisible} animationType="slide" transparent>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalSheet}>
              <View style={styles.handle} />

              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Thông tin cá nhân</Text>
                <TouchableOpacity onPress={() => setEditVisible(false)}>
                  <Ionicons name="close" size={24} color={COLORS.textSecondary} />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                <Field
                  label="Họ và tên *"
                  value={form.fullName}
                  onChangeText={(v) => set('fullName', v)}
                  placeholder="Nguyễn Văn An"
                />
                <Field
                  label="Ngày sinh (DD-MM-YYYY)"
                  value={form.dob}
                  onChangeText={(v) => set('dob', v)}
                  placeholder="15-01-1990"
                  keyboardType="numbers-and-punctuation"
                />
                <Field
                  label="Email"
                  value={form.email}
                  onChangeText={(v) => set('email', v)}
                  placeholder="example@email.com"
                  keyboardType="email-address"
                />
                <Field
                  label="Địa chỉ"
                  value={form.address}
                  onChangeText={(v) => set('address', v)}
                  placeholder="123 Đường ABC, Quận 1..."
                />
                <View style={{ flexDirection: 'row', gap: SPACING.md, marginBottom: SPACING.md }}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.fieldLabel}>Chiều cao (cm)</Text>
                    <TextInput
                      style={styles.input}
                      value={form.height}
                      onChangeText={(v) => set('height', v.replace(/[^0-9.]/g, ''))}
                      placeholder="170"
                      placeholderTextColor={COLORS.textMuted}
                      keyboardType="numeric"
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.fieldLabel}>Cân nặng (kg)</Text>
                    <TextInput
                      style={styles.input}
                      value={form.weight}
                      onChangeText={(v) => set('weight', v.replace(/[^0-9.]/g, ''))}
                      placeholder="65"
                      placeholderTextColor={COLORS.textMuted}
                      keyboardType="numeric"
                    />
                  </View>
                </View>
                <Text style={styles.fieldLabel}>Nhóm máu</Text>
                <View style={styles.chipRow}>
                  {BLOOD_TYPES.map((bt) => (
                    <TouchableOpacity
                      key={bt}
                      style={[styles.chip, form.bloodType === bt && styles.chipActive]}
                      onPress={() => set('bloodType', bt)}
                    >
                      <Text style={[styles.chipText, form.bloodType === bt && styles.chipTextActive]}>
                        {bt}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <TouchableOpacity
                  style={[styles.saveBtn, saving && { opacity: 0.7 }]}
                  onPress={handleSave}
                  disabled={saving}
                >
                  {saving
                    ? <ActivityIndicator color={COLORS.white} />
                    : <Text style={styles.saveBtnText}>Lưu thay đổi</Text>
                  }
                </TouchableOpacity>

                <View style={{ height: 40 }} />
              </ScrollView>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

function MenuItem({ icon, label, onPress, border }) {
  return (
    <TouchableOpacity
      style={[styles.menuItem, border && styles.menuItemBorder]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.menuIcon}>
        <Ionicons name={icon} size={18} color={COLORS.primary} />
      </View>
      <Text style={styles.menuLabel}>{label}</Text>
      <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
    </TouchableOpacity>
  );
}

function Field({ label, value, onChangeText, placeholder, keyboardType }) {
  return (
    <View style={{ marginBottom: SPACING.md }}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textMuted}
        keyboardType={keyboardType || 'default'}
        autoCapitalize="none"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center', padding: SPACING.xxl,
    paddingBottom: SPACING.xxxl,
    borderBottomLeftRadius: 28, borderBottomRightRadius: 28,
  },
  avatarCircle: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 3, borderColor: 'rgba(255,255,255,0.5)',
    marginBottom: SPACING.md,
  },
  avatarLetter: { fontSize: FONTS.sizes.xxxl, fontWeight: '800', color: COLORS.white },
  userName: { fontSize: FONTS.sizes.xl, fontWeight: '700', color: COLORS.white },
  userPhone: { fontSize: FONTS.sizes.sm, color: 'rgba(255,255,255,0.7)', marginTop: 4 },
  editProfileBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    marginTop: SPACING.lg, backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: RADIUS.full, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm,
  },
  editProfileText: { color: COLORS.white, fontWeight: '600', fontSize: FONTS.sizes.sm },
  healthCard: {
    flexDirection: 'row', backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl, marginHorizontal: SPACING.xl,
    marginTop: -SPACING.xl, padding: SPACING.lg,
  },
  healthStat: { flex: 1, alignItems: 'center', gap: 4 },
  statValue: { fontSize: FONTS.sizes.xl, fontWeight: '800' },
  statLabel: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary },
  dividerV: { width: 1, backgroundColor: COLORS.border, marginVertical: 4 },
  sectionLabel: {
    fontSize: FONTS.sizes.sm, fontWeight: '700',
    color: COLORS.textSecondary, marginBottom: SPACING.sm,
    marginTop: SPACING.lg, paddingLeft: 4,
  },
  menuCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, overflow: 'hidden' },
  menuItem: {
    flexDirection: 'row', alignItems: 'center',
    padding: SPACING.lg, gap: SPACING.md,
  },
  menuItemBorder: { borderTopWidth: 1, borderTopColor: COLORS.divider },
  menuIcon: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: COLORS.primary + '15',
    justifyContent: 'center', alignItems: 'center',
  },
  menuLabel: { flex: 1, fontSize: FONTS.sizes.md, color: COLORS.textPrimary, fontWeight: '500' },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACING.md,
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl,
    padding: SPACING.lg, marginTop: SPACING.xl,
    borderWidth: 1.5, borderColor: COLORS.emergency + '40',
    ...SHADOWS.sm,
  },
  logoutText: { fontSize: FONTS.sizes.lg, color: COLORS.emergency, fontWeight: '700' },
  footer: { textAlign: 'center', fontSize: FONTS.sizes.xs, color: COLORS.textMuted, marginTop: SPACING.lg },
  // Modal
  modalOverlay: {
    flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: SPACING.xl, paddingBottom: 0,
    maxHeight: '90%',
  },
  handle: {
    width: 40, height: 4, borderRadius: 2,
    backgroundColor: COLORS.border, alignSelf: 'center', marginBottom: SPACING.lg,
  },
  modalHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  modalTitle: { fontSize: FONTS.sizes.xl, fontWeight: '800', color: COLORS.textPrimary },
  fieldLabel: {
    fontSize: FONTS.sizes.sm, fontWeight: '700',
    color: COLORS.textSecondary, marginBottom: 6,
  },
  input: {
    backgroundColor: COLORS.background, borderRadius: RADIUS.md,
    borderWidth: 1.5, borderColor: COLORS.border,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.md,
    fontSize: FONTS.sizes.md, color: COLORS.textPrimary,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginBottom: SPACING.xl },
  chip: {
    borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, backgroundColor: COLORS.background,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, fontWeight: '600' },
  chipTextActive: { color: COLORS.white },
  saveBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.md,
    paddingVertical: SPACING.lg, alignItems: 'center', marginTop: SPACING.md,
  },
  saveBtnText: { color: COLORS.white, fontSize: FONTS.sizes.lg, fontWeight: '700' },
});