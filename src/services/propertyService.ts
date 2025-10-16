import api from "./api";
import type { Property, NewProperty, PropertyStatus } from '../models/types';

interface ApiProperty {
  id: number;
  numero: string;
  andar: number;
  quartos: number;
  metragem: number;
  preco: number;
  status: string;
  data_cadastro: string;
}

interface PropertyApiRequest {
  numero: string;
  andar: number;
  quartos: number;
  metragem: number;
  preco: number;
}


class PropertyManager {
  private mapApiToProperty(apiProperty: ApiProperty): Property {
    let status: PropertyStatus = 'available';
    switch (apiProperty.status) {
      case 'disponível':
        status = 'available';
        break;
      case 'reservado':
        status = 'reserved';
        break;
      case 'vendido':
        status = 'sold';
        break;
      default:
        status = 'maintenance';
    }

    return {
      id: apiProperty.id.toString(),
      unitNumber: apiProperty.numero,
      floor: apiProperty.andar,
      bedrooms: apiProperty.quartos,
      area: apiProperty.metragem,
      price: apiProperty.preco,
      status,
      createdAt: apiProperty.data_cadastro
    };
  }

  private propertyToApi(property: NewProperty): PropertyApiRequest {
    return {
      numero: property.unitNumber,
      andar: property.floor,
      quartos: property.bedrooms,
      metragem: property.area || 0,
      preco: property.price
    };
  }

  async getProperties(statusFilter?: PropertyStatus): Promise<Property[]> {
    let apiStatusFilter: string | undefined;
    
    if (statusFilter) {
      switch (statusFilter) {
        case 'available':
          apiStatusFilter = 'disponível';
          break;
        case 'reserved':
          apiStatusFilter = 'reservado';
          break;
        case 'sold':
          apiStatusFilter = 'vendido';
          break;
      }
    }

    try {
      const params: Record<string, string | number> = {};
      if (apiStatusFilter) {
        params.status_filter = apiStatusFilter;
      }

      const response = await api.get<ApiProperty[]>('/apartamentos/', params);
      
      if (response.status !== 200) {
        throw new Error(`Erro ${response.status}: Falha ao carregar propriedades`);
      }

      return response.data.map(item => this.mapApiToProperty(item));
    } catch (err) {
      console.error('Failed to fetch properties:', err);
      throw new Error('Não foi possível carregar a lista de propriedades');
    }
  }

  async getPropertyById(propertyId: string): Promise<Property | null> {
    if (!propertyId || propertyId.trim() === '') {
      return null;
    }

    try {
      const response = await api.get<ApiProperty>(`/apartamentos/${propertyId}`);
      
      if (response.status === 404) {
        return null;
      }
      
      if (response.status !== 200) {
        throw new Error('Erro ao buscar propriedade');
      }

      return this.mapApiToProperty(response.data);
    } catch (error) {
      console.error(`Error fetching property ${propertyId}:`, error);
      return null;
    }
  }

  async createProperty(propertyData: NewProperty): Promise<Property> {
    if (!propertyData.unitNumber?.trim()) {
      throw new Error('Número da unidade é obrigatório');
    }

    if (propertyData.floor < 0) {
      throw new Error('Andar deve ser um valor positivo');
    }

    if (propertyData.bedrooms < 1) {
      throw new Error('Propriedade deve ter pelo menos 1 quarto');
    }

    if (propertyData.price <= 0) {
      throw new Error('Preço deve ser maior que zero');
    }

    const existingProperty = await this.findByUnitNumber(propertyData.unitNumber);
    if (existingProperty) {
      throw new Error(`Unidade ${propertyData.unitNumber} já está cadastrada`);
    }

    const apiData = this.propertyToApi(propertyData);
    
    try {
      const response = await api.post<ApiProperty>('/apartamentos/', apiData);
      
      if (response.status !== 201) {
        throw new Error('Falha ao criar propriedade');
      }

      return this.mapApiToProperty(response.data);
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Erro inesperado ao criar propriedade');
    }
  }

  private async findByUnitNumber(unitNumber: string): Promise<Property | null> {
    const allProperties = await this.getProperties();
    return allProperties.find(p => p.unitNumber === unitNumber) || null;
  }

  async updateProperty(id: string, updates: Partial<Property>): Promise<Property> {
    if (!id) {
      throw new Error('ID da propriedade é necessário');
    }

    if (updates.bedrooms !== undefined && updates.bedrooms < 1) {
      throw new Error('Deve ter pelo menos 1 quarto');
    }

    if (updates.price !== undefined && updates.price <= 0) {
      throw new Error('Preço deve ser positivo');
    }

    const apiUpdates: Partial<PropertyApiRequest> = {};
    
    if (updates.unitNumber) apiUpdates.numero = updates.unitNumber;
    if (updates.floor !== undefined) apiUpdates.andar = updates.floor;
    if (updates.bedrooms !== undefined) apiUpdates.quartos = updates.bedrooms;
    if (updates.area !== undefined) apiUpdates.metragem = updates.area;
    if (updates.price !== undefined) apiUpdates.preco = updates.price;

    const response = await api.put<ApiProperty>(`/apartamentos/${id}`, apiUpdates);
    
    if (response.status === 404) {
      throw new Error('Propriedade não encontrada');
    }
    
    if (response.status !== 200) {
      throw new Error('Erro ao atualizar propriedade');
    }

    return this.mapApiToProperty(response.data);
  }

  async deleteProperty(id: string): Promise<boolean> {
    if (!id?.trim()) {
      return false;
    }

    try {
      const response = await api.delete(`/apartamentos/${id}`);
      return response.status === 204;
    } catch (error) {
      console.error('Erro ao deletar propriedade:', error);
      return false;
    }
  }

  async getAvailableProperties(): Promise<Property[]> {
    return this.getProperties('available');
  }

  async getPropertiesByFloor(floor: number): Promise<Property[]> {
    const allProperties = await this.getProperties();
    return allProperties.filter(p => p.floor === floor);
  }

  // Calcular algumas estatisticas básicas
  async getStats() {
    const properties = await this.getProperties();
    
    const stats = {
      total: properties.length,
      available: properties.filter(p => p.status === 'available').length,
      reserved: properties.filter(p => p.status === 'reserved').length,
      sold: properties.filter(p => p.status === 'sold').length,
      averagePrice: 0,
      totalValue: 0
    };

    if (properties.length > 0) {
      stats.totalValue = properties.reduce((sum, p) => sum + p.price, 0);
      stats.averagePrice = stats.totalValue / properties.length;
    }

    return stats;
  }
}


const propertyService = new PropertyManager();
export default propertyService;