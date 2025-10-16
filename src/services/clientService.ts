import api from "./api";
import type { Client, NewClient, UpdateClientData } from '../models/types';

interface ApiClient {
  id: number;
  nome: string;
  email: string;
  cpf: string;
  telefone?: string;
  data_cadastro: string;
}

interface ApiClientCreate {
  nome: string;
  email: string;
  cpf: string;
  telefone?: string;
}

interface ApiClientUpdate {
  nome?: string;
  email?: string;
  cpf?: string;
  telefone?: string;
}

const validateCPF = (cpf: string): boolean => {
  const cleanCPF = cpf.replace(/\D/g, '');
  if (cleanCPF.length !== 11) return false;
  
  if (/^(\d)\1{10}$/.test(cleanCPF)) return false;
  
  return true; 
};

const validateEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const mapApiToClient = (apiClient: ApiClient): Client => {
  return {
    id: apiClient.id?.toString(),
    name: apiClient.nome,
    email: apiClient.email,
    cpf: apiClient.cpf,
    phone: apiClient.telefone || '',
    registeredAt: apiClient.data_cadastro
  };
};

const mapClientToApi = (client: NewClient): ApiClientCreate => {
  return {
    nome: client.name,
    email: client.email,
    cpf: client.cpf.replace(/\D/g, ''),
    telefone: client.phone || undefined
  };
};

const clientService = {
  async fetchClients(page = 0, limit = 100): Promise<Client[]> {
    try {
      const response = await api.get<ApiClient[]>('/clientes/', { 
        skip: page * limit, 
        limit 
      });
      
      if (response.status !== 200) {
        throw new Error('Falha ao carregar lista de clientes');
      }
      
      return response.data.map(mapApiToClient);
    } catch (error) {
      console.error('Error fetching clients:', error);
      throw new Error('Não foi possível carregar os clientes. Tente novamente.');
    }
  },

  async getClient(id: string): Promise<Client | null> {
    if (!id) {
      throw new Error('ID do cliente é obrigatório');
    }

    const response = await api.get<ApiClient>(`/clientes/${id}`);
    
    if (response.status === 404) {
      throw new Error('Cliente não encontrado');
    } else if (response.status !== 200) {
      throw new Error('Erro interno do servidor');
    }
    
    return mapApiToClient(response.data);
  },

  async createClient(clientData: NewClient): Promise<Client> {
    if (!clientData.name?.trim()) {
      throw new Error('Nome é obrigatório');
    }
    
    if (!validateEmail(clientData.email)) {
      throw new Error('Email inválido');
    }
    
    if (!validateCPF(clientData.cpf)) {
      throw new Error('CPF inválido');
    }
    
    try {
      const apiData = mapClientToApi(clientData);
      const response = await api.post<ApiClient>('/clientes/', apiData);
      
      if (response.status !== 201) {
        throw new Error('Erro ao criar cliente');
      }
      
      return mapApiToClient(response.data);
    } catch (error: unknown) {
      const errorMsg = error instanceof Error ? error.message : 'Erro desconhecido';
      if (errorMsg.includes('duplicate') || errorMsg.includes('já existe')) {
        throw new Error('Cliente com este CPF ou email já existe');
      }
      throw error;
    }
  },

  async updateClient(id: string, updates: UpdateClientData): Promise<Client> {
    if (!id) {
      throw new Error('ID do cliente é obrigatório');
    }

    if (updates.email && !validateEmail(updates.email)) {
      throw new Error('Email inválido');
    }
    
    if (updates.cpf && !validateCPF(updates.cpf)) {
      throw new Error('CPF inválido');
    }

    const apiUpdates: ApiClientUpdate = {};
    if (updates.name) apiUpdates.nome = updates.name;
    if (updates.email) apiUpdates.email = updates.email;
    if (updates.cpf) apiUpdates.cpf = updates.cpf.replace(/\D/g, '');
    if (updates.phone !== undefined) apiUpdates.telefone = updates.phone || undefined;

    const response = await api.put<ApiClient>(`/clientes/${id}`, apiUpdates);
    
    if (response.status === 404) {
      throw new Error('Cliente não encontrado');
    } else if (response.status !== 200) {
      throw new Error('Erro ao atualizar cliente');
    }
    
    return mapApiToClient(response.data);
  },

  async deleteClient(id: string): Promise<void> {
    if (!id) {
      throw new Error('ID do cliente é obrigatório');
    }

    const response = await api.delete(`/clientes/${id}`);
    
    if (response.status === 404) {
      throw new Error('Cliente não encontrado');  
    } else if (response.status !== 204) {
      throw new Error('Erro ao remover cliente');
    }
  },

  async searchClients(query: string): Promise<Client[]> {
    const allClients = await this.fetchClients();
    const searchTerm = query.toLowerCase().trim();
    
    return allClients.filter(client => 
      client.name.toLowerCase().includes(searchTerm) ||
      client.cpf.includes(searchTerm.replace(/\D/g, ''))
    );
  }
};

export default clientService;