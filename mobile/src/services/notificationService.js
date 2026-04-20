// src/services/notificationService.js
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';


// Cấu hình hiển thị notification khi app đang mở
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

// ── Xin quyền & lấy Push Token ───────────────────────────────────────────────
export async function registerForPushNotifications() {
  if (isExpoGo) return null;
  if (!Device.isDevice) return null;

  const { status: existing } = await Notifications.getPermissionsAsync();
  let finalStatus = existing;

  if (existing !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') return null;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('reminders', {
      name: 'Nhắc uống thuốc',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#0F4C81',
      sound: 'default',
    });
    await Notifications.setNotificationChannelAsync('emergency', {
      name: 'Cảnh báo khẩn cấp',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 500, 200, 500],
      lightColor: '#E53935',
      sound: 'default',
    });
  }

  const token = (await Notifications.getExpoPushTokenAsync()).data;
  return token;
}

// ── Local Notification: nhắc uống thuốc ─────────────────────────────────────
export async function scheduleReminderNotification({ id, title, body, hour, minute, days }) {
  // days: mảng số [1-7] (1=CN, 2=T2, ..., 7=T7)
  const scheduledIds = [];

  for (const day of days) {
    const notifId = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: 'default',
        data: { reminderId: id, type: 'reminder' },
        channelId: 'reminders',
      },
      trigger: {
        weekday: day,
        hour,
        minute,
        repeats: true,
      },
    });
    scheduledIds.push(notifId);
  }

  return scheduledIds;
}

// ── Hủy notification theo ID ─────────────────────────────────────────────────
export async function cancelReminderNotification(notifIds = []) {
  for (const id of notifIds) {
    try {
      await Notifications.cancelScheduledNotificationAsync(id);
    } catch (_) {}
  }
}

// ── Hủy tất cả ───────────────────────────────────────────────────────────────
export async function cancelAllNotifications() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

// ── Notification ngay lập tức (test / cảnh báo) ──────────────────────────────
export async function sendImmediateNotification({ title, body, data = {} }) {
  await Notifications.scheduleNotificationAsync({
    content: { title, body, data, sound: 'default' },
    trigger: null,
  });
}

// ── Listener helpers ─────────────────────────────────────────────────────────
export function addNotificationReceivedListener(handler) {
  return Notifications.addNotificationReceivedListener(handler);
}

export function addNotificationResponseListener(handler) {
  return Notifications.addNotificationResponseReceivedListener(handler);
}
