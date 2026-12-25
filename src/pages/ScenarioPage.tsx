import { Check, Plus, Trash2, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Card, Empty, Field, LevelTag, PageHead, Scroll } from '../components/ui';
import { alertsOf, levelOf, projectCoverage, ratio, simulate, suggest, sum } from '../core/calc';
import { MATERIALS, MONTHS, fmt, fmtShort, matName, monthFull, pct } from '../core/meta';
import type { DataSet, MaterialId, Scenario } from '../core/types';
import { useStore } from '../state/store';

const say = (s: Scenario, d: DataSet) => {
  const src = (id: string) => d.sources.find((x) => x.id === id)!.name;
  if (s.type === 'stop') return `${src(s.sourceId)} dừng ${s.days} ngày từ ${monthFull(s.from)}`;
  if (s.type === 'boost') return `${src(s.sourceId)} nâng công suất thêm ${s.pct}%`;
  const p = d.projects.find((x) => x.id === s.projectId)!.name;
  return `${p} ${s.months > 0 ? 'đẩy nhanh' : 'lùi'} ${Math.abs(s.months)} tháng`;
};
const monthsText = (v: number[]) => { const i = v.flatMap((x, t) => (x > 1 ? [t] : [])); return i.length === 1 ? MONTHS[i[0]] : `${MONTHS[i[0]]}–${MONTHS[i[i.length - 1]]}`; };

export function ScenarioPage() {
  const { data, forecast, settings, scenarios, setScenarios, update, notify, role } = useStore();
  const [params, setParams] = useSearchParams();
  const h = settings.horizon;
  const alt = useMemo(() => (scenarios.length ? simulate(data, scenarios) : forecast), [data, scenarios, forecast]);
  const altAlerts = useMemo(() => alertsOf(data, alt, settings, scenarios), [data, alt, settings, scenarios]);

  const rows = useMemo(() => data.projects.flatMap((p) => MATERIALS.filter((m) => p.demand[m.id]).map(({ id: m }) => {
    const a = forecast.projects[p.id][m]!, b = alt.projects[p.id][m]!;
    // Tháng đầu tiên xấu đi so với hiện trạng, để biết công trình nào bị trước
    const hit = b.findIndex((r, i) => i < h && r.demand - r.served > a[i].demand - a[i].served + 1);
    return { p, m, before: projectCoverage(a, h), after: projectCoverage(b, h), hit, worst: Math.min(...b.slice(0, h).map((r) => ratio(r.served, r.demand))) };
  })), [data, forecast, alt, h]);
  const worse = rows.filter((r) => r.after.short > r.before.short + 1).sort((x, y) => x.hit - y.hit || x.p.priority - y.p.priority || y.after.short - y.before.short - (x.after.short - x.before.short));
  const better = rows.filter((r) => r.after.short < r.before.short - 1);
  const extra = sum(worse.map((r) => r.after.short - r.before.short));

  const focus = rows.find((r) => r.p.id === params.get('du-an') && r.m === params.get('vat-lieu'));
  const planBox = useRef<HTMLDivElement>(null);
  const pick = (pid: string, m: MaterialId) => setParams({ 'du-an': pid, 'vat-lieu': m });
  useEffect(() => { if (focus) planBox.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [focus?.p.id, focus?.m]);
  const plan = useMemo(() => (focus ? suggest(data, alt, focus.p.id, focus.m, h, scenarios) : null), [focus, data, alt, h, scenarios]);
  const reasons = focus && altAlerts.find((a) => a.projectId === focus.p.id && a.material === focus.m)?.reasons;
  const waiting = focus ? data.orders.filter((o) => o.projectId === focus.p.id && o.material === focus.m && o.status === 'cho_duyet').length : 0;

  const propose = () => {
    const note = scenarios.length ? `Dự phòng khi: ${scenarios.map((s) => say(s, data)).join('; ')}` : 'Bù phần thiếu theo dự báo hiện tại';
    update((d) => plan!.items.forEach((x, i) => d.orders.push({ id: `PA-${Date.now().toString(36)}-${i}`, projectId: focus!.p.id, sourceId: x.source.id, material: focus!.m, volumes: x.volumes.map(Math.round), status: 'cho_duyet', note })),
      `Lập phương án điều phối ${matName(focus!.m).toLowerCase()} cho ${focus!.p.name}`);
    notify('Đã lập phương án, chờ lãnh đạo duyệt.');
  };
  const decide = (id: string, ok: boolean) => {
    const o = data.orders.find((x) => x.id === id)!;
    const name = data.projects.find((p) => p.id === o.projectId)!.name;
    update((d) => { if (ok) d.orders.find((x) => x.id === id)!.status = 'da_duyet'; else d.orders = d.orders.filter((x) => x.id !== id); }, `${ok ? 'Duyệt' : 'Bỏ'} phương án điều phối cho ${name}`);
    notify(ok ? 'Đã duyệt. Dự báo được tính lại.' : 'Đã bỏ phương án.');
  };

  return (
    <>
      <PageHead title="Thử tình huống và điều phối" desc={`Xem công trình nào thiếu trước, thiếu bao nhiêu và lấy nguồn nào bù, trong ${h} tháng tới`} />
      <div className="grid gap-4 xl:grid-cols-[308px_minmax(0,1fr)]">
        <div className="space-y-4"><ScenarioBuilder data={data} scenarios={scenarios} setScenarios={setScenarios} /></div>
        <div className="min-w-0 space-y-4">
          <Card title="Tác động so với hiện trạng" flush
            note={!scenarios.length ? 'Chọn một tình huống ở khung bên để bắt đầu' : worse.length ? `${worse.length} nhu cầu bị ảnh hưởng, thiếu thêm ${fmtShort(extra)} m³. Xếp theo thứ tự bị thiếu trước.` : `Không công trình nào thiếu thêm trong ${h} tháng tới.`}>
            {worse.length > 0 && <Scroll><table className="tbl tbl-tight">
              <thead><tr><th>Công trình</th><th>Vật liệu</th><th>Từ</th><th className="num">Trước</th><th className="num">Sau</th><th className="num">Thiếu thêm, m³</th><th /></tr></thead>
              <tbody>{worse.map((r) => (
                <tr key={r.p.id + r.m} className={focus === r ? 'bg-sunk' : ''}><td className="min-w-32 font-medium">{r.p.name}</td><td className="whitespace-nowrap">{matName(r.m)}</td><td className="whitespace-nowrap">{MONTHS[r.hit]}</td><td className="num">{pct(r.before.ratio)}</td>
                  <td className="num"><LevelTag level={levelOf(r.after.ratio, settings)} text={pct(r.after.ratio)} /></td><td className="num font-semibold">{fmt(r.after.short - r.before.short)}</td>
                  <td className="text-right"><button type="button" className="btn px-2.5" onClick={() => pick(r.p.id, r.m)}>Tìm nguồn bù</button></td></tr>))}</tbody></table></Scroll>}
            {better.length > 0 && <p className="border-t border-line px-4 py-2 text-ink2">Đỡ thiếu hơn: {better.map((r) => `${r.p.name} (${matName(r.m).toLowerCase()}, bớt ${fmtShort(r.before.short - r.after.short)} m³)`).join('; ')}.</p>}
          </Card>

          <div ref={planBox}><Card title={focus ? `Nguồn bù cho ${focus.p.name}, ${matName(focus.m).toLowerCase()}` : 'Nguồn bù đề xuất'}
            note={focus ? undefined : 'Chọn "Tìm nguồn bù" ở bảng trên, hoặc chọn công trình tại đây'}
            action={<select className="field w-auto max-w-full" aria-label="Chọn công trình cần bù" value={focus ? `${focus.p.id}|${focus.m}` : ''} onChange={(e) => { const [a, b] = e.target.value.split('|'); pick(a, b as MaterialId); }}>
              <option value="" disabled>Chọn công trình đang thiếu</option>{rows.filter((r) => r.after.short > 1 || r === focus).map((r) => <option key={r.p.id + r.m} value={`${r.p.id}|${r.m}`}>{r.p.name} – {matName(r.m)}</option>)}</select>} flush>
            {focus && plan && (plan.gap <= 1 ? <Empty>Công trình này đủ {matName(focus.m).toLowerCase()} trong kỳ.</Empty> : <>
              <p className="px-4 pb-2">Thiếu <b>{fmt(plan.gap)} m³</b>, bù được <b>{fmt(plan.covered)} m³ ({pct(plan.covered / plan.gap)})</b> mà không lấy vào phần của công trình khác.{plan.covered < plan.gap * 0.99 && ' Phần còn lại cần nguồn mới, nâng công suất hoặc giãn tiến độ.'}</p>
              {plan.items.length > 0 && <Scroll><table className="tbl border-t border-line"><thead><tr><th>Nguồn</th><th className="num">Quãng đường ước tính</th><th>Thời gian</th><th className="num">Khối lượng, m³</th></tr></thead>
                <tbody>{plan.items.map((x) => <tr key={x.source.id}><td className="font-medium">{x.source.name}</td><td className="num">{Math.round(x.km)} km</td><td>{monthsText(x.volumes)}</td><td className="num">{fmt(x.total)}</td></tr>)}</tbody></table></Scroll>}
              {reasons && <div className="border-t border-line px-4 py-3"><h3 className="font-semibold">Nguyên nhân</h3><ul className="list-disc pl-4">{reasons.map((r) => <li key={r}>{r}</li>)}</ul></div>}
              {plan.items.length > 0 && <div className="flex flex-wrap items-center gap-3 border-t border-line px-4 py-3">
                <button type="button" className="btn btn-main" disabled={role !== 'chuyen_vien' || waiting > 0} onClick={propose}>Lập phương án trình duyệt</button>
                {waiting > 0 ? <span className="text-ink2">Đã có {waiting} phương án chờ duyệt.</span> : role !== 'chuyen_vien' && <span className="text-ink2">Chuyên viên lập, lãnh đạo duyệt.</span>}</div>}
            </>)}
          </Card></div>

          <Card title="Phương án điều phối" note="Chỉ phương án đã duyệt mới được tính vào dự báo" flush>
            {data.orders.length ? <Scroll><table className="tbl"><thead><tr><th>Từ nguồn</th><th>Đến công trình</th><th className="num">Khối lượng, m³</th><th>Thời gian</th><th>Trạng thái</th><th /></tr></thead>
              <tbody>{data.orders.map((o) => (
                <tr key={o.id}><td className="font-medium">{data.sources.find((s) => s.id === o.sourceId)!.name}</td><td>{data.projects.find((p) => p.id === o.projectId)!.name}<div className="text-xs text-ink2">{matName(o.material)}. {o.note}</div></td>
                  <td className="num">{fmt(sum(o.volumes))}</td><td className="whitespace-nowrap">{monthsText(o.volumes)}</td><td><LevelTag level={o.status === 'da_duyet' ? 'xanh' : 'vang'} text={o.status === 'da_duyet' ? 'Đã duyệt' : 'Chờ duyệt'} /></td>
                  <td><div className="flex gap-1.5">{o.status === 'cho_duyet' && role === 'lanh_dao' && <button type="button" className="btn btn-main" onClick={() => decide(o.id, true)}><Check size={15} />Duyệt</button>}
                    <button type="button" className="btn px-2" aria-label="Bỏ phương án" onClick={() => decide(o.id, false)}><Trash2 size={15} /></button></div></td></tr>))}</tbody></table></Scroll>
              : <Empty>Chưa có phương án nào.</Empty>}
            {data.orders.some((o) => o.status === 'cho_duyet') && role !== 'lanh_dao' && <p className="border-t border-line px-4 py-2 text-ink2">Đổi sang vai Lãnh đạo ở góc trên để duyệt.</p>}
          </Card>
        </div>
      </div>
    </>
  );
}

function ScenarioBuilder({ data, scenarios, setScenarios }: { data: DataSet; scenarios: Scenario[]; setScenarios: (s: Scenario[]) => void }) {
  const [type, setType] = useState<Scenario['type']>('stop');
  const [src, setSrc] = useState('A1');
  const [prj, setPrj] = useState('MB');
  const [from, setFrom] = useState(3);
  const [days, setDays] = useState(30);
  const [pctUp, setPct] = useState(30);
  const [months, setMonths] = useState(2);
  const add = (s: Scenario) => setScenarios([...scenarios.filter((x) => JSON.stringify(x) !== JSON.stringify(s)), s]);
  const made: Scenario = type === 'stop' ? { type, sourceId: src, from, days } : type === 'boost' ? { type, sourceId: src, pct: pctUp } : { type, projectId: prj, months };
  const presets: Scenario[] = [{ type: 'stop', sourceId: 'A1', from: 3, days: 30 }, { type: 'shift', projectId: 'MB', months: 2 }, { type: 'boost', sourceId: 'N1', pct: 50 }];
  return (
    <>
      <Card title="Tình huống đang thử">
        {scenarios.length ? <ul className="space-y-1.5">{scenarios.map((s, i) => (
          <li key={JSON.stringify(s)} className="flex items-center justify-between gap-2 rounded-md bg-sunk py-1 pr-1 pl-3">{say(s, data)}
            <button type="button" className="btn border-0 bg-transparent px-2" aria-label="Bỏ tình huống" onClick={() => setScenarios(scenarios.filter((_, k) => k !== i))}><X size={15} /></button></li>))}</ul>
          : <><p className="mb-2 text-ink2">Thử nhanh:</p><div className="space-y-1.5">{presets.map((s) => <button key={JSON.stringify(s)} type="button" className="btn h-auto w-full justify-start py-2 text-left whitespace-normal" onClick={() => add(s)}>{say(s, data)}</button>)}</div></>}
        {scenarios.length > 0 && <button type="button" className="btn mt-3" onClick={() => setScenarios([])}>Về hiện trạng</button>}
      </Card>
      <Card title="Thêm tình huống"><div className="space-y-3">
        <Field label="Loại"><select className="field" value={type} onChange={(e) => setType(e.target.value as Scenario['type'])}><option value="stop">Nguồn cung dừng hoạt động</option><option value="shift">Dự án đổi tiến độ</option><option value="boost">Nguồn cung nâng công suất</option></select></Field>
        {type === 'shift' ? <>
          <Field label="Dự án"><select className="field" value={prj} onChange={(e) => setPrj(e.target.value)}>{data.projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>
          <Field label="Thay đổi"><select className="field" value={months} onChange={(e) => setMonths(Number(e.target.value))}>{[3, 2, 1, -1, -2, -3].map((m) => <option key={m} value={m}>{m > 0 ? `Đẩy nhanh ${m} tháng` : `Lùi ${-m} tháng`}</option>)}</select></Field>
        </> : <>
          <Field label="Nguồn cung"><select className="field" value={src} onChange={(e) => setSrc(e.target.value)}>{MATERIALS.map((m) => <optgroup key={m.id} label={m.name}>{data.sources.filter((s) => s.material === m.id).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</optgroup>)}</select></Field>
          {type === 'stop' ? <div className="grid grid-cols-2 gap-3">
            <Field label="Từ tháng"><select className="field" value={from} onChange={(e) => setFrom(Number(e.target.value))}>{MONTHS.map((m, i) => <option key={m} value={i}>{monthFull(i)}</option>)}</select></Field>
            <Field label="Số ngày dừng"><select className="field" value={days} onChange={(e) => setDays(Number(e.target.value))}>{[15, 30, 60, 90].map((d) => <option key={d} value={d}>{d} ngày</option>)}</select></Field></div>
            : <Field label="Nâng thêm"><select className="field" value={pctUp} onChange={(e) => setPct(Number(e.target.value))}>{[10, 20, 30, 50].map((d) => <option key={d} value={d}>{d}%</option>)}</select></Field>}
        </>}
        <button type="button" className="btn btn-main w-full" onClick={() => add(made)}><Plus size={16} />Thêm vào phép thử</button>
      </div></Card>
    </>
  );
}
