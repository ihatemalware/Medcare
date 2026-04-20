// src/screens/FamilyScreen.js
import React, { useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../utils/theme';
import { useFamily } from '../context/FamilyContext';

const RELATION_ICONS = {
  'Bố': 'man', 'Mẹ': 'woman', 'Con': 'happy',
  'Anh': 'person', 'Chị': 'person', 'Ông': 'man',
  'Bà': 'woman', 'Khác': 'person',
};

const AVATAR_COLORS = ['#4A90D9', '#7B61FF', '#FF6B6B', '#00C48C', '#FF8F00', '#E91E63'];

export default function FamilyScreen({ navigation }) {
  const { members, loading, fetchMembers, deleteMember } = useFamily();

  useFocusEffect(useCallback(() => { fetchMembers(); }, []));

  const handleDelete = (member) => {
    Alert.alert(
      'Xoá thành viên',
      `Bạn có chắc muốn xoá ${member.fullName} khỏi danh sách gia đình?`,
      [
        { text: 'Huỷ', style: 'cancel' },
        {
          text: 'Xoá', style: 'destructive',
          onPress: async () => {
            try { await deleteMember(member.id); }
            catch (_) { Alert.alert('Lỗi', 'Không thể xoá thành viên.'); }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
      {/* Header */}
      <LinearGradient colors={COLORS.gradientPrimary} style={styles.header}>
        <Text style={styles.headerTitle}>Gia đình</Text>
        <Text style={styles.headerSub}>{members.length} thành viên</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('MemberForm', { member: null })}
        >
          <Ionicons name="add" size={22} color={COLORS.primary} />
          <Text style={styles.addBtnText}>Thêm thành viên</Text>
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        {loading ? (
          <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
        ) : members.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="people-outline" size={64} color={COLORS.textMuted} />
            <Text style={styles.emptyTitle}>Chưa có thành viên</Text>
            <Text style={styles.emptySub}>Thêm thành viên gia đình để quản lý sức khoẻ tập trung</Text>
            <TouchableOpacity
              style={styles.emptyBtn}
              onPress={() => navigation.navigate('MemberForm', { member: null })}
            >
              <Text style={styles.emptyBtnText}>Thêm ngay</Text>
            </TouchableOpacity>
          </View>
        ) : (
          members.map((m, i) => (
            <MemberCard
              key={m.id}
              member={m}
              color={AVATAR_COLORS[i % AVATAR_COLORS.length]}
              onEdit={() => navigation.navigate('MemberForm', { member: m })}
              onDelete={() => handleDelete(m)}
              onViewCard={() => navigation.navigate('MemberForm', { member: m, viewCard: true })}
            />
          ))
        )}
        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function MemberCard({ member, color, onEdit, onDelete, onViewCard }) {
  const icon = RELATION_ICONS[member.relation] || 'person';
  const age = member.dob
    ? Math.floor((Date.now() - new Date(member.dob)) / (365.25 * 24 * 3600 * 1000))
    : null;

  return (
    <View style={[styles.card, SHADOWS.sm]}>
      <View style={[styles.avatar, { backgroundColor: color }]}>
        <Ionicons name={icon} size={28} color={COLORS.white} />
      </View>
      <View style={{ flex: 1 }}>
        <View style={styles.cardTop}>
          <Text style={styles.memberName}>{member.fullName}</Text>
          <View style={[styles.relBadge, { backgroundColor: color + '20' }]}>
            <Text style={[styles.relText, { color }]}>{member.relation}</Text>
          </View>
        </View>
        {age !== null && (
          <Text style={styles.memberAge}>
            {age} tuổi • {member.bloodType || 'Chưa có nhóm máu'}
          </Text>
        )}
        {member.chronicDiseases ? (
          <Text style={styles.memberDiseases} numberOfLines={1}>⚕️ {member.chronicDiseases}</Text>
        ) : null}

        <View style={styles.cardActions}>
          <TouchableOpacity style={styles.actionBtn} onPress={onViewCard}>
            <Ionicons name="shield" size={14} color={COLORS.emergency} />
            <Text style={[styles.actionText, { color: COLORS.emergency }]}>Thẻ KC</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={onEdit}>
            <Ionicons name="create" size={14} color={COLORS.primary} />
            <Text style={[styles.actionText, { color: COLORS.primary }]}>Sửa</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={onDelete}>
            <Ionicons name="trash" size={14} color={COLORS.emergency} />
            <Text style={[styles.actionText, { color: COLORS.emergency }]}>Xoá</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    padding: SPACING.xl, paddingTop: SPACING.lg, paddingBottom: SPACING.xxxl,
    borderBottomLeftRadius: 28, borderBottomRightRadius: 28,
  },
  headerTitle: { fontSize: FONTS.sizes.xxl, fontWeight: '800', color: COLORS.white },
  headerSub: { fontSize: FONTS.sizes.sm, color: 'rgba(255,255,255,0.7)', marginBottom: SPACING.lg },
  addBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: COLORS.white, borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.xl, paddingVertical: SPACING.md, alignSelf: 'flex-start',
  },
  addBtnText: { color: COLORS.primary, fontWeight: '700', fontSize: FONTS.sizes.md },
  list: { padding: SPACING.xl },
  card: {
    flexDirection: 'row', backgroundColor: COLORS.white, borderRadius: RADIUS.xl,
    padding: SPACING.lg, marginBottom: SPACING.md, gap: SPACING.lg, alignItems: 'flex-start',
  },
  avatar: { width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center' },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, flexWrap: 'wrap' },
  memberName: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.textPrimary },
  relBadge: { borderRadius: RADIUS.full, paddingHorizontal: SPACING.sm, paddingVertical: 2 },
  relText: { fontSize: FONTS.sizes.xs, fontWeight: '700' },
  memberAge: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginTop: 2 },
  memberDiseases: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginTop: 4 },
  cardActions: { flexDirection: 'row', gap: SPACING.md, marginTop: SPACING.md },
  actionBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: COLORS.background, borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md, paddingVertical: 4,
  },
  actionText: { fontSize: FONTS.sizes.sm, fontWeight: '600' },
  empty: { alignItems: 'center', paddingTop: 60, gap: SPACING.lg },
  emptyTitle: { fontSize: FONTS.sizes.xl, fontWeight: '700', color: COLORS.textPrimary },
  emptySub: { fontSize: FONTS.sizes.md, color: COLORS.textSecondary, textAlign: 'center', paddingHorizontal: SPACING.xxl },
  emptyBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.xxl, paddingVertical: SPACING.md,
  },
  emptyBtnText: { color: COLORS.white, fontWeight: '700' },
});
