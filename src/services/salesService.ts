import api from "./api";
import type { Venda, VendaCreate, Sale } from '../models/models';
export interface SaleData {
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
  status: 'pending' | 'completed' | 'cancelled';
  notes?: string;
  [key: string]: unknown;
}
const convertVendaToSale = (venda: Venda): Sale => ({
  id: venda.id.toString(),
  clientId: venda.cliente_id.toString(),
  apartmentId: venda.apartamento_id.toString(),
  saleDate: venda.data_venda,
  totalPrice: venda.valor_venda,
  downPayment: 0,
  financing: false,
  status: 'completed',
  notes: venda.forma_pagamento || '',
});
const convertSaleToVenda = (sale: Omit<Sale, 'id'>): VendaCreate => ({
  cliente_id: parseInt(sale.clientId as string),
  apartamento_id: parseInt(sale.apartmentId as string),
  valor_venda: sale.totalPrice as number,
  forma_pagamento: (sale.notes as string) || undefined,
});
const salesService = {
  async getAll(skip = 0, limit = 100): Promise<Venda[]> {
    const response = await api.get<Venda[]>('/vendas/', { skip, limit });
    if (response.status !== 200) {
      throw new Error('Erro ao buscar vendas');
    }
    return response.data;
  },
  async getById(id: number): Promise<Venda> {
    const response = await api.get<Venda>(`/vendas/${id}`);
    if (response.status !== 200) {
      throw new Error('Venda não encontrada');
    }
    return response.data;
  },
  async create(vendaData: VendaCreate): Promise<Venda> {
    const response = await api.post<Venda>('/vendas/', vendaData);
    if (response.status !== 201) {
      throw new Error('Erro ao criar venda');
    }
    return response.data;
  },
  async delete(id: number): Promise<void> {
    const response = await api.delete(`/vendas/${id}`);
    if (response.status !== 204) {
      throw new Error('Erro ao deletar venda');
    }
  },
  async getByClient(clientId: number): Promise<Venda[]> {
    const allVendas = await this.getAll();
    return allVendas.filter(venda => venda.cliente_id === clientId);
  },
  async getByApartment(apartmentId: number): Promise<Venda[]> {
    const allVendas = await this.getAll();
    return allVendas.filter(venda => venda.apartamento_id === apartmentId);
  },
  async getByDateRange(startDate: string, endDate: string): Promise<Venda[]> {
    const allVendas = await this.getAll();
    return allVendas.filter(venda => {
      const vendaDate = new Date(venda.data_venda);
      const start = new Date(startDate);
      const end = new Date(endDate);
      return vendaDate >= start && vendaDate <= end;
    });
  },
  async getTotalSales(): Promise<number> {
    const vendas = await this.getAll();
    return vendas.reduce((total, venda) => total + venda.valor_venda, 0);
  },
  async getSalesCount(): Promise<number> {
    const vendas = await this.getAll();
    return vendas.length;
  },
  async getSalesByMonth(year: number, month: number): Promise<Venda[]> {
    const allVendas = await this.getAll();
    return allVendas.filter(venda => {
      const vendaDate = new Date(venda.data_venda);
      return vendaDate.getFullYear() === year && vendaDate.getMonth() + 1 === month;
    });
  },
  async legacyGetAll(): Promise<{ data: Sale[] }> {
    const vendas = await this.getAll();
    return {
      data: vendas.map(convertVendaToSale)
    };
  },
  async legacyGetById(id: string): Promise<{ data: Sale }> {
    const venda = await this.getById(parseInt(id));
    return {
      data: convertVendaToSale(venda)
    };
  },
  async legacyCreate(saleData: Omit<Sale, 'id'>): Promise<{ data: Sale }> {
    const vendaData = convertSaleToVenda(saleData);
    const venda = await this.create(vendaData);
    return {
      data: convertVendaToSale(venda)
    };
  },
  async legacyDelete(id: string): Promise<void> {
    await this.delete(parseInt(id));
  },
};
export default salesService;
