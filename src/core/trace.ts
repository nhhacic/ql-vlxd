import { matName } from './meta';
import type { DataSet, Voucher } from './types';

export type IssueType = 'het_phep' | 'vuot_cong_suat' | 'nhan_vuot' | 'dung_lai' | 'khong_nguon';
export const ISSUES: Record<IssueType, string> = {
  het_phep: 'Giấy phép hết hạn', vuot_cong_suat: 'Vượt công suất cấp phép', nhan_vuot: 'Nhận nhiều hơn xuất',
  dung_lai: 'Phiếu dùng nhiều lần', khong_nguon: 'Không rõ nguồn gốc',
};
export interface Issue { type: IssueType; text: string }
/** Sai số cân đo được chấp nhận */
export const TOLERANCE = 0.03;
const n1 = (x: number) => x.toLocaleString('vi-VN', { maximumFractionDigits: 1 });

export function checkVoucher(v: Voucher, d: DataSet): Issue[] {
  const out: Issue[] = [];
  const s = d.sources.find((x) => x.id === v.sourceId);
  if (!s) out.push({ type: 'khong_nguon', text: `Nơi xuất "${v.sourceText ?? 'không ghi'}" không có trong danh sách nguồn cung đã đăng ký.` });
  else if (s.licence) {
    const day = v.issuedAt.slice(0, 10);
    if (day > s.licence.expires) out.push({ type: 'het_phep', text: `Xuất ngày ${day.split('-').reverse().join('/')}, sau khi giấy phép ${s.licence.no} hết hạn (${s.licence.expires.split('-').reverse().join('/')}).` });
    // minedYtd là số khai báo của năm 2026, chưa gồm các phiếu trong hệ thống
    const y = day.slice(0, 4);
    const total = (y === '2026' ? s.licence.minedYtd : 0) + d.vouchers
      .filter((x) => x.sourceId === s.id && x.issuedAt.startsWith(y) && x.issuedAt <= v.issuedAt)
      .reduce((a, x) => a + x.qtyOut, 0);
    if (total > s.licence.annualCap) out.push({ type: 'vuot_cong_suat', text: `Luỹ kế năm ${y} đạt ${n1(total)} m³, vượt mức ${n1(s.licence.annualCap)} m³ được cấp.` });
  }
  const got = v.receipts[0]?.qty;
  if (got !== undefined && got > v.qtyOut * (1 + TOLERANCE)) out.push({ type: 'nhan_vuot', text: `Công trình nhận ${n1(got)} m³ nhưng nơi xuất chỉ ghi ${n1(v.qtyOut)} m³ ${matName(v.material).toLowerCase()}.` });
  if (v.receipts.length > 1) out.push({ type: 'dung_lai', text: `Phiếu đã được xác nhận nhận hàng ${v.receipts.length} lần.` });
  return out;
}
