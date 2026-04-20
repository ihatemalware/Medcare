// src/screens/BarcodeScannerScreen.js
import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, SPACING, RADIUS } from '../utils/theme';
import { medicineAPI } from '../services/api';

export default function BarcodeScannerScreen({ navigation }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [looking, setLooking] = useState(false);

  useEffect(() => {
    if (!permission?.granted) requestPermission();
  }, []);

  const handleBarCodeScanned = async ({ data }) => {
    if (scanned || looking) return;
    setScanned(true);
    setLooking(true);

    try {
      // Tra cứu thuốc theo barcode từ API
      const res = await medicineAPI.getByBarcode(data);
      const med = res.data.data;

      navigation.replace('MedicineForm', {
        medicine: null,
        prefill: {
          barcode: data,
          name: med?.name || '',
          genericName: med?.genericName || '',
          manufacturer: med?.manufacturer || '',
          category: med?.category || '',
        },
      });
    } catch (_) {
      // Barcode không tìm thấy trong DB - vẫn điền barcode để nhập tay
      Alert.alert(
        'Không tìm thấy thuốc',
        `Không tìm thấy thông tin cho mã vạch:\n${data}\n\nBạn có thể nhập thủ công.`,
        [
          {
            text: 'Nhập thủ công',
            onPress: () => navigation.replace('MedicineForm', { medicine: null, prefill: { barcode: data } }),
          },
          { text: 'Quét lại', onPress: () => { setScanned(false); setLooking(false); } },
        ]
      );
    }
  };

  if (!permission) return <View style={styles.center} />;
  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Ionicons name="camera-outline" size={64} color={COLORS.textMuted} />
        <Text style={styles.permText}>Cần quyền truy cập camera</Text>
        <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
          <Text style={styles.permBtnText}>Cấp quyền</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
        barcodeScannerSettings={{
          barcodeTypes: ['ean13', 'ean8', 'code128', 'code39', 'upc_a', 'qr'],
        }}
      />

      <View style={styles.overlay}>
        {/* Top bar */}
        <LinearGradient colors={['rgba(0,0,0,0.7)', 'transparent']} style={styles.topGrad}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={COLORS.white} />
          </TouchableOpacity>
          <Text style={styles.topTitle}>Quét mã vạch thuốc</Text>
          <View style={{ width: 44 }} />
        </LinearGradient>

        {/* Scanner frame */}
        <View style={styles.frameArea}>
          <View style={styles.frame}>
            <View style={[styles.corner, styles.tl]} />
            <View style={[styles.corner, styles.tr]} />
            <View style={[styles.corner, styles.bl]} />
            <View style={[styles.corner, styles.br]} />
            {/* Scanning line */}
            <View style={styles.scanLine} />
          </View>
        </View>

        {/* Bottom hint */}
        <LinearGradient colors={['transparent', 'rgba(0,0,0,0.75)']} style={styles.bottomGrad}>
          {looking ? (
            <View style={styles.lookingRow}>
              <ActivityIndicator color={COLORS.white} />
              <Text style={styles.lookingText}>Đang tra cứu thông tin thuốc...</Text>
            </View>
          ) : (
            <>
              <Ionicons name="barcode-outline" size={36} color="rgba(255,255,255,0.8)" />
              <Text style={styles.hint}>Đưa mã vạch thuốc vào khung quét</Text>
              <Text style={styles.hintSub}>Hỗ trợ EAN-13, EAN-8, Code128, QR</Text>
            </>
          )}
        </LinearGradient>
      </View>
    </View>
  );
}

const CORNER = 28;
const styles = StyleSheet.create({
  center: {
    flex: 1, justifyContent: 'center', alignItems: 'center',
    backgroundColor: COLORS.background, gap: SPACING.lg,
  },
  permText: { fontSize: FONTS.sizes.lg, color: COLORS.textSecondary },
  permBtn: {
    backgroundColor: COLORS.accent, borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.xl, paddingVertical: SPACING.md,
  },
  permBtnText: { color: COLORS.white, fontWeight: '700' },
  overlay: { flex: 1, justifyContent: 'space-between' },
  topGrad: {
    paddingTop: 56, paddingBottom: 24, paddingHorizontal: SPACING.xl,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  backBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center',
  },
  topTitle: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.white },
  frameArea: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  frame: { width: 300, height: 160, position: 'relative' },
  corner: { position: 'absolute', width: CORNER, height: CORNER, borderColor: COLORS.accentLight, borderWidth: 3 },
  tl: { top: 0, left: 0, borderRightWidth: 0, borderBottomWidth: 0, borderTopLeftRadius: 4 },
  tr: { top: 0, right: 0, borderLeftWidth: 0, borderBottomWidth: 0, borderTopRightRadius: 4 },
  bl: { bottom: 0, left: 0, borderRightWidth: 0, borderTopWidth: 0, borderBottomLeftRadius: 4 },
  br: { bottom: 0, right: 0, borderLeftWidth: 0, borderTopWidth: 0, borderBottomRightRadius: 4 },
  scanLine: {
    position: 'absolute', left: 8, right: 8,
    top: '50%', height: 2, backgroundColor: COLORS.accent,
    opacity: 0.8,
  },
  bottomGrad: {
    paddingBottom: 60, paddingTop: 24,
    alignItems: 'center', gap: SPACING.sm,
  },
  hint: { fontSize: FONTS.sizes.md, color: 'rgba(255,255,255,0.9)', fontWeight: '600', textAlign: 'center' },
  hintSub: { fontSize: FONTS.sizes.sm, color: 'rgba(255,255,255,0.6)', textAlign: 'center' },
  lookingRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  lookingText: { color: COLORS.white, fontSize: FONTS.sizes.md, fontWeight: '600' },
});
