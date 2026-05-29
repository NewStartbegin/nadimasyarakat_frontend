import { Activity, HeartPulse, Scale, Thermometer, Users } from 'lucide-react';
import { HealthChart } from '../components/HealthChart.jsx';
import { HealthForm } from '../components/HealthForm.jsx';
import { HealthTable } from '../components/HealthTable.jsx';
import { StatCard } from '../components/StatCard.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';

const referenceRows = [
  { age: '10 tahun', bmi: 'Persentil 5-<85', pulse: '60-100 bpm', sugar: '70-99 mg/dL' },
  { age: '20 tahun', bmi: '18.5-24.9', pulse: '60-100 bpm', sugar: '70-99 mg/dL' },
  { age: '30 tahun', bmi: '18.5-24.9', pulse: '60-100 bpm', sugar: '70-99 mg/dL' },
  { age: '40 tahun', bmi: '18.5-24.9', pulse: '60-100 bpm', sugar: '70-99 mg/dL' },
  { age: '50 tahun', bmi: '18.5-24.9', pulse: '60-100 bpm', sugar: '70-99 mg/dL' },
  { age: '60 tahun', bmi: '18.5-24.9', pulse: '60-100 bpm', sugar: '70-99 mg/dL' },
  { age: '70+ tahun', bmi: '18.5-24.9', pulse: '60-100 bpm', sugar: '70-99 mg/dL' }
];

export function DashboardPage({ records, stats, onCreateRecord, mode }) {
  const latest = stats.latest;

  return (
    <div className="page-stack">
      <section className="summary-grid">
        <StatCard
          icon={Scale}
          title="Rata-rata BMI"
          value={stats.averageBmi}
          helper="Indeks massa tubuh"
          tone="blue"
        />
        <StatCard
          icon={HeartPulse}
          title="Tekanan Darah"
          value={latest ? `${latest.systolic_bp || '-'} / ${latest.diastolic_bp || '-'}` : '-'}
          helper="Pemeriksaan terbaru"
          tone="green"
        />
        <StatCard
          icon={Activity}
          title="Detak Jantung"
          value={latest?.heart_rate ? `${latest.heart_rate} bpm` : '-'}
          helper="Pemeriksaan terbaru"
          tone="red"
        />
        <StatCard
          icon={Users}
          title="Total Catatan"
          value={stats.totalRecords}
          helper="Riwayat tersimpan"
          tone="slate"
        />
      </section>

      <section className="health-status-panel">
        <div>
          <h2>Status Kesehatan</h2>
          <p>Indikator berdasarkan BMI, tekanan darah, dan suhu tubuh.</p>
        </div>
        <div className="status-row">
          <StatusBadge value="good" />
          <span>{stats.goodCount} stabil</span>
          <StatusBadge value="watch" />
          <span>{stats.watchCount} pantau</span>
          <StatusBadge value="attention" />
          <span>{stats.attentionCount} perhatian</span>
        </div>
        <div className="temperature-box">
          <Thermometer size={20} aria-hidden="true" />
          <span>Suhu terakhir</span>
          <strong>{latest?.temperature || '-'} C</strong>
        </div>
      </section>

      <section className="panel health-reference-card">
        <div className="section-heading">
          <div>
            <h2>Acuan Normal Berdasarkan Usia</h2>
            <p>BMI normal, denyut nadi istirahat, dan gula darah puasa.</p>
          </div>
        </div>

        <div className="reference-table" role="table" aria-label="Acuan normal kesehatan berdasarkan usia">
          <div className="reference-row reference-head" role="row">
            <span role="columnheader">Usia</span>
            <span role="columnheader">BMI</span>
            <span role="columnheader">Denyut nadi</span>
            <span role="columnheader">Gula darah</span>
          </div>
          {referenceRows.map((row) => (
            <div className="reference-row" role="row" key={row.age}>
              <strong role="cell">{row.age}</strong>
              <span role="cell">{row.bmi}</span>
              <span role="cell">{row.pulse}</span>
              <span role="cell">{row.sugar}</span>
            </div>
          ))}
        </div>
        <p className="reference-note">Target dapat berbeda untuk anak, lansia, ibu hamil, diabetes, atau kondisi tertentu.</p>
      </section>

      <div className={mode === 'records' ? 'content-grid records-focus' : 'content-grid'}>
        <HealthChart records={records} />
        <HealthForm onSubmit={onCreateRecord} />
      </div>

      <HealthTable records={records} />
    </div>
  );
}
