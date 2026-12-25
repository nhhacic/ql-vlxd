import { expect, it } from 'vitest';
import { seed } from '../data/seed';
import { DEMAND_HEAD, checkDemandRows, demandRows } from './excel';

const d = seed();
const all = d.projects.map((p) => p.id);
it('file xuất ra nhập lại không đổi', () => {
  const r = checkDemandRows([DEMAND_HEAD, ...demandRows(d, all)], d, all);
  expect(r.errors).toEqual([]);
  for (const x of r.rows) expect(x.demand).toEqual(d.projects.find((p) => p.id === x.projectId)!.demand[x.material]);
});
it('báo rõ từng dòng sai và vẫn giữ dòng đúng', () => {
  const m = Array(12).fill(10);
  const r = checkDemandRows([DEMAND_HEAD, ['XX', '', 'Đá xây dựng', ...m], ['VD3', '', 'Gỗ', ...m], ['VD3', '', 'Đá xây dựng', -1, ...m.slice(1)], ['MB', '', 'Đất đắp', ...m], ['CG', '', 'Cát san lấp', ...m]], d, ['VD3', 'MB']);
  expect(r.rows).toHaveLength(1);
  expect(r.errors.map((e) => e.split(':')[0])).toEqual(['Dòng 2', 'Dòng 3', 'Dòng 4, T1', 'Dòng 6']);
});
it('thiếu dòng tiêu đề', () => expect(checkDemandRows([['a']], d, all).errors).toHaveLength(1));
