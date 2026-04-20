// src/navigation/AppNavigator.js
import React, { useEffect, useRef } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, ActivityIndicator, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '../context/AuthContext';
import { COLORS } from '../utils/theme';

import {
  addNotificationReceivedListener,
  addNotificationResponseListener,
} from '../services/notificationService';

// Screens
import LoginScreen from '../screens/LoginScreen';
import OTPScreen from '../screens/OTPScreen';
import DashboardScreen from '../screens/DashboardScreen';
import EmergencyCardScreen from '../screens/EmergencyCardScreen';
import QRScannerScreen from '../screens/QRScannerScreen';
import FamilyScreen from '../screens/FamilyScreen';
import MemberFormScreen from '../screens/MemberFormScreen';
import RemindersScreen from '../screens/RemindersScreen';
import ReminderFormScreen from '../screens/ReminderFormScreen';
import MedicineCabinetScreen from '../screens/MedicineCabinetScreen';
import MedicineFormScreen from '../screens/MedicineFormScreen';
import BarcodeScannerScreen from '../screens/BarcodeScannerScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const TAB_ICONS = {
  Dashboard: { active: 'home', inactive: 'home-outline' },
  Emergency: { active: 'shield', inactive: 'shield-outline' },
  Family: { active: 'people', inactive: 'people-outline' },
  Medicine: { active: 'medkit', inactive: 'medkit-outline' },
  Profile: { active: 'person', inactive: 'person-outline' },
};

const TAB_LABELS = {
  Dashboard: 'Trang chủ',
  Emergency: 'Khẩn cấp',
  Family: 'Gia đình',
  Medicine: 'Tủ thuốc',
  Profile: 'Cá nhân',
};

// ── Bottom Tab Navigator ──────────────────────────────────────────────────────
function MainTabs() {
  const insets = useSafeAreaInsets();

  // Tính padding đáy thật sự:
  // - iOS: dùng safe area (home indicator)
  // - Android gesture nav: insets.bottom > 0 (thường 24–48dp)
  // - Android 3-button nav: insets.bottom = 0, thêm padding nhỏ
  const bottomPadding = Platform.OS === 'ios'
    ? Math.max(insets.bottom, 16)
    : Math.max(insets.bottom, 8);

  const tabBarHeight = Platform.OS === 'ios'
    ? 49 + bottomPadding
    : 56 + bottomPadding;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          const iconSet = TAB_ICONS[route.name];
          const iconName = focused ? iconSet.active : iconSet.inactive;
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarLabel: ({ focused, color }) => (
          <Text style={{ fontSize: 10, color, fontWeight: focused ? '700' : '400' }}>
            {TAB_LABELS[route.name]}
          </Text>
        ),
        tabBarStyle: {
          backgroundColor: COLORS.white,
          borderTopColor: COLORS.border,
          borderTopWidth: 1,
          // Đẩy nội dung lên trên thanh điều hướng Android
          paddingBottom: bottomPadding,
          paddingTop: 8,
          height: tabBarHeight,
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Emergency" component={EmergencyCardScreen} />
      <Tab.Screen name="Family" component={FamilyScreen} />
      <Tab.Screen name="Medicine" component={MedicineCabinetScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

// ── Auth Stack ────────────────────────────────────────────────────────────────
function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="OTP" component={OTPScreen} />
    </Stack.Navigator>
  );
}

// ── Main App Stack ────────────────────────────────────────────────────────────
function AppStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Main" component={MainTabs} />
      <Stack.Screen name="QRScanner" component={QRScannerScreen} />
      <Stack.Screen name="Reminders" component={RemindersScreen} />
      <Stack.Screen name="MemberForm" component={MemberFormScreen} />
      <Stack.Screen name="ReminderForm" component={ReminderFormScreen} />
      <Stack.Screen name="MedicineForm" component={MedicineFormScreen} />
      <Stack.Screen name="BarcodeScanner" component={BarcodeScannerScreen} />
    </Stack.Navigator>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────────
export default function AppNavigator() {
  const { isAuthenticated, loading } = useAuth();
  const navigationRef = useRef(null);

  useEffect(() => {
    const sub = addNotificationResponseListener((response) => {
      const data = response.notification.request.content.data;
      if (data?.type === 'reminder' && navigationRef.current) {
        navigationRef.current.navigate('Main', { screen: 'Medicine' });
      }
    });
    return () => sub.remove();
  }, []);

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer ref={navigationRef}>
      {isAuthenticated ? <AppStack /> : <AuthStack />}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
});