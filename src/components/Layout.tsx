import { BarChart3, FileSpreadsheet, FlaskConical, LayoutDashboard, Map as MapIcon, Menu, Mountain, QrCode, Settings2, TriangleAlert, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Navigate, NavLink, Outlet, useLocation } from 'react-router-dom';
import { DATA_DATE, ROLES, dateVi } from '../core/meta';
import type { RoleId } from '../core/types';
import { PAGES_OF, useStore, type PageId } from '../state/store';

export const NAV: Record<PageId, { name: string; icon: typeof MapIcon }> = {
  'dieu-hanh': { name: 'Bảng điều hành', icon: LayoutDashboard }, 'ban-do': { name: 'Bản đồ', icon: MapIcon },
  'nguon-cung': { name: 'Nguồn cung', icon: Mountain }, 'nhu-cau': { name: 'Nhu cầu dự án', icon: BarChart3 },
  'du-bao': { name: 'Dự báo, cảnh báo', icon: TriangleAlert }, 'tinh-huong': { name: 'Tình huống, điều phối', icon: FlaskConical },
  'truy-xuat': { name: 'Truy xuất nguồn gốc', icon: QrCode }, 'bao-cao': { name: 'Báo cáo', icon: FileSpreadsheet },
  'cai-dat': { name: 'Cài đặt', icon: Settings2 },
};

export function Layout() {
  const { role, setRole, toast } = useStore();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [pathname]);
  const pages = PAGES_OF[role];
  const here = pathname.slice(1) as PageId;
  if (!pages.includes(here)) return <Navigate to={`/${pages[0]}`} replace />;
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[232px_minmax(0,1fr)] print:block">
      <aside className={`no-print bg-nav text-navink lg:sticky lg:top-0 lg:block lg:h-dvh ${open ? 'fixed inset-0 z-40 overflow-y-auto' : 'hidden'}`}>
        <div className="flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2.5">
            <img src="./favicon.svg" alt="" className="size-8 rounded ring-1 ring-white/25" />
            <div className="leading-tight"><div className="font-semibold text-white">Điều phối vật liệu</div><div className="text-xs">Công trình trọng điểm TP.HCM</div></div>
          </div>
          <button type="button" className="p-2 lg:hidden" onClick={() => setOpen(false)} aria-label="Đóng danh mục"><X size={20} /></button>
        </div>
        <nav aria-label="Danh mục chính" className="space-y-0.5 px-2">
          {pages.map((id) => {
            const { name, icon: I } = NAV[id];
            return (
              <NavLink key={id} to={`/${id}`} className={({ isActive }) => `flex min-h-10 items-center gap-2.5 rounded-md px-3 ${isActive ? 'bg-white/15 font-medium text-white' : 'hover:bg-white/10'}`}>
                <I size={18} aria-hidden />{name}
              </NavLink>
            );
          })}
        </nav>
      </aside>
      <div className="min-w-0">
        <header className="no-print sticky top-0 z-20 flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line bg-card px-4 py-2 lg:px-6">
          <button type="button" className="btn px-2 lg:hidden" onClick={() => setOpen(true)} aria-label="Mở danh mục"><Menu size={18} /></button>
          <span className="rounded bg-warnbg px-2 py-1 text-xs font-medium text-warnink">Dữ liệu minh họa · kỳ {dateVi(DATA_DATE)}</span>
          <label className="ml-auto flex min-w-0 items-center gap-2">
            <span className="hidden text-xs text-ink2 sm:inline">Đang xem với vai</span>
            <select className="field w-auto max-w-[290px]" value={role} onChange={(e) => setRole(e.target.value as RoleId)} aria-label="Vai người dùng">
              {(Object.keys(ROLES) as RoleId[]).map((r) => <option key={r} value={r}>{ROLES[r].name} – {ROLES[r].org}</option>)}
            </select>
          </label>
        </header>
        <main className="mx-auto max-w-[1400px] px-4 py-5 lg:px-6"><Outlet /></main>
      </div>
      <div aria-live="polite" className="no-print pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4">
        {toast && <div className="rounded-md bg-ink px-4 py-2.5 text-bg shadow-lg">{toast}</div>}
      </div>
    </div>
  );
}
