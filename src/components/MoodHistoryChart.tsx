import type { MoodEntry } from '../store/db';
import styles from './MoodHistoryChart.module.css';

interface DayData {
  label: string;       // e.g. "Lun"
  energy: number | null;
  anxiety: number | null;
}

function buildChartData(entries: MoodEntry[]): DayData[] {
  const days: DayData[] = [];
  const now = new Date();
  const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    d.setHours(0, 0, 0, 0);
    const start = d.getTime();
    const end = start + 86_400_000;

    const dayEntries = entries.filter(e => e.timestamp >= start && e.timestamp < end);

    if (dayEntries.length === 0) {
      days.push({ label: dayNames[d.getDay()], energy: null, anxiety: null });
    } else {
      const avg = (key: keyof MoodEntry) =>
        dayEntries.reduce((s, e) => s + (e[key] as number), 0) / dayEntries.length;
      days.push({
        label: dayNames[d.getDay()],
        energy: avg('energy'),
        anxiety: avg('anxiety'),
      });
    }
  }
  return days;
}

const W = 320, H = 130;
const PAD = { top: 10, right: 12, bottom: 24, left: 28 };
const plotW = W - PAD.left - PAD.right;
const plotH = H - PAD.top - PAD.bottom;

function toX(idx: number) {
  return PAD.left + (idx / 6) * plotW;
}
function toY(val: number) {
  return PAD.top + plotH - ((val - 1) / 4) * plotH;
}

function buildPath(points: Array<{ x: number; y: number } | null>): string {
  let d = '';
  for (const p of points) {
    if (!p) { continue; }
    d += d === '' || points[points.indexOf(p) - 1] === null ? `M ${p.x},${p.y} ` : `L ${p.x},${p.y} `;
  }
  return d.trim();
}

interface Props {
  entries: MoodEntry[];
}

export function MoodHistoryChart({ entries }: Props) {
  const data = buildChartData(entries);
  const hasAnyData = data.some(d => d.energy !== null);

  const energyPoints = data.map((d, i) =>
    d.energy !== null ? { x: toX(i), y: toY(d.energy) } : null
  );
  const anxietyPoints = data.map((d, i) =>
    d.anxiety !== null ? { x: toX(i), y: toY(d.anxiety) } : null
  );

  const energyPath = buildPath(energyPoints);
  const anxietyPath = buildPath(anxietyPoints);

  return (
    <div className={styles.chartWrapper}>
      <div className={styles.legend}>
        <span className={styles.legendItem}>
          <span className={styles.dotEnergy} /> Energía
        </span>
        <span className={styles.legendItem}>
          <span className={styles.dotAnxiety} /> Ansiedad
        </span>
      </div>

      {!hasAnyData ? (
        <p className={styles.empty}>
          Registra al menos 1 día de mood en "How I Feel" para ver tu gráfica. 🌱
        </p>
      ) : (
        <svg viewBox={`0 0 ${W} ${H}`} className={styles.svg} aria-label="Mood history chart">
          {/* Y-axis grid lines */}
          {[1, 2, 3, 4, 5].map(v => (
            <g key={v}>
              <line
                x1={PAD.left} x2={W - PAD.right}
                y1={toY(v)} y2={toY(v)}
                stroke="rgba(92,74,67,0.07)" strokeWidth="1"
              />
              <text
                x={PAD.left - 6} y={toY(v) + 4}
                textAnchor="end" fontSize="9"
                fill="rgba(122,111,105,0.7)"
              >{v}</text>
            </g>
          ))}

          {/* Paths */}
          {energyPath && (
            <path d={energyPath} fill="none" stroke="var(--accent-warm-brown)"
              strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          )}
          {anxietyPath && (
            <path d={anxietyPath} fill="none" stroke="var(--accent-soft-pink)"
              strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
              opacity="0.85" />
          )}

          {/* Data points + day labels */}
          {data.map((d, i) => (
            <g key={i}>
              {d.energy !== null && (
                <circle cx={toX(i)} cy={toY(d.energy)} r="4"
                  fill="var(--accent-warm-brown)" stroke="white" strokeWidth="1.5" />
              )}
              {d.anxiety !== null && (
                <circle cx={toX(i)} cy={toY(d.anxiety)} r="4"
                  fill="var(--accent-soft-pink)" stroke="white" strokeWidth="1.5" opacity="0.85" />
              )}
              <text
                x={toX(i)} y={H - 4}
                textAnchor="middle" fontSize="9" fontWeight="600"
                fill="rgba(122,111,105,0.8)"
              >{d.label}</text>
            </g>
          ))}
        </svg>
      )}
    </div>
  );
}
