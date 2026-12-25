import { useState } from 'react';
import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { CityMonth } from '../core/calc';
import { ratio } from '../core/calc';
import { MONTHS, fmt, monthFull, pct } from '../core/meta';
import { Scroll } from './ui';

/** Cột là khả năng cung ứng, đường là nhu cầu; có bảng số đi kèm. */
export function SupplyDemandChart({ rows, horizon }: { rows: CityMonth[]; horizon: number }) {
  const [table, setTable] = useState(false);
  const data = rows.slice(0, horizon).map((r, i) => ({ name: MONTHS[i], i, ...r }));
  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-ink2">
        <span className="flex items-center gap-1.5"><i className="size-2.5 rounded-sm" style={{ background: 'var(--supply)' }} />Khả năng cung ứng</span>
        <span className="flex items-center gap-1.5"><i className="h-0.5 w-4" style={{ background: 'var(--need)' }} />Nhu cầu</span>
        <span>Đơn vị: {table ? 'm³ rời' : 'nghìn m³ rời'}</span>
        <button type="button" className="ml-auto min-h-8 font-medium text-brand underline-offset-2 hover:underline" onClick={() => setTable(!table)}>{table ? 'Xem biểu đồ' : 'Xem bảng số'}</button>
      </div>
      {table ? (
        <Scroll>
          <table className="tbl">
            <thead><tr><th>Tháng</th><th className="num">Khả năng cung ứng</th><th className="num">Nhu cầu</th><th className="num">Đáp ứng</th><th className="num">Đã có nguồn</th></tr></thead>
            <tbody>{data.map((r) => <tr key={r.name}><td>{monthFull(r.i)}</td><td className="num">{fmt(r.supply)}</td><td className="num">{fmt(r.demand)}</td><td className="num">{pct(ratio(r.supply, r.demand))}</td><td className="num">{fmt(r.linked)}</td></tr>)}</tbody>
          </table>
        </Scroll>
      ) : (
        <div className="h-64">
          <ResponsiveContainer>
            <ComposedChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--grid)" />
              <XAxis dataKey="name" tickLine={false} axisLine={{ stroke: 'var(--line)' }} tick={{ fill: 'var(--ink2)', fontSize: 12 }} />
              <YAxis width={44} tickLine={false} axisLine={false} tick={{ fill: 'var(--ink2)', fontSize: 12 }} tickFormatter={(v: number) => fmt(v / 1000)} />
              <Tooltip cursor={{ fill: 'var(--sunk)' }} content={({ active, payload }) => {
                const r = payload?.[0]?.payload as (typeof data)[number] | undefined;
                if (!active || !r) return null;
                return (
                  <div className="rounded-md border border-line bg-card px-3 py-2 text-xs shadow-md">
                    <div className="mb-1 font-semibold">{monthFull(r.i)}</div>
                    <div>Khả năng cung ứng: <b>{fmt(r.supply)} m³</b></div>
                    <div>Nhu cầu: <b>{fmt(r.demand)} m³</b></div>
                    <div>Dự án đã có nguồn: <b>{fmt(r.linked)} m³</b></div>
                    <div>Đáp ứng: <b>{pct(ratio(r.supply, r.demand))}</b></div>
                  </div>
                );
              }} />
              <Bar dataKey="supply" fill="var(--supply)" maxBarSize={24} radius={[4, 4, 0, 0]} isAnimationActive={false} />
              <Line dataKey="demand" stroke="var(--need)" strokeWidth={2} dot={{ r: 4, fill: 'var(--need)', stroke: 'var(--card)', strokeWidth: 2 }} isAnimationActive={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
