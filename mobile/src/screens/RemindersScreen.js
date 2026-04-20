// src/screens/RemindersScreen.js
import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../utils/theme';
import { reminderAPI } from '../services/api';
import { DEMO_MODE } from '../context/AuthContext';
import { getReminders, deleteReminder, updateReminder } from '../utils/demoStore';
import { cancelReminderNotification } from '../services/notificationService';

// BE → FE mapping
const mapReminder = (raw) => ({
  id: raw.id,
  title: raw.title || '',
  time: raw.time || '08:00',
  repeat: raw.repeat || 'daily',
  active: raw.is_active !== undefined ? raw.is_active : (raw.active !== undefined ? raw.active : true),
  // Fields extra FE lưu locally (BE không có)
  memberName: raw.memberName || raw.member_name || 'Bạn',
  dosage: raw.dosage || '',
  days: raw.days || [],
  color: raw.color || '#4A90D9',
  notifIds: raw.notifIds || raw.notif_ids || [],
});

const MOCK_REMINDERS = [
  { id: '1', title: 'Amlodipine 5mg', memberName: 'Bố', dosage: '1 viên', time: '08:00', days: ['T2','T3','T4','T5','T6','T7','CN'], active: true, color: '#4A90D9', notifIds: [] },
  { id: '2', title: 'Metformin 500mg', memberName: 'Mẹ', dosage: '1 viên', time: '12:00', days: ['T2','T3','T4','T5','T6'], active: true, color: '#00C48C', notifIds: [] },
  { id: '3', title: 'Vitamin D3 1000IU', memberName: 'Bạn', dosage: '1 viên', time: '21:00', days: ['T2','T4','T6'], active: false, color: '#FF8F00', notifIds: [] },
];

export default function RemindersScreen({ navigation }) {
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(false);

  useFocusEffect(useCallback(() => { loadReminders(); }, []));

  const loadReminders = async () => {
    setLoading(true);
    try {
      if (DEMO_MODE) {
        const stored = getReminders();
        setReminders(stored.length ? stored : MOCK_REMINDERS);
      } else {
        const res = await reminderAPI.getAll();
        // BE trả về array trực tiếp
        const raw = Array.isArray(res.data) ? res.data : (res.data?.data || []);
        setReminders(raw.map(mapReminder));
      }
    } catch (err) {
      console.error('loadReminders error:', err?.response?.data || err.message);
      setReminders([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleActive = async (reminder) => {
    const updated = { ...reminder, active: !reminder.active };
    setReminders((prev) => prev.map((r) => r.id === reminder.id ? updated : r));
    if (DEMO_MODE) {
      updateReminder(reminder.id, { active: updated.active });
    } else {
      try {
        await reminderAPI.update(reminder.id, { is_active: updated.active });
      } catch (err) {
        console.error('toggleActive error:', err?.response?.data || err.message);
        setReminders((prev) => prev.map((r) => r.id === reminder.id ? reminder : r));
        Alert.alert('Lỗi', 'Không thể cập nhật trạng thái nhắc nhở.');
      }
    }
  };

  const handleDelete = (reminder) => {
    Alert.alert('Xoá nhắc nhở', `Xoá nhắc "${reminder.title}"?`, [
      { text: 'Huỷ', style: 'cancel' },
      {
        text: 'Xoá', style: 'destructive', onPress: async () => {
          try {
            await cancelReminderNotification(reminder.notifIds || []);
            if (DEMO_MODE) {
              deleteReminder(reminder.id);
            } else {
              await reminderAPI.delete(reminder.id);
            }
            setReminders((prev) => prev.filter((r) => r.id !== reminder.id));
          } catch (err) {
            console.error('deleteReminder error:', err?.response?.data || err.message);
            Alert.alert('Lỗi', 'Không thể xoá nhắc nhở.');
          }
        }
      },
    ]);
  };

  const grouped = reminders.reduce((acc, r) => {
    const key = r.memberName || 'Bạn';
    if (!acc[key]) acc[key] = [];
    acc[key].push(r);
    return acc;
  }, {});

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
      <LinearGradient colors={COLORS.gradientPrimary} style={styles.header}>
        <Text style={styles.headerTitle}>Nhắc nhở</Text>
        <Text style={styles.headerSub}>{reminders.filter((r) => r.active).length} đang hoạt động</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('ReminderForm', { reminder: null })}>
          <Ionicons name="add" size={22} color={COLORS.primary} />
          <Text style={styles.addBtnText}>Thêm nhắc nhở</Text>
        </TouchableOpacity>
      </LinearGradient>
      {loading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
      ) : (
        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          {Object.entries(grouped).map(([memberName, items]) => (
            <View key={memberName}>
              <Text style={styles.groupLabel}>{memberName}</Text>
              {items.map((r) => (
                <ReminderCard key={r.id} reminder={r}
                  onToggle={() => toggleActive(r)}
                  onEdit={() => navigation.navigate('ReminderForm', { reminder: r })}
                  onDelete={() => handleDelete(r)} />
              ))}
            </View>
          ))}
          {reminders.length === 0 && (
            <View style={styles.empty}>
              <Ionicons name="alarm-outline" size={64} color={COLORS.textMuted} />
              <Text style={styles.emptyTitle}>Chưa có nhắc nhở</Text>
              <Text style={styles.emptySub}>Nhấn "Thêm nhắc nhở" để bắt đầu</Text>
            </View>
          )}
          <View style={{ height: 24 }} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function ReminderCard({ reminder, onToggle, onEdit, onDelete }) {
  return (
    <View style={[styles.card, SHADOWS.sm, !reminder.active && styles.cardInactive]}>
      <View style={[styles.colorBar, { backgroundColor: reminder.color || COLORS.primary }]} />
      <View style={{ flex: 1 }}>
        <View style={styles.cardTop}>
          <Text style={styles.cardTitle}>{reminder.title}</Text>
          <Switch value={!!reminder.active} onValueChange={onToggle}
            trackColor={{ false: COLORS.border, true: COLORS.primary + '80' }}
            thumbColor={reminder.active ? COLORS.primary : COLORS.textMuted} />
        </View>
        {reminder.dosage ? (
          <Text style={styles.cardMeta}>{reminder.memberName} • {reminder.dosage}</Text>
        ) : (
          <Text style={styles.cardMeta}>{reminder.memberName}</Text>
        )}
        <View style={styles.cardBottom}>
          <View style={styles.timeChip}>
            <Ionicons name="time" size={14} color={COLORS.primary} />
            <Text style={styles.timeText}>{reminder.time}</Text>
          </View>
          {reminder.repeat ? (
            <View style={styles.repeatChip}>
              <Ionicons name="repeat" size={14} color={COLORS.textSecondary} />
              <Text style={styles.repeatText}>{
                reminder.repeat === 'daily' ? 'Hằng ngày' :
                reminder.repeat === 'weekly' ? 'Hằng tuần' : reminder.repeat
              }</Text>
            </View>
          ) : null}
          {reminder.days?.length > 0 && (
            <View style={styles.daysRow}>
              {['T2','T3','T4','T5','T6','T7','CN'].map((d) => (
                <View key={d} style={[styles.dayDot, reminder.days?.includes(d) && styles.dayDotActive]}>
                  <Text style={[styles.dayText, reminder.days?.includes(d) && styles.dayTextActive]}>{d.slice(-1)}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
        <View style={styles.actions}>
          <TouchableOpacity style={styles.actionBtn} onPress={onEdit}>
            <Ionicons name="create-outline" size={16} color={COLORS.primary} />
            <Text style={[styles.actionText, { color: COLORS.primary }]}>Sửa</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={onDelete}>
            <Ionicons name="trash-outline" size={16} color={COLORS.emergency} />
            <Text style={[styles.actionText, { color: COLORS.emergency }]}>Xoá</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { padding: SPACING.xl, paddingTop: SPACING.lg, paddingBottom: SPACING.xxxl, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  headerTitle: { fontSize: FONTS.sizes.xxl, fontWeight: '800', color: COLORS.white },
  headerSub: { fontSize: FONTS.sizes.sm, color: 'rgba(255,255,255,0.7)', marginBottom: SPACING.lg },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: COLORS.white, borderRadius: RADIUS.full, paddingHorizontal: SPACING.xl, paddingVertical: SPACING.md, alignSelf: 'flex-start' },
  addBtnText: { color: COLORS.primary, fontWeight: '700' },
  scroll: { padding: SPACING.xl },
  groupLabel: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.textSecondary, textTransform: 'uppercase', letterSpacing: 1, marginBottom: SPACING.sm, marginTop: SPACING.md },
  card: { flexDirection: 'row', backgroundColor: COLORS.white, borderRadius: RADIUS.xl, marginBottom: SPACING.md, overflow: 'hidden' },
  cardInactive: { opacity: 0.6 },
  colorBar: { width: 5 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: SPACING.lg, paddingBottom: 4 },
  cardTitle: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.textPrimary, flex: 1 },
  cardMeta: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, paddingHorizontal: SPACING.lg },
  cardBottom: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.lg, paddingTop: SPACING.sm, gap: SPACING.md, flexWrap: 'wrap' },
  timeChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#EBF3FC', borderRadius: RADIUS.full, paddingHorizontal: SPACING.md, paddingVertical: 4 },
  timeText: { fontSize: FONTS.sizes.sm, color: COLORS.primary, fontWeight: '700' },
  repeatChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: COLORS.background, borderRadius: RADIUS.full, paddingHorizontal: SPACING.md, paddingVertical: 4 },
  repeatText: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary },
  daysRow: { flexDirection: 'row', gap: 4 },
  dayDot: { width: 22, height: 22, borderRadius: 11, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background },
  dayDotActive: { backgroundColor: COLORS.primary },
  dayText: { fontSize: 9, color: COLORS.textMuted, fontWeight: '700' },
  dayTextActive: { color: COLORS.white },
  actions: { flexDirection: 'row', gap: SPACING.md, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, borderTopWidth: 1, borderTopColor: COLORS.divider, marginTop: SPACING.sm },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  actionText: { fontSize: FONTS.sizes.sm, fontWeight: '600' },
  empty: { alignItems: 'center', paddingTop: 60, gap: SPACING.lg },
  emptyTitle: { fontSize: FONTS.sizes.xl, fontWeight: '700', color: COLORS.textPrimary },
  emptySub: { fontSize: FONTS.sizes.md, color: COLORS.textSecondary },
});