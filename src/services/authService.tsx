import api from './api';
import type { Usuario, UsuarioCreate, Token, User, LoginResponse } from '../models/models';
interface ApiErrorResponse {
  detail?: string;
  message?: string;
}
const authService = {
  isAuthenticated(): boolean {
    const token = localStorage.getItem('authToken');
    return !!token;
  },
  getUser(): User | null {
    const userData = localStorage.getItem('userData');
    if (userData) {
      try {
        return JSON.parse(userData);
      } catch {
        return null;
      }
    }
    return null;
  },
  async register(userData: UsuarioCreate): Promise<Usuario> {
    const response = await api.post<Usuario>('/auth/register', userData);
    if (response.status !== 201) {
      let errorMessage = 'Erro ao registrar usuário';
      if (response.data && typeof response.data === 'object') {
        const errorData = response.data as ApiErrorResponse;
        if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (errorData.message) {
          errorMessage = errorData.message;
        }
      }
      throw new Error(errorMessage);
    }
    return response.data;
  },
  async login(username: string, password: string): Promise<LoginResponse> {
    const formData = new FormData();
    formData.append('username', username);
    formData.append('password', password);
    let response;
    try {
      response = await api.postFormData<Token>('/auth/login', formData);
      if (response.status !== 200) {
        switch (response.status) {
          case 401:
            throw new Error('Credenciais inválidas');
          case 404:
            throw new Error('Serviço de autenticação não encontrado');
          case 500:
            throw new Error('Erro interno do servidor');
          default:
            throw new Error(`Erro na autenticação (${response.status})`);
        }
      }
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Erro de conexão. Verifique sua internet e tente novamente.');
    }
    const token = response.data.access_token;
    localStorage.setItem('authToken', token);
    try {
      const userResponse = await api.get<Usuario>('/auth/me');
      const apiUser = userResponse.data;
      const user: User = {
        id: apiUser.id.toString(),
        username: apiUser.username,
        email: apiUser.email,
        name: apiUser.username,
      };
      localStorage.setItem('userData', JSON.stringify(user));
      return { user, token };
    } catch {
      localStorage.removeItem('authToken');
      throw new Error('Erro ao obter informações do usuário');
    }
  },
  async getCurrentUser(): Promise<Usuario> {
    const response = await api.get<Usuario>('/auth/me');
    if (response.status !== 200) {
      throw new Error('Erro ao obter usuário atual');
    }
    return response.data;
  },
  logout(): void {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
  },
  async legacyLogin(username: string, password: string): Promise<LoginResponse> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (username === 'admin' && password === 'admin') {
          const user: User = {
            id: '1',
            username: 'admin',
            email: 'admin@example.com',
            name: 'Administrador',
          };
          const token = 'mock-jwt-token';
          localStorage.setItem('authToken', token);
          localStorage.setItem('userData', JSON.stringify(user));
          resolve({ user, token });
        } else {
          reject(new Error('Credenciais inválidas'));
        }
      }, 1000);
    });
  },
};
export default authService;
