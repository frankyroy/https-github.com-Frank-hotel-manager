import { supabase } from './supabaseClient';
import { Room, Guest, Reservation, MaintenanceTask } from '../types';

export const dataService = {
    // ROOMS
    async getRooms() {
        const { data, error } = await supabase.from('rooms').select('*');
        if (error) throw error;
        return data.map(r => ({
            ...r,
            id: r.id.toString(),
            price: Number(r.price)
        })) as Room[];
    },

    async updateRoom(room: Room) {
        const { error } = await supabase.from('rooms').update({
            number: room.number,
            type: room.type,
            status: room.status,
            price: room.price
        }).eq('id', room.id);
        if (error) throw error;
    },

    // GUESTS
    async getGuests() {
        const { data, error } = await supabase.from('guests').select('*');
        if (error) throw error;
        return data.map(g => ({
            id: g.id.toString(),
            name: g.name,
            email: g.email || '',
            phone: g.phone || '',
            idNumber: g.id_number || '',
            roomId: g.room_id?.toString(),
            checkIn: g.check_in,
            checkOut: g.check_out,
            totalPrice: Number(g.total_price || 0),
            anticipo: Number(g.anticipo || 0)
        })) as Guest[];
    },

    async addGuest(guest: Omit<Guest, 'id'>) {
        const { data, error } = await supabase.from('guests').insert([{
            name: guest.name,
            email: guest.email,
            phone: guest.phone,
            id_number: guest.idNumber,
            room_id: guest.roomId,
            check_in: guest.checkIn,
            check_out: guest.checkOut,
            total_price: guest.totalPrice,
            anticipo: guest.anticipo
        }]).select().single();
        if (error) throw error;
        return data.id;
    },

    async updateGuest(guest: Guest) {
        const { error } = await supabase.from('guests').update({
            name: guest.name,
            email: guest.email,
            phone: guest.phone,
            id_number: guest.idNumber,
            room_id: guest.roomId,
            check_in: guest.checkIn,
            check_out: guest.checkOut,
            total_price: guest.totalPrice,
            anticipo: guest.anticipo
        }).eq('id', guest.id);
        if (error) throw error;
    },

    // RESERVATIONS
    async getReservations() {
        const { data, error } = await supabase.from('reservations').select('*');
        if (error) throw error;
        return data.map(r => ({
            ...r,
            id: r.id.toString(),
            guestId: r.guest_id.toString(),
            roomId: r.room_id?.toString(),
            totalPrice: Number(r.total_price)
        })) as Reservation[];
    },

    async addReservation(res: Omit<Reservation, 'id'>) {
        const { error } = await supabase.from('reservations').insert([{
            guest_id: res.guestId,
            room_id: res.roomId,
            check_in: res.checkIn,
            check_out: res.checkOut,
            status: res.status,
            total_price: res.totalPrice
        }]);
        if (error) throw error;
    },

    async updateReservation(res: Reservation) {
        const { error } = await supabase.from('reservations').update({
            guest_id: res.guestId,
            room_id: res.roomId,
            check_in: res.checkIn,
            check_out: res.checkOut,
            status: res.status,
            total_price: res.totalPrice
        }).eq('id', res.id);
        if (error) throw error;
    }
};
