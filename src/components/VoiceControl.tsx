import { Mic, MicOff } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { applyCall, parseCommand, type Lang } from '../core/voice';
import { useStore } from '../state/store';
import { Segmented } from './ui';

interface Recognizer { lang: string; interimResults: boolean; start(): void; abort(): void; onresult: (e: { results: { 0: { transcript: string } }[] }) => void; onerror: (e: { error: string }) => void; onend: () => void }
const Speech = () => { const w = window as unknown as Record<string, (new () => Recognizer) | undefined>; return w.SpeechRecognition ?? w.webkitSpeechRecognition; };

function speak(text: string, lang: Lang) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang === 'vi' ? 'vi-VN' : 'en-US';
  speechSynthesis.speak(u);
}

export function VoiceControl() {
  const { settings, setSettings, isSo } = useStore();
  const [lang, setLang] = useState<Lang>('vi');
  const [on, setOn] = useState(false);
  const [text, setText] = useState('');
  const [reply, setReply] = useState<{ ok: boolean; text: string } | null>(null);
  const rec = useRef<Recognizer | null>(null);
  const run = useRef<(t: string) => void>(() => undefined);
  useEffect(() => () => rec.current?.abort(), []);

  run.current = (t) => {
    const p = parseCommand(t);
    const answer = (ok: boolean, msg: string, l: Lang) => { setReply({ ok, text: msg }); speak(msg, l); };
    if (!p) return answer(false, lang === 'vi' ? 'Chưa nhận được lệnh này. Hãy thử một câu mẫu bên dưới.' : 'Command not recognized. Please try one of the examples.', lang);
    if (p.call.name !== 'set_theme' && !isSo) return answer(false, p.lang === 'vi' ? 'Chỉ Sở Xây dựng được đổi cài đặt này.' : 'Only the Department can change this setting.', p.lang);
    const r = applyCall(settings, p.call, p.lang);
    if (r.ok) setSettings(r.settings);
    answer(r.ok, r.reply, p.lang);
  };

  const listen = () => {
    const C = Speech();
    if (!C) return setReply({ ok: false, text: 'Trình duyệt này không nhận giọng nói. Hãy gõ lệnh vào ô bên dưới.' });
    if (on) return rec.current?.abort();
    speechSynthesis?.cancel();
    const r = new C();
    rec.current = r;
    r.lang = lang === 'vi' ? 'vi-VN' : 'en-US';
    r.interimResults = false;
    r.onresult = (e) => { const t = e.results[0][0].transcript; setText(t); run.current(t); };
    r.onerror = (e) => { if (e.error !== 'aborted') setReply({ ok: false, text: e.error === 'not-allowed' ? 'Chưa được phép dùng micro. Hãy cho phép trong trình duyệt hoặc gõ lệnh.' : 'Không nghe được. Hãy thử lại hoặc gõ lệnh.' }); };
    r.onend = () => setOn(false);
    setReply(null);
    setOn(true);
    try { r.start(); } catch { setOn(false); }
  };
  const samples = lang === 'vi' ? ['Đặt ngưỡng cảnh báo đỏ là 75 phần trăm', 'Dự báo 12 tháng', 'Chuyển sang giao diện tối'] : ['Set the red threshold to 75 percent', 'Forecast for 12 months', 'Switch to dark theme'];
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={`btn ${on ? 'border-transparent bg-bad text-white hover:bg-bad' : 'btn-main'}`} onClick={listen}>{on ? <MicOff size={16} /> : <Mic size={16} />}{on ? 'Đang nghe, bấm để dừng' : 'Bấm để nói'}</button>
        <Segmented label="Ngôn ngữ nói" value={lang} onChange={setLang} options={[{ value: 'vi', label: 'Tiếng Việt' }, { value: 'en', label: 'English' }]} />
      </div>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); run.current(text); }}>
        <input className="field" aria-label="Lệnh cài đặt" placeholder="Hoặc gõ lệnh tại đây" value={text} onChange={(e) => setText(e.target.value)} /><button className="btn" disabled={!text.trim()}>Thực hiện</button></form>
      <div aria-live="polite">{reply && <p className={`rounded-md px-3 py-2 ${reply.ok ? 'bg-goodbg text-goodink' : 'bg-warnbg text-warnink'}`}>{reply.text}</p>}</div>
      <div className="flex flex-wrap gap-1.5">{samples.map((s) => <button key={s} type="button" className="btn h-auto py-1.5 text-left font-normal whitespace-normal" onClick={() => { setText(s); run.current(s); }}>{s}</button>)}</div>
      <p className="text-xs text-ink2">Tùy trình duyệt, âm thanh có thể được gửi tới dịch vụ nhận dạng của hãng trình duyệt. Bản dùng thật sẽ xử lý trong hệ thống của đơn vị.</p>
    </div>
  );
}
