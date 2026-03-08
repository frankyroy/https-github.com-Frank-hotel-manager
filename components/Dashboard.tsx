
import React, { useState } from 'react';
import { View, Room, Guest, Reservation, MaintenanceTask } from '../types';

interface DashboardProps {
  data: {
    rooms: Room[];
    guests: Guest[];
    reservations: Reservation[];
    maintenance: MaintenanceTask[];
  };
  onViewChange: (view: View) => void;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
const fmt = (n: number) => n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function buildReport(data: DashboardProps['data']): string {
  const now = new Date().toLocaleDateString('es-ES', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });
  const totalRooms = data.rooms.length;
  const occupied = data.rooms.filter(r => r.status === 'Ocupada').length;
  const available = data.rooms.filter(r => r.status === 'Disponible').length;
  const cleaning = data.rooms.filter(r => r.status === 'Limpieza').length;
  const maintenance = data.rooms.filter(r => r.status === 'Mantenimiento').length;
  const occupancy = totalRooms > 0 ? ((occupied / totalRooms) * 100).toFixed(0) : 0;
  const incidents = data.maintenance.filter(m => m.status !== 'Completado').length;

  // Payment stats from guests
  const totalBilled = data.guests.reduce((s, g) => s + (g.totalPrice ?? 0), 0);
  const totalPaid = data.guests.reduce((s, g) => s + (g.anticipo ?? 0), 0);
  const totalPending = totalBilled - totalPaid;

  // Recent reservations
  const recentRes = [...data.reservations]
    .sort((a, b) => new Date(b.checkIn).getTime() - new Date(a.checkIn).getTime())
    .slice(0, 5)
    .map(res => {
      const guest = data.guests.find(g => g.id === res.guestId);
      const room = data.rooms.find(r => r.id === res.roomId);
      return `  • ${guest?.name ?? 'Huésped'} — Hab. ${room?.number ?? '?'} (${res.checkIn} → ${res.checkOut}) [${res.status}]`;
    }).join('\n');

  // Pending balances list
  const pendingList = data.guests
    .filter(g => (g.totalPrice ?? 0) - (g.anticipo ?? 0) > 0)
    .map(g => {
      const room = data.rooms.find(r => r.id === g.roomId);
      const bal = (g.totalPrice ?? 0) - (g.anticipo ?? 0);
      return `  • ${g.name} (Hab. ${room?.number ?? '?'}) — Debe: $${fmt(bal)}`;
    }).join('\n');

  return [
    `🏨 INFORME HOSTALAI`,
    `📅 ${now}`,
    ``,
    `━━━━━━━━━━━━━━━━━━━━━━━`,
    `📊 OCUPACIÓN`,
    `  Ocupación: ${occupancy}%  (${occupied}/${totalRooms} hab.)`,
    `  Disponibles: ${available}`,
    `  Limpieza:    ${cleaning}`,
    `  Mantenimiento: ${maintenance}`,
    `  Incidencias abiertas: ${incidents}`,
    ``,
    `━━━━━━━━━━━━━━━━━━━━━━━`,
    `💰 PAGOS`,
    `  Total facturado:  $${fmt(totalBilled)}`,
    `  Total cobrado:    $${fmt(totalPaid)}`,
    `  Saldo pendiente:  $${fmt(totalPending > 0 ? totalPending : 0)}`,
    ``,
    `━━━━━━━━━━━━━━━━━━━━━━━`,
    `⚠️ SALDOS PENDIENTES`,
    pendingList || '  (sin saldos pendientes)',
    ``,
    `━━━━━━━━━━━━━━━━━━━━━━━`,
    `📋 RESERVAS RECIENTES`,
    recentRes || '  (sin reservas)',
    ``,
    `━━━━━━━━━━━━━━━━━━━━━━━`,
    `Generado por HostalAI Manager`,
  ].join('\n');
}

// ─── Share button ─────────────────────────────────────────────────────────────
const ShareButton: React.FC<{ data: DashboardProps['data'] }> = ({ data }) => {
  const [status, setStatus] = useState<'idle' | 'copied' | 'shared'>('idle');

  const handleShare = async () => {
    const text = buildReport(data);
    const title = 'Informe HostalAI';

    // Use Web Share API on mobile / modern browsers
    if (navigator.share) {
      try {
        await navigator.share({ title, text });
        setStatus('shared');
        setTimeout(() => setStatus('idle'), 2500);
      } catch (_) {
        // user cancelled — silent
      }
      return;
    }

    // Fallback: copy to clipboard
    try {
      await navigator.clipboard.writeText(text);
      setStatus('copied');
      setTimeout(() => setStatus('idle'), 2500);
    } catch (_) {
      // last resort: textarea trick
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setStatus('copied');
      setTimeout(() => setStatus('idle'), 2500);
    }
  };

  const label = status === 'copied' ? '¡Copiado!' : status === 'shared' ? '¡Enviado!' : 'Compartir Informe';
  const icon = status !== 'idle'
    ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
    : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />;

  return (
    <button
      onClick={handleShare}
      className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-black transition-all active:scale-95 shadow-lg ${status !== 'idle'
        ? 'bg-green-500 text-white shadow-green-200'
        : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-200'
        }`}
    >
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        {icon}
      </svg>
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
};

// ─── Dashboard ────────────────────────────────────────────────────────────────
const Dashboard: React.FC<DashboardProps> = ({ data, onViewChange }) => {
  const occupiedCount = data.rooms.filter(r => r.status === 'Ocupada').length;
  const occupancy = data.rooms.length > 0
    ? ((occupiedCount / data.rooms.length) * 100).toFixed(0)
    : 0;

  const totalPending = data.guests.reduce((s, g) => {
    const b = (g.totalPrice ?? 0) - (g.anticipo ?? 0);
    return b > 0 ? s + b : s;
  }, 0);

  const totalPaid = data.guests.reduce((s, g) => s + (g.anticipo ?? 0), 0);

  const stats = [
    { label: 'Ocupación', value: `${occupancy}%`, icon: '🏠', color: 'bg-blue-500' },
    { label: 'Ingresos', value: `$${fmt(totalPaid)}`, icon: '💰', color: 'bg-emerald-500' },
    { label: 'Check-ins Hoy', value: data.reservations.filter(r => r.status === 'Check-in').length, icon: '🔑', color: 'bg-green-500' },
    { label: 'Limpieza', value: data.rooms.filter(r => r.status === 'Limpieza').length, icon: '🧹', color: 'bg-yellow-500' },
    { label: 'Incidencias', value: data.maintenance.filter(m => m.status !== 'Completado').length, icon: '🛠️', color: 'bg-red-500' },
  ];

  return (
    <div className="space-y-5">

      {/* ── Share + date bar ─────────────────────── */}
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-gray-400 font-semibold hidden sm:block capitalize">
          {new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
        <div className="ml-auto">
          <ShareButton data={data} />
        </div>
      </div>

      {/* ── Stats grid ───────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-5">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-4 md:p-6 rounded-2xl md:rounded-[2rem] shadow-sm border border-gray-100 flex flex-col md:flex-row items-center md:space-x-4 gap-2 md:gap-0">
            <div className={`${stat.color} text-white p-3 md:p-4 rounded-xl md:rounded-2xl text-xl md:text-2xl shadow-lg`}>{stat.icon}</div>
            <div className="text-center md:text-left">
              <p className="text-[10px] md:text-xs text-gray-400 font-bold uppercase tracking-widest leading-tight">{stat.label}</p>
              <p className="text-2xl md:text-3xl font-black text-gray-800">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Pending payments banner ───────────────── */}
      {totalPending > 0 && (
        <div className="bg-amber-50 border border-amber-100 rounded-2xl px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg">💰</span>
            <div>
              <p className="text-xs font-black text-amber-600 uppercase tracking-widest">Saldo por cobrar</p>
              <p className="text-xs text-amber-500">{data.guests.filter(g => (g.totalPrice ?? 0) - (g.anticipo ?? 0) > 0).length} huésped(es) con saldo pendiente</p>
            </div>
          </div>
          <p className="text-lg font-black text-amber-700">${fmt(totalPending)}</p>
        </div>
      )}

      {/* ── Reservations + Rooms ─────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Reservations */}
        <div className="bg-white p-5 md:p-8 rounded-[2rem] shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-5">
            <h3 className="text-base md:text-xl font-black text-gray-800 tracking-tight">Reservas Recientes</h3>
            <button
              onClick={() => onViewChange('Calendar')}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-700 uppercase tracking-widest"
            >
              Ver Todas
            </button>
          </div>
          <div className="space-y-3">
            {data.reservations.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-6">Sin reservas registradas</p>
            )}
            {data.reservations
              .sort((a, b) => new Date(b.checkIn).getTime() - new Date(a.checkIn).getTime())
              .slice(0, 5)
              .map(res => {
                const guest = data.guests.find(g => g.id === res.guestId);
                const room = data.rooms.find(r => r.id === res.roomId);
                return (
                  <div key={res.id} className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-2xl transition-all border border-transparent hover:border-gray-100 group">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 font-black group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300 shrink-0">
                        {guest?.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-gray-800 text-sm">{guest?.name || 'Huésped no encontrado'}</p>
                        <p className="text-[10px] text-gray-400 font-medium">Hab. {room?.number || '??'} • {res.checkIn} → {res.checkOut}</p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shrink-0 ${res.status === 'Check-in' ? 'bg-green-100 text-green-700' :
                      res.status === 'Check-out' ? 'bg-amber-100 text-amber-700' :
                        res.status === 'Cancelada' ? 'bg-rose-100 text-rose-700' :
                          'bg-blue-100 text-blue-700'
                      }`}>
                      {res.status}
                    </span>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Room status */}
        <div className="bg-white p-5 md:p-8 rounded-[2rem] shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-5">
            <h3 className="text-base md:text-xl font-black text-gray-800 tracking-tight">Estado Habitaciones</h3>
            <button
              onClick={() => onViewChange('Rooms')}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-700 uppercase tracking-widest"
            >
              Gestionar
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {data.rooms.map(room => (
              <div key={room.id} className="p-4 border border-gray-50 bg-gray-50/30 rounded-2xl flex flex-col items-center justify-center text-center gap-2 hover:bg-white hover:border-gray-100 hover:shadow-md transition-all">
                <span className="text-base font-black text-gray-800">Hab. {room.number}</span>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{room.type}</span>
                <div className={`w-full py-1.5 px-2 rounded-xl text-[9px] font-black uppercase tracking-wider ${room.status === 'Disponible' ? 'bg-emerald-100 text-emerald-600' :
                  room.status === 'Ocupada' ? 'bg-rose-100 text-rose-600' :
                    room.status === 'Limpieza' ? 'bg-amber-100 text-amber-600' :
                      'bg-slate-100 text-slate-500'
                  }`}>
                  {room.status}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
