import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export interface ChartSeries {
  key: string;
  label: string;
  color: string;
  dashed?: boolean;
}

interface Props {
  data: readonly object[];
  xKey: string;
  series: ChartSeries[];
  yDomain?: [number, number];
  height?: number;
  xLabel?: string;
}

/** Reusable line chart used by both the dashboard and the experiment detail screen. */
export function MetricLineChart({ data, xKey, series, yDomain, height = 300, xLabel }: Props) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data as object[]} margin={{ top: 8, right: 16, bottom: xLabel ? 18 : 0, left: -8 }}>
        <CartesianGrid stroke="var(--line)" strokeDasharray="3 3" />
        <XAxis dataKey={xKey} tick={{ fill: 'var(--muted)', fontSize: 12 }} stroke="var(--line)" label={xLabel ? { value: xLabel, position: 'insideBottom', offset: -10, fill: 'var(--muted)', fontSize: 12 } : undefined} />
        <YAxis domain={yDomain ?? ['auto', 'auto']} tick={{ fill: 'var(--muted)', fontSize: 12 }} stroke="var(--line)" />
        <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 8 }} />
        <Legend wrapperStyle={{ fontSize: 13 }} />
        {series.map((s) => (
          <Line key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={s.color} strokeWidth={2} strokeDasharray={s.dashed ? '6 4' : undefined} dot={false} isAnimationActive={false} />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
