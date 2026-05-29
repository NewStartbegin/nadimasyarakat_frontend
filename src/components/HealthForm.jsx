import { useMemo, useState } from 'react';
import { Save } from 'lucide-react';
import { calculateBmi, getBmiStatus } from '../services/healthUtils.js';
import { StatusBadge } from './StatusBadge.jsx';

const initialForm = {
  height_cm: '',
  weight_kg: '',
  systolic_bp: '',
  diastolic_bp: '',
  heart_rate: '',
  blood_sugar: '',
  temperature: '',
  recorded_at: '',
  notes: ''
};

export function HealthForm({ onSubmit }) {
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const bmi = useMemo(() => calculateBmi(form.weight_kg, form.height_cm), [form.weight_kg, form.height_cm]);
  const bmiStatus = getBmiStatus(bmi);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setErrorMessage('');

    try {
      await onSubmit(form);
      setForm(initialForm);
    } catch (error) {
      setErrorMessage(error.response?.data?.message || error.message || 'Data kesehatan gagal disimpan.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <h2>Input Data Kesehatan</h2>
          <p>Catatan dasar kondisi tubuh</p>
        </div>
        <div className="bmi-preview">
          <span>BMI</span>
          <strong>{bmi || '-'}</strong>
          <StatusBadge value={bmiStatus} />
        </div>
      </div>

      <form className="health-form" onSubmit={submit}>
        <label>
          Tinggi badan
          <input name="height_cm" type="number" min="40" max="250" placeholder="cm" required value={form.height_cm} onChange={updateField} />
        </label>
        <label>
          Berat badan
          <input name="weight_kg" type="number" min="2" max="400" placeholder="kg" required value={form.weight_kg} onChange={updateField} />
        </label>
        <label>
          Sistolik
          <input name="systolic_bp" type="number" min="60" max="250" placeholder="mmHg" value={form.systolic_bp} onChange={updateField} />
        </label>
        <label>
          Diastolik
          <input name="diastolic_bp" type="number" min="40" max="160" placeholder="mmHg" value={form.diastolic_bp} onChange={updateField} />
        </label>
        <label>
          Detak jantung
          <input name="heart_rate" type="number" min="30" max="220" placeholder="bpm" value={form.heart_rate} onChange={updateField} />
        </label>
        <label>
          Gula darah
          <input name="blood_sugar" type="number" min="30" max="600" placeholder="mg/dL" value={form.blood_sugar} onChange={updateField} />
        </label>
        <label>
          Suhu tubuh
          <input name="temperature" type="number" min="30" max="45" step="0.1" placeholder="C" value={form.temperature} onChange={updateField} />
        </label>
        <label>
          Tanggal
          <input name="recorded_at" type="datetime-local" value={form.recorded_at} onChange={updateField} />
        </label>
        <label className="wide-field">
          Catatan
          <textarea name="notes" rows="3" placeholder="Aktivitas, keluhan, atau catatan pemeriksaan" value={form.notes} onChange={updateField} />
        </label>
        {errorMessage && <p className="form-error wide-field">{errorMessage}</p>}
        <button className="primary-button wide-button" type="submit" disabled={saving}>
          <Save size={18} aria-hidden="true" />
          {saving ? 'Menyimpan' : 'Simpan data'}
        </button>
      </form>
    </section>
  );
}
