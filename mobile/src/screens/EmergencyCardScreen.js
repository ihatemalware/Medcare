// src/screens/EmergencyCardScreen.js
import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, Modal, TextInput,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import QRCode from 'react-native-qrcode-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../utils/theme';
import { userAPI } from '../services/api';
import { useAuth, DEMO_MODE } from '../context/AuthContext';

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

const MOCK_EMERGENCY = {
  fullName: 'Nguyễn Văn An',
  dob: '15/03/1985',
  bloodType: 'O+',
  allergies: 'Penicillin, Aspirin',
  chronicDiseases: 'Tăng huyết áp, Đái tháo đường type 2',
  currentMeds: 'Amlodipine 5mg (sáng), Metformin 500mg (trưa, tối)',
  emergencyContact1Name: 'Nguyễn Thị Bình (Vợ)',
  emergencyContact1Phone: '0901234567',
  emergencyContact2Name: 'Nguyễn Văn Bảo (Con)',
  emergencyContact2Phone: '0912345678',
  insuranceNumber: 'HS4010123456789',
  notes: 'Dị ứng nặng với Penicillin - có thể sốc phản vệ',
};

export default function EmergencyCardScreen() {
  const { user } = useAuth();
  const [card, setCard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qrVisible, setQrVisible] = useState(false);
  const [editVisible, setEditVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({});

  useFocusEffect(useCallback(() => { loadCard(); }, []));

  const loadCard = async () => {
  setLoading(true);
  try {
    const res = await userAPI.getEmergencyCard();
    const d = res.data?.data || res.data;

    console.log("EMERGENCY DATA:", d);

    setCard({
      fullName: d.full_name || '',
      dob: d.dob ? d.dob.slice(0,10).split('-').reverse().join('/') : '',
      bloodType: d.blood_type || '',
      allergies: Array.isArray(d.allergies) ? d.allergies.join(', ') : '',
      chronicDiseases: Array.isArray(d.medical_history)
        ? d.medical_history.join(', ')
        : '',
      currentMeds: Array.isArray(d.current_medicines)
        ? d.current_medicines.join(', ')
        : '',
      insuranceNumber: d.insurance_number || '',
      notes: d.notes || '',

      emergencyContact1Name: d.emergency_contacts?.[0]?.name || '',
      emergencyContact1Phone: d.emergency_contacts?.[0]?.phone || '',

      emergencyContact2Name: d.emergency_contacts?.[1]?.name || '',
      emergencyContact2Phone: d.emergency_contacts?.[1]?.phone || '',
    });

  } catch (err) {
    console.log("LOAD CARD ERROR:", err?.response?.data || err.message);
    setCard(MOCK_EMERGENCY);
  } finally {
    setLoading(false);
  }
};

  const openEdit = () => {
    setForm({ ...card });
    setEditVisible(true);
  };

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSave = async () => {
  if (!form.fullName?.trim()) {
    Alert.alert('Lỗi', 'Vui lòng nhập họ tên');
    return;
  }

  setSaving(true);

  try {
    const payload = {
  full_name: form.fullName || '',
  dob: form.dob
  ? (() => {
      const [dd, mm, yyyy] = form.dob.split('/');
      return `${yyyy}-${mm}-${dd}T00:00:00.000Z`;
    })()
  : null,

  blood_type: form.bloodType || '',

  allergies: form.allergies
    ? form.allergies.split(',').map(i => i.trim()).filter(Boolean)
    : [],

  medical_history: form.chronicDiseases
    ? form.chronicDiseases.split(',').map(i => i.trim()).filter(Boolean)
    : [],

  current_medicines: form.currentMeds
    ? form.currentMeds.split(',').map(i => i.trim()).filter(Boolean)
    : [],

  insurance_number: form.insuranceNumber || '',
  notes: form.notes || '',

  emergency_contacts: [
    form.emergencyContact1Name
      ? {
          name: form.emergencyContact1Name,
          phone: form.emergencyContact1Phone || '',
          relation: ''
        }
      : null,

    form.emergencyContact2Name
      ? {
          name: form.emergencyContact2Name,
          phone: form.emergencyContact2Phone || '',
          relation: ''
        }
      : null,
  ].filter(Boolean),
};
    console.log("SAVE DOB =", payload.dob);
    const res = await userAPI.updateEmergencyCard(payload);

    loadCard();

    setEditVisible(false);
    Alert.alert('✅ Đã lưu');
  } catch (e) {
    Alert.alert('Lỗi', 'Không thể lưu');
  } finally {
    setSaving(false);
  }
};

  const qrData = JSON.stringify({
    type: 'MEDFAM_EMERGENCY',
    version: '1.0',
    data: card,
    timestamp: new Date().toISOString(),
  });

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Header */}
        <LinearGradient colors={COLORS.gradientEmergency} style={styles.header}>
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.headerBadge}>🆘 THẺ KHẨN CẤP Y TẾ</Text>
              <Text style={styles.headerName}>{card?.fullName || user?.fullName}</Text>
              <Text style={styles.headerDob}>Ngày sinh: {card?.dob}</Text>
            </View>
            <View style={styles.bloodBadge}>
              <Text style={styles.bloodText}>{card?.bloodType || '?'}</Text>
              <Text style={styles.bloodLabel}>Nhóm máu</Text>
            </View>
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.qrBtn} onPress={() => setQrVisible(true)}>
              <Ionicons name="qr-code" size={18} color={COLORS.white} />
              <Text style={styles.qrBtnText}>Hiện QR</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.editBtn} onPress={openEdit}>
              <Ionicons name="create" size={18} color={COLORS.emergency} />
              <Text style={styles.editBtnText}>Chỉnh sửa</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        <View style={styles.content}>
          {card?.allergies && (
            <View style={styles.alertBanner}>
              <Ionicons name="warning" size={20} color={COLORS.emergencyDark} />
              <View style={{ flex: 1 }}>
                <Text style={styles.alertTitle}>DỊ ỨNG</Text>
                <Text style={styles.alertValue}>{card.allergies}</Text>
              </View>
            </View>
          )}

          <InfoSection title="Bệnh mạn tính" icon="fitness" value={card?.chronicDiseases} color={COLORS.warning} />
          <InfoSection title="Thuốc đang dùng" icon="medical" value={card?.currentMeds} color={COLORS.primary} />
          <InfoSection title="Bảo hiểm y tế" icon="card" value={card?.insuranceNumber} color={COLORS.accent} />
          {card?.notes && <InfoSection title="Ghi chú khẩn" icon="alert-circle" value={card.notes} color={COLORS.emergency} />}

          <Text style={styles.sectionTitle}>Liên hệ khẩn cấp</Text>
          {card?.emergencyContact1Name && (
            <ContactCard name={card.emergencyContact1Name} phone={card.emergencyContact1Phone} />
          )}
          {card?.emergencyContact2Name && (
            <ContactCard name={card.emergencyContact2Name} phone={card.emergencyContact2Phone} />
          )}

          <View style={styles.qrHint}>
            <Ionicons name="information-circle" size={20} color={COLORS.primary} />
            <Text style={styles.qrHintText}>
              Nhân viên cấp cứu có thể quét mã QR để xem thông tin ngay cả khi điện thoại bị khoá.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* ── QR Modal ──────────────────────────────────────────── */}
      <Modal visible={qrVisible} transparent animationType="fade">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setQrVisible(false)}>
          <View style={styles.qrBox} onStartShouldSetResponder={() => true}>
            <Text style={styles.qrTitle}>Mã QR Khẩn Cấp</Text>
            <Text style={styles.qrSub}>{card?.fullName}</Text>
            <View style={styles.qrContainer}>
              <QRCode value={qrData} size={220} color={COLORS.primaryDark} backgroundColor={COLORS.white} />
            </View>
            <Text style={styles.qrHintSmall}>Cho nhân viên y tế quét mã này</Text>
            <TouchableOpacity style={styles.closeBtn} onPress={() => setQrVisible(false)}>
              <Text style={styles.closeBtnText}>Đóng</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* ── Edit Modal ─────────────────────────────────────────── */}
      <Modal visible={editVisible} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <View style={styles.editOverlay}>
            <View style={styles.editSheet}>
              <View style={styles.handle} />
              <View style={styles.editHeader}>
                <Text style={styles.editTitle}>Chỉnh sửa thẻ khẩn cấp</Text>
                <TouchableOpacity onPress={() => setEditVisible(false)}>
                  <Ionicons name="close" size={24} color={COLORS.textSecondary} />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                <Field label="Họ và tên *" value={form.fullName} onChange={(v) => set('fullName', v)} placeholder="Nguyễn Văn An" />
                <Field label="Ngày sinh" value={form.dob} onChange={(v) => set('dob', v)} placeholder="15/03/1985" />

                <Text style={styles.fieldLabel}>Nhóm máu</Text>
                <View style={styles.chipRow}>
                  {BLOOD_TYPES.map((bt) => (
                    <TouchableOpacity
                      key={bt}
                      style={[styles.chip, form.bloodType === bt && styles.chipActive]}
                      onPress={() => set('bloodType', bt)}
                    >
                      <Text style={[styles.chipText, form.bloodType === bt && styles.chipTextActive]}>{bt}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Field label="Dị ứng" value={form.allergies} onChange={(v) => set('allergies', v)} placeholder="Penicillin, Aspirin..." multiline />
                <Field label="Bệnh mạn tính" value={form.chronicDiseases} onChange={(v) => set('chronicDiseases', v)} placeholder="Tăng huyết áp..." multiline />
                <Field label="Thuốc đang dùng" value={form.currentMeds} onChange={(v) => set('currentMeds', v)} placeholder="Amlodipine 5mg (sáng)..." multiline />
                <Field label="Số thẻ BHYT" value={form.insuranceNumber} onChange={(v) => set('insuranceNumber', v)} placeholder="HS4010xxxxxxxx" />

                <Text style={styles.groupLabel}>Liên hệ khẩn cấp 1</Text>
                <Field label="Tên" value={form.emergencyContact1Name} onChange={(v) => set('emergencyContact1Name', v)} placeholder="Nguyễn Thị Bình (Vợ)" />
                <Field label="Số điện thoại" value={form.emergencyContact1Phone} onChange={(v) => set('emergencyContact1Phone', v)} placeholder="09xxxxxxxx" keyboardType="phone-pad" />

                <Text style={styles.groupLabel}>Liên hệ khẩn cấp 2</Text>
                <Field label="Tên" value={form.emergencyContact2Name} onChange={(v) => set('emergencyContact2Name', v)} placeholder="Nguyễn Văn Bảo (Con)" />
                <Field label="Số điện thoại" value={form.emergencyContact2Phone} onChange={(v) => set('emergencyContact2Phone', v)} placeholder="09xxxxxxxx" keyboardType="phone-pad" />

                <Field label="Ghi chú" value={form.notes} onChange={(v) => set('notes', v)} placeholder="Thông tin thêm cho nhân viên y tế..." multiline />

                <TouchableOpacity
                  style={[styles.saveBtn, saving && { opacity: 0.7 }]}
                  onPress={handleSave}
                  disabled={saving}
                >
                  {saving
                    ? <ActivityIndicator color={COLORS.white} />
                    : <Text style={styles.saveBtnText}>Lưu thẻ khẩn cấp</Text>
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

// ── Sub-components ──────────────────────────────────────────────────────────

function InfoSection({ title, icon, value, color }) {
  if (!value) return null;
  return (
    <View style={[styles.infoSection, { borderLeftColor: color }]}>
      <View style={styles.infoHeader}>
        <Ionicons name={icon} size={16} color={color} />
        <Text style={[styles.infoTitle, { color }]}>{title}</Text>
      </View>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function ContactCard({ name, phone }) {
  return (
    <View style={[styles.contactCard, SHADOWS.sm]}>
      <View style={styles.contactAv}>
        <Ionicons name="person" size={20} color={COLORS.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.contactName}>{name}</Text>
        <Text style={styles.contactPhone}>{phone}</Text>
      </View>
      <TouchableOpacity style={styles.callBtn}>
        <Ionicons name="call" size={18} color={COLORS.white} />
      </TouchableOpacity>
    </View>
  );
}

function Field({ label, value, onChange, placeholder, keyboardType, multiline }) {
  return (
    <View style={{ marginBottom: SPACING.md }}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={[styles.input, multiline && { height: 72, textAlignVertical: 'top' }]}
        value={value || ''}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textMuted}
        keyboardType={keyboardType || 'default'}
        multiline={multiline}
        autoCapitalize="none"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { padding: SPACING.xl, paddingBottom: SPACING.xxxl, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  headerBadge: { fontSize: FONTS.sizes.xs, color: 'rgba(255,255,255,0.8)', fontWeight: '700', letterSpacing: 1 },
  headerName: { fontSize: FONTS.sizes.xxl, fontWeight: '800', color: COLORS.white, marginTop: 4 },
  headerDob: { fontSize: FONTS.sizes.sm, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  bloodBadge: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: RADIUS.lg, padding: SPACING.md, alignItems: 'center', minWidth: 70, borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)' },
  bloodText: { fontSize: FONTS.sizes.xxl, fontWeight: '900', color: COLORS.white },
  bloodLabel: { fontSize: 10, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  headerActions: { flexDirection: 'row', gap: SPACING.md, marginTop: SPACING.lg },
  qrBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: RADIUS.full, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm },
  qrBtnText: { color: COLORS.white, fontWeight: '600', fontSize: FONTS.sizes.sm },
  editBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: COLORS.white, borderRadius: RADIUS.full, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm },
  editBtnText: { color: COLORS.emergency, fontWeight: '700', fontSize: FONTS.sizes.sm },
  content: { padding: SPACING.xl },
  alertBanner: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, backgroundColor: '#FFEBEE', borderRadius: RADIUS.lg, padding: SPACING.lg, marginBottom: SPACING.md, borderWidth: 1.5, borderColor: '#FF8A80' },
  alertTitle: { fontSize: FONTS.sizes.xs, fontWeight: '800', color: '#B71C1C', letterSpacing: 1 },
  alertValue: { fontSize: FONTS.sizes.md, color: '#B71C1C', fontWeight: '600', marginTop: 2 },
  infoSection: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: SPACING.lg, marginBottom: SPACING.md, borderLeftWidth: 4, ...SHADOWS.sm },
  infoHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.sm },
  infoTitle: { fontSize: FONTS.sizes.sm, fontWeight: '700', letterSpacing: 0.5 },
  infoValue: { fontSize: FONTS.sizes.md, color: COLORS.textPrimary, lineHeight: 22 },
  sectionTitle: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.textPrimary, marginTop: SPACING.sm, marginBottom: SPACING.md },
  contactCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: SPACING.lg, marginBottom: SPACING.sm, gap: SPACING.md },
  contactAv: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#EBF3FC', justifyContent: 'center', alignItems: 'center' },
  contactName: { fontSize: FONTS.sizes.md, fontWeight: '600', color: COLORS.textPrimary },
  contactPhone: { fontSize: FONTS.sizes.sm, color: COLORS.primary, marginTop: 2 },
  callBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.accent, justifyContent: 'center', alignItems: 'center' },
  qrHint: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: '#EBF3FC', borderRadius: RADIUS.lg, padding: SPACING.lg, gap: SPACING.md, marginTop: SPACING.md },
  qrHintText: { flex: 1, fontSize: FONTS.sizes.sm, color: COLORS.primary, lineHeight: 20 },
  // QR Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center' },
  qrBox: { backgroundColor: COLORS.white, borderRadius: RADIUS.xxl, padding: SPACING.xxl, alignItems: 'center', width: '85%', ...SHADOWS.lg },
  qrTitle: { fontSize: FONTS.sizes.xl, fontWeight: '800', color: COLORS.emergency },
  qrSub: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginTop: 4 },
  qrContainer: { marginVertical: SPACING.xl, padding: SPACING.lg, backgroundColor: COLORS.white, borderRadius: RADIUS.lg, borderWidth: 2, borderColor: COLORS.border },
  qrHintSmall: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginBottom: SPACING.lg },
  closeBtn: { backgroundColor: COLORS.background, borderRadius: RADIUS.md, paddingHorizontal: SPACING.xxl, paddingVertical: SPACING.md },
  closeBtnText: { color: COLORS.textSecondary, fontWeight: '600' },
  // Edit Modal
  editOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' },
  editSheet: { backgroundColor: COLORS.white, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: SPACING.xl, paddingBottom: 0, maxHeight: '95%' },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: COLORS.border, alignSelf: 'center', marginBottom: SPACING.lg },
  editHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.xl },
  editTitle: { fontSize: FONTS.sizes.xl, fontWeight: '800', color: COLORS.textPrimary },
  groupLabel: { fontSize: FONTS.sizes.md, fontWeight: '800', color: COLORS.primary, marginBottom: SPACING.md, marginTop: SPACING.sm, paddingTop: SPACING.sm, borderTopWidth: 1, borderTopColor: COLORS.divider },
  fieldLabel: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.textSecondary, marginBottom: 6 },
  input: { backgroundColor: COLORS.background, borderRadius: RADIUS.md, borderWidth: 1.5, borderColor: COLORS.border, paddingHorizontal: SPACING.md, paddingVertical: SPACING.md, fontSize: FONTS.sizes.md, color: COLORS.textPrimary },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginBottom: SPACING.xl },
  chip: { borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.full, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, backgroundColor: COLORS.background },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, fontWeight: '600' },
  chipTextActive: { color: COLORS.white },
  saveBtn: { backgroundColor: COLORS.emergency, borderRadius: RADIUS.md, paddingVertical: SPACING.lg, alignItems: 'center', marginTop: SPACING.md },
  saveBtnText: { color: COLORS.white, fontSize: FONTS.sizes.lg, fontWeight: '700' },
});