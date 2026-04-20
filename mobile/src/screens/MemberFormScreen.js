// src/screens/MemberFormScreen.js
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../utils/theme';
import { useFamily } from '../context/FamilyContext';

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
const RELATIONS = ['Bố', 'Mẹ', 'Con', 'Anh', 'Chị', 'Ông', 'Bà', 'Khác'];

export default function MemberFormScreen({ route, navigation }) {
  const { member } = route.params || {};
  const { addMember, updateMember } = useFamily();
  const isEdit = !!member;

  const [form, setForm] = useState({
    fullName: member?.fullName || '',
    dob: member?.dob || '',
    relation: member?.relation || '',
    bloodType: member?.bloodType || '',
    phone: member?.phone || '',
    allergies: member?.allergies || '',
    chronicDiseases: member?.chronicDiseases || '',
    currentMeds: member?.currentMeds || '',
    insuranceNumber: member?.insuranceNumber || '',
    emergencyContactName: member?.emergencyContactName || '',
    emergencyContactPhone: member?.emergencyContactPhone || '',
    notes: member?.notes || '',
  });
  const [loading, setLoading] = useState(false);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const validate = () => {
    if (!form.fullName.trim()) { Alert.alert('Lỗi', 'Vui lòng nhập họ tên'); return false; }
    if (!form.relation) { Alert.alert('Lỗi', 'Vui lòng chọn quan hệ'); return false; }
    return true;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      if (isEdit) { await updateMember(member.id, form); }
      else { await addMember(form); }
      navigation.goBack();
    } catch (_) {
      Alert.alert('Lỗi', 'Không thể lưu thông tin. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        {/* Toolbar */}
        <View style={styles.toolbar}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.toolbarBack}>
            <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.toolbarTitle}>{isEdit ? 'Chỉnh sửa thành viên' : 'Thêm thành viên'}</Text>
          <TouchableOpacity
            onPress={handleSave}
            style={[styles.saveBtn, loading && { opacity: 0.6 }]}
            disabled={loading}
          >
            {loading ? <ActivityIndicator color={COLORS.white} size={16} /> : <Text style={styles.saveBtnText}>Lưu</Text>}
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          {/* Personal info */}
          <Section title="Thông tin cơ bản" icon="person">
            <Field label="Họ và tên *" placeholder="Nguyễn Văn An" value={form.fullName} onChangeText={(v) => set('fullName', v)} />
            <Field label="Ngày sinh" placeholder="DD/MM/YYYY" value={form.dob} onChangeText={(v) => set('dob', v)} keyboardType="numbers-and-punctuation" />
            <Field label="Số điện thoại" placeholder="09xxxxxxxx" value={form.phone} onChangeText={(v) => set('phone', v)} keyboardType="phone-pad" />

            <Text style={styles.fieldLabel}>Quan hệ *</Text>
            <View style={styles.chipRow}>
              {RELATIONS.map((r) => (
                <TouchableOpacity
                  key={r}
                  style={[styles.chip, form.relation === r && styles.chipSelected]}
                  onPress={() => set('relation', r)}
                >
                  <Text style={[styles.chipText, form.relation === r && styles.chipTextSelected]}>{r}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.fieldLabel}>Nhóm máu</Text>
            <View style={styles.chipRow}>
              {BLOOD_TYPES.map((bt) => (
                <TouchableOpacity
                  key={bt}
                  style={[styles.chip, form.bloodType === bt && styles.chipSelected]}
                  onPress={() => set('bloodType', bt)}
                >
                  <Text style={[styles.chipText, form.bloodType === bt && styles.chipTextSelected]}>{bt}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Section>

          {/* Medical info */}
          <Section title="Thông tin y tế" icon="medical">
            <Field
              label="Dị ứng"
              placeholder="Penicillin, Aspirin..."
              value={form.allergies}
              onChangeText={(v) => set('allergies', v)}
              multiline
            />
            <Field
              label="Bệnh mạn tính"
              placeholder="Tăng huyết áp, Đái tháo đường..."
              value={form.chronicDiseases}
              onChangeText={(v) => set('chronicDiseases', v)}
              multiline
            />
            <Field
              label="Thuốc đang dùng"
              placeholder="Amlodipine 5mg (sáng)..."
              value={form.currentMeds}
              onChangeText={(v) => set('currentMeds', v)}
              multiline
            />
            <Field
              label="Số thẻ BHYT"
              placeholder="HS4010xxxxxxxx"
              value={form.insuranceNumber}
              onChangeText={(v) => set('insuranceNumber', v)}
            />
          </Section>

          {/* Emergency contact */}
          <Section title="Liên hệ khẩn cấp" icon="call">
            <Field label="Người liên hệ" placeholder="Nguyễn Thị Bình" value={form.emergencyContactName} onChangeText={(v) => set('emergencyContactName', v)} />
            <Field label="SĐT liên hệ" placeholder="09xxxxxxxx" value={form.emergencyContactPhone} onChangeText={(v) => set('emergencyContactPhone', v)} keyboardType="phone-pad" />
            <Field label="Ghi chú" placeholder="Thông tin thêm..." value={form.notes} onChangeText={(v) => set('notes', v)} multiline />
          </Section>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Section({ title, icon, children }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Ionicons name={icon} size={18} color={COLORS.primary} />
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}

function Field({ label, placeholder, value, onChangeText, keyboardType, multiline }) {
  return (
    <View style={styles.fieldWrapper}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={[styles.input, multiline && styles.inputMulti]}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textMuted}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType || 'default'}
        multiline={multiline}
        numberOfLines={multiline ? 3 : 1}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  toolbar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl, paddingVertical: SPACING.lg,
    backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  toolbarBack: { padding: 4 },
  toolbarTitle: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.textPrimary },
  saveBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm,
  },
  saveBtnText: { color: COLORS.white, fontWeight: '700', fontSize: FONTS.sizes.md },
  scroll: { flex: 1, padding: SPACING.xl },
  section: { marginBottom: SPACING.lg },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.md },
  sectionTitle: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.textPrimary },
  sectionBody: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: SPACING.lg, gap: SPACING.md, ...SHADOWS.sm },
  fieldWrapper: {},
  fieldLabel: { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 6 },
  input: {
    backgroundColor: COLORS.background, borderRadius: RADIUS.md,
    borderWidth: 1.5, borderColor: COLORS.border,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.md,
    fontSize: FONTS.sizes.md, color: COLORS.textPrimary,
  },
  inputMulti: { height: 80, textAlignVertical: 'top' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginTop: 4 },
  chip: {
    borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    backgroundColor: COLORS.background,
  },
  chipSelected: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, fontWeight: '600' },
  chipTextSelected: { color: COLORS.white },
});