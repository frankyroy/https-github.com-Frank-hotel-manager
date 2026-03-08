
import React from 'react';
import { View } from '../types';

interface SidebarProps {
  currentView: View;
  setView: (view: View) => void;
}

const menuItems: { name: View; label: string; icon: string }[] = [
  { name: 'Dashboard', label: 'Panel', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
  { name: 'Calendar', label: 'Reservas', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
  { name: 'Guests', label: 'Huéspedes', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' },
  { name: 'Rooms', label: 'Habitaciones', icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4' },
  { name: 'Maintenance', label: 'Tareas', icon: 'M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z' },
  { name: 'Staff', label: 'Equipo', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z' },
];

const NavIcon: React.FC<{ path: string; className?: string }> = ({ path, className }) => (
  <svg className={className ?? 'w-6 h-6'} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={path} />
  </svg>
);

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView }) => {
  return (
    <>
      {/* ── DESKTOP sidebar ───────────────────────────── */}
      <aside className="hidden md:flex w-64 bg-white border-r border-gray-200 flex-col transition-all duration-300 shrink-0">
        <div className="p-6 flex items-center space-x-3">
          <div className="bg-indigo-600 p-2 rounded-lg shadow-lg shadow-indigo-100">
            <NavIcon path="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" className="w-6 h-6 text-white" />
          </div>
          <span className="font-bold text-xl text-gray-800 tracking-tight">HostalAI</span>
        </div>

        <nav className="flex-1 mt-4 px-4 space-y-1">
          {menuItems.map((item) => (
            <button
              key={item.name}
              onClick={() => setView(item.name)}
              className={`w-full flex items-center p-3 rounded-2xl transition-all duration-200 group active:scale-95 ${currentView === item.name
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-indigo-600'
                }`}
            >
              <NavIcon
                path={item.icon}
                className={`w-5 h-5 transition-colors duration-200 ${currentView === item.name ? 'text-white' : 'text-gray-400 group-hover:text-indigo-600'}`}
              />
              <span className="ml-3 font-semibold text-sm">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center p-2 rounded-2xl bg-gray-50 border border-transparent">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black text-sm shadow-sm">A</div>
            <div className="ml-3">
              <p className="text-sm font-bold text-gray-800">Administrador</p>
              <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Ver Perfil</p>
            </div>
          </div>
        </div>
      </aside>

      {/* ── MOBILE bottom nav ─────────────────────────── */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 safe-area-pb"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className="flex items-center justify-around h-16">
          {menuItems.map((item) => {
            const active = currentView === item.name;
            return (
              <button
                key={item.name}
                onClick={() => setView(item.name)}
                className={`flex flex-col items-center justify-center flex-1 h-full gap-0.5 active:scale-95 transition-transform duration-150 ${active ? 'text-indigo-600' : 'text-gray-400'
                  }`}
              >
                <div className={`p-1.5 rounded-xl transition-all duration-200 ${active ? 'bg-indigo-50' : ''}`}>
                  <NavIcon path={item.icon} className={`w-5 h-5 ${active ? 'text-indigo-600' : 'text-gray-400'}`} />
                </div>
                <span className={`text-[10px] font-bold tracking-tight ${active ? 'text-indigo-600' : 'text-gray-400'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};

export default Sidebar;
