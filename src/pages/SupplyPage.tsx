import { useState } from 'react';
import { Card, Drawer, Empty, Facts, Field, LevelTag, PageHead, Scroll } from '../components/ui';
import { capExhaustedMonth, sum } from '../core/calc';
import { DATA_DATE, KINDS, MATERIALS, dateVi, fmt, fmtShort, matName, monthFull, pct } from '../core/meta';
import type { Level, MaterialId, Source, SourceKind } from '../core/types';
import { useStore } from '../state/store';

export function licenceState(s: Source): { level: Level; text: string } | null {
  if (!s.licence) return null;
  const days = (Date.parse(s.licence.expires) - Date.parse(DATA_DATE)) / 864e5;
  return days < 0 ? { level: 'do', text: 'Đã hết hạn' } : days < 365 ? { level: 'vang', text: `Còn ${Math.round(days)} ngày` } : { level: 'xanh', text: 'Còn hiệu lực' };
}

export function SupplyPage() {
  const { sources, forecast } = useStore();
  const [mat, setMat] = useState<MaterialId | 'all'>('all');
  const [kind, setKind] = useState<SourceKind | 'all'>('all');
  const [open, setOpen] = useState<string | null>(null);
  const rows = sources.filter((s) => (mat === 'all' || s.material === mat) && (kind === 'all' || s.kind === kind));
  const current = sources.find((s) => s.id === open);
  return (
    <>
      <PageHead title="Nguồn cung" desc="Mỏ, kho, điểm tập kết và các nguồn ngoài Thành phố">
        <select className="field w-auto" aria-label="Vật liệu" value={mat} onChange={(e) => setMat(e.target.value as MaterialId | 'all')}><option value="all">Tất cả vật liệu</option>{MATERIALS.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select>
        <select className="field w-auto" aria-label="Loại nguồn" value={kind} onChange={(e) => setKind(e.target.value as SourceKind | 'all')}><option value="all">Tất cả loại nguồn</option>{Object.entries(KINDS).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
      </PageHead>
      <Card flush>
        {rows.length ? <Scroll><table className="tbl">
          <thead><tr><th>Nguồn cung</th><th>Vật liệu</th><th>Giấy phép</th><th className="num">Đã khai thác 2026</th><th className="num">Khả năng tháng, m³</th><th className="num">Tồn kho, m³</th><th>Công suất năm 2027</th><th>Cập nhật</th></tr></thead>
          <tbody>{rows.map((s) => {
            const l = licenceState(s);
            const out = capExhaustedMonth(forecast.sources[s.id]);
            return (
              <tr key={s.id} className="hover:bg-sunk">
                <td><button type="button" className="text-left font-medium text-brand whitespace-nowrap hover:underline" onClick={() => setOpen(s.id)}>{s.name}</button><div className="text-xs text-ink2">{KINDS[s.kind]}</div></td>
                <td className="whitespace-nowrap">{matName(s.material)}</td>
                <td>{l ? <><LevelTag level={l.level} text={l.text} /><div className="text-xs text-ink2">đến {dateVi(s.licence!.expires)}</div></> : <span className="text-ink2">Không phải mỏ</span>}</td>
                <td className="num">{s.licence ? pct(s.licence.minedYtd / s.licence.annualCap) : '–'}</td>
                <td className="num">{fmt(s.monthlyCap)}</td><td className="num">{fmt(s.stock)}</td>
                <td>{!s.licence ? <span className="text-ink2">–</span> : l?.level === 'do' ? <span className="text-ink2">Không tính vào dự báo</span> : s.licence.expires < '2027-12-31' ? <LevelTag level="vang" text={`Chỉ đến ${dateVi(s.licence.expires)}`} /> : out === null ? 'Đủ đến hết năm' : <LevelTag level="vang" text={`Hết từ ${monthFull(out)}`} />}</td>
                <td className="whitespace-nowrap">{dateVi(s.updatedAt)}</td>
              </tr>);
          })}</tbody></table></Scroll> : <Empty>Không có nguồn cung nào khớp bộ lọc.</Empty>}
      </Card>
      {current && <SourceDrawer key={current.id} s={current} onClose={() => setOpen(null)} />}
    </>
  );
}

function SourceDrawer({ s, onClose }: { s: Source; onClose: () => void }) {
  const { role, data, forecast, settings, update, notify } = useStore();
  const canEdit = role === 'chuyen_vien' || role === 'chu_mo';
  const [f, setF] = useState({ monthlyCap: String(s.monthlyCap), stock: String(s.stock), outside: String(s.outside) });
  const val = { monthlyCap: Number(f.monthlyCap), stock: Number(f.stock), outside: Number(f.outside) };
  const bad = Object.entries(f).some(([k, v]) => v.trim() === '' || !Number.isFinite(val[k as keyof typeof val]) || val[k as keyof typeof val] < 0);
  const rows = forecast.sources[s.id];
  const taken = data.projects.map((p) => ({ p, v: sum((forecast.projects[p.id][s.material] ?? []).slice(0, settings.horizon).map((r) => r.bySource[s.id] ?? 0)) })).filter((x) => x.v > 1).sort((a, b) => b.v - a.v);
  const save = () => {
    update((d) => { Object.assign(d.sources.find((x) => x.id === s.id)!, val, { updatedAt: new Date().toISOString() }); }, `Cập nhật khả năng cung ứng của ${s.name}`);
    notify('Đã lưu. Dự báo được tính lại.');
    onClose();
  };
  return (
    <Drawer title={s.name} sub={`${KINDS[s.kind]} · ${matName(s.material)} · ${s.owner}`} onClose={onClose}>
      {s.licence && (
        <section><h3 className="mb-2 font-semibold">Giấy phép</h3>
          <Facts rows={[['Số giấy phép', s.licence.no], ['Hiệu lực đến', dateVi(s.licence.expires)], ['Công suất được cấp mỗi năm', `${fmt(s.licence.annualCap)} m³`], ['Đã khai thác năm 2026', `${fmt(s.licence.minedYtd)} m³ (${pct(s.licence.minedYtd / s.licence.annualCap)})`], ['Còn lại của năm 2026', `${fmt(Math.max(0, s.licence.annualCap - s.licence.minedYtd))} m³`]]} />
        </section>)}
      <section><h3 className="mb-2 font-semibold">Khả năng cung ứng, m³ rời</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          {([['monthlyCap', 'Mỗi tháng'], ['stock', 'Tồn kho hiện tại'], ['outside', 'Hứa giao nơi khác/tháng']] as const).map(([k, n]) => (
            <Field key={k} label={n}><input className="field num" inputMode="numeric" type="number" min={0} disabled={!canEdit} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></Field>))}
        </div>
        {canEdit ? <button type="button" className="btn btn-main mt-3" disabled={bad} onClick={save}>Lưu thay đổi</button> : <p className="mt-2 text-xs text-ink2">Vai này chỉ được xem.</p>}
        {bad && <p role="alert" className="mt-2 text-badink">Nhập số từ 0 trở lên cho cả ba ô.</p>}
      </section>
      <section><h3 className="mb-2 font-semibold">Giao trong {settings.horizon} tháng tới</h3>
        {taken.length ? <Facts rows={taken.map((x) => [x.p.name, `${fmtShort(x.v)} m³`])} /> : <p className="text-ink2">Chưa giao cho công trình nào.</p>}
      </section>
      <section><h3 className="mb-2 font-semibold">Dự kiến từng tháng năm 2027, m³</h3>
        <Scroll><table className="tbl"><thead><tr><th>Tháng</th><th className="num">Có thể giao</th><th className="num">Đã có nơi nhận</th><th className="num">Còn dư</th>{s.licence && <th className="num">Công suất năm còn</th>}</tr></thead>
          <tbody>{rows.map((r, i) => <tr key={i}><td>T{i + 1}</td><td className="num">{fmt(r.avail)}</td><td className="num">{fmt(r.used)}</td><td className="num">{fmt(r.free)}</td>{s.licence && <td className="num">{fmt(r.capLeft!)}</td>}</tr>)}</tbody></table></Scroll>
      </section>
    </Drawer>
  );
}
