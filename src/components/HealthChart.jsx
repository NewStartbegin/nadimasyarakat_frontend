import { formatChartDate, formatDate } from '../services/healthUtils.js';

export function HealthChart({ records }) {
  const recordsByDate = [...records]
    .sort((a, b) => new Date(a.recorded_at) - new Date(b.recorded_at))
    .reduce((groups, record) => {
      const dateKey = new Date(record.recorded_at).toISOString().slice(0, 10);
      const group = groups.get(dateKey) || {
        dateKey,
        date: formatDate(record.recorded_at),
        shortDate: formatChartDate(record.recorded_at),
        bmiTotal: 0,
        bmiCount: 0,
        systolicTotal: 0,
        systolicCount: 0
      };

      if (record.bmi) {
        group.bmiTotal += Number(record.bmi);
        group.bmiCount += 1;
      }

      if (record.systolic_bp) {
        group.systolicTotal += Number(record.systolic_bp);
        group.systolicCount += 1;
      }

      groups.set(dateKey, group);
      return groups;
    }, new Map());

  const data = Array.from(recordsByDate.values()).map((group) => ({
    dateKey: group.dateKey,
    date: group.date,
    shortDate: group.shortDate,
    bmi: group.bmiCount ? Number((group.bmiTotal / group.bmiCount).toFixed(1)) : null,
    systolic: group.systolicCount ? Number((group.systolicTotal / group.systolicCount).toFixed(0)) : null
  }));

  const width = 640;
  const height = 260;
  const padding = 34;
  const values = data.flatMap((item) => [item.bmi, item.systolic].filter(Boolean));
  const safeValues = values.length > 0 ? values : [0, 1];
  const minValue = Math.max(0, Math.min(...safeValues) - 8);
  const maxValue = Math.max(...safeValues) + 8;

  const getPoint = (item, index, key) => {
    const x = padding + (index * (width - padding * 2)) / Math.max(data.length - 1, 1);
    const value = Number(item[key] ?? minValue);
    const ratio = (value - minValue) / Math.max(maxValue - minValue, 1);
    const y = height - padding - ratio * (height - padding * 2);
    return `${x},${y}`;
  };

  const bmiPoints = data.map((item, index) => getPoint(item, index, 'bmi')).join(' ');
  const systolicPoints = data.map((item, index) => getPoint(item, index, 'systolic')).join(' ');

  return (
    <section className="panel chart-panel">
      <div className="section-heading">
        <div>
          <h2>Statistik Kesehatan</h2>
          <p>Tren BMI dan tekanan darah</p>
        </div>
      </div>

      <div className="chart-box">
        <svg className="health-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Grafik tren BMI dan tekanan darah sistolik">
          {[0, 1, 2, 3].map((line) => {
            const y = padding + (line * (height - padding * 2)) / 3;
            return <line key={line} x1={padding} x2={width - padding} y1={y} y2={y} className="grid-line" />;
          })}
          <polyline points={bmiPoints} className="chart-line bmi" />
          <polyline points={systolicPoints} className="chart-line systolic" />
          {data.map((item, index) => {
            const [bmiX, bmiY] = getPoint(item, index, 'bmi').split(',');
            const [bpX, bpY] = getPoint(item, index, 'systolic').split(',');

            return (
              <g key={item.dateKey}>
                <circle cx={bmiX} cy={bmiY} r="4" className="chart-dot bmi" />
                <circle cx={bpX} cy={bpY} r="4" className="chart-dot systolic" />
                <text x={bmiX} y={height - 8} textAnchor="middle" className="chart-label">
                  {item.shortDate}
                </text>
              </g>
            );
          })}
        </svg>
        <div className="chart-legend">
          <span><i className="legend-blue" /> BMI</span>
          <span><i className="legend-green" /> Sistolik</span>
        </div>
      </div>
    </section>
  );
}
