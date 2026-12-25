import type { MaterialId } from './types';

export type Unit = 'm3_roi' | 'm3_nguyen_khoi' | 'tan';
export const UNITS: Record<Unit, string> = { m3_roi: 'm³ rời', m3_nguyen_khoi: 'm³ nguyên khối', tan: 'tấn' };

/** Hệ số minh họa. Khi dùng thật phải lấy theo kết quả thí nghiệm của từng nguồn. */
export const FACTORS: Record<MaterialId, { swell: number; density: number }> = {
  da: { swell: 1.45, density: 1.5 },
  cat_xd: { swell: 1.15, density: 1.4 },
  cat_sl: { swell: 1.12, density: 1.35 },
  dat: { swell: 1.25, density: 1.4 },
};

export function toLoose(qty: number, unit: Unit, m: MaterialId) {
  if (unit === 'm3_nguyen_khoi') return qty * FACTORS[m].swell;
  if (unit === 'tan') return qty / FACTORS[m].density;
  return qty;
}
