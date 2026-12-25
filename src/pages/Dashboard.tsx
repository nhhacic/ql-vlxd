import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { HorizonPicker } from '../components/HorizonPicker';
import { SupplyDemandChart } from '../components/SupplyDemandChart';
import { Card, Empty, LevelTag, Meter, PageHead, Scroll } from '../components/ui';
import { cityCoverage, levelOf, ratio } from '../core/calc';
import { CITY_2026, DATA_DATE, MATERIALS, MONTHS, dateVi, fmtShort, matName, pct } from '../core/meta';
import type { MaterialId } from '../core/types';
import { useStore, useVouchers } from '../state/store';

export function Dashboard() {
  const { data, forecast, alerts, settings } = useStore();
  const [mat, setMat] = useState<MaterialId>('cat_sl');
  const vouchers = useVouchers();
  const name = (id: string) => data.projects.find((p) => p.id === id)!.name;

  const tasks: { n: number; text: string; to: string }[] = [
    { n: data.orders.filter((o) => o.status === 'cho_duyet').length, text: 'phương án điều phối chờ duyệt', to: '/tinh-huong' },
    { n: data.projects.filter((p) => p.pendingReview).length, text: 'dự án vừa đổi nhu cầu, chờ kiểm tra', to: '/nhu-cau' },
    { n: vouchers.filter((x) => x.issues.length).length, text: 'phiếu giao có dấu hiệu bất thường', to: '/truy-xuat' },
    { n: data.sources.filter((s) => s.licence && s.licence.expires < '2027-12-31').length, text: 'giấy phép đã hoặc sẽ hết hạn trong năm 2027', to: '/nguon-cung' },
    { n: data.sources.filter((s) => (Date.parse(DATA_DATE) - Date.parse(s.updatedAt.slice(0, 10))) / 864e5 > 5).length, text: 'nguồn cung chưa cập nhật quá 5 ngày', to: '/nguon-cung' },
  ].filter((t) => t.n > 0);

  return (
    <>
      <PageHead title="Bảng điều hành" desc={`Cung – cầu ${settings.horizon} tháng tới của ${data.projects.length} công trình trong bản trình diễn`}><HorizonPicker /></PageHead>

      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {MATERIALS.map(({ id, name: n }) => {
          const c = cityCoverage(forecast.city[id], settings.horizon);
          const level = levelOf(c.ratio, settings);
          return (
            <button key={id} type="button" onClick={() => setMat(id)} aria-pressed={mat === id}
              className={`rounded-lg border bg-card p-4 text-left ${mat === id ? 'border-brand ring-1 ring-brand' : 'border-line hover:border-ink2'}`}>
              <div className="flex items-center justify-between gap-2"><span className="font-medium">{n}</span><LevelTag level={level} /></div>
              <div className="mt-2 mb-1.5 text-3xl font-semibold">{pct(c.ratio)}</div>
              <Meter value={c.ratio} level={level} label={`Mức đáp ứng ${n}`} />
              <div className="mt-2 text-ink2">{c.short > 1 ? <>Thiếu <b className="text-ink">{fmtShort(c.short)} m³</b></> : 'Đủ nếu điều phối tốt'}</div>
              <div className="text-ink2">Dự án đã có nguồn cho {pct(ratio(c.linked, c.demand))}</div>
            </button>
          );
        })}
      </div>

      <div className="mb-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_348px]">
        <Card title={`${matName(mat)}: cung và cầu theo tháng, năm 2027`} note="Khả năng cung ứng gồm sản lượng trong tháng và tồn kho chuyển sang">
          <SupplyDemandChart rows={forecast.city[mat]} horizon={settings.horizon} />
        </Card>
        <Card title="Việc cần xử lý" flush>
          {tasks.length ? (
            <ul className="divide-y divide-line border-t border-line">
              {tasks.map((t) => (
                <li key={t.text}><Link to={t.to} className="flex min-h-12 items-center gap-3 px-4 py-2 hover:bg-sunk">
                  <span className="w-8 text-right text-xl font-semibold tabular-nums">{t.n}</span><span className="flex-1">{t.text}</span><ArrowRight size={16} className="text-ink2" aria-hidden />
                </Link></li>
              ))}
            </ul>
          ) : <Empty>Không có việc tồn đọng.</Empty>}
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_348px]">
        <Card title="Công trình rủi ro nhất" note="So nhu cầu với nguồn dự án đã ký hoặc đã được điều phối" flush
          action={<Link to="/du-bao" className="font-medium text-brand hover:underline">Xem tất cả {alerts.length} cảnh báo</Link>}>
          {alerts.length ? (
            <Scroll><table className="tbl tbl-tight">
              <thead><tr><th>Công trình</th><th>Vật liệu</th><th>Mức</th><th>Từ</th><th className="num">Thấp nhất</th><th className="num">Thiếu, m³</th></tr></thead>
              <tbody>{alerts.slice(0, 7).map((a) => (
                <tr key={a.id}>
                  <td className="min-w-32 font-medium">{name(a.projectId)}</td><td className="whitespace-nowrap">{matName(a.material)}</td><td><LevelTag level={a.level} /></td>
                  <td className="whitespace-nowrap">{MONTHS[a.month]}</td><td className="num">{MONTHS[a.worstMonth]}, {pct(a.ratio)}</td><td className="num">{fmtShort(a.totalShort)}</td>
                </tr>))}</tbody>
            </table></Scroll>
          ) : <Empty>Mọi công trình đều đủ vật liệu trong kỳ.</Empty>}
        </Card>
        <Card title="Bối cảnh toàn Thành phố năm 2026" note="Số công bố cho 64 dự án, đơn vị triệu m³" flush>
          <table className="tbl tbl-tight">
            <thead><tr><th>Vật liệu</th><th className="num">Khai thác</th><th className="num">Nhu cầu</th><th className="num">Đáp ứng</th></tr></thead>
            <tbody>{MATERIALS.map(({ id, name: n }) => (
              <tr key={id}><td>{n}</td><td className="num">{CITY_2026[id].cap.toLocaleString('vi-VN')}</td><td className="num">{CITY_2026[id].need.toLocaleString('vi-VN')}</td><td className="num font-semibold">{pct(CITY_2026[id].cap / CITY_2026[id].need)}</td></tr>))}</tbody>
          </table>
          <p className="border-t border-line px-4 py-2 text-xs text-ink2">Nguồn: Sở Nông nghiệp và Môi trường, theo báo Nông nghiệp và Môi trường {dateVi('2026-04-09')}. Khác phạm vi với số minh họa ở trên.</p>
        </Card>
      </div>
    </>
  );
}
