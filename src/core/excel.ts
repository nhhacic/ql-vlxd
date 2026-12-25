import { projectDemand } from './calc';
import { MATERIALS, MONTHS, matName } from './meta';
import type { DataSet, MaterialId } from './types';

type Cell = string | number;
export interface Sheet { name: string; head: string[]; rows: Cell[][]; note?: string }

export async function downloadExcel(file: string, sheets: Sheet[]) {
  const { default: ExcelJS } = await import('exceljs');
  const wb = new ExcelJS.Workbook();
  for (const s of sheets) {
    const ws = wb.addWorksheet(s.name);
    if (s.note) ws.addRow([s.note]).font = { italic: true };
    ws.addRow(s.head).font = { bold: true };
    s.rows.forEach((r) => ws.addRow(r));
    s.head.forEach((h, i) => {
      const col = ws.getColumn(i + 1);
      col.width = Math.min(48, Math.max(h.length, ...s.rows.map((r) => String(r[i] ?? '').length)) + 3);
      col.numFmt = '#,##0.##';
    });
    ws.views = [{ state: 'frozen', ySplit: s.note ? 2 : 1 }];
  }
  const url = URL.createObjectURL(new Blob([await wb.xlsx.writeBuffer()]));
  const a = document.createElement('a');
  a.href = url;
  a.download = file;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const DEMAND_HEAD = ['Mã dự án', 'Dự án', 'Vật liệu', ...MONTHS];
export const demandRows = (d: DataSet, ids: string[]): Cell[][] => d.projects.filter((p) => ids.includes(p.id)).flatMap((p) =>
  MATERIALS.filter((m) => p.demand[m.id]).map((m) => [p.id, p.name, m.name, ...projectDemand(p, m.id).map(Math.round)]));

export interface DemandImport { rows: { projectId: string; material: MaterialId; demand: number[] }[]; errors: string[] }

/** Kiểm tra từng dòng; dòng sai được báo rõ và bỏ qua. */
export function checkDemandRows(table: unknown[][], d: DataSet, allowed: string[]): DemandImport {
  const out: DemandImport = { rows: [], errors: [] };
  const start = table.findIndex((r) => String(r[0] ?? '').trim() === DEMAND_HEAD[0]);
  if (start < 0) return { rows: [], errors: ['Không thấy dòng tiêu đề "Mã dự án". Hãy dùng file mẫu tải từ phần mềm.'] };
  table.slice(start + 1).forEach((r, i) => {
    const line = start + i + 2;
    const id = String(r[0] ?? '').trim();
    if (!id) return;
    const mat = MATERIALS.find((m) => m.name.toLowerCase() === String(r[2] ?? '').trim().toLowerCase());
    if (!d.projects.some((p) => p.id === id)) return void out.errors.push(`Dòng ${line}: không có dự án mã "${id}".`);
    if (!allowed.includes(id)) return void out.errors.push(`Dòng ${line}: bạn không được sửa dự án "${id}".`);
    if (!mat) return void out.errors.push(`Dòng ${line}: vật liệu "${String(r[2] ?? '')}" không hợp lệ.`);
    const demand = MONTHS.map((_, k) => { const c = r[3 + k]; return c === null || c === undefined || c === '' ? 0 : Number(c); });
    const wrong = demand.findIndex((x) => !Number.isFinite(x) || x < 0);
    if (wrong >= 0) return void out.errors.push(`Dòng ${line}, ${MONTHS[wrong]}: cần số từ 0 trở lên.`);
    if (out.rows.some((x) => x.projectId === id && x.material === mat.id)) return void out.errors.push(`Dòng ${line}: trùng ${id} – ${matName(mat.id)}.`);
    out.rows.push({ projectId: id, material: mat.id, demand });
  });
  return out;
}

export async function readExcel(file: File): Promise<unknown[][]> {
  const { default: ExcelJS } = await import('exceljs');
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await file.arrayBuffer());
  const rows: unknown[][] = [];
  wb.worksheets[0]?.eachRow({ includeEmpty: true }, (r) => {
    const cells: unknown[] = [];
    r.eachCell({ includeEmpty: true }, (c, i) => { cells[i - 1] = c.type === ExcelJS.ValueType.Formula ? c.result : c.value; });
    rows.push(cells);
  });
  return rows;
}
