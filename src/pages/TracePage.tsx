import { Camera, Plus, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Qr } from '../components/Qr';
import { Card, Drawer, Empty, Field, LevelTag, PageHead, Scroll } from '../components/ui';
import { KINDS, MATERIALS, dateVi, fmt, matName, timeVi } from '../core/meta';
import { ISSUES, checkVoucher, type Issue, type IssueType } from '../core/trace';
import type { Voucher } from '../core/types';
import { UNITS, toLoose, type Unit } from '../core/units';
import { useStore, useVouchers } from '../state/store';

const q1 = (n: number) => n.toLocaleString('vi-VN', { maximumFractionDigits: 1 });

export function TracePage() {
  const { data, role, projects } = useStore();
  const rows = useVouchers();
  const [params, setParams] = useSearchParams();
  const [text, setText] = useState('');
  const [filter, setFilter] = useState<'all' | 'bad' | 'wait' | IssueType>('all');
  const [creating, setCreating] = useState(false);
  const [scan, setScan] = useState(false);
  const code = params.get('ma');
  const hit = rows.find((r) => r.v.code === code);
  const open = (c: string) => setParams({ ma: c });
  const find = (raw: string) => { const m = /ma=([^&]+)/.exec(raw); const c = (m ? decodeURIComponent(m[1]) : raw).trim().toUpperCase(); if (c) open(c); };
  const shown = rows.filter((r) => filter === 'all' || (filter === 'bad' ? r.issues.length > 0 : filter === 'wait' ? !r.v.receipts.length : r.issues.some((i) => i.type === filter)));
  const bad = rows.filter((r) => r.issues.length);
  const canScan = 'BarcodeDetector' in window && !!navigator.mediaDevices;

  return (
    <>
      <PageHead title="Truy xuất nguồn gốc" desc="Đối chiếu giấy phép, nơi xuất và công trình nhận cho từng chuyến">
        {role === 'chu_mo' && <button type="button" className="btn btn-main" onClick={() => setCreating(true)}><Plus size={16} />Lập phiếu giao</button>}
      </PageHead>
      <Card className="mb-4">
        <form className="flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); find(text); }}>
          <div className="min-w-56 flex-1"><Field label="Mã phiếu"><input className="field" placeholder="Ví dụ PG-2612-0005" value={text} onChange={(e) => setText(e.target.value)} /></Field></div>
          <button className="btn btn-main"><Search size={16} />Tra cứu</button>
          {canScan && <button type="button" className="btn" onClick={() => setScan(true)}><Camera size={16} />Quét mã</button>}
        </form>
        {bad.length > 0 && <div className="mt-3 flex flex-wrap items-center gap-2 text-ink2">Thử nhanh:
          <button type="button" className="btn" onClick={() => open(rows.find((r) => !r.issues.length && r.v.receipts.length)!.v.code)}>Chuyến hợp lệ</button>
          {bad.map((r) => <button key={r.v.code} type="button" className="btn" onClick={() => open(r.v.code)}>{ISSUES[r.issues[0].type]}</button>)}</div>}
      </Card>
      <Card title={`${shown.length} phiếu giao`} note={`${bad.length} phiếu có dấu hiệu bất thường`} flush
        action={<select className="field w-auto" aria-label="Lọc phiếu" value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}><option value="all">Tất cả phiếu</option><option value="bad">Có bất thường</option><option value="wait">Chưa xác nhận nhận hàng</option>{Object.entries(ISSUES).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>}>
        {shown.length ? <Scroll><table className="tbl"><thead><tr><th>Mã phiếu</th><th>Xuất lúc</th><th>Nơi xuất</th><th>Công trình nhận</th><th>Vật liệu</th><th className="num">Xuất, m³</th><th className="num">Nhận, m³</th><th>Kết quả</th></tr></thead>
          <tbody>{shown.map(({ v, issues }) => (
            <tr key={v.code} className="hover:bg-sunk"><td><button type="button" className="font-medium whitespace-nowrap text-brand hover:underline" onClick={() => open(v.code)}>{v.code}</button></td><td className="whitespace-nowrap">{timeVi(v.issuedAt)}</td>
              <td>{data.sources.find((s) => s.id === v.sourceId)?.name ?? v.sourceText}</td><td>{data.projects.find((p) => p.id === v.projectId)!.name}</td><td className="whitespace-nowrap">{matName(v.material)}</td>
              <td className="num">{q1(v.qtyOut)}</td><td className="num">{v.receipts[0] ? q1(v.receipts[0].qty) : '–'}</td><td><Result v={v} issues={issues} /></td></tr>))}</tbody></table></Scroll>
          : <Empty>Không có phiếu nào khớp bộ lọc.</Empty>}
      </Card>
      {code && (hit ? <VoucherDrawer key={code} v={hit.v} issues={hit.issues} onClose={() => setParams({})} />
        : <Drawer title={`Phiếu ${code}`} onClose={() => setParams({})}><LevelTag level="do" text="Không tìm thấy phiếu" />
          <p>{data.vouchers.some((v) => v.code === code) ? 'Phiếu này thuộc đơn vị khác, vai hiện tại không được xem.' : 'Mã không có trong hệ thống. Không nhận hàng khi chưa kiểm tra lại với nơi xuất.'}</p></Drawer>)}
      {creating && <CreateDrawer onClose={() => setCreating(false)} onDone={(c) => { setCreating(false); open(c); }} projectIds={projects.map((p) => p.id)} />}
      {scan && <ScanDrawer onClose={() => setScan(false)} onCode={(c) => { setScan(false); find(c); }} />}
    </>
  );
}

function Result({ v, issues }: { v: Voucher; issues: Issue[] }) {
  if (issues.length) return <LevelTag level="do" text={ISSUES[issues[0].type]} />;
  return v.receipts.length ? <LevelTag level="xanh" text="Khớp" /> : <LevelTag level="vang" text="Chưa nhận" />;
}

function VoucherDrawer({ v, issues, onClose }: { v: Voucher; issues: Issue[]; onClose: () => void }) {
  const { data, role, update, notify } = useStore();
  const s = data.sources.find((x) => x.id === v.sourceId);
  const p = data.projects.find((x) => x.id === v.projectId)!;
  const [qty, setQty] = useState(String(v.qtyOut));
  const steps: [string, string, string][] = [
    ['Giấy phép', s?.licence ? `${s.licence.no}, hiệu lực đến ${dateVi(s.licence.expires)}` : s ? `${KINDS[s.kind]}, đã đăng ký. Bản trình diễn chưa kèm hồ sơ chấp thuận của loại nguồn này.` : 'Không có thông tin', s?.owner ?? ''],
    ['Xuất hàng', `${q1(v.qtyOut)} m³ ${matName(v.material).toLowerCase()} tại ${s?.name ?? v.sourceText}`, timeVi(v.issuedAt)],
    ['Vận chuyển', v.vehicle, ''],
    ...(v.receipts.length ? v.receipts.map((r, i): [string, string, string] => [i ? `Xác nhận nhận hàng lần ${i + 1}` : 'Nhận hàng', `${q1(r.qty)} m³ tại ${data.projects.find((x) => x.id === r.projectId)!.name}`, timeVi(r.at)]) : [['Nhận hàng', 'Chưa xác nhận', ''] as [string, string, string]]),
  ];
  const receive = () => {
    update((d) => {
      const n = Number(qty);
      d.vouchers.find((x) => x.code === v.code)!.receipts.push({ projectId: v.projectId, at: localIso(), qty: n });
      const x = d.projects.find((y) => y.id === v.projectId)!;
      x.siteStock[v.material] = (x.siteStock[v.material] ?? 0) + n;
      const past = x.past[v.material];
      if (past) past.got += n;
    }, `Xác nhận nhận hàng phiếu ${v.code}`);
    notify('Đã xác nhận. Lượng nhận được cộng vào tồn tại công trường.');
  };
  return (
    <Drawer title={`Phiếu ${v.code}`} sub={`Giao cho ${p.name}`} onClose={onClose}>
      <div className="flex flex-wrap items-start gap-4">
        <Qr code={v.code} />
        <div className="min-w-0 flex-1 space-y-2">
          <Result v={v} issues={issues} />
          {issues.length ? issues.map((i) => <p key={i.type} className="rounded-md bg-badbg px-3 py-2 text-badink"><b>{ISSUES[i.type]}.</b> {i.text}</p>)
            : <p>{v.receipts.length ? 'Nguồn đã đăng ký, còn phép tại ngày xuất, khối lượng nhận khớp khối lượng xuất.' : 'Nguồn hợp lệ. Phiếu chờ công trình xác nhận nhận hàng.'}</p>}
        </div>
      </div>
      <section><h3 className="mb-3 font-semibold">Hành trình</h3>
        <ol className="space-y-4 border-l-2 border-line pl-5">{steps.map(([a, b, c], i) => (
          <li key={i} className="relative"><i className="absolute top-1.5 -left-[26px] size-2.5 rounded-full bg-brand ring-4 ring-card" /><div className="font-medium">{a}</div><div>{b}</div>{c && <div className="text-xs text-ink2">{c}</div>}</li>))}</ol></section>
      {role === 'nha_thau' && (v.receipts.length
        ? <p className="rounded-md bg-warnbg px-3 py-2 text-warnink">Phiếu này đã được xác nhận, không thể dùng lại.</p>
        : <section className="rounded-md border border-line p-3"><Field label="Khối lượng thực nhận, m³ rời"><input className="field num" type="number" min={0} step="0.1" value={qty} onChange={(e) => setQty(e.target.value)} /></Field>
          <button type="button" className="btn btn-main mt-3 w-full" disabled={!(Number(qty) > 0)} onClick={receive}>Xác nhận đã nhận hàng</button></section>)}
    </Drawer>
  );
}

const localIso = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 19); };

function CreateDrawer({ onClose, onDone, projectIds }: { onClose: () => void; onDone: (code: string) => void; projectIds: string[] }) {
  const { data, sources, update, notify } = useStore();
  const s = sources[0];
  const [pid, setPid] = useState(projectIds[0]);
  const [qty, setQty] = useState('');
  const [unit, setUnit] = useState<Unit>('tan');
  const [vehicle, setVehicle] = useState('');
  const loose = Math.round(toLoose(Number(qty), unit, s.material) * 10) / 10;
  const draft: Voucher = { code: 'NHAP', sourceId: s.id, projectId: pid, material: s.material, qtyOut: loose || 0, issuedAt: localIso(), vehicle, receipts: [] };
  const issues = checkVoucher(draft, { ...data, vouchers: [...data.vouchers, draft] });
  const tooMuch = loose > s.stock + s.monthlyCap;
  const ok = loose > 0 && vehicle.trim() !== '' && !issues.length && !tooMuch;
  const save = () => {
    const max = Math.max(0, ...data.vouchers.map((v) => /^PG-MOI-(\d+)$/.exec(v.code)).filter((m) => !!m).map((m) => Number(m![1])));
    const code = `PG-MOI-${String(max + 1).padStart(4, '0')}`;
    update((d) => { d.vouchers.push({ ...draft, code, vehicle: vehicle.trim() }); const x = d.sources.find((y) => y.id === s.id)!; x.stock = Math.max(0, x.stock - loose); }, `Lập phiếu giao ${code}`);
    notify(`Đã lập phiếu ${code}.`);
    onDone(code);
  };
  return (
    <Drawer title="Lập phiếu giao" sub={`${s.name} · ${matName(s.material)}`} onClose={onClose}>
      <Field label="Giao đến công trình"><select className="field" value={pid} onChange={(e) => setPid(e.target.value)}>{projectIds.map((id) => <option key={id} value={id}>{data.projects.find((p) => p.id === id)!.name}</option>)}</select></Field>
      <div className="grid grid-cols-2 gap-3"><Field label="Khối lượng"><input className="field num" type="number" min={0} value={qty} onChange={(e) => setQty(e.target.value)} /></Field>
        <Field label="Đơn vị"><select className="field" value={unit} onChange={(e) => setUnit(e.target.value as Unit)}>{Object.entries(UNITS).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></Field></div>
      {loose > 0 && <p>Quy đổi: <b>{q1(loose)} m³ rời</b></p>}
      <Field label="Xe vận chuyển"><input className="field" placeholder="Biển số hoặc mã xe" value={vehicle} onChange={(e) => setVehicle(e.target.value)} /></Field>
      {issues.map((i) => <p key={i.type} role="alert" className="rounded-md bg-badbg px-3 py-2 text-badink">{ISSUES[i.type]}. {i.text}</p>)}
      {tooMuch && <p role="alert" className="text-badink">Khối lượng lớn hơn tồn kho và sản lượng một tháng ({fmt(s.stock + s.monthlyCap)} m³).</p>}
      <button type="button" className="btn btn-main w-full" disabled={!ok} onClick={save}>Lập phiếu và tạo mã QR</button>
      <p className="text-xs text-ink2">Hệ số quy đổi là số minh họa, xem ở mục Cài đặt. Vật liệu trong hệ thống: {MATERIALS.map((m) => m.name.toLowerCase()).join(', ')}.</p>
    </Drawer>
  );
}

interface Detector { detect: (v: HTMLVideoElement) => Promise<{ rawValue: string }[]> }
function ScanDrawer({ onClose, onCode }: { onClose: () => void; onCode: (c: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const cb = useRef(onCode);
  cb.current = onCode;
  const [err, setErr] = useState('');
  useEffect(() => {
    let stream: MediaStream | undefined, timer = 0, off = false;
    void (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (off) return stream.getTracks().forEach((t) => t.stop());
        video.current!.srcObject = stream;
        await video.current!.play();
        const det = new (window as unknown as { BarcodeDetector: new (o: object) => Detector }).BarcodeDetector({ formats: ['qr_code'] });
        timer = window.setInterval(() => void det.detect(video.current!).then((r) => { if (!off && r[0]) { off = true; cb.current(r[0].rawValue); } }).catch(() => undefined), 300);
      } catch { setErr('Không mở được camera. Hãy cho phép dùng camera hoặc nhập mã bằng tay.'); }
    })();
    return () => { off = true; clearInterval(timer); stream?.getTracks().forEach((t) => t.stop()); };
  }, []);
  return <Drawer title="Quét mã phiếu" onClose={onClose}>{err ? <p role="alert" className="text-badink">{err}</p> : <><video ref={video} muted playsInline className="w-full rounded-md bg-black" /><p className="text-ink2">Đưa mã QR vào giữa khung hình.</p></>}</Drawer>;
}
