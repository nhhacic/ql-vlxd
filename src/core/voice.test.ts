import { describe, expect, it } from 'vitest';
import type { Settings } from './types';
import { applyCall, parseCommand, parseNumber } from './voice';

const S: Settings = { red: 80, yellow: 100, horizon: 6, theme: 'sang' };
const run = (t: string) => { const p = parseCommand(t); return p && applyCall(S, p.call, p.lang); };

describe('số bằng chữ', () => {
  it.each([['bảy mươi lăm', 75], ['chín mươi', 90], ['mười hai', 12], ['một trăm', 100], ['một trăm mười', 110], ['một trăm linh năm', 105], ['seventy five', 75], ['one hundred ten', 110], ['ninety', 90], ['85', 85]])('%s', (t, n) => {
    expect(parseNumber(t)).toBe(n);
  });
});

describe('lệnh cài đặt', () => {
  it.each([
    ['Đặt ngưỡng cảnh báo đỏ là 75 phần trăm', { red: 75 }],
    ['đặt ngưỡng đỏ bảy mươi lăm phần trăm', { red: 75 }],
    ['cho cảnh báo vàng lên 95%', { yellow: 95 }],
    ['Set the red alert threshold to 70 percent', { red: 70 }],
    ['set yellow threshold to ninety five percent', { yellow: 95 }],
    ['dự báo 12 tháng', { horizon: 12 }],
    ['đổi kỳ dự báo thành ba tháng', { horizon: 3 }],
    ['xem dự báo cả năm', { horizon: 12 }],
    ['forecast for three months', { horizon: 3 }],
    ['chuyển sang giao diện tối', { theme: 'toi' }],
    ['bật chế độ ban đêm', { theme: 'toi' }],
    ['switch to dark mode', { theme: 'toi' }],
    ['switch to light theme', { theme: 'sang' }],
  ] as [string, Partial<Settings>][])('%s', (t, want) => {
    const r = run(t);
    expect(r?.ok).toBe(true);
    expect(r?.settings).toEqual({ ...S, ...want });
  });
  it('trả lời đúng ngôn ngữ', () => {
    expect(run('đặt ngưỡng đỏ 70')?.reply).toBe('Đã đặt ngưỡng cảnh báo đỏ là 70 phần trăm.');
    expect(run('set red threshold to 70')?.reply).toBe('Red alert threshold set to 70 percent.');
  });
  it('từ chối giá trị vô lý, giữ nguyên cài đặt', () => {
    for (const t of ['đặt ngưỡng đỏ 100', 'đặt ngưỡng vàng 60', 'đặt ngưỡng đỏ 5', 'dự báo 7 tháng']) {
      expect(run(t)?.ok).toBe(false);
      expect(run(t)?.settings).toEqual(S);
    }
  });
  it('câu không liên quan thì không làm gì', () => {
    expect(parseCommand('hôm nay trời đẹp')).toBeNull();
    expect(parseCommand('')).toBeNull();
  });
});
