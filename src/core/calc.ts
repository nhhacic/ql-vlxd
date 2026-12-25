import { MATERIALS, YEAR, matName, monthFull } from './meta';
import type { DataSet, Level, MaterialId, Order, Project, Scenario, Settings, Source } from './types';

const N = 12;
const EPS = 1e-6;
const zeros = () => Array<number>(N).fill(0);
export const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);

/**
 * Rút ngắn (+) hoặc kéo dài (−) tiến độ: giữ nguyên tổng khối lượng,
 * giãn hoặc nén đường luỹ kế. Phần vượt quá tháng 12 rơi sang năm sau.
 */
export function shiftDemand(demand: number[], months: number): number[] {
  if (!months) return demand;
  let end = N;
  while (end > 0 && demand[end - 1] === 0) end--;
  let start = 0;
  while (start < end && demand[start] === 0) start++;
  const len = end - start;
  if (!len) return demand;
  const newLen = Math.max(1, len - months);
  const cum = (t: number) => {
    const x = Math.min(len, Math.max(0, t));
    const whole = Math.floor(x);
    return sum(demand.slice(start, start + whole)) + (demand[start + whole] ?? 0) * (x - whole);
  };
  return zeros().map((_, i) => {
    const a = i - start;
    return a < 0 ? 0 : cum(((a + 1) * len) / newLen) - cum((a * len) / newLen);
  });
}

export function projectDemand(p: Project, m: MaterialId, scenarios: Scenario[] = []): number[] {
  const extra = scenarios.reduce((s, x) => (x.type === 'shift' && x.projectId === p.id ? s + x.months : s), 0);
  return shiftDemand(p.demand[m] ?? zeros(), p.shift + extra);
}

/** Phần của tháng mà giấy phép còn hiệu lực, từ 0 đến 1 */
export function licenceFactor(s: Source, month: number): number {
  if (!s.licence) return 1;
  const [y, mo, d] = s.licence.expires.split('-').map(Number);
  const diff = (y - YEAR) * 12 + (mo - 1) - month;
  if (diff > 0) return 1;
  if (diff < 0) return 0;
  return d / new Date(y, mo, 0).getDate();
}

function stopFactor(id: string, month: number, scenarios: Scenario[]) {
  let f = 1;
  for (const x of scenarios) {
    if (x.type !== 'stop' || x.sourceId !== id || month < x.from) continue;
    f *= 1 - Math.min(1, Math.max(0, (x.days - (month - x.from) * 30) / 30));
  }
  return f;
}

export interface SourceMonth {
  avail: number; used: number; free: number; stockEnd: number;
  /** Công suất giấy phép còn lại cuối tháng; null nếu không áp dụng */
  capLeft: number | null;
}

/** Trạng thái của một nguồn khi chạy lần lượt từng tháng */
class SourceRun {
  stock: number; capLeft: number; boost: number;
  prod = 0; outside = 0;
  constructor(readonly s: Source, readonly sc: Scenario[]) {
    this.boost = sc.reduce((b, x) => (x.type === 'boost' && x.sourceId === s.id ? b * (1 + x.pct / 100) : b), 1);
    this.stock = s.stock;
    this.capLeft = s.licence ? s.licence.annualCap * this.boost : Infinity;
  }
  open(month: number) {
    const able = this.s.monthlyCap * this.boost * licenceFactor(this.s, month) * stopFactor(this.s.id, month, this.sc);
    this.prod = Math.min(able, this.capLeft);
    this.outside = Math.min(this.s.outside, this.stock + this.prod);
    return this.stock + this.prod - this.outside;
  }
  close(avail: number, used: number): SourceMonth {
    if (this.s.licence) {
      // Chỉ khai thác phần cần dùng, nên công suất chưa dùng được giữ lại
      const total = used + this.outside;
      const mined = Math.max(0, Math.min(this.prod, total));
      this.capLeft -= mined;
      this.stock = Math.max(0, this.stock - (total - mined));
    } else {
      this.stock = Math.min(this.s.storageCap ?? Infinity, Math.max(0, avail - used));
    }
    return { avail, used, free: Math.max(0, avail - used), stockEnd: this.stock,
      capLeft: this.s.licence ? this.capLeft : null };
  }
}

export interface ProjectMonth { demand: number; served: number; bySource: Record<string, number> }
export interface CityMonth { supply: number; demand: number; linked: number }
export interface Forecast {
  city: Record<MaterialId, CityMonth[]>;
  projects: Record<string, Partial<Record<MaterialId, ProjectMonth[]>>>;
  sources: Record<string, SourceMonth[]>;
}

export function simulate(d: DataSet, scenarios: Scenario[] = [], orders: Order[] = d.orders.filter((o) => o.status === 'da_duyet')): Forecast {
  const out: Forecast = { city: {} as Forecast['city'], projects: {}, sources: {} };
  for (const p of d.projects) out.projects[p.id] = {};
  for (const { id: m } of MATERIALS) runMaterial(d, m, scenarios, orders, out);
  return out;
}

function runMaterial(d: DataSet, m: MaterialId, scenarios: Scenario[], orders: Order[], out: Forecast) {
  const sources = d.sources.filter((s) => s.material === m);
  const projects = d.projects.filter((p) => p.demand[m]);
  const demand = new Map(projects.map((p) => [p.id, projectDemand(p, m, scenarios)]));

  // Lượt 1: theo nguồn đã ký và phương án đã duyệt
  const runs = sources.map((s) => new SourceRun(s, scenarios));
  const site = new Map(projects.map((p) => [p.id, p.siteStock[m] ?? 0]));
  const linkedServed = zeros();
  for (const s of sources) out.sources[s.id] = [];
  for (const p of projects) out.projects[p.id][m] = [];

  for (let t = 0; t < N; t++) {
    const need = new Map<string, number>();
    const rows = new Map<string, ProjectMonth>();
    for (const p of projects) {
      const q = demand.get(p.id)![t];
      const fromSite = Math.min(site.get(p.id)!, q);
      site.set(p.id, site.get(p.id)! - fromSite);
      need.set(p.id, q - fromSite);
      rows.set(p.id, { demand: q, served: fromSite, bySource: fromSite > 0 ? { ton_cong_truong: fromSite } : {} });
    }
    const give = (pid: string, sid: string, q: number) => {
      const r = rows.get(pid)!;
      r.served += q;
      r.bySource[sid] = (r.bySource[sid] ?? 0) + q;
    };
    const net = new Map(need);
    const avail = runs.map((r) => r.open(t));
    const left = [...avail];

    runs.forEach((r, i) => {
      const asks = d.links
        .filter((l) => l.sourceId === r.s.id && need.has(l.projectId))
        .map((l) => ({ p: projects.find((x) => x.id === l.projectId)!, q: l.share * net.get(l.projectId)! }));
      // Nguồn không đủ: cấp theo mức ưu tiên, cùng mức thì chia theo tỷ lệ
      for (const pr of [1, 2, 3]) {
        const tier = asks.filter((a) => a.p.priority === pr);
        const total = sum(tier.map((a) => a.q));
        if (total <= 0) continue;
        const k = Math.min(1, left[i] / total);
        for (const a of tier) {
          const q = a.q * k;
          if (q <= 0) continue;
          give(a.p.id, r.s.id, q);
          need.set(a.p.id, need.get(a.p.id)! - q);
          left[i] -= q;
        }
      }
    });
    for (const o of orders) {
      const i = runs.findIndex((r) => r.s.id === o.sourceId);
      if (i < 0 || o.material !== m || !need.has(o.projectId)) continue;
      const q = Math.min(o.volumes[t], Math.max(0, left[i]), Math.max(0, need.get(o.projectId)!));
      if (q <= 0) continue;
      give(o.projectId, o.sourceId, q);
      need.set(o.projectId, need.get(o.projectId)! - q);
      left[i] -= q;
    }
    runs.forEach((r, i) => out.sources[r.s.id].push(r.close(avail[i], avail[i] - left[i])));
    for (const p of projects) {
      const r = rows.get(p.id)!;
      out.projects[p.id][m]!.push(r);
      linkedServed[t] += r.served;
    }
  }

  // Lượt 2: khả năng chung nếu mọi nguồn đều được điều phối cho mọi dự án
  const pool = sources.map((s) => new SourceRun(s, scenarios));
  let siteAll = sum(projects.map((p) => p.siteStock[m] ?? 0));
  out.city[m] = zeros().map((_, t) => {
    const avail = pool.map((r) => r.open(t));
    const total = sum(avail);
    const need = sum(projects.map((p) => demand.get(p.id)![t]));
    const supply = total + siteAll;
    const fromSite = Math.min(siteAll, need);
    siteAll -= fromSite;
    const k = total > 0 ? Math.min(1, (need - fromSite) / total) : 0;
    pool.forEach((r, i) => r.close(avail[i], avail[i] * k));
    return { supply, demand: need, linked: linkedServed[t] };
  });
}

export const ratio = (have: number, need: number) => (need > EPS ? have / need : 1);

export function levelOf(r: number, s: Pick<Settings, 'red' | 'yellow'>): Level {
  const p = r * 100 + 0.05;
  return p < s.red ? 'do' : p < s.yellow ? 'vang' : 'xanh';
}

/** Mức đáp ứng của cả kỳ: tháng dư không được bù cho tháng thiếu */
export function cityCoverage(rows: CityMonth[], horizon: number) {
  const x = rows.slice(0, horizon);
  const demand = sum(x.map((r) => r.demand));
  const met = sum(x.map((r) => Math.min(r.supply, r.demand)));
  return { demand, met, short: demand - met, linked: sum(x.map((r) => r.linked)), ratio: ratio(met, demand) };
}

export function projectCoverage(rows: ProjectMonth[], horizon: number) {
  const x = rows.slice(0, horizon);
  const demand = sum(x.map((r) => r.demand));
  const served = sum(x.map((r) => r.served));
  return { demand, served, short: Math.max(0, demand - served), ratio: ratio(served, demand) };
}

/** Lượng tại công trường đủ dùng bao nhiêu ngày nếu không nhận thêm */
export function daysLeft(p: Project, m: MaterialId): number | null {
  const need = projectDemand(p, m)[0];
  return need > 0 ? Math.floor(((p.siteStock[m] ?? 0) / need) * 31) : null;
}

/** Tháng đầu tiên nguồn dùng hết công suất cấp phép trong năm */
export function capExhaustedMonth(rows: SourceMonth[]): number | null {
  const i = rows.findIndex((r) => r.capLeft !== null && r.capLeft < 1);
  return i < 0 ? null : i;
}

export interface Alert {
  id: string; projectId: string; material: MaterialId; level: Level;
  /** Tháng đầu tiên dưới ngưỡng, và tháng thấp nhất */
  month: number; worstMonth: number; ratio: number; totalShort: number;
  /** Phần thiếu có thể bù bằng nguồn còn dư */
  covered: number; reasons: string[];
}

export function alertsOf(d: DataSet, f: Forecast, s: Settings, scenarios: Scenario[] = []): Alert[] {
  const res: Alert[] = [];
  for (const p of d.projects) for (const { id: m } of MATERIALS) {
    const rows = f.projects[p.id][m]?.slice(0, s.horizon);
    if (!rows) continue;
    const bad = rows.map((r, i) => ({ i, r, k: ratio(r.served, r.demand) })).filter((x) => levelOf(x.k, s) !== 'xanh');
    if (!bad.length) continue;
    const worst = bad.reduce((a, b) => (b.k < a.k ? b : a));
    const first = bad[0];
    const plan = suggest(d, f, p.id, m, s.horizon, scenarios);
    res.push({
      id: `${p.id}-${m}`, projectId: p.id, material: m, level: levelOf(worst.k, s), month: first.i, worstMonth: worst.i,
      ratio: worst.k, totalShort: plan.gap, covered: plan.covered, reasons: explain(d, f, p, m, worst.i, plan, scenarios),
    });
  }
  const rank = { do: 0, vang: 1, xanh: 2 };
  return res.sort((a, b) => rank[a.level] - rank[b.level] || a.month - b.month || b.totalShort - a.totalShort);
}

function explain(d: DataSet, f: Forecast, p: Project, m: MaterialId, t: number, plan: Plan, scenarios: Scenario[]): string[] {
  const why: string[] = [];
  const links = d.links.filter((l) => l.projectId === p.id && d.sources.find((s) => s.id === l.sourceId)?.material === m);
  const signed = sum(links.map((l) => l.share));
  if (signed < 0.995) why.push(`Dự án mới ký được nguồn cho ${Math.round(signed * 100)}% nhu cầu ${matName(m).toLowerCase()}.`);
  for (const l of links) {
    const s = d.sources.find((x) => x.id === l.sourceId)!;
    const row = f.sources[s.id][t];
    if (row.free > 1) continue;
    const out = capExhaustedMonth(f.sources[s.id]);
    if (stopFactor(s.id, t, scenarios) < 1) why.push(`${s.name}: dừng hoạt động trong ${monthFull(t)} theo tình huống đang thử.`);
    else if (licenceFactor(s, t) < 1) why.push(`${s.name}: giấy phép hết hạn ngày ${s.licence!.expires.split('-').reverse().join('/')}.`);
    else if (out !== null && out <= t) why.push(`${s.name}: dùng hết công suất cấp phép năm từ ${monthFull(out)}.`);
    else why.push(`${s.name}: đã giao hết khả năng của ${monthFull(t)} (${Math.round(row.avail).toLocaleString('vi-VN')} m³).`);
  }
  why.push(plan.covered >= plan.gap * 0.99
    ? 'Nguồn khác còn dư đủ bù, có thể xử lý bằng điều phối.'
    : plan.covered > plan.gap * 0.02
      ? `Nguồn khác chỉ bù được khoảng ${Math.round((plan.covered / plan.gap) * 100)}% phần thiếu; cần thêm nguồn mới.`
      : 'Các nguồn còn lại đều đã có nơi nhận trong năm; phải tìm nguồn mới, nâng công suất hoặc giãn tiến độ.');
  return why;
}

/** Quãng đường ước tính: đường chim bay nhân 1,3 */
export function distanceKm(a: { lng: number; lat: number }, b: { lng: number; lat: number }) {
  const r = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2
    + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lng - a.lng) * r) / 2) ** 2;
  return 1.3 * 12742 * Math.asin(Math.sqrt(h));
}

export interface Suggestion { source: Source; km: number; volumes: number[]; total: number }
export interface Plan { items: Suggestion[]; gap: number; covered: number }

/** Lượng nguồn còn lấy thêm được ở tháng t mà không hụt phần đã giao cho các tháng sau */
function spare(s: Source, sc: Scenario[], used: number[], t: number, want: number): number {
  const ok = (q: number) => {
    const run = new SourceRun(s, sc);
    for (let i = 0; i < N; i++) {
      const u = used[i] + (i === t ? q : 0);
      const avail = run.open(i);
      if (u > avail + 0.01) return false;
      run.close(avail, u);
    }
    return true;
  };
  if (ok(want)) return want;
  let lo = 0, hi = want;
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2;
    if (ok(mid)) lo = mid; else hi = mid;
  }
  return lo;
}

/**
 * Đề xuất nguồn bù cho một dự án: ưu tiên nguồn gần và nguồn bù được nhiều.
 * Không lấy vào phần nguồn đã giao cho dự án khác trong cả năm.
 */
export function suggest(d: DataSet, f: Forecast, projectId: string, m: MaterialId, horizon: number, scenarios: Scenario[] = []): Plan {
  const p = d.projects.find((x) => x.id === projectId)!;
  const need = (f.projects[projectId][m] ?? []).map((r, t) => (t < horizon ? Math.max(0, r.demand - r.served) : 0));
  const gap = sum(need);
  const draw = (s: Source) => {
    const used = f.sources[s.id].map((r) => r.used);
    return need.map((g, t) => {
      const q = g > 1 ? spare(s, scenarios, used, t, g) : 0;
      used[t] += q;
      return q > 1 ? q : 0;
    });
  };
  const order = d.sources
    .filter((s) => s.material === m)
    .map((s) => ({ s, km: distanceKm(s, p), could: sum(draw(s)) }))
    .filter((c) => c.could > 1)
    .map((c) => ({ ...c, score: c.km + 60 * (1 - c.could / gap) }))
    .sort((a, b) => a.score - b.score);
  const items: Suggestion[] = [];
  for (const c of order) {
    const volumes = draw(c.s);
    const total = sum(volumes);
    if (total <= 1) continue;
    volumes.forEach((q, t) => { need[t] -= q; });
    items.push({ source: c.s, km: c.km, volumes, total });
  }
  return { items, gap, covered: gap - sum(need) };
}
