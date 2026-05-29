import { formatDate } from '../services/healthUtils.js';
import { StatusBadge } from './StatusBadge.jsx';

export function HealthTable({ records, showOwner = false }) {
  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <h2>Riwayat Kesehatan</h2>
          <p>Data pemeriksaan terbaru</p>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {showOwner && <th>Pasien</th>}
              <th>Tanggal</th>
              <th>BMI</th>
              <th>Tekanan Darah</th>
              <th>Jantung</th>
              <th>Gula</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {records.map((record) => (
              <tr key={record.id}>
                {showOwner && (
                  <td>
                    <span className="table-user">{record.user_name || '-'}</span>
                    <span className="table-muted">{record.user_email || ''}</span>
                  </td>
                )}
                <td>{formatDate(record.recorded_at)}</td>
                <td>
                  <strong>{record.bmi}</strong>
                  <StatusBadge value={record.bmi_status} />
                </td>
                <td>{record.systolic_bp || '-'} / {record.diastolic_bp || '-'}</td>
                <td>{record.heart_rate || '-'} bpm</td>
                <td>{record.blood_sugar || '-'} mg/dL</td>
                <td><StatusBadge value={record.health_signal} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
