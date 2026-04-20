// src/utils/demoStore.js
// Simple in-memory store để share state giữa các màn hình trong DEMO_MODE

let _medicines = [
  { id:'1', name:'Paracetamol 500mg', genericName:'Paracetamol', quantity:20, unit:'viên', expiryDate:'2026-12-31', category:'Giảm đau', location:'Ngăn 1', barcode:'8934588012345' },
  { id:'2', name:'Amoxicillin 250mg', genericName:'Amoxicillin', quantity:5, unit:'viên', expiryDate:'2025-06-15', category:'Kháng sinh', location:'Ngăn 2', barcode:'' },
  { id:'3', name:'Vitamin C 1000mg', genericName:'Ascorbic Acid', quantity:3, unit:'viên', expiryDate:'2025-08-01', category:'Vitamin', location:'Ngăn 3', barcode:'' },
  { id:'4', name:'Amlodipine 5mg', genericName:'Amlodipine', quantity:30, unit:'viên', expiryDate:'2027-03-20', category:'Tim mạch', location:'Ngăn 1', barcode:'' },
  { id:'5', name:'Metformin 500mg', genericName:'Metformin HCl', quantity:45, unit:'viên', expiryDate:'2026-09-10', category:'Tiểu đường', location:'Ngăn 2', barcode:'' },
];
let _medIdCounter = 10;

let _reminders = [];
let _remIdCounter = 10;

// ── Medicine ──────────────────────────────────────────────────────────────────
export const getMedicines = () => [..._medicines];

export const addMedicine = (data) => {
  const item = { ...data, id: String(++_medIdCounter) };
  _medicines = [..._medicines, item];
  return item;
};

export const updateMedicine = (id, data) => {
  _medicines = _medicines.map((m) => m.id === id ? { ...m, ...data } : m);
};

export const deleteMedicine = (id) => {
  _medicines = _medicines.filter((m) => m.id !== id);
};

export const updateMedicineQty = (id, qty) => {
  _medicines = _medicines.map((m) => m.id === id ? { ...m, quantity: qty } : m);
};

// ── Reminders ─────────────────────────────────────────────────────────────────
export const getReminders = () => [..._reminders];

export const addReminder = (data) => {
  const item = { ...data, id: String(++_remIdCounter), active: true };
  _reminders = [..._reminders, item];
  return item;
};

export const updateReminder = (id, data) => {
  _reminders = _reminders.map((r) => r.id === id ? { ...r, ...data } : r);
};

export const deleteReminder = (id) => {
  _reminders = _reminders.filter((r) => r.id !== id);
};