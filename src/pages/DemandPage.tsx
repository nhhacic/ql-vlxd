import { Download, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { Card, Drawer, Facts, LevelTag, PageHead, Scroll } from '../components/ui';
import { daysLeft, levelOf, projectCoverage, projectDemand, sum } from '../core/calc';
import { DEMAND_HEAD, checkDemandRows, demandRows, downloadExcel, readExcel, type DemandImport } from '../core/excel';
import { MATERIALS, MONTHS, fmt, fmtShort, matName, pct } from '../core/meta';
import type { MaterialId, Project } from '../core/types';
import { useStore } from '../state/store';

export function DemandPage() {
  const { data, projects, forecast, settings, role, update, notify } = useStore();
  const [open, setOpen] = useState<string | null>(null);
  const [imp, setImp] = useState<DemandImport | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const canEdit = role === 'chu_dau_tu' || role === 'chuyen_vien';
  const ids = projects.map((p) => p.id);
  const current = projects.find((p) => p.id === open);

  const onFile = async (f?: File) => {
    if (!f) return;
    try { setImp(checkDemandRows(await readExcel(f), data, ids)); } catch { setImp({ rows: [], errors: ['Không đọc được file. Hãy dùng file Excel dạng .xlsx.'] }); }
    if (file.current) file.current.value = '';
  };
  const applyImport = () => {
    update((d) => imp!.rows.forEach((r) => {
      const p = d.projects.find((x) => x.id === r.projectId)!;
      // File xuất ra là nhu cầu sau khi đổi tiến độ, nên khi nhập lại phải giữ cả các vật liệu khác
      for (const { id } of MATERIALS) if (p.demand[id]) p.demand[id] = projectDemand(p, id);
      p.shift = 0;
      p.demand[r.material] = r.demand;
      p.pendingReview = role !== 'chuyen_vien';
    }), `Nhập nhu cầu từ Excel: ${imp!.rows.length} dòng`);
    notify(`Đã nhập ${imp!.rows.length} dòng nhu cầu.`);
    setImp(null);
  };

  return (
    <>
      <PageHead title="Nhu cầu dự án" desc="Kế hoạch vật liệu theo tháng, so với thực nhận và nguồn đã có">
        <button type="button" className="btn" onClick={() => void downloadExcel('nhu-cau-vat-lieu.xlsx', [{ name: 'Nhu cầu 2027', head: DEMAND_HEAD, rows: demandRows(data, ids) }])}><Download size={16} />Tải Excel</button>
        {canEdit && <><button type="button" className="btn" onClick={() => file.current?.click()}><Upload size={16} />Nhập Excel</button>
          <input ref={file} type="file" accept=".xlsx" className="hidden" aria-label="Chọn file Excel nhu cầu" onChange={(e) => void onFile(e.target.files?.[0])} /></>}
      </PageHead>
      {imp && (
        <Card title="Kiểm tra file trước khi nhập" className="mb-4">
          <p>{imp.rows.length} dòng hợp lệ, {imp.errors.length} dòng có lỗi.</p>
          {imp.errors.length > 0 && <ul className="mt-2 list-disc pl-5 text-badink">{imp.errors.slice(0, 8).map((e) => <li key={e}>{e}</li>)}</ul>}
          <div className="mt-3 flex gap-2"><button type="button" className="btn btn-main" disabled={!imp.rows.length} onClick={applyImport}>Nhập {imp.rows.length} dòng hợp lệ</button><button type="button" className="btn" onClick={() => setImp(null)}>Bỏ qua</button></div>
        </Card>)}
      <Card flush><Scroll><table className="tbl">
        <thead><tr><th>Dự án</th><th>Vật liệu</th><th className="num">Nhu cầu 2027, m³</th><th className="num">Cần trong {settings.horizon} tháng</th><th className="num">Đã có nguồn</th><th className="num">Đủ dùng tại chỗ</th><th className="num">Nhận 2026 so kế hoạch</th></tr></thead>
        <tbody>{projects.map((p) => {
          const mats = MATERIALS.filter((m) => p.demand[m.id]);
          return mats.map((m, i) => {
            const c = projectCoverage(forecast.projects[p.id][m.id]!, settings.horizon);
            const past = p.past[m.id];
            const d = daysLeft(p, m.id);
            return (
              <tr key={p.id + m.id}>
                {i === 0 && <td rowSpan={mats.length} className="min-w-44"><button type="button" className="text-left font-medium text-brand hover:underline" onClick={() => setOpen(p.id)}>{p.name}</button>
                  <div className="text-xs text-ink2">{p.group}</div>{p.pendingReview && <LevelTag level="vang" text="Chờ Sở kiểm tra" />}</td>}
                <td className="whitespace-nowrap">{m.name}</td><td className="num">{fmt(sum(projectDemand(p, m.id)))}</td><td className="num">{fmt(c.demand)}</td>
                <td className="num"><LevelTag level={levelOf(c.ratio, settings)} text={pct(c.ratio)} /></td>
                <td className="num">{d === null ? '–' : `${d} ngày`}</td>
                <td className="num">{past ? pct(past.got / past.plan) : '–'}</td>
              </tr>);
          });
        })}</tbody></table></Scroll></Card>
      {current && <ProjectDrawer key={current.id} p={current} canEdit={canEdit} onClose={() => setOpen(null)} />}
    </>
  );
}

function ProjectDrawer({ p, canEdit, onClose }: { p: Project; canEdit: boolean; onClose: () => void }) {
  const { update, notify, role, forecast } = useStore();
  const mats = MATERIALS.filter((m) => p.demand[m.id]);
  const [mat, setMat] = useState<MaterialId>(mats[0].id);
  const [shift, setShift] = useState(p.shift);
  const base = projectDemand({ ...p, shift }, mat).map(Math.round);
  const [edit, setEdit] = useState<Partial<Record<MaterialId, string[]>>>({});
  const vals = edit[mat] ?? base.map(String);
  const bad = Object.values(edit).some((a) => a!.some((x) => x.trim() === '' || !(Number(x) >= 0)));
  const before = sum(p.demand[mat]!);
  const lost = before - sum(projectDemand({ ...p, shift }, mat));
  const touched = shift !== p.shift || Object.keys(edit).length > 0;

  const save = () => {
    update((d) => {
      const x = d.projects.find((q) => q.id === p.id)!;
      x.shift = shift;
      if (Object.keys(edit).length) {
        for (const { id } of mats) x.demand[id] = edit[id]?.map(Number) ?? projectDemand({ ...p, shift }, id);
        x.shift = 0;
      }
      x.pendingReview = role !== 'chuyen_vien';
    }, `Đổi nhu cầu dự án ${p.name}`);
    notify(role === 'chuyen_vien' ? 'Đã lưu. Dự báo được tính lại.' : 'Đã gửi. Dự báo tính theo số mới và chờ Sở kiểm tra.');
    onClose();
  };
  return (
    <Drawer title={p.name} sub={`${p.group} · ${p.owner}`} onClose={onClose}>
      {p.pendingReview && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-warnbg px-3 py-2 text-warnink">Nhu cầu vừa thay đổi, chờ Sở kiểm tra.
          {role === 'chuyen_vien' && <button type="button" className="btn" onClick={() => { update((d) => { d.projects.find((x) => x.id === p.id)!.pendingReview = false; }, `Xác nhận nhu cầu dự án ${p.name}`); notify('Đã xác nhận số liệu.'); onClose(); }}>Xác nhận số liệu</button>}
        </div>)}
      <section><h3 className="mb-2 font-semibold">Tiến độ so với kế hoạch gốc</h3>
        <div className="flex items-center gap-2">
          <button type="button" className="btn px-3" disabled={!canEdit || shift <= -4 || !!edit[mat]} onClick={() => setShift(shift - 1)} aria-label="Kéo dài thêm một tháng">−</button>
          <span className="min-w-40 text-center font-medium">{shift === 0 ? 'Đúng kế hoạch' : shift > 0 ? `Rút ngắn ${shift} tháng` : `Kéo dài ${-shift} tháng`}</span>
          <button type="button" className="btn px-3" disabled={!canEdit || shift >= 4 || !!edit[mat]} onClick={() => setShift(shift + 1)} aria-label="Rút ngắn thêm một tháng">+</button>
        </div>
        <p className="mt-1 text-xs text-ink2">Tổng khối lượng giữ nguyên, nhu cầu từng tháng tự dịch theo.{lost > 1 && ` Khoảng ${fmtShort(lost)} m³ ${matName(mat).toLowerCase()} chuyển sang năm 2028.`}</p>
      </section>
      <section>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold">Nhu cầu từng tháng, m³ rời</h3>
          <select className="field w-auto" value={mat} aria-label="Vật liệu" onChange={(e) => setMat(e.target.value as MaterialId)}>{mats.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select></div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">{vals.map((v, i) => (
          <label key={i} className="block"><span className="text-xs text-ink2">{MONTHS[i]}</span>
            <input className="field num" type="number" min={0} inputMode="numeric" disabled={!canEdit} value={v} onChange={(e) => setEdit({ ...edit, [mat]: vals.map((x, k) => (k === i ? e.target.value : x)) })} /></label>))}</div>
        <p className="mt-2 text-xs text-ink2">Tổng: {fmt(sum(vals.map(Number)))} m³. {p.publicFigures.includes(mat) ? 'Tổng gốc lấy theo Tuổi Trẻ 25/12/2026 (nhu cầu cuối năm 2026); chia theo tháng là minh họa.' : 'Số minh họa.'}</p>
        {bad && <p role="alert" className="mt-1 text-badink">Mỗi tháng cần một số từ 0 trở lên.</p>}
        {canEdit && <button type="button" className="btn btn-main mt-3" disabled={bad || !touched} onClick={save}>{role === 'chuyen_vien' ? 'Lưu thay đổi' : 'Gửi Sở kiểm tra'}</button>}
      </section>
      <section><h3 className="mb-2 font-semibold">Chia theo gói thầu, {matName(mat).toLowerCase()}</h3>
        <Facts rows={p.packages.map((k) => [`${k.name} · ${k.contractor}`, `${fmtShort(sum(vals.map(Number)) * k.share)} m³`])} /></section>
      <section><h3 className="mb-2 font-semibold">Nguồn đã có theo tháng, {matName(mat).toLowerCase()}</h3>
        <Scroll><table className="tbl"><thead><tr><th>Tháng</th><th className="num">Cần</th><th className="num">Đã có nguồn</th><th className="num">Còn thiếu</th></tr></thead>
          <tbody>{forecast.projects[p.id][mat]!.map((r, i) => <tr key={i}><td>{MONTHS[i]}</td><td className="num">{fmt(r.demand)}</td><td className="num">{fmt(r.served)}</td><td className="num">{fmt(Math.max(0, r.demand - r.served))}</td></tr>)}</tbody></table></Scroll></section>
    </Drawer>
  );
}
