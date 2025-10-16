import api from "./api";
import type { Reservation, NewReservation, ReservationStatus } from '../models/types';



interface ApiReservation {
  id: number;
  cliente_id: number;
  apartamento_id: number;
  data_reserva: string;
  status: string;
}

interface ReservationRequest {
  cliente_id: number;
  apartamento_id: number;
}

const parseReservationStatus = (apiStatus: string): ReservationStatus => {
  switch (apiStatus) {
    case 'ativa': return 'active';
    case 'expirada': return 'expired';
    case 'cancelada': return 'cancelled';
    case 'convertida': return 'converted';
    default: return 'active'; 
  }
};

const reservationHelpers = {
  fromApi: (apiRes: ApiReservation): Reservation => ({
    id: apiRes.id.toString(),
    clientId: apiRes.cliente_id.toString(),
    propertyId: apiRes.apartamento_id.toString(),
    reservationDate: apiRes.data_reserva,
    expirationDate: new Date(new Date(apiRes.data_reserva).getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    deposit: 0, 
    status: parseReservationStatus(apiRes.status),
    notes: ''
  }),

  toApi: (res: NewReservation): ReservationRequest => ({
    cliente_id: parseInt(res.clientId),
    apartamento_id: parseInt(res.propertyId)
  })
};

export const getAllReservations = async (statusFilter?: ReservationStatus): Promise<Reservation[]> => {
  let apiStatusFilter: string | undefined;
  
  if (statusFilter) {
    switch (statusFilter) {
      case 'active': apiStatusFilter = 'ativa'; break;
      case 'expired': apiStatusFilter = 'expirada'; break;
      case 'cancelled': apiStatusFilter = 'cancelada'; break;
      case 'converted': apiStatusFilter = 'convertida'; break;
    }
  }

    const params: Record<string, string | number> = { skip: 0, limit: 1000 }; 
  if (apiStatusFilter) {
    params.status_filter = apiStatusFilter;
  }

  try {
    const response = await api.get<ApiReservation[]>('/reservas/', params);
    
    if (response.status !== 200) {
      throw new Error('Failed to load reservations');
    }

    return response.data.map(reservationHelpers.fromApi);
  } catch (error) {
    console.error('Erro em getAllReservations:', error);
    throw new Error('Não foi possível carregar as reservas');
  }
};

export const getReservationById = async (id: string): Promise<Reservation | null> => {
  if (!id) return null;

  try {
    const response = await api.get<ApiReservation>(`/reservas/${id}`);
    
    if (response.status === 404) {
      return null;
    }
    
    if (response.status !== 200) {
      throw new Error('Erro ao carregar reserva');
    }

    return reservationHelpers.fromApi(response.data);
  } catch (error) {
    console.warn(`Não conseguiu carregar reserva ${id}:`, error);
    return null;
  }
};

export const createReservation = async (reservationData: NewReservation): Promise<Reservation> => {
  if (!reservationData.clientId || !reservationData.propertyId) {
    throw new Error('Cliente e propriedade são obrigatórios');
  }

  const apiData = reservationHelpers.toApi(reservationData);

  try {
    const response = await api.post<ApiReservation>('/reservas/', apiData);
    
    if (response.status !== 201) {
      throw new Error('Falha ao criar reserva');
    }

    return reservationHelpers.fromApi(response.data);
  } catch (error: unknown) {
    console.error('Erro ao criar reserva:', error);
    
    if (error instanceof Error && error.message.includes('conflict')) {
      throw new Error('Esta propriedade já possui uma reserva ativa');
    }
    
    throw new Error('Erro ao criar reserva');
  }
};

export const cancelReservation = async (id: string): Promise<void> => {
  if (!id) {
    throw new Error('ID da reserva é obrigatório');
  }

  try {
    const response = await api.delete(`/reservas/${id}`);
    
    if (response.status === 404) {
      throw new Error('Reserva não encontrada');
    }
    
    if (response.status !== 204) {
      throw new Error('Erro ao cancelar reserva');
    }
  } catch (error: unknown) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Erro inesperado ao cencelar reserva');
  }
};

export const getActiveReservations = async (): Promise<Reservation[]> => {
  return getAllReservations('active');
};

export const getReservationsByClient = async (clientId: string): Promise<Reservation[]> => {
  const allReservations = await getAllReservations();
  return allReservations.filter(r => r.clientId === clientId);
};

export const getReservationsByProperty = async (propertyId: string): Promise<Reservation[]> => {
  const allReservations = await getAllReservations();
  return allReservations.filter(r => r.propertyId === propertyId);
};

export const hasActiveReservation = async (propertyId: string): Promise<boolean> => {
  const propertyReservations = await getReservationsByProperty(propertyId);
  return propertyReservations.some(r => r.status === 'active');
};

const reservationService = {
  getAll: getAllReservations,
  getById: getReservationById,
  create: createReservation,
  cancel: cancelReservation,
  getActiveReservations,
  getReservationsByClient,
  getReservationsByProperty,
  hasActiveReservation
};

export default reservationService;