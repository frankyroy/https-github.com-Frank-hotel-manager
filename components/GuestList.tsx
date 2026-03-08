
import React, { useState, useMemo } from 'react';
import { Guest, Room } from '../types';

// ─── helpers ────────────────────────────────────────────────────────────────
const fmt = (n: number) =>
  n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const currency = (n?: number) => (n !== undefined ? `$${fmt(n)}` : '—');

// ─── props ───────────────────────────────────────────────────────────────────
interface GuestListProps {
  guests: Guest[];
  reservations: { guestId: string; totalPrice?: number; status: string }[];
  rooms: Room[];
  onAddGuest: (guest: Guest) => void;
  onUpdateGuest: (guest: Guest) => void;
  onDeleteGuest: (guestId: string) => void;
}

// ─── blank form ──────────────────────────────────────────────────────────────
const EMPTY = {
  name: '', email: '', phone: '', idNumber: '',
  roomId: '', checkIn: '', checkOut: '',
  totalPrice: '', anticipo: '',
};

type FormData = typeof EMPTY;

// ─── Payment Modal ────────────────────────────────────────────────────────────
const PaymentModal: React.FC<{
  guest: Guest;
  rooms: Room[];
  onClose: () => void;
  onSave: (g: Guest) => void;
}> = ({ guest, rooms, onClose, onSave }) => {
  const [roomId, setRoomId] = useState(guest.roomId ?? '');
  const [checkIn, setCheckIn] = useState(guest.checkIn ?? '');
  const [checkOut, setCheckOut] = useState(guest.checkOut ?? '');
  const [totalPrice, setTotalPrice] = useState(String(guest.totalPrice ?? ''));
  const [anticipo, setAnticipo] = useState(String(guest.anticipo ?? ''));

  const total = parseFloat(totalPrice) || 0;
  const advance = parseFloat(anticipo) || 0;
  const balance = total - advance;

  const handleSave = () => {
    onSave({
      ...guest,
      roomId: roomId || undefined,
      checkIn: checkIn || undefined,
      checkOut: checkOut || undefined,
      totalPrice: totalPrice ? parseFloat(totalPrice) : undefined,
      anticipo: anticipo ? parseFloat(anticipo) : undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={onClose}>
      <div className="bg-white w-full md:max-w-md md:rounded-3xl rounded-t-3xl shadow-2xl max-h-[92vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}>
        {/* header */}
        <div className="sticky top-0 bg-white px-5 pt-5 pb-3 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h2 className="font-black text-gray-800 text-lg">Pagos · {guest.name.split(' ')[0]}</h2>
            <p className="text-xs text-gray-400 font-medium">Habitación, anticipo y saldo</p>
          </div>
          <button onClick={onClose}
            className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
            <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Balance summary */}
          {total > 0 && (
            <div className="grid grid-cols-3 gap-3 mb-1">
              <div className="bg-indigo-50 rounded-2xl p-3 text-center">
                <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Total</p>
                <p className="text-base font-black text-indigo-700">${fmt(total)}</p>
              </div>
              <div className="bg-green-50 rounded-2xl p-3 text-center">
                <p className="text-[10px] font-black text-green-400 uppercase tracking-widest">Anticipo</p>
                <p className="text-base font-black text-green-700">${fmt(advance)}</p>
              </div>
              <div className={`rounded-2xl p-3 text-center ${balance > 0 ? 'bg-amber-50' : 'bg-emerald-50'}`}>
                <p className={`text-[10px] font-black uppercase tracking-widest ${balance > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>Saldo</p>
                <p className={`text-base font-black ${balance > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>${fmt(Math.abs(balance))}</p>
              </div>
            </div>
          )}

          {/* Habitación */}
          <div>
            <label className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1 block">Habitación</label>
            <select value={roomId} onChange={e => setRoomId(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white">
              <option value="">— Sin asignar —</option>
              {rooms.map(r => (
                <option key={r.id} value={r.id}>Hab. {r.number} — {r.type} ({r.status})</option>
              ))}
            </select>
          </div>

          {/* Fechas */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1 block">Check-in</label>
              <input type="date" value={checkIn} onChange={e => setCheckIn(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
            </div>
            <div>
              <label className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1 block">Check-out</label>
              <input type="date" value={checkOut} onChange={e => setCheckOut(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
            </div>
          </div>

          {/* Precio total */}
          <div>
            <label className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1 block">Precio total ($)</label>
            <input type="number" min="0" step="0.01" value={totalPrice}
              onChange={e => setTotalPrice(e.target.value)}
              placeholder="0.00"
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
          </div>

          {/* Anticipo */}
          <div>
            <label className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1 block">Anticipo recibido ($)</label>
            <input type="number" min="0" step="0.01" value={anticipo}
              onChange={e => setAnticipo(e.target.value)}
              placeholder="0.00"
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
          </div>

          {/* Saldo calculado */}
          {total > 0 && (
            <div className={`rounded-2xl px-4 py-3 flex justify-between items-center ${balance > 0 ? 'bg-amber-50 border border-amber-100' : 'bg-emerald-50 border border-emerald-100'}`}>
              <span className={`text-sm font-black uppercase tracking-widest ${balance > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                {balance > 0 ? '⚠️ Saldo pendiente' : '✅ Pagado completo'}
              </span>
              <span className={`text-lg font-black ${balance > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
                ${fmt(Math.abs(balance))}
              </span>
            </div>
          )}

          <button onClick={handleSave}
            className="w-full py-3.5 rounded-2xl font-black text-white bg-indigo-600 hover:bg-indigo-700 active:scale-95 transition-all shadow-lg shadow-indigo-200">
            Guardar Pagos
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Guest Form Modal ─────────────────────────────────────────────────────────
const GuestModal: React.FC<{
  initial?: Guest;
  onClose: () => void;
  onSave: (data: FormData) => void;
}> = ({ initial, onClose, onSave }) => {
  const [form, setForm] = useState<FormData>(
    initial
      ? {
        name: initial.name, email: initial.email, phone: initial.phone, idNumber: initial.idNumber,
        roomId: initial.roomId ?? '', checkIn: initial.checkIn ?? '',
        checkOut: initial.checkOut ?? '', totalPrice: String(initial.totalPrice ?? ''),
        anticipo: String(initial.anticipo ?? '')
      }
      : EMPTY
  );

  const valid = form.name.trim() && form.phone.trim();

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/50 backdrop-blur-md"
      onClick={onClose}>
      <div className="bg-white w-full md:max-w-md md:rounded-3xl rounded-t-3xl shadow-2xl max-h-[92vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 bg-white px-5 pt-5 pb-3 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-black text-gray-800 text-lg">{initial ? 'Editar Huésped' : 'Nuevo Huésped'}</h2>
          <button onClick={onClose}
            className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center">
            <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="p-5 space-y-4">
          {[
            { label: 'Nombre Completo', key: 'name', ph: 'Ej. Juan Pérez' },
            { label: 'Correo Electrónico', key: 'email', ph: 'juan@ejemplo.com' },
            { label: 'Teléfono', key: 'phone', ph: '+593...' },
            { label: 'DNI / Pasaporte', key: 'idNumber', ph: 'A12345...' },
          ].map(({ label, key, ph }) => (
            <div key={key}>
              <label className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1 block">{label}</label>
              <input value={(form as any)[key]}
                onChange={e => setForm({ ...form, [key]: e.target.value })}
                placeholder={ph}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
            </div>
          ))}
          <button disabled={!valid} onClick={() => onSave(form)}
            className="w-full py-3.5 rounded-2xl font-black text-white bg-indigo-600 hover:bg-indigo-700 active:scale-95 transition-all disabled:opacity-40 shadow-lg shadow-indigo-200">
            {initial ? 'Guardar Cambios' : '+ Añadir Huésped'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Guest Card (mobile-first) ────────────────────────────────────────────────
const GuestCard: React.FC<{
  guest: Guest;
  room?: Room;
  onEdit: () => void;
  onDelete: () => void;
  onPayments: () => void;
}> = ({ guest, room, onEdit, onDelete, onPayments }) => {
  const total = guest.totalPrice ?? 0;
  const advance = guest.anticipo ?? 0;
  const balance = total - advance;
  const hasPay = total > 0;

  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Top stripe by balance */}
      {hasPay && (
        <div className={`h-1 w-full ${balance <= 0 ? 'bg-emerald-400' : 'bg-amber-400'}`} />
      )}
      <div className="p-4">
        {/* Header row */}
        <div className="flex items-center gap-3 mb-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white font-black text-xl shadow-md shrink-0">
            {guest.name.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-black text-gray-800 truncate">{guest.name}</p>
            <p className="text-xs text-gray-400 font-medium">{guest.idNumber}</p>
          </div>
          {room && (
            <span className="bg-indigo-50 text-indigo-600 text-[10px] font-black px-2.5 py-1 rounded-xl uppercase tracking-wider shrink-0">
              Hab. {room.number}
            </span>
          )}
        </div>

        {/* Info grid */}
        <div className="grid grid-cols-2 gap-y-2 text-xs mb-3">
          <span className="text-gray-400 font-bold uppercase tracking-wider">Teléfono</span>
          <span className="text-gray-700 font-semibold text-right">{guest.phone}</span>

          {guest.checkIn && (
            <>
              <span className="text-gray-400 font-bold uppercase tracking-wider">Check-in</span>
              <span className="text-gray-700 font-semibold text-right">{guest.checkIn}</span>
            </>
          )}
          {guest.checkOut && (
            <>
              <span className="text-gray-400 font-bold uppercase tracking-wider">Check-out</span>
              <span className="text-gray-700 font-semibold text-right">{guest.checkOut}</span>
            </>
          )}
        </div>

        {/* Payment row */}
        {hasPay && (
          <div className="grid grid-cols-3 gap-2 mb-3">
            <div className="bg-indigo-50 rounded-xl px-2 py-1.5 text-center">
              <p className="text-[9px] font-black text-indigo-400 uppercase">Total</p>
              <p className="text-sm font-black text-indigo-700">${fmt(total)}</p>
            </div>
            <div className="bg-green-50 rounded-xl px-2 py-1.5 text-center">
              <p className="text-[9px] font-black text-green-400 uppercase">Anticipo</p>
              <p className="text-sm font-black text-green-700">${fmt(advance)}</p>
            </div>
            <div className={`rounded-xl px-2 py-1.5 text-center ${balance > 0 ? 'bg-amber-50' : 'bg-emerald-50'}`}>
              <p className={`text-[9px] font-black uppercase ${balance > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>Saldo</p>
              <p className={`text-sm font-black ${balance > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>${fmt(Math.abs(balance))}</p>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-2 border-t border-gray-100">
          <button onClick={onPayments}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-2xl text-xs font-black text-emerald-600 bg-emerald-50 hover:bg-emerald-100 active:scale-95 transition-all">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            Pagos
          </button>
          <button onClick={onEdit}
            className="w-10 h-10 rounded-2xl bg-gray-100 hover:bg-indigo-100 flex items-center justify-center active:scale-95 transition-all">
            <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
          </button>
          <button onClick={onDelete}
            className="w-10 h-10 rounded-2xl bg-red-50 hover:bg-red-100 flex items-center justify-center active:scale-95 transition-all">
            <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Main ─────────────────────────────────────────────────────────────────────
const GuestList: React.FC<GuestListProps> = ({
  guests, reservations, rooms, onAddGuest, onUpdateGuest, onDeleteGuest
}) => {
  const [showGuestForm, setShowGuestForm] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null);
  const [payGuest, setPayGuest] = useState<Guest | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterBalance, setFilterBalance] = useState<'all' | 'pending' | 'paid'>('all');

  const filtered = useMemo(() => {
    return guests.filter(g => {
      const matchSearch =
        g.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        g.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        g.idNumber.toLowerCase().includes(searchTerm.toLowerCase());
      if (!matchSearch) return false;
      if (filterBalance === 'pending') {
        const bal = (g.totalPrice ?? 0) - (g.anticipo ?? 0);
        return bal > 0;
      }
      if (filterBalance === 'paid') {
        const bal = (g.totalPrice ?? 0) - (g.anticipo ?? 0);
        return bal <= 0 && (g.totalPrice ?? 0) > 0;
      }
      return true;
    });
  }, [guests, searchTerm, filterBalance]);

  const totalPending = guests.reduce((s, g) => {
    const b = (g.totalPrice ?? 0) - (g.anticipo ?? 0);
    return b > 0 ? s + b : s;
  }, 0);

  const handleSaveGuest = (data: FormData) => {
    const guest: Guest = {
      id: editingGuest?.id ?? Date.now().toString(),
      name: data.name, email: data.email, phone: data.phone, idNumber: data.idNumber,
      roomId: data.roomId || undefined,
      checkIn: data.checkIn || undefined,
      checkOut: data.checkOut || undefined,
      totalPrice: data.totalPrice ? parseFloat(data.totalPrice) : undefined,
      anticipo: data.anticipo ? parseFloat(data.anticipo) : undefined,
    };
    editingGuest ? onUpdateGuest(guest) : onAddGuest(guest);
    setShowGuestForm(false);
    setEditingGuest(null);
  };

  const openPayments = (g: Guest) => { setPayGuest(g); setShowPayModal(true); };

  return (
    <div className="space-y-4">
      {/* Search + add */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
            placeholder="Buscar huésped..."
            className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white" />
        </div>
        <button onClick={() => { setEditingGuest(null); setShowGuestForm(true); }}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-black px-5 py-3 rounded-2xl shadow-lg shadow-indigo-200 active:scale-95 transition-all text-sm whitespace-nowrap">
          <span className="text-lg leading-none">+</span>
          <span className="hidden sm:inline uppercase tracking-wider text-xs">Nuevo Huésped</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl p-3 text-center border border-gray-100 shadow-sm">
          <p className="text-2xl font-black text-indigo-600">{guests.length}</p>
          <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Total</p>
        </div>
        <div className="bg-white rounded-2xl p-3 text-center border border-gray-100 shadow-sm">
          <p className="text-2xl font-black text-amber-600">{guests.filter(g => (g.totalPrice ?? 0) - (g.anticipo ?? 0) > 0).length}</p>
          <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Saldo pend.</p>
        </div>
        <div className="bg-white rounded-2xl p-3 text-center border border-gray-100 shadow-sm">
          <p className="text-lg font-black text-amber-700">${fmt(totalPending)}</p>
          <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Por cobrar</p>
        </div>
      </div>

      {/* Filter pills */}
      <div className="flex gap-2">
        {(['all', 'pending', 'paid'] as const).map(f => (
          <button key={f} onClick={() => setFilterBalance(f)}
            className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider transition-all active:scale-95 ${filterBalance === f
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'
                : 'bg-white text-gray-500 border border-gray-200 hover:border-indigo-300'
              }`}>
            {f === 'all' ? 'Todos' : f === 'pending' ? 'Saldo pendiente' : 'Pagados'}
          </button>
        ))}
      </div>

      {/* Cards */}
      {filtered.length === 0 ? (
        <div className="py-16 text-center text-gray-400">
          <div className="text-5xl mb-3">🔍</div>
          <p className="font-bold">Sin huéspedes</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(guest => {
            const room = rooms.find(r => r.id === guest.roomId);
            return (
              <GuestCard
                key={guest.id}
                guest={guest}
                room={room}
                onEdit={() => { setEditingGuest(guest); setShowGuestForm(true); }}
                onDelete={() => onDeleteGuest(guest.id)}
                onPayments={() => openPayments(guest)}
              />
            );
          })}
        </div>
      )}

      {/* Modals */}
      {showGuestForm && (
        <GuestModal
          initial={editingGuest ?? undefined}
          onClose={() => { setShowGuestForm(false); setEditingGuest(null); }}
          onSave={handleSaveGuest}
        />
      )}
      {showPayModal && payGuest && (
        <PaymentModal
          guest={payGuest}
          rooms={rooms}
          onClose={() => { setShowPayModal(false); setPayGuest(null); }}
          onSave={g => { onUpdateGuest(g); setShowPayModal(false); setPayGuest(null); }}
        />
      )}
    </div>
  );
};

export default GuestList;
