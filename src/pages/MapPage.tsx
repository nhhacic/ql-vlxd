import { useCallback, useMemo, useState } from 'react';
import { MapView, type Pick, type Route } from '../components/MapView';
import { Card, Facts, LevelTag, PageHead } from '../components/ui';
import { capExhaustedMonth, daysLeft, distanceKm, levelOf, projectCoverage, sum } from '../core/calc';
import { KINDS, MATERIALS, dateVi, fmt, fmtShort, matName, monthFull, pct } from '../core/meta';
import type { Level, MaterialId } from '../core/types';
import { useStore } from '../state/store';

export function MapPage() {
  const { data, projects, sources, forecast, settings } = useStore();
  const [mat, setMat] = useState<MaterialId | 'all'>('all');
  const [picked, setPicked] = useState<Pick>(null);
  const h = settings.horizon;
  const onPick = useCallback((p: Pick) => setPicked(p), []);

  const shownS = useMemo(() => sources.filter((s) => mat === 'all' || s.material === mat), [sources, mat]);
  const shownP = useMemo(() => projects.filter((p) => mat === 'all' || p.demand[mat]), [projects, mat]);
  const levels = useMemo(() => Object.fromEntries(shownP.map((p) => {
    const ls = MATERIALS.filter((m) => p.demand[m.id] && (mat === 'all' || m.id === mat)).map((m) => levelOf(projectCoverage(forecast.projects[p.id][m.id]!, h).ratio, settings));
    return [p.id, (ls.includes('do') ? 'do' : ls.includes('vang') ? 'vang' : 'xanh') as Level];
  })), [shownP, forecast, h, settings, mat]);

  /** Khối lượng từng tuyến nguồn – công trình trong kỳ */
  const flows = useMemo(() => shownP.flatMap((p) => MATERIALS.filter((m) => p.demand[m.id]).flatMap(({ id }) => {
    const rows = forecast.projects[p.id][id]!.slice(0, h);
    return shownS.filter((s) => s.material === id)
      .map((s) => ({ p, s, volume: sum(rows.map((r) => r.bySource[s.id] ?? 0)) })).filter((x) => x.volume > 1);
  })), [shownP, shownS, forecast, h]);
  const active = useMemo(() => flows.filter((f) => (picked?.type === 'source' ? f.s.id === picked.id : picked ? f.p.id === picked.id : false)), [flows, picked]);
  const routes: Route[] = useMemo(() => active.map((f) => ({ from: [f.s.lng, f.s.lat], to: [f.p.lng, f.p.lat], volume: f.volume })), [active]);

  const s = picked?.type === 'source' ? shownS.find((x) => x.id === picked.id) : undefined;
  const p = picked?.type === 'project' ? shownP.find((x) => x.id === picked.id) : undefined;
  const out = s ? capExhaustedMonth(forecast.sources[s.id]) : null;

  return (
    <>
      <PageHead title="Bản đồ cung ứng" desc="Bấm vào nguồn cung hoặc công trình để xem tuyến cấp hàng">
        <select className="field w-auto" aria-label="Vật liệu" value={mat} onChange={(e) => { setMat(e.target.value as MaterialId | 'all'); setPicked(null); }}>
          <option value="all">Tất cả vật liệu</option>{MATERIALS.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
      </PageHead>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Card flush className="overflow-hidden">
          <div className="h-[56vh] min-h-80 xl:h-[calc(100dvh-230px)]"><MapView sources={shownS} projects={shownP} levels={levels} routes={routes} picked={picked} onPick={onPick} theme={settings.theme} /></div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-line px-4 py-2 text-xs text-ink2">
            <span className="flex items-center gap-1.5"><i className="size-3 rounded-sm bg-src" />Nguồn cung</span>
            <LevelTag level="xanh" text="Công trình đủ" /><LevelTag level="vang" text="Cần theo dõi" /><LevelTag level="do" text="Thiếu nghiêm trọng" />
            <span>Vị trí và tuyến là minh họa; nét càng dày, khối lượng càng lớn</span>
          </div>
        </Card>
        <div className="space-y-4">
          {s && (
            <Card title={s.name} note={`${KINDS[s.kind]} · ${matName(s.material)}`}>
              <Facts rows={[
                ['Khả năng mỗi tháng', `${fmt(s.monthlyCap)} m³`], ['Tồn kho', `${fmt(s.stock)} m³`],
                ...(s.licence ? [['Giấy phép đến', dateVi(s.licence.expires)], ['Hết công suất năm', out === null ? 'Không trong năm 2027' : monthFull(out)]] as [string, string][] : []),
              ]} />
              <h3 className="mt-4 mb-1 font-semibold">Đang cấp cho</h3>
              <FlowList rows={active.map((f) => ({ k: f.p.id, name: f.p.name, km: distanceKm(f.s, f.p), v: f.volume, go: () => setPicked({ type: 'project', id: f.p.id }) }))} h={h} />
            </Card>
          )}
          {p && (
            <Card title={p.name} note={`${p.group} · ${p.owner}`}>
              <div className="space-y-3">
                {MATERIALS.filter((m) => p.demand[m.id] && (mat === 'all' || m.id === mat)).map((m) => {
                  const c = projectCoverage(forecast.projects[p.id][m.id]!, h);
                  const d = daysLeft(p, m.id);
                  return (
                    <div key={m.id} className="border-b border-line pb-2 last:border-0">
                      <div className="flex items-center justify-between gap-2"><span className="font-medium">{m.name}</span><LevelTag level={levelOf(c.ratio, settings)} text={pct(c.ratio)} /></div>
                      <div className="text-ink2">Tại công trường đủ dùng {d === null ? 'chưa rõ số' : d} ngày nếu không nhận thêm</div>
                    </div>);
                })}
              </div>
              <h3 className="mt-4 mb-1 font-semibold">Lấy hàng từ</h3>
              <FlowList rows={active.map((f) => ({ k: f.s.id, name: f.s.name, km: distanceKm(f.s, f.p), v: f.volume, go: () => setPicked({ type: 'source', id: f.s.id }) }))} h={h} />
            </Card>
          )}
          {!s && !p && (
            <Card title="Công trình trong vùng xem" note={`Theo vật liệu thiếu nhất, tính cả ${h} tháng tới`} flush>
              <ul className="divide-y divide-line border-t border-line">
                {[...shownP].sort((a, b) => 'do vang xanh'.indexOf(levels[a.id]) - 'do vang xanh'.indexOf(levels[b.id])).map((x) => (
                  <li key={x.id}><button type="button" className="flex min-h-11 w-full items-center justify-between gap-2 px-4 text-left hover:bg-sunk" onClick={() => setPicked({ type: 'project', id: x.id })}>{x.name}<LevelTag level={levels[x.id]} /></button></li>))}
              </ul>
            </Card>
          )}
          {picked && <button type="button" className="btn w-full" onClick={() => setPicked(null)}>Về danh sách công trình</button>}
        </div>
      </div>
      {data.projects.length > projects.length && <p className="mt-3 text-xs text-ink2">Vai này chỉ thấy các công trình và nguồn cung liên quan đến mình.</p>}
    </>
  );
}

function FlowList({ rows, h }: { rows: { k: string; name: string; km: number; v: number; go: () => void }[]; h: number }) {
  if (!rows.length) return <p className="text-ink2">Chưa có tuyến nào trong {h} tháng tới.</p>;
  return (
    <ul className="divide-y divide-line">
      {rows.sort((a, b) => b.v - a.v).map((r) => (
        <li key={r.k}><button type="button" onClick={r.go} className="flex min-h-11 w-full items-center justify-between gap-3 text-left hover:text-brand">
          <span>{r.name}<span className="block text-xs text-ink2">khoảng {Math.round(r.km)} km</span></span><b className="tabular-nums">{fmtShort(r.v)} m³</b></button></li>))}
    </ul>
  );
}
