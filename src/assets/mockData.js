import { evidenceArticles } from './articleData.js';

export const mockRecords = [
  {
    id: 1,
    height_cm: 170,
    weight_kg: 68,
    bmi: 23.5,
    bmi_status: 'normal',
    health_signal: 'good',
    systolic_bp: 118,
    diastolic_bp: 76,
    heart_rate: 72,
    blood_sugar: 96,
    temperature: 36.6,
    recorded_at: '2026-05-24T09:00:00.000Z',
    notes: 'Kondisi stabil'
  },
  {
    id: 2,
    height_cm: 170,
    weight_kg: 71,
    bmi: 24.6,
    bmi_status: 'normal',
    health_signal: 'watch',
    systolic_bp: 132,
    diastolic_bp: 84,
    heart_rate: 80,
    blood_sugar: 108,
    temperature: 36.9,
    recorded_at: '2026-05-17T09:00:00.000Z',
    notes: 'Perlu kurangi garam'
  },
  {
    id: 3,
    height_cm: 170,
    weight_kg: 73,
    bmi: 25.3,
    bmi_status: 'overweight',
    health_signal: 'watch',
    systolic_bp: 128,
    diastolic_bp: 82,
    heart_rate: 78,
    blood_sugar: 102,
    temperature: 36.7,
    recorded_at: '2026-05-10T09:00:00.000Z',
    notes: 'Aktivitas fisik sedang'
  },
  {
    id: 4,
    height_cm: 170,
    weight_kg: 69,
    bmi: 23.9,
    bmi_status: 'normal',
    health_signal: 'good',
    systolic_bp: 116,
    diastolic_bp: 75,
    heart_rate: 70,
    blood_sugar: 92,
    temperature: 36.5,
    recorded_at: '2026-05-03T09:00:00.000Z',
    notes: 'Tidur cukup'
  }
];

export const mockArticles = evidenceArticles;
