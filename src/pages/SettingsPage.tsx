import { useEffect, useState } from 'react';
import { HorizonPicker } from '../components/HorizonPicker';
import { VoiceControl } from '../components/VoiceControl';
import { Card, Empty, Field, PageHead, Segmented } from '../components/ui';
import { MATERIALS, ROLES, timeVi } from '../core/meta';
import { FACTORS } from '../core/units';
import { useStore } from '../state/store';

export function SettingsPage() {
  const { settings, setSettings, isSo, log, reset, notify } = useStore();
  const [f, setF] = useState({ red: String(settings.red), yellow: String(settings.yellow) });
  const [sure, setSure] = useState(false);
  useEffect(() => setF({ red: String(settings.red), yellow: String(settings.yellow) }), [settings.red, settings.yellow]);
  const red = Number(f.red), yellow = Number(f.yellow);
  const ok = Number.isInteger(red) && Number.isInteger(yellow) && red >= 10 && yellow <= 150 && red < yellow;
  const local = (iso: string) => { const d = new Date(iso); return timeVi(new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString()); };
  return (
    <>
      <PageHead title="Cài đặt" desc="Chỉnh bằng tay hoặc bằng giọng nói" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Cảnh báo và dự báo" note={isSo ? undefined : 'Chỉ Sở Xây dựng được đổi ngưỡng và kỳ dự báo'}>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Đỏ khi đáp ứng dưới, %"><input className="field num" type="number" min={10} max={149} disabled={!isSo} value={f.red} onChange={(e) => setF({ ...f, red: e.target.value })} /></Field>
              <Field label="Vàng khi đáp ứng dưới, %"><input className="field num" type="number" min={11} max={150} disabled={!isSo} value={f.yellow} onChange={(e) => setF({ ...f, yellow: e.target.value })} /></Field>
            </div>
            {!ok && <p role="alert" className="text-badink">Nhập số nguyên từ 10 đến 150, ngưỡng đỏ thấp hơn ngưỡng vàng.</p>}
            {isSo && <button type="button" className="btn btn-main" disabled={!ok || (red === settings.red && yellow === settings.yellow)} onClick={() => { setSettings({ ...settings, red, yellow }); notify('Đã lưu ngưỡng cảnh báo.'); }}>Lưu ngưỡng</button>}
            <div><div className="mb-1 text-xs font-medium text-ink2">Kỳ dự báo</div><HorizonPicker /></div>
            <div><div className="mb-1 text-xs font-medium text-ink2">Giao diện</div><Segmented label="Giao diện" value={settings.theme} onChange={(theme) => setSettings({ ...settings, theme })} options={[{ value: 'sang', label: 'Sáng' }, { value: 'toi', label: 'Tối' }]} /></div>
          </div>
        </Card>
        <Card title="Ra lệnh bằng giọng nói" note="Hỗ trợ tiếng Việt và tiếng Anh, có đọc xác nhận"><VoiceControl /></Card>
        <Card title="Hệ số quy đổi đơn vị" note="Số minh họa; khi dùng thật lấy theo kết quả thí nghiệm từng nguồn" flush>
          <table className="tbl"><thead><tr><th>Vật liệu</th><th className="num">1 m³ nguyên khối thành</th><th className="num">1 m³ rời nặng</th></tr></thead>
            <tbody>{MATERIALS.map((m) => <tr key={m.id}><td>{m.name}</td><td className="num">{FACTORS[m.id].swell.toLocaleString('vi-VN')} m³ rời</td><td className="num">{FACTORS[m.id].density.toLocaleString('vi-VN')} tấn</td></tr>)}</tbody></table>
        </Card>
        <Card title="Dữ liệu trình diễn">
          <p className="text-ink2">Mọi thay đổi chỉ lưu trong trình duyệt này. Khôi phục sẽ xóa phiếu, phương án và số liệu đã sửa.</p>
          <div className="mt-3 flex gap-2">{sure ? <><button type="button" className="btn border-transparent bg-bad text-white hover:bg-bad" onClick={() => { reset(); setSure(false); notify('Đã khôi phục dữ liệu ban đầu.'); }}>Xóa thay đổi và khôi phục</button><button type="button" className="btn" onClick={() => setSure(false)}>Giữ lại</button></> : <button type="button" className="btn" onClick={() => setSure(true)}>Khôi phục dữ liệu ban đầu</button>}</div>
        </Card>
        {isSo && <Card title="Nhật ký thay đổi" className="lg:col-span-2" flush>
          {log.length ? <ul className="max-h-80 divide-y divide-line overflow-y-auto border-t border-line">{log.map((x, i) => <li key={i} className="flex flex-wrap justify-between gap-x-4 px-4 py-2"><span>{x.text}</span><span className="text-ink2">{ROLES[x.role].name} · {local(x.at)}</span></li>)}</ul> : <Empty>Chưa có thay đổi nào.</Empty>}
        </Card>}
      </div>
    </>
  );
}
