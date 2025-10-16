import api from "./api";
import type { Apartamento, ApartamentoCreate, ApartamentoUpdate, Apartment } from '../models/models';
export interface ApartmentData {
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
const convertApartamentoToApartment = (apartamento: Apartamento): Apartment => ({
  id: apartamento.id.toString(),
  number: apartamento.numero,
  floor: apartamento.andar,
  bedrooms: apartamento.quartos,
  bathrooms: 1, 
  area: apartamento.metragem,
  price: apartamento.preco,
  status: apartamento.status === 'disponível' ? 'available' : 
          apartamento.status === 'reservado' ? 'reserved' :
          apartamento.status === 'vendido' ? 'sold' : 'maintenance',
});
const convertApartmentToApartamento = (apartment: Omit<Apartment, 'id'>): ApartamentoCreate => ({
  numero: apartment.number as string,
  andar: apartment.floor as number,
  quartos: apartment.bedrooms as number,
  metragem: apartment.area as number,
  preco: apartment.price as number,
});
const convertApartmentUpdateToApartamentoUpdate = (apartment: Partial<Apartment>): ApartamentoUpdate => ({
  numero: apartment.number as string | undefined,
  andar: apartment.floor as number | undefined,
  quartos: apartment.bedrooms as number | undefined,
  metragem: apartment.area as number | undefined,
  preco: apartment.price as number | undefined,
});
const apartmentsService = {
  async getAll(skip = 0, limit = 100, status_filter?: string): Promise<Apartamento[]> {
    const params: Record<string, string | number> = { skip, limit };
    if (status_filter) {
      params.status_filter = status_filter;
    }
    const response = await api.get<Apartamento[]>('/apartamentos/', params);
    if (response.status !== 200) {
      throw new Error('Erro ao buscar apartamentos');
    }
    return response.data;
  },
  async getById(id: number): Promise<Apartamento> {
    const response = await api.get<Apartamento>(`/apartamentos/${id}`);
    if (response.status !== 200) {
      throw new Error('Apartamento não encontrado');
    }
    return response.data;
  },
  async create(apartamentoData: ApartamentoCreate): Promise<Apartamento> {
    const response = await api.post<Apartamento>('/apartamentos/', apartamentoData);
    if (response.status !== 201) {
      throw new Error('Erro ao criar apartamento');
    }
    return response.data;
  },
  async update(id: number, apartamentoData: ApartamentoUpdate): Promise<Apartamento> {
    const response = await api.put<Apartamento>(`/apartamentos/${id}`, apartamentoData);
    if (response.status !== 200) {
      throw new Error('Erro ao atualizar apartamento');
    }
    return response.data;
  },
  async delete(id: number): Promise<void> {
    const response = await api.delete(`/apartamentos/${id}`);
    if (response.status !== 204) {
      throw new Error('Erro ao deletar apartamento');
    }
  },
  async getByStatus(status: string, skip = 0, limit = 100): Promise<Apartamento[]> {
    return this.getAll(skip, limit, status);
  },
  async getAvailable(skip = 0, limit = 100): Promise<Apartamento[]> {
    return this.getAll(skip, limit, 'disponível');
  },
  async getReserved(skip = 0, limit = 100): Promise<Apartamento[]> {
    return this.getAll(skip, limit, 'reservado');
  },
  async getSold(skip = 0, limit = 100): Promise<Apartamento[]> {
    return this.getAll(skip, limit, 'vendido');
  },
  async legacyGetAll(): Promise<{ data: Apartment[] }> {
    const apartamentos = await this.getAll();
    return {
      data: apartamentos.map(convertApartamentoToApartment)
    };
  },
  async legacyGetById(id: string): Promise<{ data: Apartment }> {
    const apartamento = await this.getById(parseInt(id));
    return {
      data: convertApartamentoToApartment(apartamento)
    };
  },
  async legacyCreate(apartmentData: Omit<Apartment, 'id'>): Promise<{ data: Apartment }> {
    const apartamentoData = convertApartmentToApartamento(apartmentData);
    const apartamento = await this.create(apartamentoData);
    return {
      data: convertApartamentoToApartment(apartamento)
    };
  },
  async legacyUpdate(id: string, apartmentData: Partial<Apartment>): Promise<{ data: Apartment }> {
    const apartamentoData = convertApartmentUpdateToApartamentoUpdate(apartmentData);
    const apartamento = await this.update(parseInt(id), apartamentoData);
    return {
      data: convertApartamentoToApartment(apartamento)
    };
  },
  async legacyDelete(id: string): Promise<void> {
    await this.delete(parseInt(id));
  },
};
export default apartmentsService;
