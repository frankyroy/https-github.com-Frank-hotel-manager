
import React, { useState, useMemo, useEffect } from 'react';
import { View, Room, Guest, Reservation, MaintenanceTask } from './types';
import Dashboard from './components/Dashboard';
import Calendar from './components/Calendar';
import GuestList from './components/GuestList';
import RoomManager from './components/RoomManager';
import MaintenanceTracker from './components/MaintenanceTracker';
import Sidebar from './components/Sidebar';
import Staff from './components/Staff';
import { dataService } from './services/dataService';

const INITIAL_ROOMS: Room[] = [
  { id: '1', number: '101', type: 'Individual', status: 'Disponible', price: 45 },
  { id: '2', number: '102', type: 'Doble', status: 'Ocupada', price: 75 },
  { id: '3', number: '103', type: 'Suite', status: 'Limpieza', price: 120 },
  { id: '4', number: '201', type: 'Dormitorio', status: 'Disponible', price: 25 },
  { id: '5', number: '202', type: 'Dormitorio', status: 'Mantenimiento', price: 25 },
];

const INITIAL_GUESTS: Guest[] = [
  { id: 'g1', name: 'Juan Pérez', email: 'juan@ejemplo.com', phone: '123-456-789', idNumber: 'AB123456' },
  { id: 'g2', name: 'María García', email: 'maria@ejemplo.com', phone: '987-654-321', idNumber: 'XY987654' },
];

const INITIAL_RESERVATIONS: Reservation[] = [
  { id: 'r1', guestId: 'g2', roomId: '2', checkIn: new Date().toISOString().split('T')[0], checkOut: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0], status: 'Check-in', totalPrice: 225 },
];

const VIEW_LABELS: Record<View, string> = {
  Dashboard: 'Panel de Control',
  Calendar: 'Reservas',
  Guests: 'Huéspedes',
  Rooms: 'Habitaciones',
  Maintenance: 'Mantenimiento',
  Staff: 'Equipo',
};

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('Dashboard');
  const [rooms, setRooms] = useState<Room[]>([]);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [maintenance, setMaintenance] = useState<MaintenanceTask[]>([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [r, g, res] = await Promise.all([
          dataService.getRooms(),
          dataService.getGuests(),
          dataService.getReservations()
        ]);
        setRooms(r);
        setGuests(g);
        setReservations(res);
      } catch (error) {
        console.error('Error loading data:', error);
      }
    };
    loadData();
  }, []);

  const contextValue = useMemo(() => ({
    rooms, guests, reservations, maintenance,
    setRooms, setGuests, setReservations, setMaintenance
  }), [rooms, guests, reservations, maintenance]);

  const handleUpdateReservation = async (res: Reservation) => {
    try {
      await dataService.updateReservation(res);
      setReservations(prev => prev.map(r => r.id === res.id ? res : r));

      // Sync back to Guest
      const guest = guests.find(g => g.id === res.guestId);
      if (guest) {
        const updatedGuest = {
          ...guest,
          roomId: res.roomId,
          checkIn: res.checkIn,
          checkOut: res.checkOut,
          totalPrice: res.totalPrice
        };
        await dataService.updateGuest(updatedGuest);
        setGuests(prev => prev.map(g => g.id === res.guestId ? updatedGuest : g));
      }

      // Update Room status
      const room = rooms.find(r => r.id === res.roomId);
      if (room) {
        const updatedRoom = { ...room, status: 'Ocupada' as const };
        await dataService.updateRoom(updatedRoom);
        setRooms(prev => prev.map(r => r.id === res.roomId ? updatedRoom : r));
      }
    } catch (err) {
      console.error('Error updating reservation:', err);
    }
  };

  const handleAddReservation = async (res: Reservation) => {
    try {
      await dataService.addReservation(res);
      // Refresh to get DB ID
      const updatedRes = await dataService.getReservations();
      setReservations(updatedRes);

      // Sync back to Guest
      const guest = guests.find(g => g.id === res.guestId);
      if (guest) {
        const updatedGuest = {
          ...guest,
          roomId: res.roomId,
          checkIn: res.checkIn,
          checkOut: res.checkOut,
          totalPrice: res.totalPrice
        };
        await dataService.updateGuest(updatedGuest);
        const updatedGuests = await dataService.getGuests();
        setGuests(updatedGuests);
      }

      // Update Room status
      const room = rooms.find(r => r.id === res.roomId);
      if (room) {
        const updatedRoom = { ...room, status: 'Ocupada' as const };
        await dataService.updateRoom(updatedRoom);
        setRooms(prev => prev.map(r => r.id === res.roomId ? updatedRoom : r));
      }
    } catch (err) {
      console.error('Error adding reservation:', err);
    }
  };

  const handleAddGuest = async (guest: Guest) => {
    try {
      const id = await dataService.addGuest(guest);
      const newGuest = { ...guest, id: id.toString() };
      setGuests(prev => [...prev, newGuest]);

      if (newGuest.roomId && newGuest.checkIn && newGuest.checkOut) {
        handleUpdateGuest(newGuest);
      }
    } catch (err) {
      console.error('Error adding guest:', err);
    }
  };

  const handleUpdateGuest = async (updatedGuest: Guest) => {
    try {
      await dataService.updateGuest(updatedGuest);
      setGuests(prev => prev.map(g => g.id === updatedGuest.id ? updatedGuest : g));

      if (updatedGuest.roomId && updatedGuest.checkIn && updatedGuest.checkOut) {
        const room = rooms.find(r => r.id === updatedGuest.roomId);
        if (room) {
          await dataService.updateRoom({ ...room, status: 'Ocupada' });
          setRooms(prev => prev.map(r => r.id === updatedGuest.roomId ? { ...r, status: 'Ocupada' } : r));
        }

        const existingRes = reservations.find(r => r.guestId === updatedGuest.id);
        if (existingRes) {
          await dataService.updateReservation({
            ...existingRes,
            roomId: updatedGuest.roomId,
            checkIn: updatedGuest.checkIn,
            checkOut: updatedGuest.checkOut,
            totalPrice: updatedGuest.totalPrice || 0
          });
        } else {
          await dataService.addReservation({
            guestId: updatedGuest.id,
            roomId: updatedGuest.roomId,
            checkIn: updatedGuest.checkIn,
            checkOut: updatedGuest.checkOut,
            status: 'Confirmada',
            totalPrice: updatedGuest.totalPrice || 0
          });
        }
        const updatedReservations = await dataService.getReservations();
        setReservations(updatedReservations);
      }
    } catch (err) {
      console.error('Error updating guest:', err);
    }
  };

  const handleDeleteGuest = (guestId: string) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar este huésped?')) {
      setGuests(prev => prev.filter(g => g.id !== guestId));
    }
  };

  const handleAddRoom = (room: Room) => {
    setRooms(prev => [...prev, room]);
  };

  const handleDeleteRoom = (roomId: string) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar esta habitación? Esto también eliminará las reservas y tareas de mantenimiento asociadas.')) {
      setRooms(prev => prev.filter(r => r.id !== roomId));
      setReservations(prev => prev.filter(res => res.roomId !== roomId));
      setMaintenance(prev => prev.filter(task => task.roomId !== roomId));
    }
  };

  const renderView = () => {
    switch (currentView) {
      case 'Dashboard': return <Dashboard data={contextValue} onViewChange={setCurrentView} />;
      case 'Calendar': return (
        <Calendar
          reservations={reservations}
          rooms={rooms}
          guests={guests}
          onAddReservation={handleAddReservation}
          onUpdateReservation={handleUpdateReservation}
        />
      );
      case 'Guests': return (
        <GuestList
          guests={guests}
          reservations={reservations}
          rooms={rooms}
          onAddGuest={handleAddGuest}
          onUpdateGuest={handleUpdateGuest}
          onDeleteGuest={handleDeleteGuest}
        />
      );
      case 'Rooms': return (
        <RoomManager
          rooms={rooms}
          onUpdateRoom={(r) => setRooms(rooms.map(rm => rm.id === r.id ? r : rm))}
          onAddRoom={handleAddRoom}
          onDeleteRoom={handleDeleteRoom}
        />
      );
      case 'Maintenance': return (
        <MaintenanceTracker
          tasks={maintenance}
          rooms={rooms}
          onUpdateTask={(t) => setMaintenance(maintenance.map(m => m.id === t.id ? t : m))}
          onAddTask={(t) => setMaintenance([...maintenance, t])}
        />
      );
      case 'Staff': return <Staff />;
      default: return <Dashboard data={contextValue} />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar currentView={currentView} setView={setCurrentView} />

      {/* Main content — adds bottom padding on mobile for the fixed nav bar */}
      <main className="flex-1 overflow-y-auto">

        {/* ── Mobile top header ───────────────────────── */}
        <header className="md:hidden sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-gray-100 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-indigo-600 p-1.5 rounded-lg">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <span className="font-bold text-gray-800 text-sm">HostalAI</span>
          </div>
          <h1 className="text-base font-black text-gray-800">{VIEW_LABELS[currentView]}</h1>
          <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black text-xs shadow-md">A</div>
        </header>

        {/* ── Desktop top header ───────────────────────── */}
        <header className="hidden md:flex mb-8 px-8 pt-8 justify-between items-center">
          <h1 className="text-3xl font-black text-gray-800 tracking-tight">{VIEW_LABELS[currentView]}</h1>
          <div className="flex items-center space-x-4">
            <span className="text-sm font-semibold text-gray-400 capitalize">
              {new Date().toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
            <div className="h-12 w-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white font-black shadow-lg shadow-indigo-100">A</div>
          </div>
        </header>

        {/* ── Page content ────────────────────────────── */}
        <div className="px-4 md:px-8 pb-24 md:pb-8">
          {renderView()}
        </div>
      </main>
    </div>
  );
};

export default App;
