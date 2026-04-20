// src/screens/MedicineCabinetScreen.js
import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../utils/theme';
import { medicineAPI } from '../services/api';
import { DEMO_MODE } from '../context/AuthContext';
import { getMedicines, deleteMedicine, updateMedicineQty } from '../utils/demoStore';

const CATS = ['Tất cả','Giảm đau','Kháng sinh','Vitamin','Tim mạch','Tiểu đường','Hô hấp','Tiêu hoá','Khác'];

// BE → FE mapping
const mapMedicine = (raw) => ({
  id: raw.id,
  name: raw.name || '',
  genericName: raw.generic_name || raw.genericName || '',
  dosage: raw.dosage || '',
  quantity: raw.quantity ?? 0,
  unit: raw.unit || 'viên',
  expiryDate: raw.expiry_date || raw.expiryDate || '',
  category: raw.category || '',
  barcode: raw.barcode || '',
  manufacturer: raw.manufacturer || '',
  location: raw.location || '',
  notes: raw.notes || '',
});

export default function MedicineCabinetScreen({ navigation }) {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('Tất cả');

  useFocusEffect(useCallback(() => { load(); }, []));

  const load = async () => {
    setLoading(true);
    try {
      if (DEMO_MODE) {
        setMedicines(getMedicines());
      } else {
        const res = await medicineAPI.getAll();
        // BE trả về array trực tiếp
        const raw = Array.isArray(res.data) ? res.data : (res.data?.data || []);
        setMedicines(raw.map(mapMedicine));
      }
    } catch (err) {
      console.error('loadMedicines error:', err?.response?.data || err.message);
      setMedicines([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (med) => {
    Alert.alert('Xoá thuốc', `Xoá "${med.name}" khỏi tủ thuốc?`, [
      { text: 'Huỷ', style: 'cancel' },
      {
        text: 'Xoá', style: 'destructive', onPress: async () => {
          if (DEMO_MODE) { deleteMedicine(med.id); setMedicines(getMedicines()); return; }
          try {
            await medicineAPI.delete(med.id);
            setMedicines((p) => p.filter((m) => m.id !== med.id));
          } catch (err) {
            console.error('deleteMedicine error:', err?.response?.data || err.message);
            Alert.alert('Lỗi', 'Không thể xoá thuốc.');
          }
        }
      },
    ]);
  };

  const handleQty = async (med, delta) => {
    const newQty = Math.max(0, (med.quantity || 0) + delta);
    setMedicines((p) => p.map((m) => m.id === med.id ? { ...m, quantity: newQty } : m));
    if (DEMO_MODE) { updateMedicineQty(med.id, newQty); return; }
    try {
      await medicineAPI.updateQuantity(med.id, newQty);
    } catch (err) {
      console.error('updateQty error:', err?.response?.data || err.message);
      setMedicines((p) => p.map((m) => m.id === med.id ? med : m));
    }
  };

  const getDaysLeft = (dateStr) => {
    if (!dateStr) return 9999;
    return Math.ceil((new Date(dateStr) - new Date()) / (1000 * 3600 * 24));
  };

  const filtered = medicines.filter((m) => {
    const matchCat = cat === 'Tất cả' || m.category === cat;
    const q = search.toLowerCase();
    const matchSearch = (m.name || '').toLowerCase().includes(q) || (m.genericName || '').toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  const expiringSoon = medicines.filter((m) => { const d = getDaysLeft(m.expiryDate); return d > 0 && d <= 30; });
  const lowStock = medicines.filter((m) => (m.quantity || 0) <= 5);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
      <LinearGradient colors={COLORS.gradientAccent} style={styles.header}>
        <Text style={styles.headerTitle}>Tủ thuốc gia đình</Text>
        <Text style={styles.headerSub}>{medicines.length} loại thuốc</Text>
        <View style={styles.headerStats}>
          {expiringSoon.length > 0 && (
            <View style={styles.statBadge}>
              <Ionicons name="warning" size={14} color={COLORS.warning} />
              <Text style={styles.statBadgeText}>{expiringSoon.length} sắp hết hạn</Text>
            </View>
          )}
          {lowStock.length > 0 && (
            <View style={styles.statBadge}>
              <Ionicons name="alert-circle" size={14} color={COLORS.emergency} />
              <Text style={styles.statBadgeText}>{lowStock.length} sắp hết</Text>
            </View>
          )}
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.scanBtn} onPress={() => navigation.navigate('BarcodeScanner')}>
            <Ionicons name="barcode" size={18} color={COLORS.accent} />
            <Text style={styles.scanBtnText}>Quét mã vạch</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('MedicineForm', { medicine: null })}>
            <Ionicons name="add" size={22} color={COLORS.white} />
            <Text style={styles.addBtnText}>Thêm thuốc</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <View style={styles.searchWrap}>
        <Ionicons name="search" size={18} color={COLORS.textMuted} />
        <TextInput style={styles.searchInput} placeholder="Tìm tên thuốc, hoạt chất..."
          placeholderTextColor={COLORS.textMuted} value={search} onChangeText={setSearch} />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}
        contentContainerStyle={{ paddingHorizontal: SPACING.xl, gap: SPACING.sm }}>
        {CATS.map((c) => (
          <TouchableOpacity key={c} style={[styles.catChip, cat === c && styles.catChipActive]} onPress={() => setCat(c)}>
            <Text style={[styles.catText, cat === c && styles.catTextActive]}>{c}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {loading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
      ) : (
        <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
          {filtered.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons name="medkit-outline" size={64} color={COLORS.textMuted} />
              <Text style={styles.emptyTitle}>{medicines.length === 0 ? 'Tủ thuốc trống' : 'Không tìm thấy thuốc'}</Text>
            </View>
          ) : (
            filtered.map((m) => (
              <MedicineCard key={m.id} medicine={m} daysLeft={getDaysLeft(m.expiryDate)}
                onEdit={() => navigation.navigate('MedicineForm', { medicine: m })}
                onDelete={() => handleDelete(m)}
                onQtyUp={() => handleQty(m, 1)}
                onQtyDown={() => handleQty(m, -1)} />
            ))
          )}
          <View style={{ height: 24 }} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function MedicineCard({ medicine: m, daysLeft, onEdit, onDelete, onQtyUp, onQtyDown }) {
  const expired = daysLeft <= 0;
  const warnExpiry = daysLeft <= 30 && !expired;
  const lowStock = (m.quantity || 0) <= 5;
  return (
    <View style={[styles.card, SHADOWS.sm, expired && styles.cardExpired]}>
      <View style={styles.cardTop}>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardName}>{m.name}</Text>
          {m.dosage ? <Text style={styles.cardGeneric}>{m.dosage}</Text> : null}
          {m.genericName ? <Text style={styles.cardGeneric}>{m.genericName}</Text> : null}
          <View style={styles.badges}>
            {m.category ? <View style={styles.catBadge}><Text style={styles.catBadgeText}>{m.category}</Text></View> : null}
            {expired && <View style={[styles.catBadge, styles.badgeDanger]}><Text style={[styles.catBadgeText, { color: COLORS.emergency }]}>Đã hết hạn</Text></View>}
            {warnExpiry && <View style={[styles.catBadge, styles.badgeWarn]}><Text style={[styles.catBadgeText, { color: COLORS.warning }]}>Còn {daysLeft} ngày</Text></View>}
            {lowStock && !expired && <View style={[styles.catBadge, styles.badgeDanger]}><Text style={[styles.catBadgeText, { color: COLORS.emergency }]}>Sắp hết</Text></View>}
          </View>
        </View>
        <View style={styles.qtyControl}>
          <TouchableOpacity style={styles.qtyBtn} onPress={onQtyDown}><Ionicons name="remove" size={18} color={COLORS.primary} /></TouchableOpacity>
          <View style={styles.qtyBox}>
            <Text style={styles.qtyValue}>{m.quantity ?? 0}</Text>
            <Text style={styles.qtyUnit}>{m.unit || 'viên'}</Text>
          </View>
          <TouchableOpacity style={styles.qtyBtn} onPress={onQtyUp}><Ionicons name="add" size={18} color={COLORS.primary} /></TouchableOpacity>
        </View>
      </View>
      <View style={styles.cardFooter}>
        <View style={styles.expiry}>
          <Ionicons name="calendar" size={13} color={expired ? COLORS.emergency : COLORS.textSecondary} />
          <Text style={[styles.expiryText, expired && { color: COLORS.emergency }]}>HSD: {m.expiryDate || 'Chưa có'}</Text>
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
  headerSub: { fontSize: FONTS.sizes.sm, color: 'rgba(255,255,255,0.75)', marginBottom: SPACING.sm },
  headerStats: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.lg },
  statBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: RADIUS.full, paddingHorizontal: SPACING.md, paddingVertical: 4 },
  statBadgeText: { fontSize: FONTS.sizes.xs, color: COLORS.white, fontWeight: '600' },
  headerActions: { flexDirection: 'row', gap: SPACING.md },
  scanBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: COLORS.white, borderRadius: RADIUS.full, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm },
  scanBtnText: { color: COLORS.accent, fontWeight: '700' },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: RADIUS.full, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm },
  addBtnText: { color: COLORS.white, fontWeight: '700' },
  searchWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, margin: SPACING.xl, marginBottom: 0, borderRadius: RADIUS.lg, paddingHorizontal: SPACING.lg, gap: SPACING.sm, ...SHADOWS.sm },
  searchInput: { flex: 1, paddingVertical: SPACING.md, fontSize: FONTS.sizes.md, color: COLORS.textPrimary },
  catScroll: { paddingVertical: SPACING.md, flexGrow: 0, flexShrink: 0 },
  catChip: { borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.full, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm, backgroundColor: COLORS.white, flexShrink: 0 },
  catChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  catText: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, fontWeight: '600' },
  catTextActive: { color: COLORS.white },
  list: { paddingHorizontal: SPACING.xl },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, marginBottom: SPACING.md, overflow: 'hidden' },
  cardExpired: { opacity: 0.7, borderLeftWidth: 4, borderLeftColor: COLORS.emergency },
  cardTop: { flexDirection: 'row', padding: SPACING.lg, gap: SPACING.md, alignItems: 'flex-start' },
  cardName: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.textPrimary },
  cardGeneric: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginTop: 2 },
  badges: { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.sm, flexWrap: 'wrap' },
  catBadge: { backgroundColor: '#EBF3FC', borderRadius: RADIUS.full, paddingHorizontal: SPACING.sm, paddingVertical: 2 },
  catBadgeText: { fontSize: FONTS.sizes.xs, color: COLORS.primary, fontWeight: '700' },
  badgeDanger: { backgroundColor: '#FFEBEE' },
  badgeWarn: { backgroundColor: '#FFF3E0' },
  qtyControl: { alignItems: 'center', gap: 4 },
  qtyBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#EBF3FC', justifyContent: 'center', alignItems: 'center' },
  qtyBox: { alignItems: 'center' },
  qtyValue: { fontSize: FONTS.sizes.xl, fontWeight: '800', color: COLORS.textPrimary },
  qtyUnit: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, borderTopWidth: 1, borderTopColor: COLORS.divider },
  expiry: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  expiryText: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary },
  actions: { flexDirection: 'row', gap: SPACING.md },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  actionText: { fontSize: FONTS.sizes.sm, fontWeight: '600' },
  empty: { alignItems: 'center', paddingTop: 60, gap: SPACING.lg },
  emptyTitle: { fontSize: FONTS.sizes.xl, fontWeight: '700', color: COLORS.textPrimary },
});