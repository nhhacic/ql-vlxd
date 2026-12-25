import type { Level, MaterialId, RoleId, SourceKind } from './types';

export const DATA_DATE = '2026-12-25';
export const YEAR = 2027;
export const MONTHS = Array.from({ length: 12 }, (_, i) => `T${i + 1}`);
export const monthFull = (i: number) => `tháng ${i + 1}/${YEAR}`;

export const MATERIALS: { id: MaterialId; name: string }[] = [
  { id: 'da', name: 'Đá xây dựng' },
  { id: 'cat_xd', name: 'Cát xây dựng' },
  { id: 'cat_sl', name: 'Cát san lấp' },
  { id: 'dat', name: 'Đất đắp' },
];
export const matName = (id: MaterialId) => MATERIALS.find((m) => m.id === id)!.name;

export const KINDS: Record<SourceKind, string> = {
  mo: 'Mỏ', kho: 'Kho', tap_ket: 'Điểm tập kết', ngoai_tinh: 'Nguồn ngoài tỉnh',
  nhap_khau: 'Nhập khẩu', nao_vet: 'Nạo vét, thu hồi', thay_the: 'Vật liệu thay thế',
};
export const LEVELS: Record<Level, string> = { xanh: 'Đủ', vang: 'Cần theo dõi', do: 'Thiếu nghiêm trọng' };

export const ROLES: Record<RoleId, { name: string; org: string; desc: string }> = {
  lanh_dao: { name: 'Lãnh đạo', org: 'Sở Xây dựng', desc: 'Xem toàn bộ, duyệt phương án điều phối' },
  chuyen_vien: { name: 'Chuyên viên', org: 'Sở Xây dựng', desc: 'Kiểm tra số liệu, lập phương án, báo cáo' },
  chu_dau_tu: { name: 'Chủ đầu tư', org: 'Ban Giao thông', desc: 'Đăng ký nhu cầu của dự án mình' },
  nha_thau: { name: 'Nhà thầu', org: 'Gói thầu Vành đai 3', desc: 'Xác nhận vật liệu đã nhận' },
  chu_mo: { name: 'Chủ mỏ', org: 'Mỏ đá Minh họa A1', desc: 'Cập nhật nguồn cung, lập phiếu giao' },
  phoi_hop: { name: 'Cơ quan phối hợp', org: 'Môi trường, giao thông', desc: 'Xem dữ liệu liên quan' },
};

/** Số Sở Nông nghiệp và Môi trường báo cáo cho 64 dự án năm 2026, triệu m³ */
export const CITY_2026: Record<MaterialId, { cap: number; need: number }> = {
  da: { cap: 23.66, need: 28.16 }, cat_xd: { cap: 0.69, need: 15.56 },
  cat_sl: { cap: 2.3, need: 52.89 }, dat: { cap: 12.69, need: 23.67 },
};

const nf = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 });
export const fmt = (n: number) => nf.format(Math.round(n));
export const fmtShort = (n: number) => {
  const a = Math.abs(n);
  const f = (x: number, d: number) => new Intl.NumberFormat('vi-VN', { maximumFractionDigits: d }).format(x);
  if (a >= 1e6) return `${f(n / 1e6, 2)} triệu`;
  if (a >= 1e4) return `${f(n / 1e3, 0)} nghìn`;
  return f(n, 0);
};
/** Làm tròn xuống để "99,6%" không bị hiện thành đủ 100% */
export const pct = (r: number) => (Number.isFinite(r) ? `${Math.floor(r * 100 + 1e-6)}%` : '–');
export const dateVi = (iso: string) => iso.slice(0, 10).split('-').reverse().join('/');
export const timeVi = (iso: string) => `${iso.slice(11, 16)} ${dateVi(iso)}`;
