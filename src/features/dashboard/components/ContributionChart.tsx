import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { AnalyticsSummary } from '../api/dashboard.api';

export function ContributionChart({ contributions }: { contributions: AnalyticsSummary['contributions'] }) {
  const data = contributions.map((n) => ({ name: n.nodeName.replace('Hospital ', 'H-'), weight: Math.round(n.weight * 1000) / 10 }));
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
        <CartesianGrid stroke="var(--line)" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="name" tick={{ fill: 'var(--muted)', fontSize: 12 }} stroke="var(--line)" />
        <YAxis unit="%" tick={{ fill: 'var(--muted)', fontSize: 12 }} stroke="var(--line)" />
        <Tooltip formatter={(v: number) => [`${v}%`, 'Aggregation weight']} contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 8 }} />
        <Bar dataKey="weight" fill="var(--chart-1)" radius={[4, 4, 0, 0]} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  );
}
