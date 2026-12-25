import { useState } from 'react';
import { Link } from 'react-router-dom';
import { HorizonPicker } from '../components/HorizonPicker';
import { Card, Empty, LevelIcon, LevelTag, PageHead, Scroll, levelBg } from '../components/ui';
import { levelOf, ratio } from '../core/calc';
import { MATERIALS, MONTHS, fmt, fmtShort, matName, monthFull, pct } from '../core/meta';
import type { MaterialId } from '../core/types';
import { useStore } from '../state/store';

export function ForecastPage() {
  const { projects, forecast, alerts, settings, isSo } = useStore();
  const [mat, setMat] = useState<MaterialId>('cat_sl');
  const rows = projects.filter((p) => p.demand[mat]);
  const mine = alerts.filter((a) => projects.some((p) => p.id === a.projectId));
  const months = MONTHS.slice(0, settings.horizon);
  return (
    <>
      <PageHead title="Dự báo và cảnh báo" desc={`Đỏ khi dưới ${settings.red}% nhu cầu, vàng khi dưới ${settings.yellow}%`}><HorizonPicker /></PageHead>
      <Card title="Phần nhu cầu đã có nguồn, theo tháng năm 2027" flush className="mb-4"
        action={<select className="field w-auto" value={mat} aria-label="Vật liệu" onChange={(e) => setMat(e.target.value as MaterialId)}>{MATERIALS.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select>}>
        {rows.length ? <Scroll><table className="tbl">
          <thead><tr><th>Công trình</th>{months.map((m) => <th key={m} className="!px-1 text-center">{m}</th>)}</tr></thead>
          <tbody>{rows.map((p) => (
            <tr key={p.id}><td className="min-w-40 font-medium">{p.name}</td>
              {forecast.projects[p.id][mat]!.slice(0, settings.horizon).map((r, i) => {
                const k = ratio(r.served, r.demand);
                const l = levelOf(k, settings);
                return <td key={i} className="!p-0.5" title={`${p.name}, ${monthFull(i)}: cần ${fmt(r.demand)} m³, có ${fmt(r.served)} m³`}>
                  <div className={`flex min-w-14 items-center justify-center gap-1 rounded py-1.5 text-xs font-medium tabular-nums ${levelBg(l)}`}>{l !== 'xanh' && <LevelIcon level={l} size={12} />}{pct(k)}</div></td>;
              })}</tr>))}</tbody></table></Scroll> : <Empty>Không có công trình nào dùng {matName(mat).toLowerCase()}.</Empty>}
      </Card>
      <Card title={`${mine.length} cảnh báo trong ${settings.horizon} tháng tới`} note="Mỗi cảnh báo ghi rõ nguyên nhân để kiểm tra lại" flush>
        {mine.length ? <ul className="divide-y divide-line border-t border-line">{mine.map((a) => (
          <li key={a.id} className="grid gap-x-6 gap-y-2 px-4 py-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_auto]">
            <div><LevelTag level={a.level} /><div className="mt-1 font-semibold">{projects.find((p) => p.id === a.projectId)!.name}</div>
              <div className="text-ink2">{matName(a.material)}: thiếu {fmtShort(a.totalShort)} m³ trong kỳ</div>
              <div className="text-ink2">Từ {monthFull(a.month)}, thấp nhất {pct(a.ratio)} vào {MONTHS[a.worstMonth]}</div></div>
            <ul className="list-disc space-y-0.5 pl-4">{a.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
            {isSo && <Link to={`/tinh-huong?du-an=${a.projectId}&vat-lieu=${a.material}`} className="btn self-start">Tìm nguồn bù</Link>}
          </li>))}</ul> : <Empty>Không có cảnh báo nào trong kỳ.</Empty>}
      </Card>
      <details className="mt-4 rounded-lg border border-line bg-card px-4 py-3">
        <summary className="cursor-pointer font-semibold">Phần mềm tính thế nào?</summary>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          <li>Khả năng giao mỗi tháng của một nguồn = tồn kho + sản lượng tháng − lượng đã hứa cho nơi khác. Sản lượng không vượt phần công suất giấy phép còn lại trong năm.</li>
          <li>Nguồn giao theo phần đã ký với từng công trình. Khi không đủ, công trình ưu tiên cao được giao trước; cùng mức thì chia theo tỷ lệ.</li>
          <li>Phương án điều phối đã duyệt bù vào phần còn thiếu, chỉ lấy từ lượng còn dư.</li>
          <li>Phần còn dư của tháng trước được chuyển sang tháng sau.</li>
          <li>Bảng điều hành tính thêm khả năng chung, tức là khi mọi nguồn đều có thể giao cho mọi công trình. Vì vậy số ở đó có thể cao hơn số từng công trình.</li>
        </ol>
      </details>
    </>
  );
}
