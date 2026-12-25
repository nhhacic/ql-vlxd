/**
 * DỮ LIỆU MINH HỌA. Tên nguồn cung đều là tên đặt, không trỏ tới mỏ có thật.
 * Riêng tổng nhu cầu ở `publicFigures` lấy theo Tuổi Trẻ 25/12/2026.
 */
import type { DataSet, Link, MaterialId, Project, Source, Voucher } from '../core/types';

const k = 1000;
const upd = (d: number) => `2026-12-${String(d).padStart(2, '0')}T08:30:00`;

const sources: Source[] = [
  { id: 'A1', name: 'Mỏ đá Minh họa A1', kind: 'mo', material: 'da', lng: 106.93, lat: 11.09, owner: 'Công ty Minh họa An Phát', monthlyCap: 85 * k, stock: 45 * k, outside: 10 * k, licence: { no: 'GP-MH-001', expires: '2031-06-30', annualCap: 640 * k, minedYtd: 612 * k }, updatedAt: upd(24) },
  { id: 'A2', name: 'Mỏ đá Minh họa A2', kind: 'mo', material: 'da', lng: 106.84, lat: 11.2, owner: 'Công ty Minh họa Bình Sơn', monthlyCap: 62 * k, stock: 20 * k, outside: 6 * k, licence: { no: 'GP-MH-002', expires: '2027-08-31', annualCap: 700 * k, minedYtd: 640 * k }, updatedAt: upd(22) },
  { id: 'A3', name: 'Mỏ đá Minh họa A3', kind: 'mo', material: 'da', lng: 106.72, lat: 11.33, owner: 'Công ty Minh họa Cát Tường', monthlyCap: 58 * k, stock: 40 * k, outside: 5 * k, licence: { no: 'GP-MH-003', expires: '2034-12-31', annualCap: 640 * k, minedYtd: 455 * k }, updatedAt: upd(23) },
  { id: 'A4', name: 'Mỏ đá Minh họa A4', kind: 'mo', material: 'da', lng: 107.17, lat: 10.6, owner: 'Công ty Minh họa Đông Hải', monthlyCap: 38 * k, stock: 15 * k, outside: 2 * k, licence: { no: 'GP-MH-004', expires: '2029-03-31', annualCap: 400 * k, minedYtd: 399_940 }, updatedAt: upd(24) },
  { id: 'K1', name: 'Kho đá Minh họa K1', kind: 'kho', material: 'da', lng: 106.79, lat: 10.86, owner: 'Công ty Minh họa Kho Vận', monthlyCap: 8 * k, stock: 60 * k, outside: 1 * k, storageCap: 90 * k, updatedAt: upd(25) },

  { id: 'C1', name: 'Mỏ cát Minh họa C1', kind: 'mo', material: 'cat_xd', lng: 106.62, lat: 11.27, owner: 'Công ty Minh họa Sông Bé', monthlyCap: 17 * k, stock: 6 * k, outside: 2 * k, licence: { no: 'GP-MH-011', expires: '2030-09-30', annualCap: 180 * k, minedYtd: 171 * k }, updatedAt: upd(21) },
  { id: 'T2', name: 'Nguồn cát ngoài tỉnh T2', kind: 'ngoai_tinh', material: 'cat_xd', lng: 106.33, lat: 10.45, owner: 'Đơn vị cung ứng minh họa T2', monthlyCap: 18 * k, stock: 0, outside: 1 * k, storageCap: 15 * k, updatedAt: upd(20) },
  { id: 'P2', name: 'Cảng nhập cát P2', kind: 'nhap_khau', material: 'cat_xd', lng: 106.76, lat: 10.66, owner: 'Đơn vị nhập khẩu minh họa P2', monthlyCap: 11 * k, stock: 4 * k, outside: 1 * k, storageCap: 40 * k, updatedAt: upd(24) },
  { id: 'K3', name: 'Điểm tập kết cát K3', kind: 'tap_ket', material: 'cat_xd', lng: 106.7, lat: 10.9, owner: 'Công ty Minh họa Bến Bãi', monthlyCap: 2 * k, stock: 20 * k, outside: 0, storageCap: 40 * k, updatedAt: upd(25) },

  { id: 'N1', name: 'Tuyến nạo vét Minh họa N1', kind: 'nao_vet', material: 'cat_sl', lng: 106.66, lat: 11.02, owner: 'Đơn vị nạo vét minh họa', monthlyCap: 45 * k, stock: 20 * k, outside: 0, storageCap: 120 * k, updatedAt: upd(23) },
  { id: 'T1', name: 'Nguồn cát ngoài tỉnh T1', kind: 'ngoai_tinh', material: 'cat_sl', lng: 106.2, lat: 10.62, owner: 'Đơn vị cung ứng minh họa T1', monthlyCap: 60 * k, stock: 0, outside: 5 * k, storageCap: 40 * k, updatedAt: upd(19) },
  { id: 'P1', name: 'Cảng nhập cát P1', kind: 'nhap_khau', material: 'cat_sl', lng: 107.0, lat: 10.55, owner: 'Đơn vị nhập khẩu minh họa P1', monthlyCap: 42 * k, stock: 30 * k, outside: 4 * k, storageCap: 150 * k, updatedAt: upd(22) },
  { id: 'B1', name: 'Bãi cát biển đã rửa B1', kind: 'thay_the', material: 'cat_sl', lng: 107.09, lat: 10.42, owner: 'Đơn vị minh họa B1', monthlyCap: 38 * k, stock: 0, outside: 0, storageCap: 100 * k, updatedAt: upd(18) },
  { id: 'K2', name: 'Điểm tập kết cát K2', kind: 'tap_ket', material: 'cat_sl', lng: 106.55, lat: 10.83, owner: 'Công ty Minh họa Bến Bãi', monthlyCap: 10 * k, stock: 70 * k, outside: 0, storageCap: 160 * k, updatedAt: upd(25) },

  { id: 'D1', name: 'Mỏ đất Minh họa D1', kind: 'mo', material: 'dat', lng: 106.5, lat: 11.24, owner: 'Công ty Minh họa Đất Bắc', monthlyCap: 130 * k, stock: 40 * k, outside: 5 * k, licence: { no: 'GP-MH-021', expires: '2030-12-31', annualCap: 1350 * k, minedYtd: 1180 * k }, updatedAt: upd(24) },
  { id: 'D2', name: 'Mỏ đất Minh họa D2', kind: 'mo', material: 'dat', lng: 106.4, lat: 11.13, owner: 'Công ty Minh họa Tây Nam', monthlyCap: 115 * k, stock: 20 * k, outside: 4 * k, licence: { no: 'GP-MH-022', expires: '2029-05-31', annualCap: 1200 * k, minedYtd: 990 * k }, updatedAt: upd(22) },
  { id: 'D3', name: 'Mỏ đất Minh họa D3', kind: 'mo', material: 'dat', lng: 107.2, lat: 10.75, owner: 'Công ty Minh họa Đông Nam', monthlyCap: 90 * k, stock: 30 * k, outside: 3 * k, licence: { no: 'GP-MH-023', expires: '2028-10-31', annualCap: 1000 * k, minedYtd: 760 * k }, updatedAt: upd(23) },
  { id: 'D4', name: 'Mỏ đất Minh họa D4', kind: 'mo', material: 'dat', lng: 106.98, lat: 10.97, owner: 'Công ty Minh họa Gò Đồi', monthlyCap: 40 * k, stock: 0, outside: 0, licence: { no: 'GP-MH-024', expires: '2026-12-10', annualCap: 400 * k, minedYtd: 322 * k }, updatedAt: upd(11) },
  { id: 'H1', name: 'Bãi thu hồi đất đào hầm H1', kind: 'nao_vet', material: 'dat', lng: 106.63, lat: 10.79, owner: 'Đơn vị minh họa H1', monthlyCap: 24 * k, stock: 12 * k, outside: 0, storageCap: 80 * k, updatedAt: upd(24) },
];

/** Hình dạng nhu cầu trong năm: mùa khô làm nhiều, mùa mưa làm ít */
const SHAPES = {
  deu: [7, 7, 9, 10, 10, 9, 8, 7, 7, 8, 9, 9],
  dauNam: [9, 10, 13, 14, 13, 10, 8, 6, 5, 5, 4, 3],
  cuoiNam: [3, 4, 6, 8, 9, 9, 9, 9, 10, 11, 11, 11],
};
const spread = (total: number, shape: keyof typeof SHAPES) => SHAPES[shape].map((w) => Math.round((total * w) / 100));

type Need = [MaterialId, number, keyof typeof SHAPES, number, number, number];
function project(base: Omit<Project, 'demand' | 'siteStock' | 'past' | 'shift' | 'pendingReview'>, needs: Need[]): Project {
  const p: Project = { ...base, demand: {}, siteStock: {}, past: {}, shift: 0, pendingReview: false };
  for (const [m, total, shape, site, plan, got] of needs) {
    p.demand[m] = spread(total * k, shape);
    p.siteStock[m] = site * k;
    p.past[m] = { plan: plan * k, got: got * k };
  }
  return p;
}
const pk = (n: number) => Array.from({ length: n }, (_, i) => ({ name: `Gói ${i + 1}`, share: 1 / n, contractor: `Nhà thầu minh họa ${i + 1}` }));
const GT = 'Ban Giao thông';

const projects: Project[] = [
  project({ id: 'VD3', name: 'Vành đai 3', group: 'Thành phố', owner: GT, lng: 106.62, lat: 10.9, priority: 1, packages: pk(4), publicFigures: ['da'] },
    [['da', 870, 'deu', 18, 610, 540], ['cat_xd', 180, 'deu', 5, 140, 121], ['cat_sl', 200, 'dauNam', 8, 380, 250], ['dat', 250, 'dauNam', 12, 300, 262]]),
  project({ id: 'MB', name: 'Cao tốc TP.HCM – Mộc Bài', group: 'Trung ương', owner: GT, lng: 106.42, lat: 11.03, priority: 1, packages: pk(3), publicFigures: ['da', 'cat_sl', 'dat'] },
    [['da', 380, 'cuoiNam', 4, 40, 36], ['cat_sl', 1530, 'cuoiNam', 20, 160, 92], ['dat', 2670, 'cuoiNam', 45, 240, 205]]),
  project({ id: 'VD4', name: 'Vành đai 4', group: 'Trung ương', owner: GT, lng: 106.64, lat: 11.12, priority: 1, packages: pk(3), publicFigures: [] },
    [['da', 400, 'cuoiNam', 5, 30, 30], ['cat_xd', 120, 'cuoiNam', 2, 12, 11], ['cat_sl', 350, 'cuoiNam', 9, 60, 48], ['dat', 700, 'cuoiNam', 15, 80, 77]]),
  project({ id: 'HLD', name: 'Mở rộng cao tốc TP.HCM – Long Thành', group: 'Trung ương', owner: GT, lng: 106.84, lat: 10.79, priority: 1, packages: pk(2), publicFigures: [] },
    [['da', 260, 'deu', 7, 120, 116], ['cat_xd', 60, 'deu', 2, 26, 25], ['cat_sl', 120, 'dauNam', 6, 70, 61]]),
  project({ id: 'VD2', name: 'Vành đai 2', group: 'Thành phố', owner: GT, lng: 106.77, lat: 10.84, priority: 2, packages: pk(2), publicFigures: [] },
    [['da', 150, 'deu', 3, 40, 34], ['cat_xd', 60, 'deu', 2, 18, 17]]),
  project({ id: 'AP', name: 'Nút giao An Phú', group: 'Thành phố', owner: GT, lng: 106.75, lat: 10.79, priority: 2, packages: pk(2), publicFigures: [] },
    [['da', 40, 'dauNam', 2, 60, 58], ['cat_xd', 20, 'dauNam', 1, 25, 25]]),
  project({ id: 'MT', name: 'Nút giao Mỹ Thủy', group: 'Thành phố', owner: GT, lng: 106.79, lat: 10.74, priority: 2, packages: pk(1), publicFigures: [] },
    [['da', 30, 'dauNam', 3, 45, 45]]),
  project({ id: 'MR', name: 'Tuyến metro (minh họa)', group: 'Thành phố', owner: 'Ban quản lý minh họa M', lng: 106.65, lat: 10.82, priority: 2, packages: pk(2), publicFigures: [] },
    [['da', 90, 'deu', 3, 20, 20], ['cat_xd', 90, 'deu', 3, 20, 18]]),
  project({ id: 'DT', name: 'Khu đô thị ven biển (minh họa)', group: 'Nhà đầu tư chiến lược', owner: 'Nhà đầu tư minh họa S1', lng: 106.93, lat: 10.43, priority: 3, packages: pk(2), publicFigures: [] },
    [['da', 300, 'cuoiNam', 6, 60, 55], ['cat_xd', 110, 'cuoiNam', 2, 20, 17], ['cat_sl', 900, 'deu', 25, 420, 300], ['dat', 300, 'deu', 9, 90, 84]]),
  project({ id: 'CG', name: 'Cảng và hậu cần (minh họa)', group: 'Nhà đầu tư chiến lược', owner: 'Nhà đầu tư minh họa S2', lng: 107.04, lat: 10.5, priority: 3, packages: pk(1), publicFigures: [] },
    [['da', 180, 'deu', 4, 50, 49], ['cat_sl', 400, 'dauNam', 14, 210, 160]]),
  project({ id: 'CN', name: 'Khu công nghiệp (minh họa)', group: 'Nhà đầu tư chiến lược', owner: 'Nhà đầu tư minh họa S3', lng: 106.7, lat: 11.24, priority: 3, packages: pk(2), publicFigures: [] },
    [['dat', 500, 'dauNam', 20, 110, 101]]),
];

const L = (projectId: string, rows: [string, number][]): Link[] => rows.map(([sourceId, share]) => ({ projectId, sourceId, share }));
const links: Link[] = [
  ...L('VD3', [['A1', 0.6], ['A2', 0.4], ['C1', 0.6], ['T2', 0.4], ['N1', 1], ['D2', 1]]),
  ...L('MB', [['A3', 0.7], ['A1', 0.3], ['T1', 0.45], ['P1', 0.25], ['N1', 0.1], ['D1', 0.5], ['D2', 0.4], ['H1', 0.1]]),
  ...L('VD4', [['A2', 0.6], ['A3', 0.4], ['T2', 1], ['N1', 0.7], ['K2', 0.3], ['D3', 1]]),
  ...L('HLD', [['A4', 1], ['C1', 1], ['K2', 1]]),
  ...L('VD2', [['A1', 1], ['P2', 1]]),
  ...L('AP', [['K1', 1], ['K3', 1]]),
  ...L('MT', [['A4', 1]]),
  ...L('MR', [['K1', 0.5], ['A3', 0.5], ['P2', 0.6], ['K3', 0.4]]),
  ...L('DT', [['A4', 0.5], ['K1', 0.1], ['T2', 0.5], ['P2', 0.3], ['B1', 0.5], ['P1', 0.2], ['K2', 0.1], ['D3', 1]]),
  ...L('CG', [['A4', 0.8], ['P1', 0.5], ['B1', 0.5]]),
  ...L('CN', [['D1', 0.5], ['D3', 0.5]]),
];

/** Phiếu giao tháng 12/2026: phần lớn hợp lệ, cài sẵn đủ năm loại bất thường */
function makeVouchers(): Voucher[] {
  const out: Voucher[] = [];
  const routes = links.filter((l) => !['A4', 'D4'].includes(l.sourceId));
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 34; i++) {
    const l = routes[(i * 7) % routes.length];
    const s = sources.find((x) => x.id === l.sourceId)!;
    const day = 1 + Math.floor((i * 24) / 34);
    const hour = 6 + Math.floor(rnd() * 10);
    const min = String(Math.floor(rnd() * 60)).padStart(2, '0');
    const qty = 12 + Math.round(rnd() * 80) / 10;
    const d = String(day).padStart(2, '0');
    out.push({
      code: `PG-2612-${String(i + 1).padStart(4, '0')}`, sourceId: s.id, projectId: l.projectId, material: s.material,
      qtyOut: qty, issuedAt: `2026-12-${d}T${String(hour).padStart(2, '0')}:${min}:00`, vehicle: `Xe minh họa ${String(10 + i)}`,
      receipts: i >= 32 ? [] : [{ projectId: l.projectId, at: `2026-12-${d}T${String(hour + 2).padStart(2, '0')}:${min}:00`, qty: Math.round(qty * (0.985 + rnd() * 0.015) * 10) / 10 }],
    });
  }
  const bad = (n: number, v: Omit<Voucher, 'code'>) => out.push({ code: `PG-2612-09${String(n).padStart(2, '0')}`, ...v });
  bad(1, { sourceId: 'D4', projectId: 'CN', material: 'dat', qtyOut: 15, issuedAt: '2026-12-18T09:10:00', vehicle: 'Xe minh họa 91', receipts: [{ projectId: 'CN', at: '2026-12-18T11:00:00', qty: 14.8 }] });
  bad(2, { sourceId: 'A4', projectId: 'HLD', material: 'da', qtyOut: 80, issuedAt: '2026-12-22T07:40:00', vehicle: 'Xe minh họa 92', receipts: [{ projectId: 'HLD', at: '2026-12-22T10:05:00', qty: 79.5 }] });
  bad(3, { sourceId: 'A1', projectId: 'VD3', material: 'da', qtyOut: 14, issuedAt: '2026-12-20T08:20:00', vehicle: 'Xe minh họa 93', receipts: [{ projectId: 'VD3', at: '2026-12-20T10:30:00', qty: 18.6 }] });
  bad(4, { sourceId: 'N1', projectId: 'VD3', material: 'cat_sl', qtyOut: 16, issuedAt: '2026-12-21T06:50:00', vehicle: 'Xe minh họa 94', receipts: [{ projectId: 'VD3', at: '2026-12-21T08:40:00', qty: 15.9 }, { projectId: 'VD4', at: '2026-12-21T13:15:00', qty: 15.8 }] });
  bad(5, { sourceId: null, sourceText: 'Bãi ven sông, không có mã nguồn', projectId: 'DT', material: 'cat_sl', qtyOut: 17, issuedAt: '2026-12-23T14:00:00', vehicle: 'Xe minh họa 95', receipts: [{ projectId: 'DT', at: '2026-12-23T16:20:00', qty: 16.9 }] });
  return out.sort((a, b) => a.issuedAt.localeCompare(b.issuedAt));
}

export const seed = (): DataSet => structuredClone({ sources, projects, links, orders: [], vouchers: makeVouchers() });
