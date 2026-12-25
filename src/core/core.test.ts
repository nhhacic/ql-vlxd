import { describe, expect, it } from 'vitest';
import { seed } from '../data/seed';
import { alertsOf, capExhaustedMonth, cityCoverage, levelOf, licenceFactor, projectCoverage, shiftDemand, simulate, suggest, sum } from './calc';
import { MATERIALS } from './meta';
import { checkVoucher } from './trace';
import type { DataSet, Order, Project, Settings, Source } from './types';
import { toLoose } from './units';

const S: Settings = { red: 80, yellow: 100, horizon: 12, theme: 'sang' };
const src = (x: Partial<Source>): Source => ({ id: 'S', name: 'S', kind: 'kho', material: 'da', lng: 106, lat: 11, owner: '', monthlyCap: 100, stock: 0, outside: 0, updatedAt: '', ...x });
const prj = (x: Partial<Project>): Project => ({ id: 'P', name: 'P', group: 'Thành phố', owner: '', lng: 106, lat: 11, priority: 1, packages: [], demand: { da: Array(12).fill(100) }, siteStock: {}, past: {}, publicFigures: [], shift: 0, pendingReview: false, ...x });
const ds = (x: Partial<DataSet>): DataSet => ({ sources: [], projects: [], links: [], orders: [], vouchers: [], ...x });
const lic = (annualCap: number, expires = '2030-12-31') => ({ no: 'x', expires, annualCap, minedYtd: 0 });

describe('cung cầu, kiểm bằng tính tay', () => {
  it('cung = tồn + khai thác − cam kết ngoài', () => {
    const f = simulate(ds({ sources: [src({ stock: 30, outside: 10 })], projects: [prj({})], links: [{ projectId: 'P', sourceId: 'S', share: 1 }] }));
    expect(f.sources.S[0].avail).toBe(120);
    expect(f.projects.P.da![0].served).toBe(100);
    expect(f.sources.S[1].avail).toBe(110); // còn 20 chuyển sang, cộng 100, trừ 10
  });
  it('dừng khi hết công suất cấp phép năm', () => {
    const f = simulate(ds({ sources: [src({ kind: 'mo', licence: lic(450) })], projects: [prj({})], links: [{ projectId: 'P', sourceId: 'S', share: 1 }] }));
    expect(f.projects.P.da!.map((r) => r.served)).toEqual([100, 100, 100, 100, 50, 0, 0, 0, 0, 0, 0, 0]);
    expect(capExhaustedMonth(f.sources.S)).toBe(4);
  });
  it('mỏ không dùng hết thì giữ lại công suất', () => {
    const f = simulate(ds({ sources: [src({ kind: 'mo', licence: lic(1200) })], projects: [prj({ demand: { da: Array(12).fill(40) } })], links: [{ projectId: 'P', sourceId: 'S', share: 1 }] }));
    expect(f.sources.S[11].capLeft).toBeCloseTo(1200 - 480);
    expect(f.sources.S[5].avail).toBe(100);
  });
  it('giấy phép hết hạn giữa tháng được tính theo ngày', () => {
    const s = src({ kind: 'mo', licence: lic(9999, '2027-06-15') });
    expect([licenceFactor(s, 4), licenceFactor(s, 5), licenceFactor(s, 6)]).toEqual([1, 0.5, 0]);
    expect(licenceFactor(src({ licence: lic(1, '2026-12-10') }), 0)).toBe(0);
  });
  it('dự án ưu tiên được cấp trước', () => {
    const f = simulate(ds({ sources: [src({ monthlyCap: 150 })], projects: [prj({ id: 'P3', priority: 3 }), prj({ id: 'P1' })], links: [{ projectId: 'P3', sourceId: 'S', share: 1 }, { projectId: 'P1', sourceId: 'S', share: 1 }] }));
    expect(f.projects.P1.da![0].served).toBe(100);
    expect(f.projects.P3.da![0].served).toBe(50);
  });
  it('mỏ dừng 45 ngày mất 1,5 tháng sản lượng', () => {
    const f = simulate(ds({ sources: [src({ kind: 'mo', licence: lic(9999) })], projects: [prj({})], links: [{ projectId: 'P', sourceId: 'S', share: 1 }] }), [{ type: 'stop', sourceId: 'S', from: 2, days: 45 }]);
    expect(f.projects.P.da!.slice(1, 5).map((r) => r.served)).toEqual([100, 0, 50, 100]);
  });
  it('tháng dư không bù cho tháng thiếu', () => {
    const c = cityCoverage([{ supply: 200, demand: 100, linked: 0 }, { supply: 50, demand: 100, linked: 0 }], 12);
    expect(c.ratio).toBe(0.75);
  });
  it('phân mức cảnh báo đúng tại ranh giới', () => {
    expect([1, 0.999, 0.8, 0.799].map((r) => levelOf(r, S))).toEqual(['xanh', 'vang', 'vang', 'do']);
  });
});

describe('đổi tiến độ', () => {
  const d = [0, 100, 100, 100, 100, 0, 0, 0, 0, 0, 0, 0];
  it('rút ngắn giữ nguyên tổng', () => {
    const r = shiftDemand(d, 2);
    expect(r.slice(0, 5).map(Math.round)).toEqual([0, 200, 200, 0, 0]);
  });
  it('kéo dài giữ nguyên tổng khi còn trong năm', () => {
    const r = shiftDemand(d, -4);
    expect(sum(r)).toBeCloseTo(400);
    expect(r[8]).toBeCloseTo(50);
  });
});

describe('dữ liệu mẫu', () => {
  const d = seed();
  const f = simulate(d);
  it('không cấp quá nhu cầu, không lấy quá khả năng', () => {
    for (const p of d.projects) for (const { id } of MATERIALS) for (const r of f.projects[p.id][id] ?? []) {
      expect(r.served).toBeLessThanOrEqual(r.demand + 1e-6);
      expect(sum(Object.values(r.bySource))).toBeCloseTo(r.served, 3);
    }
    for (const s of d.sources) for (const r of f.sources[s.id]) expect(r.used).toBeLessThanOrEqual(r.avail + 1e-6);
  });
  it('tổng theo dự án khớp với tổng toàn thành phố', () => {
    for (const { id } of MATERIALS) for (let t = 0; t < 12; t++) {
      const rows = d.projects.map((p) => f.projects[p.id][id]?.[t]).filter((r) => !!r);
      expect(sum(rows.map((r) => r!.demand))).toBeCloseTo(f.city[id][t].demand, 3);
      expect(sum(rows.map((r) => r!.served))).toBeCloseTo(f.city[id][t].linked, 3);
    }
  });
  it('tỷ lệ ký nguồn của một dự án không vượt 100%', () => {
    for (const p of d.projects) for (const { id } of MATERIALS) {
      const t = sum(d.links.filter((l) => l.projectId === p.id && d.sources.find((s) => s.id === l.sourceId)!.material === id).map((l) => l.share));
      expect(t).toBeLessThanOrEqual(1.0001);
      if (t > 0) expect(p.demand[id]).toBeTruthy();
    }
  });
  it('nhu cầu công bố giữ đúng tổng', () => {
    const t = (id: string, m: 'da' | 'cat_sl' | 'dat') => sum(d.projects.find((p) => p.id === id)!.demand[m]!);
    expect([t('VD3', 'da'), t('MB', 'da'), t('MB', 'cat_sl'), t('MB', 'dat')]).toEqual([870000, 380000, 1530000, 2670000]);
  });
  it('phương án đề xuất khi áp dụng bù đúng lượng đã hứa', () => {
    for (const a of alertsOf(d, f, S)) {
      const plan = suggest(d, f, a.projectId, a.material, 12);
      const orders: Order[] = plan.items.map((x, i) => ({ id: String(i), projectId: a.projectId, sourceId: x.source.id, material: a.material, volumes: x.volumes, status: 'da_duyet', note: '' }));
      const before = projectCoverage(f.projects[a.projectId][a.material]!, 12).served;
      const after = projectCoverage(simulate(d, [], orders).projects[a.projectId][a.material]!, 12).served;
      expect(Math.abs(after - before - plan.covered), a.id).toBeLessThan(Math.max(20, plan.covered * 0.01));
    }
  });
});

describe('kịch bản trình diễn', () => {
  it('mỏ A1 dừng 30 ngày: Vành đai 3 thiếu và bù được hơn nửa', () => {
    const d = seed(), sc = [{ type: 'stop' as const, sourceId: 'A1', from: 3, days: 30 }], f = simulate(d, sc);
    const plan = suggest(d, f, 'VD3', 'da', 6, sc);
    expect(plan.gap).toBeGreaterThan(10000);
    expect(plan.covered / plan.gap).toBeGreaterThan(0.5);
    const a = alertsOf(d, f, { ...S, horizon: 6 }, sc).find((x) => x.id === 'VD3-da')!;
    expect(a.reasons[0]).toContain('dừng hoạt động');
  });
});

describe('truy xuất', () => {
  const d = seed();
  const types = (n: string) => checkVoucher(d.vouchers.find((v) => v.code === `PG-2612-${n}`)!, d).map((i) => i.type);
  it('mỗi phiếu cài sẵn báo đúng một loại bất thường', () => {
    expect(['0901', '0902', '0903', '0904', '0905'].map(types)).toEqual([['het_phep'], ['vuot_cong_suat'], ['nhan_vuot'], ['dung_lai'], ['khong_nguon']]);
  });
  it('phiếu bình thường không bị báo nhầm', () => {
    expect(d.vouchers.filter((v) => !v.code.includes('-09')).flatMap((v) => checkVoucher(v, d))).toEqual([]);
  });
});

it('quy đổi đơn vị', () => {
  expect(toLoose(100, 'm3_nguyen_khoi', 'da')).toBeCloseTo(145);
  expect(toLoose(150, 'tan', 'da')).toBeCloseTo(100);
});
