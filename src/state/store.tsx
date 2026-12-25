import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { alertsOf, simulate, type Alert, type Forecast } from '../core/calc';
import { checkVoucher } from '../core/trace';
import type { DataSet, LogEntry, Project, RoleId, Scenario, Settings, Source } from '../core/types';
import { seed } from '../data/seed';

const KEY = 'vlxd-demo-v1';
export const DEFAULTS: Settings = { red: 80, yellow: 100, horizon: 6, theme: 'sang' };
interface Saved { data: DataSet; settings: Settings; role: RoleId; log: LogEntry[] }
const fresh = (): Saved => ({ data: seed(), settings: DEFAULTS, role: 'chuyen_vien', log: [] });

function load(): Saved {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...fresh(), ...(JSON.parse(raw) as Saved) };
  } catch { /* dữ liệu hỏng hoặc trình duyệt chặn lưu trữ: dùng dữ liệu gốc */ }
  return fresh();
}

export type PageId = 'dieu-hanh' | 'ban-do' | 'nguon-cung' | 'nhu-cau' | 'du-bao' | 'tinh-huong' | 'truy-xuat' | 'bao-cao' | 'cai-dat';
const ALL: PageId[] = ['dieu-hanh', 'ban-do', 'nguon-cung', 'nhu-cau', 'du-bao', 'tinh-huong', 'truy-xuat', 'bao-cao', 'cai-dat'];
export const PAGES_OF: Record<RoleId, PageId[]> = {
  lanh_dao: ALL, chuyen_vien: ALL,
  chu_dau_tu: ['nhu-cau', 'du-bao', 'ban-do', 'truy-xuat', 'cai-dat'],
  nha_thau: ['truy-xuat', 'nhu-cau', 'cai-dat'],
  chu_mo: ['nguon-cung', 'truy-xuat', 'ban-do', 'cai-dat'],
  phoi_hop: ['ban-do', 'nguon-cung', 'truy-xuat', 'bao-cao', 'cai-dat'],
};

interface Store extends Saved {
  forecast: Forecast; alerts: Alert[];
  /** Phần dữ liệu vai hiện tại được xem */
  projects: Project[]; sources: Source[];
  isSo: boolean;
  scenarios: Scenario[]; setScenarios: (s: Scenario[]) => void;
  setRole: (r: RoleId) => void;
  setSettings: (s: Settings) => void;
  update: (fn: (d: DataSet) => void, log: string) => void;
  reset: () => void;
  toast: string | null; notify: (t: string) => void;
}
const Ctx = createContext<Store | null>(null);
export const useStore = () => useContext(Ctx)!;

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, set] = useState(load);
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [toast, notify] = useState<string | null>(null);

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* vẫn chạy khi không lưu được */ } }, [s]);
  useEffect(() => { document.documentElement.dataset.theme = s.settings.theme === 'toi' ? 'dark' : 'light'; }, [s.settings.theme]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => notify(null), 4500);
    return () => clearTimeout(t);
  }, [toast]);

  const forecast = useMemo(() => simulate(s.data), [s.data]);
  const alerts = useMemo(() => alertsOf(s.data, forecast, s.settings), [s.data, forecast, s.settings]);
  const { projects, sources } = useMemo(() => scope(s.data, s.role), [s.data, s.role]);

  const update = useCallback((fn: (d: DataSet) => void, text: string) => set((o) => {
    const data = structuredClone(o.data);
    fn(data);
    return { ...o, data, log: [{ at: new Date().toISOString(), role: o.role, text }, ...o.log].slice(0, 60) };
  }), []);

  const value: Store = {
    ...s, forecast, alerts, projects, sources, scenarios, setScenarios, toast, notify, update,
    isSo: s.role === 'chuyen_vien' || s.role === 'lanh_dao',
    setRole: (role) => set((o) => ({ ...o, role })),
    setSettings: (settings) => set((o) => ({ ...o, settings })),
    reset: () => { setScenarios([]); set((o) => ({ ...fresh(), role: o.role })); },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

function scope(d: DataSet, role: RoleId) {
  const linked = (projects: Project[]) => {
    const ids = new Set(projects.map((p) => p.id));
    const src = new Set([...d.links, ...d.orders].filter((l) => ids.has(l.projectId)).map((l) => l.sourceId));
    return d.sources.filter((x) => src.has(x.id));
  };
  if (role === 'chu_dau_tu' || role === 'nha_thau') {
    const projects = d.projects.filter((p) => (role === 'chu_dau_tu' ? p.owner === 'Ban Giao thông' : p.id === 'VD3'));
    return { projects, sources: linked(projects) };
  }
  if (role === 'chu_mo') {
    const ids = new Set([...d.links, ...d.orders].filter((l) => l.sourceId === 'A1').map((l) => l.projectId));
    return { projects: d.projects.filter((p) => ids.has(p.id)), sources: d.sources.filter((x) => x.id === 'A1') };
  }
  return { projects: d.projects, sources: d.sources };
}

/** Phiếu vai hiện tại được xem */
export function useVouchers() {
  const { data, projects, role } = useStore();
  return useMemo(() => {
    const ids = new Set(projects.map((p) => p.id));
    return data.vouchers
      .filter((v) => (role === 'chu_mo' ? v.sourceId === 'A1' : ids.has(v.projectId)))
      .map((v) => ({ v, issues: checkVoucher(v, data) }))
      .reverse();
  }, [data, projects, role]);
}
