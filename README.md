# MedCare+

Ứng dụng quản lý sức khỏe cá nhân và gia đình cho cuộc thi **WEBDEV ADVENTURE 2026** (CLB Webdev – UIT).

Repo này là **monorepo**, chứa cả:

- `backend/` – MedCare+ Backend (NestJS + Prisma + PostgreSQL, deploy trên Railway)
- `mobile/` – MedFam Mobile App (React Native + Expo)

---

## Cấu trúc thư mục

```bash
Medcare/
├── backend/      # Backend API (NestJS + Prisma)
└── mobile/       # Mobile app (React Native + Expo)
```

---

## Backend

Code backend nằm trong thư mục [`backend/`](backend/).

### Tech stack chính

- NestJS (Node.js)
- Prisma ORM
- PostgreSQL
- JWT + OTP Auth
- Swagger (OpenAPI)
- Deploy: Railway

### Chạy local

```bash
cd backend
npm install
cp .env.example .env   # tạo file .env và điền DATABASE_URL, JWT_SECRET
npx prisma migrate dev
npm run start:dev      # http://localhost:3000
```

Swagger UI (local):  
`http://localhost:3000/api/docs`

Swagger (production):  
`https://medcare-backend-production.up.railway.app/api/docs`

Chi tiết hơn xem [`backend/README.md`](backend/README.md).

---

## Mobile (MedFam – React Native + Expo)

Code mobile nằm trong thư mục [`mobile/`](mobile/).

### Cấu trúc chính

- `App.js` – entry point
- `src/context/` – AuthContext, FamilyContext
- `src/navigation/` – AppNavigator (Stack + Tabs)
- `src/screens/` – các màn: Login, OTP, Dashboard, Emergency Card, QR Scan, Family, Reminders, Medicine Cabinet, Profile, …
- `src/services/api.js` – cấu hình Axios client, endpoints
- `src/services/notificationService.js` – thông báo local/push
- `src/utils/theme.js` – design system (màu sắc, spacing, font)

### Yêu cầu

- Node.js >= 18
- npm hoặc yarn
- **Expo Go** trên điện thoại (SDK tương ứng với project)
- Điện thoại và máy tính cùng mạng Wi-Fi

### Chạy local

```bash
cd mobile
npm install
```

Cấu hình **API URL** trong `src/services/api.js`:

```js
const BASE_URL = 'https://medcare-backend-production.up.railway.app';
```

Hoặc nếu chạy backend local:

```js
const BASE_URL = 'http://localhost:3000';
```

Sau đó:

```bash
npx expo start -c
```

- Mở ứng dụng **Expo Go** trên điện thoại.
- Quét QR code xuất hiện trong terminal/Expo DevTools để chạy app.

---

## Kết nối FE – BE

Các nhóm endpoint chính (đã map trong `src/services/api.js`):

- Auth:
  - `POST /api/auth/send-otp`
  - `POST /api/auth/verify-otp`
- User:
  - `GET /api/user/profile`
  - `PUT /api/user/profile`
  - `GET /api/user/emergency-card`
  - `PUT /api/user/emergency-card`
- Family:
  - `GET /api/family`
  - `POST /api/family`
  - `PUT /api/family/:id`
  - `DELETE /api/family/:id`
- Reminders:
  - `GET /api/reminder`
  - `POST /api/reminder`
  - `PUT /api/reminder/:id`
  - `DELETE /api/reminder/:id`
- Medicines:
  - `GET /api/medicine`
  - `POST /api/medicine`
  - `PUT /api/medicine/:id`
  - `DELETE /api/medicine/:id`

JWT được lưu bằng SecureStore (Expo) và tự gắn vào mọi request qua Axios interceptor.

---

## Deploy

- **Backend (Production)**:  
  `https://medcare-backend-production.up.railway.app`
- **Swagger (API Docs)**:  
  `https://medcare-backend-production.up.railway.app/api/docs`
- **Mobile**:  
  Chạy bằng Expo Go khi demo, build APK qua EAS nếu cần.

---

## Ghi chú cho BTC

- Repo GitHub duy nhất chứa **toàn bộ source code** FE + BE:  
  `https://github.com/ihatemalware/Medcare`
- Hướng dẫn cài đặt và chạy chi tiết đã có trong:
  - [`backend/README.md`](backend/README.md)
  - [`mobile/README.md`](mobile/README.md)
