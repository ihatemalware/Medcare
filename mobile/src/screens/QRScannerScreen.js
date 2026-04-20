// src/screens/QRScannerScreen.js
import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Alert, Modal, ScrollView,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../utils/theme';

export default function QRScannerScreen({ navigation }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [result, setResult] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    if (!permission?.granted) requestPermission();
  }, []);

  const handleBarCodeScanned = ({ type, data }) => {
    if (scanned) return;
    setScanned(true);

    try {
      const parsed = JSON.parse(data);
      if (parsed.type === 'MEDFAM_EMERGENCY') {
        setResult({ type: 'emergency', data: parsed.data, raw: data });
        setModalVisible(true);
      } else {
        setResult({ type: 'unknown', raw: data });
        setModalVisible(true);
      }
    } catch (_) {
      setResult({ type: 'unknown', raw: data });
      setModalVisible(true);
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
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
      />

      {/* Overlay */}
      <View style={styles.overlay}>
        {/* Top bar */}
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={COLORS.white} />
          </TouchableOpacity>
          <Text style={styles.topTitle}>Quét mã QR</Text>
          <View style={{ width: 44 }} />
        </View>

        {/* Scanner frame */}
        <View style={styles.frameWrapper}>
          <View style={styles.frame}>
            <View style={[styles.corner, styles.tl]} />
            <View style={[styles.corner, styles.tr]} />
            <View style={[styles.corner, styles.bl]} />
            <View style={[styles.corner, styles.br]} />
          </View>
        </View>

        <Text style={styles.hint}>Đưa mã QR thẻ khẩn cấp vào khung quét</Text>
      </View>

      {/* Result Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalBg}>
          <View style={styles.resultCard}>
            {result?.type === 'emergency' ? (
              <>
                <View style={styles.emergencyHeader}>
                  <Ionicons name="shield" size={28} color={COLORS.emergency} />
                  <Text style={styles.emergencyTitle}>Thẻ Khẩn Cấp Y Tế</Text>
                </View>
                <ScrollView style={{ maxHeight: 380 }} showsVerticalScrollIndicator={false}>
                  <EmergencyRow label="Họ tên" value={result.data?.fullName} />
                  <EmergencyRow label="Ngày sinh" value={result.data?.dob} />
                  <EmergencyRow label="Nhóm máu" value={result.data?.bloodType} highlight />
                  <EmergencyRow label="Dị ứng" value={result.data?.allergies} danger />
                  <EmergencyRow label="Bệnh mạn tính" value={result.data?.chronicDiseases} />
                  <EmergencyRow label="Thuốc đang dùng" value={result.data?.currentMeds} />
                  <EmergencyRow label="Liên hệ 1" value={`${result.data?.emergencyContact1Name || ''} - ${result.data?.emergencyContact1Phone || ''}`} />
                  <EmergencyRow label="Liên hệ 2" value={`${result.data?.emergencyContact2Name || ''} - ${result.data?.emergencyContact2Phone || ''}`} />
                  <EmergencyRow label="BHYT" value={result.data?.insuranceNumber} />
                  {result.data?.notes && <EmergencyRow label="Ghi chú" value={result.data.notes} danger />}
                </ScrollView>
              </>
            ) : (
              <>
                <Ionicons name="qr-code" size={32} color={COLORS.textSecondary} />
                <Text style={styles.unknownTitle}>Nội dung QR</Text>
                <Text style={styles.unknownData}>{result?.raw}</Text>
              </>
            )}

            <TouchableOpacity
              style={styles.scanAgainBtn}
              onPress={() => { setModalVisible(false); setScanned(false); }}
            >
              <Text style={styles.scanAgainText}>Quét lại</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function EmergencyRow({ label, value, highlight, danger }) {
  if (!value) return null;
  return (
    <View style={[styles.eRow, danger && styles.eRowDanger]}>
      <Text style={styles.eLabel}>{label}</Text>
      <Text style={[styles.eValue, highlight && styles.eValueHighlight, danger && styles.eValueDanger]}>
        {value}
      </Text>
    </View>
  );
}

const CORNER_SIZE = 24;
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background, gap: SPACING.lg },
  permText: { fontSize: FONTS.sizes.lg, color: COLORS.textSecondary },
  permBtn: { backgroundColor: COLORS.primary, borderRadius: RADIUS.md, paddingHorizontal: SPACING.xl, paddingVertical: SPACING.md },
  permBtnText: { color: COLORS.white, fontWeight: '700' },
  overlay: { flex: 1, justifyContent: 'space-between', alignItems: 'center', paddingBottom: 60 },
  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    width: '100%', paddingTop: 60, paddingHorizontal: SPACING.xl,
  },
  backBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center',
  },
  topTitle: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.white },
  frameWrapper: { flex: 1, justifyContent: 'center' },
  frame: { width: 260, height: 260 },
  corner: {
    position: 'absolute', width: CORNER_SIZE, height: CORNER_SIZE,
    borderColor: COLORS.white, borderWidth: 3,
  },
  tl: { top: 0, left: 0, borderRightWidth: 0, borderBottomWidth: 0, borderTopLeftRadius: 4 },
  tr: { top: 0, right: 0, borderLeftWidth: 0, borderBottomWidth: 0, borderTopRightRadius: 4 },
  bl: { bottom: 0, left: 0, borderRightWidth: 0, borderTopWidth: 0, borderBottomLeftRadius: 4 },
  br: { bottom: 0, right: 0, borderLeftWidth: 0, borderTopWidth: 0, borderBottomRightRadius: 4 },
  hint: { fontSize: FONTS.sizes.sm, color: 'rgba(255,255,255,0.8)', textAlign: 'center', paddingHorizontal: SPACING.xxxl },
  // Modal
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  resultCard: {
    backgroundColor: COLORS.white, borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: SPACING.xxl, paddingBottom: 40, alignItems: 'center',
  },
  emergencyHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, marginBottom: SPACING.lg },
  emergencyTitle: { fontSize: FONTS.sizes.xl, fontWeight: '800', color: COLORS.emergency },
  eRow: {
    width: '100%', flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: SPACING.sm, borderBottomWidth: 1, borderBottomColor: COLORS.divider,
  },
  eRowDanger: { backgroundColor: '#FFF5F5', borderRadius: RADIUS.sm, paddingHorizontal: SPACING.sm },
  eLabel: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, flex: 1 },
  eValue: { fontSize: FONTS.sizes.sm, color: COLORS.textPrimary, fontWeight: '600', flex: 2, textAlign: 'right' },
  eValueHighlight: { color: COLORS.emergency, fontSize: FONTS.sizes.lg, fontWeight: '800' },
  eValueDanger: { color: COLORS.emergency, fontWeight: '700' },
  unknownTitle: { fontSize: FONTS.sizes.xl, fontWeight: '700', color: COLORS.textPrimary, marginTop: SPACING.md },
  unknownData: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, textAlign: 'center', marginTop: SPACING.sm },
  scanAgainBtn: {
    marginTop: SPACING.xl, backgroundColor: COLORS.primary, borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.xxl, paddingVertical: SPACING.md,
  },
  scanAgainText: { color: COLORS.white, fontWeight: '700', fontSize: FONTS.sizes.md },
});
