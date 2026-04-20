
---

# MedFam - Mobile App (React Native + Expo)

Ứng dụng quản lý sức khoẻ gia đình cho cuộc thi DevWeb 2026.

---

## Cấu trúc dự án

```
HealthApp/
├── App.js                        # Entry point
├── app.json                      # Expo config
├── eas.json                      # EAS Build config (xuất APK)
├── package.json
├── babel.config.js
└── src/
    ├── context/
    │   ├── AuthContext.js        # Global auth state (login/logout)
    │   └── FamilyContext.js      # Global family members state
    ├── navigation/
    │   └── AppNavigator.js       # Stack + Tab navigation
    ├── screens/
    │   ├── LoginScreen.js        # Giai đoạn 1: Đăng nhập (SĐT)
    │   ├── OTPScreen.js          # Giai đoạn 1: Xác thực OTP
    │   ├── DashboardScreen.js    # Giai đoạn 1: Trang chủ (mock data)
    │   ├── EmergencyCardScreen.js# Giai đoạn 2: Thẻ khẩn cấp + QR
    │   ├── QRScannerScreen.js    # Giai đoạn 2: Quét mã QR
    │   ├── FamilyScreen.js       # Giai đoạn 3: Quản lý gia đình
    │   ├── MemberFormScreen.js   # Giai đoạn 3: Thêm/sửa thành viên
    │   ├── RemindersScreen.js    # Giai đoạn 3: Danh sách nhắc nhở
    │   ├── ReminderFormScreen.js # Giai đoạn 3: Tạo/sửa nhắc nhở
    │   ├── MedicineCabinetScreen.js # Giai đoạn 4: Tủ thuốc
    │   ├── MedicineFormScreen.js # Giai đoạn 4: Thêm/sửa thuốc
    │   ├── BarcodeScannerScreen.js  # Giai đoạn 4: Quét mã vạch thuốc
    │   └── ProfileScreen.js      # Giai đoạn 5: Trang cá nhân
    ├── services/
    │   ├── api.js                # Axios client + tất cả API endpoints
    │   └── notificationService.js# Push + Local notifications
    └── utils/
        └── theme.js              # Design system: màu, font, spacing
```

---

## Cài đặt & chạy

### Yêu cầu
- Node.js >= 18
- npm hoặc yarn
- **Expo Go SDK 54** trên điện thoại (Android/iOS) — tải từ Google Play hoặc App Store

### Bước 1: Cài dependencies
```bash
cd HealthApp
npm install
```

### Bước 2: Cấu hình API URL
Mở `src/services/api.js` và thay `BASE_URL` bằng URL backend thật:
```js
const BASE_URL = 'https://your-backend-url.com/api/v1';
```

### Bước 3: Chạy dev server
```bash
npx expo start -c
```

Sau khi terminal hiển thị mã QR, mở **Expo Go** trên điện thoại và quét mã QR trực tiếp trong terminal (hoặc trong cửa sổ trình duyệt nếu tự động mở).

> 💡 **Tip:** Máy tính và điện thoại phải cùng mạng Wi-Fi để kết nối được.

---

## Xuất APK (Giai đoạn 5)

### Cài EAS CLI
```bash
npm install -g eas-cli
eas login
```

### Build APK
```bash
eas build -p android --profile apk
```

File APK sẽ được tải về sau khi build xong.

---

## Kết nối với Backend

### API Contract (đã implement sẵn trong `src/services/api.js`)

| Module | Endpoint | Method |
|--------|----------|--------|
| Auth | `/auth/send-otp` | POST |
| Auth | `/auth/verify-otp` | POST |
| User | `/user/profile` | GET/PUT |
| User | `/user/emergency-card` | GET/PUT |
| Family | `/family/members` | GET/POST |
| Family | `/family/members/:id` | PUT/DELETE |
| Reminder | `/reminders` | GET/POST |
| Reminder | `/reminders/:id` | PUT/DELETE |
| Medicine | `/medicines` | GET/POST |
| Medicine | `/medicines/barcode/:code` | GET |
| Medicine | `/medicines/:id` | PUT/DELETE |
| Medicine | `/medicines/:id/quantity` | PATCH |

### JWT Auth
Token được lưu trong `SecureStore` và tự động gắn vào mọi request qua Axios interceptor.

---

## Tính năng đã hoàn thiện

### Giai đoạn 1 ✅
- [x] Init project Expo với cấu trúc đầy đủ
- [x] Navigation: Stack (Auth) + Bottom Tab (Main)
- [x] Màn hình Đăng nhập (SĐT + OTP)
- [x] Dashboard với mock data + refresh

### Giai đoạn 2 ✅
- [x] Gắn API đăng nhập thật (OTP flow)
- [x] Màn hình Thẻ khẩn cấp với QR Code (react-native-qrcode-svg)
- [x] Màn hình Quét QR (đọc thẻ khẩn cấp)
- [x] Parse và hiển thị thông tin khẩn cấp từ QR

### Giai đoạn 3 ✅
- [x] Quản lý thành viên gia đình (thêm/sửa/xoá)
- [x] Form thành viên với nhóm máu, bệnh mạn tính, dị ứng
- [x] Push Notification (đăng ký token, gửi lên server)
- [x] Local Notification lặp theo lịch (scheduleNotificationAsync)
- [x] Màn hình nhắc nhở với bật/tắt từng nhắc

### Giai đoạn 4 ✅
- [x] Tủ thuốc với tìm kiếm + lọc theo danh mục
- [x] Camera quét mã vạch thuốc (EAN-13/128/QR)
- [x] Tra cứu thuốc theo barcode từ API
- [x] Cập nhật số lượng thuốc nhanh (nút +/-)
- [x] Cảnh báo thuốc sắp hết hạn / hết hàng

### Giai đoạn 5 ✅
- [x] Polish UI: consistent spacing/font/color system
- [x] try/catch toàn bộ API calls (app không crash khi mất mạng)
- [x] Fallback mock data khi API chưa sẵn sàng
- [x] EAS build config để xuất APK

---

## Ghi chú kỹ thuật

- **Mock data**: Tất cả màn hình đều có fallback mock data → app chạy được kể cả khi backend chưa xong
- **Error handling**: Mọi API call đều bọc try/catch, lỗi hiển thị Alert thân thiện
- **Notification**: Dùng `expo-notifications` với channel riêng cho reminders và emergencies
- **Security**: JWT lưu trong `expo-secure-store` (encrypted), không lưu trong AsyncStorage
- **Offline**: App không crash khi mất kết nối, giữ data đã load

---

