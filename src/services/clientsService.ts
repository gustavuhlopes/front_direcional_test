import api from "./api";
import type { Cliente, ClienteCreate, ClienteUpdate, Client } from '../models/models';
export interface ClientData {
  id?: string;
  name: string;
  email: string;
  cpf: string;
  phone: string;
  [key: string]: unknown;
}
const convertClienteToClient = (cliente: Cliente): Client => ({
  id: cliente.id.toString(),
  name: cliente.nome,
  email: cliente.email,
  cpf: cliente.cpf,
  phone: cliente.telefone || '',
});
const convertClientToCliente = (client: Omit<Client, 'id'>): ClienteCreate => ({
  nome: client.name as string,
  email: client.email as string,
  cpf: client.cpf as string,
  telefone: (client.phone as string) || undefined,
});
const convertClientUpdateToClienteUpdate = (client: Partial<Client>): ClienteUpdate => ({
  nome: client.name as string | undefined,
  email: client.email as string | undefined,
  cpf: client.cpf as string | undefined,
  telefone: (client.phone as string) || undefined,
});
const clientsService = {
  async getAll(skip = 0, limit = 100): Promise<Cliente[]> {
    const response = await api.get<Cliente[]>('/clientes/', { skip, limit });
    if (response.status !== 200) {
      throw new Error('Erro ao buscar clientes');
    }
    return response.data;
  },
  async getById(id: number): Promise<Cliente> {
    const response = await api.get<Cliente>(`/clientes/${id}`);
    if (response.status !== 200) {
      throw new Error('Cliente não encontrado');
    }
    return response.data;
  },
  async create(clienteData: ClienteCreate): Promise<Cliente> {
    const response = await api.post<Cliente>('/clientes/', clienteData);
    if (response.status !== 201) {
      throw new Error('Erro ao criar cliente');
    }
    return response.data;
  },
  async update(id: number, clienteData: ClienteUpdate): Promise<Cliente> {
    const response = await api.put<Cliente>(`/clientes/${id}`, clienteData);
    if (response.status !== 200) {
      throw new Error('Erro ao atualizar cliente');
    }
    return response.data;
  },
  async delete(id: number): Promise<void> {
    const response = await api.delete(`/clientes/${id}`);
    if (response.status !== 204) {
      throw new Error('Erro ao deletar cliente');
    }
  },
  async legacyGetAll(): Promise<{ data: Client[] }> {
    const clientes = await this.getAll();
    return {
      data: clientes.map(convertClienteToClient)
    };
  },
  async legacyGetById(id: string): Promise<{ data: Client }> {
    const cliente = await this.getById(parseInt(id));
    return {
      data: convertClienteToClient(cliente)
    };
  },
  async legacyCreate(clientData: Omit<Client, 'id'>): Promise<{ data: Client }> {
    const clienteData = convertClientToCliente(clientData);
    const cliente = await this.create(clienteData);
    return {
      data: convertClienteToClient(cliente)
    };
  },
  async legacyUpdate(id: string, clientData: Partial<Client>): Promise<{ data: Client }> {
    const clienteData = convertClientUpdateToClienteUpdate(clientData);
    const cliente = await this.update(parseInt(id), clienteData);
    return {
      data: convertClienteToClient(cliente)
    };
  },
  async legacyDelete(id: string): Promise<void> {
    await this.delete(parseInt(id));
  },
};
export default clientsService;
