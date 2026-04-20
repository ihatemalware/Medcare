// src/screens/MedicineFormScreen.js
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../utils/theme';
import { medicineAPI } from '../services/api';
import { DEMO_MODE } from '../context/AuthContext';
import { addMedicine, updateMedicine } from '../utils/demoStore';

const CATEGORIES = ['Giảm đau','Kháng sinh','Vitamin','Tim mạch','Tiểu đường','Hô hấp','Tiêu hóa','Khác'];
const UNITS = ['viên','mg','ml','gói','ống','chai'];

export default function MedicineFormScreen({ route, navigation }) {
  const { medicine, prefillBarcode, prefillName } = route.params || {};
  const isEdit = !!medicine;

  const [form, setForm] = useState({
    name: medicine?.name || prefillName || '',
    genericName: medicine?.genericName || '',
    dosage: medicine?.dosage || '',
    barcode: medicine?.barcode || prefillBarcode || '',
    quantity: String(medicine?.quantity ?? '1'),
    unit: medicine?.unit || 'viên',
    expiryDate: medicine?.expiryDate || '',
    category: medicine?.category || '',
    manufacturer: medicine?.manufacturer || '',
    location: medicine?.location || '',
    notes: medicine?.notes || '',
  });
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  // Chuyển DD-MM-YYYY → YYYY-MM-DD
  const parseDate = (str) => {
    if (!str) return null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
    const parts = str.split('-');
    if (parts.length === 3 && parts[2].length === 4) return `${parts[2]}-${parts[1]}-${parts[0]}`;
    return str;
  };

  const handleSave = async () => {
    if (!form.name.trim()) { Alert.alert('Lỗi', 'Nhập tên thuốc'); return; }
    setLoading(true);

    // Payload đúng theo API docs (snake_case)
    const bePayload = {
      name: form.name.trim(),
      dosage: form.dosage || null,
      quantity: parseInt(form.quantity) || 0,
      barcode: form.barcode || null,
      expiry_date: parseDate(form.expiryDate),
      // Các field BE không định nghĩa — gửi thêm không sao (BE sẽ ignore)
      generic_name: form.genericName || null,
      unit: form.unit || null,
      category: form.category || null,
      manufacturer: form.manufacturer || null,
      location: form.location || null,
      notes: form.notes || null,
    };

    try {
      if (DEMO_MODE) {
        const localData = { ...form, quantity: parseInt(form.quantity) || 0, expiryDate: parseDate(form.expiryDate) };
        if (isEdit) updateMedicine(medicine.id, localData);
        else addMedicine(localData);
        navigation.goBack();
        return;
      }

      if (isEdit) await medicineAPI.update(medicine.id, bePayload);
      else await medicineAPI.add(bePayload);
      navigation.goBack();
    } catch (err) {
      console.error('saveMedicine error:', err?.response?.data || err.message);
      Alert.alert('Lỗi', 'Không thể lưu thông tin thuốc. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <View style={styles.toolbar}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: 4 }}>
            <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.toolbarTitle}>{isEdit ? 'Sửa thuốc' : 'Thêm thuốc'}</Text>
          <TouchableOpacity onPress={handleSave} style={[styles.saveBtn, loading && { opacity: 0.6 }]} disabled={loading}>
            {loading ? <ActivityIndicator color={COLORS.white} size={16} /> : <Text style={styles.saveBtnText}>Lưu</Text>}
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          <Section title="Thông tin thuốc" icon="medical">
            <FInput label="Tên thuốc *" placeholder="VD: Metformin 500mg" value={form.name} onChangeText={(v) => set('name', v)} />
            <FInput label="Liều dùng" placeholder="VD: 500mg, 1 viên/lần" value={form.dosage} onChangeText={(v) => set('dosage', v)} />
            <FInput label="Hoạt chất (generic)" placeholder="VD: Metformin" value={form.genericName} onChangeText={(v) => set('genericName', v)} />
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <FInput label="Mã vạch" placeholder="Quét hoặc nhập" value={form.barcode} onChangeText={(v) => set('barcode', v)} keyboardType="number-pad" />
              </View>
              <TouchableOpacity style={styles.scanInline} onPress={() => navigation.navigate('BarcodeScanner', { onScan: (code) => set('barcode', code) })}>
                <Ionicons name="barcode-outline" size={22} color={COLORS.primary} />
              </TouchableOpacity>
            </View>
            <FInput label="Nhà sản xuất" placeholder="VD: Traphaco, Sanofi" value={form.manufacturer} onChangeText={(v) => set('manufacturer', v)} />
            <Text style={styles.fieldLabel}>Danh mục</Text>
            <View style={styles.chipRow}>
              {CATEGORIES.map((c) => (
                <TouchableOpacity key={c} style={[styles.chip, form.category === c && styles.chipActive]} onPress={() => set('category', c)}>
                  <Text style={[styles.chipText, form.category === c && styles.chipTextActive]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Section>

          <Section title="Tồn kho & Hạn dùng" icon="layers">
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <FInput label="Số lượng" placeholder="1" value={form.quantity} onChangeText={(v) => set('quantity', v.replace(/\D/g, ''))} keyboardType="number-pad" />
              </View>
              <View style={{ width: SPACING.lg }} />
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>Đơn vị</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {UNITS.map((u) => (
                    <TouchableOpacity key={u} style={[styles.chip, form.unit === u && styles.chipActive, { marginRight: 6 }]} onPress={() => set('unit', u)}>
                      <Text style={[styles.chipText, form.unit === u && styles.chipTextActive]}>{u}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </View>
            <FInput label="Hạn sử dụng (DD-MM-YYYY)" placeholder="31-12-2026" value={form.expiryDate} onChangeText={(v) => set('expiryDate', v)} />
            <FInput label="Vị trí trong tủ" placeholder="VD: Ngăn 1, Kệ trên" value={form.location} onChangeText={(v) => set('location', v)} />
          </Section>

          <Section title="Ghi chú" icon="document-text">
            <TextInput style={[styles.input, { height: 90, textAlignVertical: 'top' }]}
              placeholder="Hướng dẫn sử dụng, tác dụng phụ..."
              placeholderTextColor={COLORS.textMuted} value={form.notes}
              onChangeText={(v) => set('notes', v)} multiline numberOfLines={4} />
          </Section>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const FInput = ({ label, placeholder, value, onChangeText, keyboardType }) => (
  <View>
    <Text style={styles.fieldLabel}>{label}</Text>
    <TextInput style={styles.input} placeholder={placeholder} placeholderTextColor={COLORS.textMuted}
      value={value} onChangeText={onChangeText} keyboardType={keyboardType || 'default'} />
  </View>
);

const Section = ({ title, icon, children }) => (
  <View style={styles.section}>
    <View style={styles.sectionHeader}>
      <Ionicons name={icon} size={18} color={COLORS.primary} />
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
    <View style={[styles.sectionBody, SHADOWS.sm]}>{children}</View>
  </View>
);

const styles = StyleSheet.create({
  toolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.xl, paddingVertical: SPACING.lg, backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  toolbarTitle: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.textPrimary },
  saveBtn: { backgroundColor: COLORS.accent, borderRadius: RADIUS.full, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm },
  saveBtnText: { color: COLORS.white, fontWeight: '700' },
  scroll: { flex: 1, padding: SPACING.xl },
  section: { marginBottom: SPACING.lg },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.md },
  sectionTitle: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.textPrimary },
  sectionBody: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: SPACING.lg, gap: SPACING.md },
  fieldLabel: { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 6 },
  input: { backgroundColor: COLORS.background, borderRadius: RADIUS.md, borderWidth: 1.5, borderColor: COLORS.border, paddingHorizontal: SPACING.md, paddingVertical: SPACING.md, fontSize: FONTS.sizes.md, color: COLORS.textPrimary },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: SPACING.sm },
  scanInline: { width: 52, height: 52, borderRadius: RADIUS.md, backgroundColor: '#EBF3FC', justifyContent: 'center', alignItems: 'center', marginBottom: 2 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  chip: { borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.full, paddingHorizontal: SPACING.md, paddingVertical: 6, backgroundColor: COLORS.background },
  chipActive: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  chipText: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, fontWeight: '600' },
  chipTextActive: { color: COLORS.white },
});