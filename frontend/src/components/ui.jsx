import { useEffect } from 'react';

const ESTADOS = {
  REGISTRADO: ['Registrado', 'bg-[#ECECE8] text-[#5F6B65]', 'bg-[#5F6B65]'],
  REVISADO: ['Revisado', 'bg-[#E3EDF7] text-[#2F5E8E]', 'bg-[#2F5E8E]'],
  APROBADO: ['Aprobado', 'bg-[#E4EFE6] text-brand', 'bg-brand'],
  OBSERVADO: ['Observado', 'bg-[#FBEFD8] text-[#9A6A1E]', 'bg-[#9A6A1E]'],
  RECHAZADO: ['Rechazado', 'bg-[#FBE3E0] text-danger', 'bg-danger'],
  SUFICIENTE: ['Stock suficiente', 'bg-[#E4EFE6] text-brand', 'bg-brand'],
  BAJO_MINIMO: ['Bajo mínimo', 'bg-[#FBEFD8] text-[#9A6A1E]', 'bg-[#9A6A1E]'],
  ACTIVO: ['Activo', 'bg-[#E4EFE6] text-brand', 'bg-brand'],
  INACTIVO: ['Inactivo', 'bg-[#ECECE8] text-[#5F6B65]', 'bg-[#5F6B65]'],
};

export function Badge({ estado }) {
  const [label, cls, dot] = ESTADOS[estado] || [estado, 'bg-beige text-ink', 'bg-mute'];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${cls}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />{label}
    </span>
  );
}

const BTN = {
  p: 'bg-brand text-white hover:bg-forest',
  o: 'bg-ocre text-white hover:opacity-90',
  s: 'bg-white text-ink border border-field hover:bg-beige',
  r: 'bg-danger text-white hover:opacity-90',
};
export function Button({ kind = 'p', sm, className = '', ...props }) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition disabled:opacity-50 disabled:cursor-not-allowed ${sm ? 'h-8 px-3.5 text-[13px]' : 'h-10 px-[18px] text-sm'} ${BTN[kind]} ${className}`}
    />
  );
}

export const Card = ({ title, subtitle, children, className = '' }) => (
  <section className={`rounded-xl border border-line bg-white p-5 ${className}`}>
    {title && (<header className="mb-3.5"><h2 className="text-base font-semibold">{title}</h2>{subtitle && <p className="text-xs text-mute">{subtitle}</p>}</header>)}
    <div className="space-y-3.5">{children}</div>
  </section>
);

export function PageHeader({ tag, crumb, title, desc, actions }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1.5">
        {tag && <span className="inline-block rounded-full bg-beige px-2.5 py-0.5 text-[11px] font-semibold text-brand">{tag}</span>}
        {crumb && <p className="text-xs text-mute">{crumb}</p>}
        <h1 className="text-2xl font-normal sm:text-3xl">{title}</h1>
        {desc && <p className="text-sm text-mute">{desc}</p>}
      </div>
      <div className="flex flex-wrap gap-2.5">{actions}</div>
    </div>
  );
}

export const Kpis = ({ items }) => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
    {items.map(([v, l]) => (<div key={l} className="rounded-xl border border-line bg-white p-4"><p className="text-[26px] leading-none">{v}</p><p className="mt-1 text-xs text-mute">{l}</p></div>))}
  </div>
);

export const inputCls = (err) =>
  `h-10 w-full rounded-lg border bg-white px-3 text-[13px] outline-none focus:ring-2 focus:ring-brand/30 ${err ? 'border-danger' : 'border-field'}`;

export function Field({ label, error, children, className = '' }) {
  return (
    <label className={`block space-y-1.5 ${className}`}>
      <span className="text-xs font-medium">{label}</span>
      {children}
      {error && <span className="block text-xs text-danger">{error}</span>}
    </label>
  );
}

export const Note = ({ children }) => (
  <div className="flex gap-2.5 rounded-xl bg-beige p-4 text-xs leading-[15px]"><span className="font-semibold text-brand">ⓘ</span><p>{children}</p></div>
);

export function Table({ cols, rows, empty = 'Sin resultados' }) {
  return (
    <div className="overflow-x-auto rounded-[10px] border border-line bg-white">
      <table className="w-full min-w-[640px] text-left text-[13px]">
        <thead className="bg-beige text-[11px] font-semibold uppercase text-mute">
          <tr>{cols.map((c) => <th key={c} className="px-5 py-3">{c}</th>)}</tr>
        </thead>
        <tbody>
          {rows.length === 0 && <tr><td colSpan={cols.length} className="px-5 py-8 text-center text-mute">{empty}</td></tr>}
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-line">
              {r.map((c, j) => <td key={j} className="px-5 py-3.5">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Modal({ title, desc, onClose, children }) {
  useEffect(() => {
    const h = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#0F1C16]/50 p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" className="max-h-[90vh] w-[520px] max-w-full space-y-4 overflow-y-auto rounded-2xl bg-white p-5 sm:p-6" onClick={(e) => e.stopPropagation()}>
        <div><h2 className="text-lg font-semibold">{title}</h2>{desc && <p className="text-sm text-mute">{desc}</p>}</div>
        {children}
      </div>
    </div>
  );
}

export const Spinner = () => <p className="py-10 text-center text-sm text-mute">Cargando…</p>;
export const ErrorBox = ({ message }) => message ? <p role="alert" className="rounded-lg border border-danger/30 bg-[#FBE3E0] px-3 py-2 text-sm text-danger">{message}</p> : null;
