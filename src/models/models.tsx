import type { ReactNode } from "react";
interface Usuario {
  id: number;
  username: string;
  email: string;
  data_criacao: string;
}
interface UsuarioCreate {
  username: string;
  email: string;
  password: string;
}
interface Token {
  access_token: string;
  token_type: string;
}
interface LoginRequest {
  username: string;
  password: string;
}
interface User {
  id: string;
  username: string;
  email?: string;
  name?: string;
}
interface LoginResponse {
  user: User;
  token?: string;
}
interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; data?: LoginResponse; error?: string }>;
  logout: () => void;
}
interface AuthProviderProps {
  children: ReactNode;
}
interface Cliente {
  id: number;
  nome: string;
  cpf: string;
  email: string;
  telefone?: string;
  data_cadastro: string;
}
interface ClienteCreate {
  nome: string;
  cpf: string;
  email: string;
  telefone?: string;
}
interface ClienteUpdate {
  nome?: string;
  cpf?: string;
  email?: string;
  telefone?: string;
}
interface Client {
  id?: string;
  name: string;
  email: string;
  cpf: string;
  phone: string;
  [key: string]: unknown;
}
interface ClientsTableProps {
  clients: Client[];
  onEdit: (client: Client) => void;
  onDelete: (client: Client) => void;
}
interface Apartamento {
  id: number;
  numero: string;
  andar: number;
  quartos: number;
  metragem: number;
  preco: number;
  status: string;
  data_cadastro: string;
}
interface ApartamentoCreate {
  numero: string;
  andar: number;
  quartos: number;
  metragem: number;
  preco: number;
}
interface ApartamentoUpdate {
  numero?: string;
  andar?: number;
  quartos?: number;
  metragem?: number;
  preco?: number;
}
interface Apartment {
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
  [key: string]: unknown;
}
interface ApartmentsTableProps {
  apartments: Apartment[];
  onEdit: (apartment: Apartment) => void;
  onDelete: (apartment: Apartment) => void;
}
interface Reserva {
  id: number;
  cliente_id: number;
  apartamento_id: number;
  data_reserva: string;
  status: string;
}
interface ReservaCreate {
  cliente_id: number;
  apartamento_id: number;
}
interface Reservation {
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
interface ReservationsTableProps {
  reservations: Reservation[];
  onEdit: (reservation: Reservation) => void;
  onDelete: (reservation: Reservation) => void;
}
interface Venda {
  id: number;
  cliente_id: number;
  apartamento_id: number;
  valor_venda: number;
  forma_pagamento?: string;
  data_venda: string;
}
interface VendaCreate {
  cliente_id: number;
  apartamento_id: number;
  valor_venda: number;
  forma_pagamento?: string;
}
interface Sale {
  id?: string;
  clientId: string;
  clientName?: string;
  apartmentId: string;
  apartmentNumber?: string;
  saleDate: string;
  totalPrice: number;
  downPayment: number;
  financing?: boolean;
  financingAmount?: number;
  paymentMethod?: string;
  status: 'pending' | 'completed' | 'cancelled';
  notes?: string;
  [key: string]: unknown;
}
interface SalesTableProps {
  sales: Sale[];
  onEdit: (sale: Sale) => void;
  onDelete: (sale: Sale) => void;
}
export type { 
  Usuario,
  UsuarioCreate,
  Token,
  LoginRequest,
  User, 
  LoginResponse, 
  AuthContextType, 
  AuthProviderProps,
  Cliente,
  ClienteCreate,
  ClienteUpdate,
  Client, 
  ClientsTableProps,
  Apartamento,
  ApartamentoCreate,
  ApartamentoUpdate,
  Apartment,
  ApartmentsTableProps,
  Reserva,
  ReservaCreate,
  Reservation,
  ReservationsTableProps,
  Venda,
  VendaCreate,
  Sale,
  SalesTableProps
};
