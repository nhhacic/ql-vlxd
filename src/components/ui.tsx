import { AlertTriangle, CheckCircle2, OctagonAlert, X } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { LEVELS } from '../core/meta';
import type { Level } from '../core/types';

export function Card({ title, note, action, children, className = '', flush }: {
  title?: ReactNode; note?: ReactNode; action?: ReactNode; children: ReactNode; className?: string; flush?: boolean;
}) {
  return (
    <section className={`min-w-0 rounded-lg border border-line bg-card ${className}`}>
      {title && (
        <header className="flex flex-wrap items-start justify-between gap-2 px-4 pt-3 pb-2">
          <div className="min-w-0">
            <h2 className="text-[15px] font-semibold">{title}</h2>
            {note && <p className="text-xs text-ink2">{note}</p>}
          </div>
          {action}
        </header>
      )}
      <div className={flush ? '' : `px-4 pb-4 ${title ? '' : 'pt-4'}`}>{children}</div>
    </section>
  );
}

export function PageHead({ title, desc, children }: { title: string; desc: string; children?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-xl font-semibold">{title}</h1>
        <p className="text-ink2">{desc}</p>
      </div>
      {children && <div className="no-print flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

const ICON = { xanh: CheckCircle2, vang: AlertTriangle, do: OctagonAlert };
const TONE: Record<Level, string> = {
  xanh: 'bg-goodbg text-goodink', vang: 'bg-warnbg text-warnink', do: 'bg-badbg text-badink',
};
export const levelBg = (l: Level) => TONE[l];
export const levelVar = (l: Level) => ({ xanh: 'var(--good)', vang: 'var(--warn)', do: 'var(--bad)' })[l];
export function LevelIcon({ level, size = 14 }: { level: Level; size?: number }) {
  const I = ICON[level];
  return <I size={size} aria-hidden />;
}
export function LevelTag({ level, text }: { level: Level; text?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium whitespace-nowrap ${TONE[level]}`}>
      <LevelIcon level={level} size={13} />{text ?? LEVELS[level]}
    </span>
  );
}

export function Meter({ value, level, label }: { value: number; level: Level; label: string }) {
  return (
    <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value * 100)}
      className={`h-2 overflow-hidden rounded-full ${TONE[level]}`}>
      <div className="h-full rounded-full" style={{ width: `${Math.min(100, value * 100)}%`, background: levelVar(level) }} />
    </div>
  );
}

export function Segmented<T extends string | number>({ value, options, onChange, label, disabled }: {
  value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label: string; disabled?: boolean;
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex max-w-full flex-wrap rounded-md border border-line bg-sunk p-0.5">
      {options.map((o) => (
        <button key={o.value} type="button" disabled={disabled} aria-pressed={o.value === value} onClick={() => onChange(o.value)}
          className={`min-h-8 rounded px-3 font-medium ${o.value === value ? 'bg-card text-ink shadow-sm' : 'text-ink2 hover:text-ink'}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-ink2">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink2">{hint}</span>}
    </label>
  );
}

export function Drawer({ title, sub, onClose, children }: { title: string; sub?: ReactNode; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog ref={ref} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => e.target === ref.current && onClose()}
      aria-label={title}
      className="m-0 ml-auto h-dvh max-h-none w-full max-w-xl bg-card text-ink backdrop:bg-black/40">
      <div className="flex h-full flex-col">
        <header className="flex items-start justify-between gap-3 border-b border-line px-5 py-3">
          <div className="min-w-0"><h2 className="text-base font-semibold">{title}</h2>{sub && <div className="text-ink2">{sub}</div>}</div>
          <button type="button" className="btn px-2" onClick={onClose} aria-label="Đóng"><X size={18} /></button>
        </header>
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </dialog>
  );
}

export const Scroll = ({ children }: { children: ReactNode }) => <div className="overflow-x-auto">{children}</div>;
export const Empty = ({ children }: { children: ReactNode }) => <p className="px-4 py-8 text-center text-ink2">{children}</p>;
export function Facts({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
      {rows.map(([a, b]) => (<div key={a} className="contents"><dt className="text-ink2">{a}</dt><dd className="text-right font-medium tabular-nums">{b}</dd></div>))}
    </dl>
  );
}
