const labels = {
  good: 'Baik',
  watch: 'Pantau',
  attention: 'Perhatian',
  normal: 'Normal',
  underweight: 'Kurang',
  overweight: 'Berlebih',
  obesity: 'Obesitas',
  unknown: 'Belum ada'
};

export function StatusBadge({ value }) {
  return <span className={`status-badge ${value || 'unknown'}`}>{labels[value] || value}</span>;
}
