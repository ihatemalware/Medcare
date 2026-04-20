const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// 🔐 Lưu OTP tạm (fake DB)
const otpStore = {};

// 📲 API gửi OTP
app.post('/api/auth/send-otp', (req, res) => {
  const { phone } = req.body;

  if (!phone) {
    return res.status(400).json({ message: 'Thiếu số điện thoại' });
  }

  // Generate OTP 6 số
  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  // Lưu OTP + expire (5 phút)
  otpStore[phone] = {
    otp,
    expiresAt: Date.now() + 5 * 60 * 1000,
  };

  console.log(`📲 OTP cho ${phone}: ${otp}`);

  // ⚠️ Demo: trả OTP về luôn (thực tế thì không trả)
  res.json({
    message: 'OTP đã được gửi',
    otp, // 👉 để test nhanh
  });
});

// ✅ API verify OTP
app.post('/api/auth/verify-otp', (req, res) => {
  const { phone, otp } = req.body;

  const record = otpStore[phone];

  if (!record) {
    return res.status(400).json({ message: 'Chưa gửi OTP' });
  }

  if (Date.now() > record.expiresAt) {
    return res.status(400).json({ message: 'OTP đã hết hạn' });
  }

  if (record.otp !== otp) {
    return res.status(400).json({ message: 'OTP không đúng' });
  }

  // ✅ Xóa OTP sau khi dùng
  delete otpStore[phone];

  res.json({
    message: 'Xác thực thành công',
    user: {
      id: 1,
      phone,
      fullName: 'Nguyễn Văn A',
    },
    token: 'fake-token',
  });
});

// 🚀 Start server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server chạy tại http://localhost:${PORT}`);
});