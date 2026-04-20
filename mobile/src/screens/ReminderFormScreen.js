// src/screens/ReminderFormScreen.js
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../utils/theme';
import { reminderAPI } from '../services/api';
import { DEMO_MODE } from '../context/AuthContext';
import { addReminder, updateReminder } from '../utils/demoStore';
import { scheduleReminderNotification, cancelReminderNotification } from '../services/notificationService';
import { useFamily } from '../context/FamilyContext';

const ALL_DAYS = [
  { key: 'T2', weekday: 2 }, { key: 'T3', weekday: 3 }, { key: 'T4', weekday: 4 },
  { key: 'T5', weekday: 5 }, { key: 'T6', weekday: 6 }, { key: 'T7', weekday: 7 },
  { key: 'CN', weekday: 1 },
];
const COLOR_PALETTE = ['#4A90D9', '#00C48C', '#FF8F00', '#7B61FF', '#FF6B6B', '#E91E63'];
const REPEAT_OPTIONS = [
  { label: 'Hằng ngày', value: 'daily' },
  { label: 'Hằng tuần', value: 'weekly' },
  { label: 'Không lặp', value: 'once' },
];

export default function ReminderFormScreen({ route, navigation }) {
  const { reminder } = route.params || {};
  const { members } = useFamily();
  const isEdit = !!reminder;

  const [form, setForm] = useState({
    title: reminder?.title || '',
    dosage: reminder?.dosage || '1 viên',
    memberId: reminder?.memberId || '',
    memberName: reminder?.memberName || 'Bạn',
    hour: reminder?.time ? parseInt(reminder.time.split(':')[0]) : 8,
    minute: reminder?.time ? parseInt(reminder.time.split(':')[1]) : 0,
    repeat: reminder?.repeat || 'daily',
    days: reminder?.days || ['T2','T3','T4','T5','T6','T7','CN'],
    color: reminder?.color || COLOR_PALETTE[0],
    notes: reminder?.notes || '',
  });
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const adjustTime = (field, delta) => {
    setForm((f) => {
      let val = f[field] + delta;
      if (field === 'hour') val = ((val % 24) + 24) % 24;
      if (field === 'minute') val = ((val % 60) + 60) % 60;
      return { ...f, [field]: val };
    });
  };

  const toggleDay = (day) => setForm((f) => ({
    ...f,
    days: f.days.includes(day) ? f.days.filter((d) => d !== day) : [...f.days, day],
  }));

  const handleSave = async () => {
    if (!form.title.trim()) { Alert.alert('Lỗi', 'Nhập tên thuốc/nhắc nhở'); return; }
    setLoading(true);

    const timeStr = `${String(form.hour).padStart(2, '0')}:${String(form.minute).padStart(2, '0')}`;

    // Payload gửi lên BE — đúng theo API docs
    const bePayload = {
      title: form.title.trim(),
      time: timeStr,
      repeat: form.repeat,
      is_active: true,
    };

    try {
      // Lên lịch local notification
      const weekdays = form.days.map((d) => ALL_DAYS.find((x) => x.key === d)?.weekday).filter(Boolean);
      let notifIds = [];
      try {
        notifIds = await scheduleReminderNotification({
          id: reminder?.id || form.title,
          title: `💊 ${form.title}`,
          body: `${form.memberName || 'Bạn'} - ${form.dosage || ''} lúc ${timeStr}`,
          hour: form.hour, minute: form.minute, days: weekdays,
        });
      } catch (_) {}

      // State local (giữ đầy đủ thông tin cho UI)
      const localData = {
        title: form.title.trim(),
        dosage: form.dosage,
        memberName: form.memberName,
        time: timeStr,
        repeat: form.repeat,
        days: form.days,
        color: form.color,
        notes: form.notes,
        active: true,
        notifIds,
      };

      if (DEMO_MODE) {
        if (isEdit) updateReminder(reminder.id, localData);
        else addReminder(localData);
        navigation.goBack();
        return;
      }

      if (isEdit) {
        try { await cancelReminderNotification(reminder.notifIds || []); } catch (_) {}
        await reminderAPI.update(reminder.id, { ...bePayload, is_active: reminder.active });
      } else {
        await reminderAPI.create(bePayload);
      }

      navigation.goBack();
    } catch (err) {
      console.error('saveReminder error:', err?.response?.data || err.message);
      Alert.alert('Lỗi', 'Không thể lưu nhắc nhở. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const pad = (n) => String(n).padStart(2, '0');

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <View style={styles.toolbar}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.toolbarBack}>
            <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.toolbarTitle}>{isEdit ? 'Sửa nhắc nhở' : 'Thêm nhắc nhở'}</Text>
          <TouchableOpacity onPress={handleSave} style={[styles.saveBtn, loading && { opacity: 0.6 }]} disabled={loading}>
            {loading ? <ActivityIndicator color={COLORS.white} size={16} /> : <Text style={styles.saveBtnText}>Lưu</Text>}
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          {/* Info */}
          <View style={styles.section}>
            <SectionHeader icon="medical" title="Thông tin nhắc nhở" />
            <View style={[styles.sectionBody, SHADOWS.sm]}>
              <FLabel>Tên thuốc / Nhắc nhở *</FLabel>
              <TextInput style={styles.input} placeholder="VD: Amlodipine 5mg" placeholderTextColor={COLORS.textMuted}
                value={form.title} onChangeText={(v) => set('title', v)} />
              <FLabel>Liều dùng</FLabel>
              <TextInput style={styles.input} placeholder="VD: 1 viên, 5ml" placeholderTextColor={COLORS.textMuted}
                value={form.dosage} onChangeText={(v) => set('dosage', v)} />
              <FLabel>Thành viên</FLabel>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {[{ id: '', fullName: 'Bạn' }, ...members].map((m) => (
                  <TouchableOpacity key={m.id} style={[styles.chip, form.memberName === m.fullName && styles.chipActive]}
                    onPress={() => { set('memberId', m.id); set('memberName', m.fullName); }}>
                    <Text style={[styles.chipText, form.memberName === m.fullName && styles.chipTextActive]}>{m.fullName}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <FLabel>Ghi chú</FLabel>
              <TextInput style={[styles.input, { height: 72, textAlignVertical: 'top' }]}
                placeholder="Uống sau bữa ăn..." placeholderTextColor={COLORS.textMuted}
                value={form.notes} onChangeText={(v) => set('notes', v)} multiline />
            </View>
          </View>

          {/* Time */}
          <View style={styles.section}>
            <SectionHeader icon="time" title="Thời gian" />
            <View style={[styles.sectionBody, SHADOWS.sm]}>
              <View style={styles.timePicker}>
                <Spinner label="Giờ" display={pad(form.hour)} onUp={() => adjustTime('hour', 1)} onDown={() => adjustTime('hour', -1)} />
                <Text style={styles.timeSep}>:</Text>
                <Spinner label="Phút" display={pad(form.minute)} onUp={() => adjustTime('minute', 5)} onDown={() => adjustTime('minute', -5)} />
              </View>
            </View>
          </View>

          {/* Repeat */}
          <View style={styles.section}>
            <SectionHeader icon="repeat" title="Lặp lại" />
            <View style={[styles.sectionBody, SHADOWS.sm]}>
              <View style={styles.repeatRow}>
                {REPEAT_OPTIONS.map((opt) => (
                  <TouchableOpacity key={opt.value}
                    style={[styles.repeatBtn, form.repeat === opt.value && styles.repeatBtnActive]}
                    onPress={() => set('repeat', opt.value)}>
                    <Text style={[styles.repeatBtnText, form.repeat === opt.value && styles.repeatBtnTextActive]}>
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          {/* Color */}
          <View style={styles.section}>
            <SectionHeader icon="color-palette" title="Màu nhắc nhở" />
            <View style={[styles.sectionBody, SHADOWS.sm]}>
              <View style={styles.colorRow}>
                {COLOR_PALETTE.map((c) => (
                  <TouchableOpacity key={c} style={[styles.colorDot, { backgroundColor: c }, form.color === c && styles.colorDotSelected]}
                    onPress={() => set('color', c)}>
                    {form.color === c && <Ionicons name="checkmark" size={16} color={COLORS.white} />}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const FLabel = ({ children }) => <Text style={styles.fieldLabel}>{children}</Text>;
const SectionHeader = ({ icon, title }) => (
  <View style={styles.sectionHeader}>
    <Ionicons name={icon} size={18} color={COLORS.primary} />
    <Text style={styles.sectionTitle}>{title}</Text>
  </View>
);
const Spinner = ({ label, display, onUp, onDown }) => (
  <View style={styles.spinner}>
    <Text style={styles.spinnerLabel}>{label}</Text>
    <TouchableOpacity style={styles.spinnerBtn} onPress={onUp}><Ionicons name="chevron-up" size={28} color={COLORS.primary} /></TouchableOpacity>
    <Text style={styles.spinnerValue}>{display}</Text>
    <TouchableOpacity style={styles.spinnerBtn} onPress={onDown}><Ionicons name="chevron-down" size={28} color={COLORS.primary} /></TouchableOpacity>
  </View>
);

const styles = StyleSheet.create({
  toolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.xl, paddingVertical: SPACING.lg, backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  toolbarBack: { padding: 4 },
  toolbarTitle: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.textPrimary },
  saveBtn: { backgroundColor: COLORS.primary, borderRadius: RADIUS.full, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm },
  saveBtnText: { color: COLORS.white, fontWeight: '700' },
  scroll: { flex: 1, padding: SPACING.xl },
  section: { marginBottom: SPACING.lg },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.md },
  sectionTitle: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.textPrimary },
  sectionBody: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: SPACING.lg, gap: SPACING.md },
  fieldLabel: { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 4 },
  input: { backgroundColor: COLORS.background, borderRadius: RADIUS.md, borderWidth: 1.5, borderColor: COLORS.border, paddingHorizontal: SPACING.md, paddingVertical: SPACING.md, fontSize: FONTS.sizes.md, color: COLORS.textPrimary },
  chip: { borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.full, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm, marginRight: SPACING.sm, backgroundColor: COLORS.background },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, fontWeight: '600' },
  chipTextActive: { color: COLORS.white },
  timePicker: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACING.xxl },
  timeSep: { fontSize: 52, fontWeight: '300', color: COLORS.textPrimary, marginTop: -8 },
  spinner: { alignItems: 'center' },
  spinnerLabel: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, fontWeight: '600', marginBottom: 4 },
  spinnerBtn: { padding: SPACING.sm },
  spinnerValue: { fontSize: 52, fontWeight: '800', color: COLORS.primary, minWidth: 80, textAlign: 'center' },
  repeatRow: { flexDirection: 'row', gap: SPACING.sm },
  repeatBtn: { flex: 1, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingVertical: SPACING.md, alignItems: 'center', backgroundColor: COLORS.background },
  repeatBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  repeatBtnText: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, fontWeight: '600' },
  repeatBtnTextActive: { color: COLORS.white },
  colorRow: { flexDirection: 'row', gap: SPACING.lg, flexWrap: 'wrap' },
  colorDot: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  colorDotSelected: { transform: [{ scale: 1.15 }], borderWidth: 3, borderColor: COLORS.white },
});