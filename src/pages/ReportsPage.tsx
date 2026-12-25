import { Download, Printer } from 'lucide-react';
import { useMemo, useState } from 'react';
import { HorizonPicker } from '../components/HorizonPicker';
import { Card, PageHead, Scroll, Segmented } from '../components/ui';
import { cityCoverage, projectCoverage, ratio } from '../core/calc';
import { downloadExcel, type Sheet } from '../core/excel';
import { DATA_DATE, LEVELS, MATERIALS, dateVi, fmt, matName, monthFull, pct } from '../core/meta';
import { ISSUES } from '../core/trace';
import { useStore, useVouchers } from '../state/store';

const TABS = [{ value: 'can-doi', label: 'Cân đối cung – cầu' }, { value: 'du-an', label: 'Theo dự án' }, { value: 'canh-bao', label: 'Cảnh báo' }, { value: 'truy-xuat', label: 'Phiếu bất thường' }] as const;
type Tab = (typeof TABS)[number]['value'];

export function ReportsPage() {
  const { data, forecast, alerts, settings } = useStore();
  const vouchers = useVouchers();
  const [tab, setTab] = useState<Tab>('can-doi');
  const h = settings.horizon;
  const pr = (x: number) => Math.floor(x * 1000 + 1e-6) / 10;

  const sheets = useMemo((): Record<Tab, Sheet> => {
    const name = (id: string) => data.projects.find((p) => p.id === id)!.name;
    return {
      'can-doi': { name: 'Cân đối', head: ['Vật liệu', 'Nhu cầu, m³', 'Khả năng đáp ứng, m³', 'Còn thiếu, m³', 'Đáp ứng, %', 'Dự án đã có nguồn, m³', 'Đã có nguồn, %'],
        rows: MATERIALS.map((m) => { const c = cityCoverage(forecast.city[m.id], h); return [m.name, Math.round(c.demand), Math.round(c.met), Math.round(c.short), pr(c.ratio), Math.round(c.linked), pr(ratio(c.linked, c.demand))]; }) },
      'du-an': { name: 'Theo dự án', head: ['Dự án', 'Nhóm', 'Vật liệu', 'Nhu cầu, m³', 'Đã có nguồn, m³', 'Còn thiếu, m³', 'Đã có nguồn, %'],
        rows: data.projects.flatMap((p) => MATERIALS.filter((m) => p.demand[m.id]).map((m) => { const c = projectCoverage(forecast.projects[p.id][m.id]!, h); return [p.name, p.group, m.name, Math.round(c.demand), Math.round(c.served), Math.round(c.short), pr(c.ratio)]; })) },
      'canh-bao': { name: 'Cảnh báo', head: ['Dự án', 'Vật liệu', 'Mức', 'Bắt đầu', 'Thấp nhất, %', 'Thiếu, m³', 'Có thể bù, m³', 'Nguyên nhân'],
        rows: alerts.map((a) => [name(a.projectId), matName(a.material), LEVELS[a.level], monthFull(a.month), pr(a.ratio), Math.round(a.totalShort), Math.round(a.covered), a.reasons.join(' ')]) },
      'truy-xuat': { name: 'Phiếu bất thường', head: ['Mã phiếu', 'Ngày xuất', 'Nơi xuất', 'Dự án', 'Xuất, m³', 'Nhận, m³', 'Bất thường', 'Chi tiết'],
        rows: vouchers.filter((x) => x.issues.length).map(({ v, issues }) => [v.code, dateVi(v.issuedAt), data.sources.find((s) => s.id === v.sourceId)?.name ?? v.sourceText ?? '', name(v.projectId), v.qtyOut, v.receipts[0]?.qty ?? '', issues.map((i) => ISSUES[i.type]).join('; '), issues.map((i) => i.text).join(' ')]) },
    };
  }, [data, forecast, alerts, vouchers, h]);
  const s = sheets[tab];
  const note = `Dữ liệu minh họa, kỳ ${dateVi(DATA_DATE)}, tính cho ${h} tháng đầu năm 2027, đơn vị m³ rời`;
  const show = (c: string | number, head: string) => (typeof c === 'number' ? (head.endsWith('%') ? pct(c / 100) : c < 1000 && !Number.isInteger(c) ? c.toLocaleString('vi-VN') : fmt(c)) : c);

  return (
    <>
      <PageHead title="Báo cáo" desc={note}>
        <HorizonPicker />
        <button type="button" className="btn" onClick={() => window.print()}><Printer size={16} />In</button>
        <button type="button" className="btn btn-main" onClick={() => void downloadExcel(`bao-cao-vat-lieu-${DATA_DATE}.xlsx`, Object.values(sheets).map((x) => ({ ...x, note })))}><Download size={16} />Xuất Excel</button>
      </PageHead>
      <div className="no-print mb-3"><Segmented label="Loại báo cáo" value={tab} onChange={setTab} options={[...TABS]} /></div>
      <Card title={TABS.find((t) => t.value === tab)!.label} flush>
        <Scroll><table className="tbl"><thead><tr>{s.head.map((x, i) => <th key={x} className={typeof s.rows[0]?.[i] === 'number' ? 'num' : ''}>{x}</th>)}</tr></thead>
          <tbody>{s.rows.map((r, i) => <tr key={i}>{r.map((c, k) => <td key={k} className={typeof c === 'number' ? 'num' : k === s.head.length - 1 && String(c).length > 60 ? 'min-w-72' : String(c).length < 16 ? 'whitespace-nowrap' : 'min-w-36'}>{show(c, s.head[k])}</td>)}</tr>)}</tbody></table></Scroll>
        {!s.rows.length && <p className="px-4 py-6 text-center text-ink2">Không có dòng nào trong kỳ này.</p>}
      </Card>
      <p className="mt-3 text-xs text-ink2">File Excel gồm cả bốn báo cáo, mỗi báo cáo một trang tính.</p>
    </>
  );
}
