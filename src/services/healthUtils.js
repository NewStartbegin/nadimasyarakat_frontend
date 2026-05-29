export const calculateBmi = (weightKg, heightCm) => {
  const weight = Number(weightKg);
  const height = Number(heightCm);

  if (!weight || !height) return null;

  const heightMeters = height / 100;
  return Number((weight / (heightMeters * heightMeters)).toFixed(1));
};

export const getBmiStatus = (bmi) => {
  if (!bmi) return 'unknown';
  if (bmi < 18.5) return 'underweight';
  if (bmi < 25) return 'normal';
  if (bmi < 30) return 'overweight';
  return 'obesity';
};

export const getHealthSignal = ({ bmi, systolic_bp, diastolic_bp, temperature }) => {
  if (bmi >= 30 || bmi < 18.5 || systolic_bp >= 140 || diastolic_bp >= 90 || temperature >= 38) {
    return 'attention';
  }

  if (bmi >= 25 || systolic_bp >= 130 || diastolic_bp >= 80) {
    return 'watch';
  }

  return 'good';
};

export const buildRecordPayload = (payload) => {
  const bmi = calculateBmi(payload.weight_kg, payload.height_cm);
  const bmi_status = getBmiStatus(bmi);
  const health_signal = getHealthSignal({
    bmi,
    systolic_bp: Number(payload.systolic_bp || 0),
    diastolic_bp: Number(payload.diastolic_bp || 0),
    temperature: Number(payload.temperature || 0)
  });

  return {
    height_cm: Number(payload.height_cm),
    weight_kg: Number(payload.weight_kg),
    bmi,
    bmi_status,
    health_signal,
    systolic_bp: payload.systolic_bp ? Number(payload.systolic_bp) : null,
    diastolic_bp: payload.diastolic_bp ? Number(payload.diastolic_bp) : null,
    heart_rate: payload.heart_rate ? Number(payload.heart_rate) : null,
    blood_sugar: payload.blood_sugar ? Number(payload.blood_sugar) : null,
    temperature: payload.temperature ? Number(payload.temperature) : null,
    notes: payload.notes || '',
    recorded_at: payload.recorded_at || null
  };
};

export const formatDate = (value) =>
  new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(new Date(value));

export const formatChartDate = (value) =>
  new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short'
  }).format(new Date(value));
