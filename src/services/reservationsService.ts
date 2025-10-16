import api from "./api";
import type { Reserva, ReservaCreate, Reservation } from '../models/models';
export interface ReservationData {
  id?: string;
  clientId: string;
  clientName?: string;
  apartmentId: string;
  apartmentNumber?: string;
  reservationDate: string;
  expirationDate: string;
  amount: number;
  status: 'active' | 'expired' | 'cancelled' | 'converted';
  notes?: string;
  [key: string]: unknown;
}
const convertReservaToReservation = (reserva: Reserva): Reservation => ({
  id: reserva.id.toString(),
  clientId: reserva.cliente_id.toString(),
  apartmentId: reserva.apartamento_id.toString(),
  reservationDate: reserva.data_reserva,
  expirationDate: '',
  amount: 0,
  status: reserva.status === 'ativa' ? 'active' : 
          reserva.status === 'expirada' ? 'expired' :
          reserva.status === 'cancelada' ? 'cancelled' : 'converted',
});
const convertReservationToReserva = (reservation: Omit<Reservation, 'id'>): ReservaCreate => ({
  cliente_id: parseInt(reservation.clientId as string),
  apartamento_id: parseInt(reservation.apartmentId as string),
});
const reservationsService = {
  async getAll(skip = 0, limit = 100, status_filter?: string): Promise<Reserva[]> {
    const params: Record<string, string | number> = { skip, limit };
    if (status_filter) {
      params.status_filter = status_filter;
    }
    const response = await api.get<Reserva[]>('/reservas/', params);
    if (response.status !== 200) {
      throw new Error('Erro ao buscar reservas');
    }
    return response.data;
  },
  async getById(id: number): Promise<Reserva> {
    const response = await api.get<Reserva>(`/reservas/${id}`);
    if (response.status !== 200) {
      throw new Error('Reserva não encontrada');
    }
    return response.data;
  },
  async create(reservaData: ReservaCreate): Promise<Reserva> {
    const response = await api.post<Reserva>('/reservas/', reservaData);
    if (response.status !== 201) {
      throw new Error('Erro ao criar reserva');
    }
    return response.data;
  },
  async cancel(id: number): Promise<void> {
    const response = await api.delete(`/reservas/${id}`);
    if (response.status !== 204) {
      throw new Error('Erro ao cancelar reserva');
    }
  },
  async getByStatus(status: string, skip = 0, limit = 100): Promise<Reserva[]> {
    return this.getAll(skip, limit, status);
  },
  async getActive(skip = 0, limit = 100): Promise<Reserva[]> {
    return this.getAll(skip, limit, 'ativa');
  },
  async getCancelled(skip = 0, limit = 100): Promise<Reserva[]> {
    return this.getAll(skip, limit, 'cancelada');
  },
  async getByClient(clientId: number): Promise<Reserva[]> {
    const allReservas = await this.getAll();
    return allReservas.filter(reserva => reserva.cliente_id === clientId);
  },
  async getByApartment(apartmentId: number): Promise<Reserva[]> {
    const allReservas = await this.getAll();
    return allReservas.filter(reserva => reserva.apartamento_id === apartmentId);
  },
  async legacyGetAll(): Promise<{ data: Reservation[] }> {
    const reservas = await this.getAll();
    return {
      data: reservas.map(convertReservaToReservation)
    };
  },
  async legacyGetById(id: string): Promise<{ data: Reservation }> {
    const reserva = await this.getById(parseInt(id));
    return {
      data: convertReservaToReservation(reserva)
    };
  },
  async legacyCreate(reservationData: Omit<Reservation, 'id'>): Promise<{ data: Reservation }> {
    const reservaData = convertReservationToReserva(reservationData);
    const reserva = await this.create(reservaData);
    return {
      data: convertReservaToReservation(reserva)
    };
  },
  async legacyDelete(id: string): Promise<void> {
    await this.cancel(parseInt(id));
  },
};
export default reservationsService;
