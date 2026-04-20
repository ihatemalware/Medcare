// src/context/FamilyContext.js
import React, { createContext, useContext, useState, useCallback } from 'react';
import { familyAPI } from '../services/api';
import { DEMO_MODE } from './AuthContext';

const FamilyContext = createContext(null);

export const useFamily = () => {
  const ctx = useContext(FamilyContext);
  if (!ctx) throw new Error('useFamily phải dùng trong FamilyProvider');
  return ctx;
};

let _demoIdCounter = 100;
const demoId = () => String(++_demoIdCounter);

// BE → FE mapping
const mapMember = (raw) => ({
  id: raw.id,
  fullName: raw.full_name || raw.fullName || '',
  relation: raw.relationship || raw.relation || '',
  dob: raw.date_of_birth || raw.dob || '',
  phone: raw.phone || '',
  bloodType: raw.blood_type || raw.bloodType || '',
  allergies: raw.allergies || '',
  chronicDiseases: raw.chronic_diseases || raw.chronicDiseases || '',
  currentMeds: raw.current_medicines || raw.currentMeds || '',
  insuranceNumber: raw.insurance_number || raw.insuranceNumber || '',
  emergencyContactName: raw.emergency_contact_name || raw.emergencyContactName || '',
  emergencyContactPhone: raw.emergency_contact_phone || raw.emergencyContactPhone || '',
  notes: raw.notes || '',
});

// FE → BE mapping
const toPayload = (form) => ({
  name: form.fullName,
  relation: form.relation,
  date_of_birth: form.dob || null,
  phone: form.phone || null,
  blood_type: form.bloodType || null,
  allergies: form.allergies || null,
  chronic_diseases: form.chronicDiseases || null,
  current_medicines: form.currentMeds || null,
  insurance_number: form.insuranceNumber || null,
  emergency_contact_name: form.emergencyContactName || null,
  emergency_contact_phone: form.emergencyContactPhone || null,
  notes: form.notes || null,
});

export const FamilyProvider = ({ children }) => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchMembers = useCallback(async () => {
    setLoading(true);
    try {
      if (DEMO_MODE) {
        // Giữ nguyên state trong demo
      } else {
        const res = await familyAPI.getMembers();
        // BE trả về array trực tiếp
        const raw = Array.isArray(res.data) ? res.data : (res.data?.data || []);
        setMembers(raw.map(mapMember));
      }
    } catch (err) {
      console.error('fetchMembers error:', err?.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const addMember = async (form) => {
    if (DEMO_MODE) {
      const newMember = { ...form, id: demoId() };
      setMembers((prev) => [...prev, newMember]);
      return newMember;
    }
    const res = await familyAPI.addMember(toPayload(form));
    const raw = res.data?.data || res.data;
    const newMember = mapMember(Array.isArray(raw) ? raw[0] : raw);
    setMembers((prev) => [...prev, newMember]);
    return newMember;
  };

  const updateMember = async (id, form) => {
    if (DEMO_MODE) {
      const updated = { ...form, id };
      setMembers((prev) => prev.map((m) => (m.id === id ? updated : m)));
      return updated;
    }
    const res = await familyAPI.updateMember(id, toPayload(form));
    const raw = res.data?.data || res.data;
    const updated = mapMember(Array.isArray(raw) ? raw[0] : raw);
    setMembers((prev) => prev.map((m) => (m.id === id ? updated : m)));
    return updated;
  };

  const deleteMember = async (id) => {
    if (DEMO_MODE) {
      setMembers((prev) => prev.filter((m) => m.id !== id));
      return;
    }
    await familyAPI.deleteMember(id);
    setMembers((prev) => prev.filter((m) => m.id !== id));
  };

  return (
    <FamilyContext.Provider value={{ members, loading, fetchMembers, addMember, updateMember, deleteMember }}>
      {children}
    </FamilyContext.Provider>
  );
};