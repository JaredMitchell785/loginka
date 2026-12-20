import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { NAV, ROL_LABEL } from '../lib/workflow.js';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const iniciales = user.nombre.split(' ').map((p) => p[0]).slice(0, 2).join('');
  return (
    <div className="flex min-h-screen">
      {open && <div className="fixed inset-0 z-30 bg-[#0F1C16]/50 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[244px] shrink-0 flex-col justify-between overflow-y-auto bg-forest px-4 pb-5 pt-6 transition-transform lg:static lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="flex h-[38px] w-[38px] items-center justify-center rounded-full bg-ocre font-medium text-white">I</div>
            <span className="text-base font-medium text-white">INKATERRA</span>
          </div>
          <div className="rounded-lg bg-white/10 px-3 py-2.5">
            <p className="text-[10px] font-semibold text-[#A9C2B2]">ROL</p>
            <p className="text-[13px] font-medium text-white">{ROL_LABEL[user.rol]}</p>
            <p className="mt-1 text-[11px] text-[#A9C2B2] sm:hidden">{user.almacen.nombre}</p>
          </div>
          <nav className="space-y-1">
            {NAV[user.rol].map(([to, label]) => (
              <NavLink key={to} to={to} end onClick={() => setOpen(false)} className={({ isActive }) => `flex h-[42px] items-center rounded-lg px-3 text-sm ${isActive ? 'bg-[#2F5A47] font-medium text-white' : 'text-[#D5E3DA] hover:bg-white/5'}`}>
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
        <button onClick={() => { logout(); navigate('/login'); }} className="rounded-lg px-3 py-2 text-left text-sm text-[#D5E3DA] hover:bg-white/5">Cerrar sesión</button>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[72px] items-center justify-between gap-3 border-b border-line bg-white px-4 sm:px-6 lg:justify-end">
          <button type="button" aria-label="Abrir menú" onClick={() => setOpen(true)} className="flex h-10 w-10 items-center justify-center rounded-lg border border-field text-lg lg:hidden">☰</button>
          <span className="hidden rounded-lg bg-beige px-3.5 py-2.5 text-[13px] sm:inline">{user.almacen.nombre}</span>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#DCEBDF] text-xs font-medium text-brand">{iniciales}</span>
            <span className="hidden text-[13px] md:inline">{user.nombre} · {ROL_LABEL[user.rol]}</span>
          </div>
        </header>
        <main className="min-w-0 flex-1 space-y-5 px-4 py-5 sm:px-8 sm:py-7"><Outlet /></main>
      </div>
    </div>
  );
}
