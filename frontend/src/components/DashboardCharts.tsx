'use client';

import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from 'recharts';
import { formatMoney } from '@/lib/i18n';
import { SERIES } from '@/lib/chartColors';

// Recharts paints tooltip text near-black by default, which vanishes on the dark popover.
const tipText = { color: 'var(--color-text-primary)' };
const tooltipStyle = {
  background: 'var(--color-background-popover)',
  border: '1px solid var(--color-border-emphasized)',
  boxShadow: '0 10px 28px -12px rgba(0,0,0,0.5)',
  borderRadius: 'var(--radius-element)',
  color: 'var(--color-text-primary)',
  fontSize: 13,
};

export function CategoryDonut({ data: topCategories, locale, bn, num }: { data: any[]; locale: any; bn: boolean; num: (n: number) => string }) {
  // Percentage on every slice: inside the ring when it fits, just outside for thin slices.
  const renderSliceLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    const small = percent < 0.08;
    const r = small ? outerRadius + 14 : (innerRadius + outerRadius) / 2;
    const a = (-midAngle * Math.PI) / 180;
    return (
      <text
        x={cx + r * Math.cos(a)} y={cy + r * Math.sin(a)} textAnchor="middle" dominantBaseline="central"
        fill={small ? 'var(--color-text-primary)' : '#fff'}
        stroke={small ? 'none' : 'rgba(0,0,0,0.45)'} strokeWidth={2.5} paintOrder="stroke" fontSize={14} fontWeight={700}
      >
        {num(Math.round(percent * 100))}%
      </text>
    );
  };
  // The legend beside the chart already lists every value in text, so hide the unlabeled SVG slices from screen readers.
  return (
    <div aria-hidden="true" style={{ width: '100%', height: '100%' }}>
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie data={topCategories} dataKey="totalSpent" nameKey="categoryName" innerRadius="32%" outerRadius="78%" paddingAngle={2} stroke="none" label={renderSliceLabel} labelLine={false} isAnimationActive={false}>
          {topCategories.map((_: any, i: number) => <Cell key={i} fill={SERIES[i % SERIES.length]} />)}
        </Pie>
        <Tooltip
          contentStyle={tooltipStyle} itemStyle={tipText} labelStyle={tipText}
          formatter={(v: any, _n: any, p: any) => [formatMoney(Number(v), locale), bn ? (p?.payload?.categoryNameBn || p?.payload?.categoryName) : p?.payload?.categoryName]}
        />
      </PieChart>
    </ResponsiveContainer>
    </div>
  );
}

export function TrendBars({ data, locale, bn, formatMonthLabel, formatFullPeriodLabel }: { data: any[]; locale: any; bn: boolean; formatMonthLabel: (p: string) => string; formatFullPeriodLabel: (p: string) => string }) {
  // Amount sits above its bar, normal horizontal text.
  const renderBarLabel = ({ x, y, width, value }: any) => {
    if (!value) return null;
    const cx = x + width / 2;
    const ay = y - 12;
    return (
      <text
        x={cx} y={ay}
        textAnchor="middle" dominantBaseline="central"
        fill="var(--color-text-primary)" fontSize={13} fontWeight={600}
      >
        {formatMoney(Number(value), locale)}
      </text>
    );
  };
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 24, right: 0, left: 0, bottom: 0 }}>
        <XAxis dataKey="period" tickFormatter={formatMonthLabel} axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }} />
        <YAxis hide />
        <Tooltip
          cursor={{ fill: 'var(--color-background-muted)' }}
          contentStyle={tooltipStyle} itemStyle={tipText} labelStyle={tipText}
          labelFormatter={formatFullPeriodLabel}
          formatter={(v: any) => [formatMoney(Number(v), locale), bn ? 'খরচ' : 'Spent']}
        />
        <Bar dataKey="total" fill="var(--color-accent)" radius={[4, 4, 0, 0]} maxBarSize={36} label={renderBarLabel} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  );
}
