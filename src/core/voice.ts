import type { Settings } from './types';

/** Khai báo công cụ cho trợ lý AI; bộ nhận lệnh dưới đây dùng cùng các hành động này. */
export const VOICE_SETTINGS_TOOLS = [
  { name: 'set_alert_threshold', description: 'Đặt ngưỡng cảnh báo đỏ hoặc vàng, tính theo phần trăm nhu cầu được đáp ứng',
    parameters: { type: 'object', properties: { level: { type: 'string', enum: ['red', 'yellow'] }, percent: { type: 'integer', minimum: 10, maximum: 150 } }, required: ['level', 'percent'] } },
  { name: 'set_forecast_horizon', description: 'Đặt kỳ dự báo',
    parameters: { type: 'object', properties: { months: { type: 'integer', enum: [3, 6, 12] } }, required: ['months'] } },
  { name: 'set_theme', description: 'Chọn giao diện sáng hoặc tối',
    parameters: { type: 'object', properties: { theme: { type: 'string', enum: ['light', 'dark'] } }, required: ['theme'] } },
] as const;

export type VoiceCall =
  | { name: 'set_alert_threshold'; args: { level: 'red' | 'yellow'; percent: number } }
  | { name: 'set_forecast_horizon'; args: { months: number } }
  | { name: 'set_theme'; args: { theme: 'light' | 'dark' } };
export type Lang = 'vi' | 'en';

const VI: Record<string, number> = { không: 0, một: 1, mốt: 1, hai: 2, ba: 3, bốn: 4, tư: 4, năm: 5, lăm: 5, nhăm: 5, sáu: 6, bảy: 7, bẩy: 7, tám: 8, chín: 9 };
const EN: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };

export function parseNumber(text: string): number | null {
  const digits = text.match(/\d+/);
  if (digits) return Number(digits[0]);
  let best: number | null = null;
  let total = 0, cur = 0, seen = false;
  const flush = () => { if (seen) best = total + cur; total = 0; cur = 0; seen = false; };
  for (const w of text.split(/[\s-]+/)) {
    if (w === 'trăm' && seen) { total += cur * 100; cur = 0; }
    else if (w === 'hundred' && seen) { total += cur * 100; cur = 0; }
    else if (w === 'mười') { cur = 10; seen = true; }
    else if (w === 'mươi' && seen) cur *= 10;
    else if ((w === 'linh' || w === 'lẻ' || w === 'and') && seen) continue;
    else if (w in VI) { cur = cur >= 10 ? cur + VI[w] : VI[w]; seen = true; }
    else if (w in EN) { cur = cur >= 20 && EN[w] < 10 ? cur + EN[w] : EN[w]; seen = true; }
    else flush();
    if (best !== null) return best;
  }
  flush();
  return best;
}

const has = (t: string, words: string[]) => words.some((w) => ` ${t} `.includes(` ${w} `));

export function parseCommand(raw: string): { call: VoiceCall; lang: Lang } | null {
  const t = raw.normalize('NFC').toLowerCase().replace(/%/g, ' phần trăm ').replace(/[.,!?;:"]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!t) return null;
  const lang: Lang = /[àáảãạăâèéẻẽẹêìíỉĩịòóỏõọôơùúủũụưỳýỷỹỵđ]/.test(t) ? 'vi' : 'en';

  if (has(t, ['giao diện', 'chế độ', 'nền', 'màn hình', 'theme', 'mode'])) {
    if (has(t, ['tối', 'dark', 'ban đêm', 'night'])) return { call: { name: 'set_theme', args: { theme: 'dark' } }, lang };
    if (has(t, ['sáng', 'light', 'ban ngày', 'day'])) return { call: { name: 'set_theme', args: { theme: 'light' } }, lang };
  }
  if (has(t, ['ngưỡng', 'cảnh báo', 'mức', 'threshold', 'alert', 'warning'])) {
    const level = has(t, ['đỏ', 'red', 'nghiêm trọng', 'critical']) ? 'red' : has(t, ['vàng', 'yellow', 'theo dõi']) ? 'yellow' : null;
    const percent = parseNumber(t.replace(/phần trăm|percent/g, ' | '));
    if (level && percent !== null) return { call: { name: 'set_alert_threshold', args: { level, percent } }, lang };
  }
  if (has(t, ['dự báo', 'kỳ', 'forecast', 'horizon'])) {
    if (has(t, ['một năm', '1 năm', 'cả năm', 'one year', '1 year', 'a year', 'full year'])) return { call: { name: 'set_forecast_horizon', args: { months: 12 } }, lang };
    if (has(t, ['nửa năm', 'half a year', 'half year'])) return { call: { name: 'set_forecast_horizon', args: { months: 6 } }, lang };
    if (has(t, ['một quý', '1 quý', 'one quarter', 'a quarter'])) return { call: { name: 'set_forecast_horizon', args: { months: 3 } }, lang };
    const months = parseNumber(t.replace(/tháng|months?/g, ' | '));
    if (months !== null) return { call: { name: 'set_forecast_horizon', args: { months } }, lang };
  }
  return null;
}

/** Áp dụng lệnh vào cài đặt, trả về câu xác nhận để đọc lại. */
export function applyCall(s: Settings, call: VoiceCall, lang: Lang): { settings: Settings; ok: boolean; reply: string } {
  const say = (vi: string, en: string) => (lang === 'vi' ? vi : en);
  const no = (vi: string, en: string) => ({ settings: s, ok: false, reply: say(vi, en) });
  if (call.name === 'set_theme') {
    const dark = call.args.theme === 'dark';
    return { settings: { ...s, theme: dark ? 'toi' : 'sang' }, ok: true, reply: say(`Đã chuyển sang giao diện ${dark ? 'tối' : 'sáng'}.`, `Switched to ${call.args.theme} theme.`) };
  }
  if (call.name === 'set_forecast_horizon') {
    const m = call.args.months;
    if (m !== 3 && m !== 6 && m !== 12) return no('Kỳ dự báo chỉ nhận 3, 6 hoặc 12 tháng.', 'The forecast horizon can be 3, 6 or 12 months.');
    return { settings: { ...s, horizon: m }, ok: true, reply: say(`Đã đặt kỳ dự báo ${m} tháng.`, `Forecast horizon set to ${m} months.`) };
  }
  const { level, percent } = call.args;
  if (percent < 10 || percent > 150) return no('Ngưỡng phải từ 10 đến 150 phần trăm.', 'The threshold must be between 10 and 150 percent.');
  if (level === 'red' && percent >= s.yellow) return no(`Ngưỡng đỏ phải thấp hơn ngưỡng vàng, hiện là ${s.yellow} phần trăm.`, `The red threshold must be below the yellow one, now ${s.yellow} percent.`);
  if (level === 'yellow' && percent <= s.red) return no(`Ngưỡng vàng phải cao hơn ngưỡng đỏ, hiện là ${s.red} phần trăm.`, `The yellow threshold must be above the red one, now ${s.red} percent.`);
  return { settings: { ...s, [level]: percent }, ok: true, reply: say(`Đã đặt ngưỡng cảnh báo ${level === 'red' ? 'đỏ' : 'vàng'} là ${percent} phần trăm.`, `${level === 'red' ? 'Red' : 'Yellow'} alert threshold set to ${percent} percent.`) };
}
