
import type { ReactNode } from 'react';


export interface User {
  id: string;
  username: string;
  email: string;
  name?: string;
  createdAt?: string;
}

export interface CreateUserRequest {
  username: string;
  email: string;
  password: string;
}

export interface LoginData {
  username: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
}

export interface LoginResult {
  user: User;
  token?: string;
}

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; data?: LoginResult; error?: string }>;
  logout: () => void;
}

export interface AuthProviderProps {
  children: ReactNode;
}

// API User types (Portuguese)
export interface Usuario {
  id: number;
  username: string;
  email: string;
  data_criacao: string;
}

export interface UsuarioCreate {
  username: string;
  email: string;
  password: string;
}

export interface Token {
  access_token: string;
  token_type: string;
}

export interface LoginResponse {
  user: User;
  token?: string;
}

// Client types
export interface Cliente {
  id: number;
  nome: string;
  cpf: string;
  email: string;
  telefone?: string;
  data_cadastro: string;
}

export interface ClienteCreate {
  nome: string;
  cpf: string;
  email: string;
  telefone?: string;
}

export interface ClienteUpdate {
  nome?: string;
  cpf?: string;
  email?: string;
  telefone?: string;
}

export interface Client {
  id?: string;
  name: string;
  email: string;
  cpf: string;
  phone?: string;
  registeredAt?: string;
}

export interface NewClient {
  name: string;
  cpf: string;
  email: string;
  phone?: string;
}

export interface UpdateClientData {
  name?: string;
  cpf?: string;
  email?: string;
  phone?: string;
}

export interface ClientsTableProps {
  clients: Client[];
  onEdit: (client: Client) => void;
  onDelete: (client: Client) => void;
}

// Apartment types
export interface Apartamento {
  id: number;
  numero: string;
  andar: number;
  quartos: number;
  metragem: number;
  preco: number;
  status: string;
  data_cadastro: string;
}

export interface ApartamentoCreate {
  numero: string;
  andar: number;
  quartos: number;
  metragem: number;
  preco: number;
}

export interface ApartamentoUpdate {
  numero?: string;
  andar?: number;
  quartos?: number;
  metragem?: number;
  preco?: number;
}

export interface Apartment {
  id?: string;
  number: string;
  floor: number;
  block?: string;
  bedrooms: number;
  bathrooms: number;
  area: number;
  price: number;
  status: 'available' | 'reserved' | 'sold' | 'maintenance';
  description?: string;
}

export interface Property {
  id?: string;
  unitNumber: string;
  floor: number;
  bedrooms: number;
  area?: number;
  price: number;
  status: PropertyStatus;
  createdAt?: string;
}

export type PropertyStatus = 'available' | 'reserved' | 'sold' | 'maintenance';

export interface NewProperty {
  unitNumber: string;
  floor: number;
  bedrooms: number;
  area?: number;
  price: number;
}

export interface PropertyUpdate {
  unitNumber?: string;
  floor?: number;
  bedrooms?: number;
  area?: number;
  price?: number;
  status?: PropertyStatus;
}

export interface ApartmentsTableProps {
  apartments: Apartment[];
  onEdit: (apartment: Apartment) => void;
  onDelete: (apartment: Apartment) => void;
}

export interface PropertyTableProps {
  properties: Property[];
  onEdit: (property: Property) => void;
  onDelete: (property: Property) => void;
}

// Reservation types
export interface Reserva {
  id: number;
  cliente_id: number;
  apartamento_id: number;
  data_reserva: string;
  status: string;
}

export interface ReservaCreate {
  cliente_id: number;
  apartamento_id: number;
}

export interface Reservation {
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
}

export interface NewReservation {
  clientId: string;
  propertyId: string;
  deposit?: number;
  notes?: string;
}

export type ReservationStatus = 'active' | 'expired' | 'cancelled' | 'converted';

export interface ReservationsTableProps {
  reservations: Reservation[];
  onEdit: (reservation: Reservation) => void;
  onDelete: (reservation: Reservation) => void;
}

export interface ReservationTableProps {
  reservations: Reservation[];
  onEdit: (reservation: Reservation) => void;
  onDelete: (reservation: Reservation) => void;
}

// Sale types
export interface Venda {
  id: number;
  cliente_id: number;
  apartamento_id: number;
  valor_venda: number;
  forma_pagamento?: string;
  data_venda: string;
}

export interface VendaCreate {
  cliente_id: number;
  apartamento_id: number;
  valor_venda: number;
  forma_pagamento?: string;
}

export interface Sale {
  id?: string;
  clientId: string;
  clientName?: string;
  apartmentId: string;
  apartmentNumber?: string;
  saleDate: string;
  totalPrice: number;
  totalAmount: number;
  downPayment: number;
  financing?: boolean;
  hasFinancing?: boolean;
  financingAmount?: number;
  paymentMethod?: string;
  status: 'pending' | 'completed' | 'cancelled';
  notes?: string;
}

export interface NewSale {
  clientId: string;
  propertyId: string;
  totalAmount: number;
  downPayment?: number;
  hasFinancing?: boolean;
  financingAmount?: number;
  paymentMethod?: string;
  notes?: string;
}

export type SaleStatus = 'pending' | 'completed' | 'cancelled';

export interface SalesTableProps {
  sales: Sale[];
  onEdit: (sale: Sale) => void;
  onDelete: (sale: Sale) => void;
}

export interface SaleTableProps {
  sales: Sale[];
  onEdit: (sale: Sale) => void;
  onDelete: (sale: Sale) => void;
}

// Generic API Response
export interface ApiResponse<T> {
  data: T;
  status: number;
  message?: string;
}