// src/screens/DashboardScreen.js
import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../utils/theme';
import { useAuth, DEMO_MODE } from '../context/AuthContext';
import { useFamily } from '../context/FamilyContext';
import { reminderAPI, medicineAPI } from '../services/api';
import { getReminders, getMedicines } from '../utils/demoStore';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { useSafeAreaInsets } from 'react-native-safe-area-context'; 
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';

export default function DashboardScreen({ navigation }) {
  const tabBarHeight = useBottomTabBarHeight();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { members, fetchMembers } = useFamily();
  const [reminders, setReminders] = useState([]);
  const [expiring, setExpiring] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    if (DEMO_MODE) {
      const allReminders = getReminders();
      setReminders(allReminders.filter((r) => r.active));
      const allMeds = getMedicines();
      setExpiring(allMeds.filter((m) => {
        if (!m.expiryDate) return false;
        return (new Date(m.expiryDate) - new Date()) < 30 * 24 * 3600 * 1000;
      }));
      return;
    }

    const [remRes, medRes] = await Promise.allSettled([
      reminderAPI.getAll(),
      medicineAPI.getAll(),
    ]);

    if (remRes.status === 'fulfilled') {
      // BE trả về { status: 'success', data: [...] }
      const arr = remRes.value.data?.data || [];
      setReminders(arr.filter((r) => r.is_active !== false && r.active !== false));
    }

    if (medRes.status === 'fulfilled') {
      // BE trả về array trực tiếp [...]
      const arr = Array.isArray(medRes.value.data) ? medRes.value.data : [];
      const soon = arr.filter((m) => {
        const date = m.expiry_date || m.expiryDate;
        if (!date) return false;
        return (new Date(date) - new Date()) < 30 * 24 * 3600 * 1000;
      });
      setExpiring(soon);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
      fetchMembers();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    loadData();
    await fetchMembers();
    setRefreshing(false);
  };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Chào buổi sáng';
    if (h < 18) return 'Chào buổi chiều';
    return 'Chào buổi tối';
  };

  const todayStr = format(new Date(), "EEEE, dd 'tháng' MM", { locale: vi });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
      <ScrollView
        contentContainerStyle={{
          paddingBottom: tabBarHeight + insets.bottom + 10
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
      >
        {/* Header */}
        <LinearGradient colors={COLORS.gradientPrimary} style={styles.header}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.greeting}>{greeting()},</Text>
              <Text style={styles.userName}>{user?.fullName || 'Người dùng'} 👋</Text>
              <Text style={styles.date}>{todayStr}</Text>
            </View>
            <TouchableOpacity
              style={styles.avatarBtn}
              onPress={() => navigation.navigate('Main', { screen: 'Profile' })}
            >
              <Text style={styles.avatarText}>
                {(user?.fullName || 'U')[0].toUpperCase()}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Quick actions */}
          <View style={styles.quickActions}>
            {QUICK_ACTIONS.map((qa) => (
              <TouchableOpacity
                key={qa.label}
                style={styles.quickAction}
                onPress={() => navigation.navigate(...qa.nav)}
              >
                <View style={[styles.qaIcon, { backgroundColor: qa.color }]}>
                  <Ionicons name={qa.icon} size={22} color={COLORS.white} />
                </View>
                <Text style={styles.qaLabel}>{qa.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </LinearGradient>

        <View style={styles.content}>
          {/* Stats */}
          <View style={styles.statsRow}>
            <StatCard icon="people" label="Thành viên" value={members.length} color={COLORS.primary} />
            <StatCard icon="alarm" label="Nhắc hôm nay" value={reminders.length} color={COLORS.warning} />
            <StatCard icon="medkit" label="Sắp hết hạn" value={expiring.length} color={COLORS.emergency} />
          </View>

          {/* Reminders */}
          <SectionHeader
            title="Nhắc nhở hôm nay"
            onSeeAll={() => navigation.navigate('Reminders')}
          />
          {reminders.length === 0 ? (
            <EmptyCard icon="alarm-outline" text="Không có nhắc nhở nào" />
          ) : (
            reminders.slice(0, 3).map((r) => (
              <ReminderCard key={r.id} reminder={r} />
            ))
          )}

          {/* Expiring */}
          <SectionHeader
            title="Thuốc sắp hết hạn"
            onSeeAll={() => navigation.navigate('Main', { screen: 'Medicine' })}
          />
          {expiring.length === 0 ? (
            <EmptyCard icon="checkmark-circle-outline" text="Không có thuốc sắp hết hạn 🎉" />
          ) : (
            expiring.slice(0, 3).map((m) => (
              <ExpiringCard key={m.id} medicine={m} />
            ))
          )}

          {/* Family */}
          <SectionHeader
            title="Thành viên gia đình"
            onSeeAll={() => navigation.navigate('Main', { screen: 'Family' })}
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: SPACING.xl }}>
            {members.map((m, i) => (
              <MemberChip key={m.id} member={m} index={i} />
            ))}
            <TouchableOpacity
              style={styles.addMemberChip}
              onPress={() => navigation.navigate('MemberForm', { member: null })}
            >
              <Ionicons name="add" size={24} color={COLORS.primary} />
              <Text style={styles.addMemberText}>Thêm</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function SectionHeader({ title, onSeeAll }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <TouchableOpacity onPress={onSeeAll}>
        <Text style={styles.seeAll}>Xem tất cả</Text>
      </TouchableOpacity>
    </View>
  );
}

function StatCard({ icon, label, value, color }) {
  return (
    <View style={[styles.statCard, SHADOWS.sm]}>
      <View style={[styles.statIcon, { backgroundColor: color + '20' }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function ReminderCard({ reminder }) {
  return (
    <View style={[styles.reminderCard, SHADOWS.sm]}>
      <View style={[styles.reminderDot, { backgroundColor: reminder.color || COLORS.warning }]} />
      <View style={{ flex: 1 }}>
        <Text style={styles.reminderTitle}>{reminder.title}</Text>
        <Text style={styles.reminderMeta}>
          {reminder.memberName || 'Bạn'} • {reminder.time}
        </Text>
      </View>
    </View>
  );
}

function ExpiringCard({ medicine }) {
  const dateStr = medicine.expiry_date || medicine.expiryDate || '';
  const daysLeft = dateStr
    ? Math.ceil((new Date(dateStr) - new Date()) / (1000 * 3600 * 24))
    : null;
  return (
    <View style={[styles.expiringCard, SHADOWS.sm]}>
      <Ionicons name="warning" size={20} color={COLORS.warning} />
      <View style={{ flex: 1, marginLeft: SPACING.md }}>
        <Text style={styles.expiringName}>{medicine.name}</Text>
        <Text style={styles.expiringDate}>
          Hết hạn: {dateStr} · {daysLeft !== null && (daysLeft < 0 ? 'Đã hết hạn' : `Còn ${daysLeft} ngày`)}
        </Text>
      </View>
      <Text style={styles.expiringQty}>x{medicine.quantity}</Text>
    </View>
  );
}

function MemberChip({ member, index }) {
  const COLORS_LIST = ['#4A90D9', '#7B61FF', '#FF6B6B', '#00C48C', '#FF8F00'];
  const color = COLORS_LIST[index % COLORS_LIST.length];
  return (
    <View style={[styles.memberChip, { borderColor: color + '40' }]}>
      <View style={[styles.memberAvatar, { backgroundColor: color }]}>
        <Text style={styles.memberAvatarText}>{(member.fullName || '?')[0]}</Text>
      </View>
      <Text style={styles.memberName} numberOfLines={1}>{member.fullName}</Text>
      <Text style={styles.memberRel}>{member.relation}</Text>
    </View>
  );
}

function EmptyCard({ icon, text }) {
  return (
    <View style={styles.emptyCard}>
      <Ionicons name={icon} size={28} color={COLORS.textMuted} />
      <Text style={styles.emptyText}>{text}</Text>
    </View>
  );
}

const QUICK_ACTIONS = [
  { label: 'Thẻ khẩn cấp', icon: 'shield', color: COLORS.emergency, nav: ['Main', { screen: 'Emergency' }] },
  { label: 'Quét QR', icon: 'qr-code', color: COLORS.primary, nav: ['QRScanner'] },
  { label: 'Thêm nhắc', icon: 'alarm', color: COLORS.warning, nav: ['ReminderForm', { reminder: null }] },
  { label: 'Tủ thuốc', icon: 'medkit', color: COLORS.accent, nav: ['Main', { screen: 'Medicine' }] },
];

const styles = StyleSheet.create({
  header: {
    paddingTop: SPACING.lg, paddingBottom: SPACING.xxxl,
    paddingHorizontal: SPACING.xl,
    borderBottomLeftRadius: 28, borderBottomRightRadius: 28,
  },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  greeting: { fontSize: FONTS.sizes.sm, color: 'rgba(255,255,255,0.7)' },
  userName: { fontSize: FONTS.sizes.xl, fontWeight: '700', color: COLORS.white },
  date: { fontSize: FONTS.sizes.xs, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
  avatarBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center', alignItems: 'center',
  },
  avatarText: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.white },
  quickActions: {
    flexDirection: 'row', justifyContent: 'space-between',
    marginTop: SPACING.xl, backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: RADIUS.xl, padding: SPACING.md,
  },
  quickAction: { alignItems: 'center', flex: 1 },
  qaIcon: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', marginBottom: 4 },
  qaLabel: { fontSize: FONTS.sizes.xs, color: COLORS.white, textAlign: 'center' },
  content: { padding: SPACING.xl },
  statsRow: { flexDirection: 'row', gap: SPACING.md, marginBottom: SPACING.xl },
  statCard: { flex: 1, backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: SPACING.md, alignItems: 'center', gap: 4 },
  statIcon: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  statValue: { fontSize: FONTS.sizes.xxl, fontWeight: '800' },
  statLabel: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary, textAlign: 'center' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  sectionTitle: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.textPrimary },
  seeAll: { fontSize: FONTS.sizes.sm, color: COLORS.primary, fontWeight: '600' },
  reminderCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.white, borderRadius: RADIUS.lg,
    padding: SPACING.lg, marginBottom: SPACING.sm, gap: SPACING.md,
  },
  reminderDot: { width: 10, height: 10, borderRadius: 5 },
  reminderTitle: { fontSize: FONTS.sizes.md, fontWeight: '600', color: COLORS.textPrimary },
  reminderMeta: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginTop: 2 },
  expiringCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.white, borderRadius: RADIUS.lg,
    padding: SPACING.lg, marginBottom: SPACING.sm,
    borderLeftWidth: 3, borderLeftColor: COLORS.warning,
  },
  expiringName: { fontSize: FONTS.sizes.md, fontWeight: '600', color: COLORS.textPrimary },
  expiringDate: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginTop: 2 },
  expiringQty: { fontSize: FONTS.sizes.md, fontWeight: '700', color: COLORS.textSecondary },
  memberChip: {
    alignItems: 'center', backgroundColor: COLORS.white, borderRadius: RADIUS.xl,
    padding: SPACING.md, marginRight: SPACING.md, width: 80,
    borderWidth: 1.5, ...SHADOWS.sm,
  },
  memberAvatar: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  memberAvatarText: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.white },
  memberName: { fontSize: FONTS.sizes.xs, fontWeight: '600', color: COLORS.textPrimary, marginTop: 4 },
  memberRel: { fontSize: 10, color: COLORS.textSecondary },
  addMemberChip: {
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl,
    padding: SPACING.md, marginRight: SPACING.md, width: 80,
    borderWidth: 1.5, borderColor: COLORS.primary, borderStyle: 'dashed',
    ...SHADOWS.sm,
  },
  addMemberText: { fontSize: FONTS.sizes.xs, color: COLORS.primary, fontWeight: '600', marginTop: 4 },
  emptyCard: {
    alignItems: 'center', backgroundColor: COLORS.white, borderRadius: RADIUS.lg,
    padding: SPACING.xl, marginBottom: SPACING.md, gap: SPACING.sm,
  },
  emptyText: { fontSize: FONTS.sizes.sm, color: COLORS.textMuted },
});