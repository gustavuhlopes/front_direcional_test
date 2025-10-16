interface ApiResponse<T> {
  data: T;
  status: number;
  statusText: string;
}
class ApiService {
  private baseURL: string;
  constructor() {
    this.baseURL = import.meta.env.VITE_API_URL || 'http:'
  }
  private handleUnauthorized(): void {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    const currentPath = window.location.pathname;
    if (currentPath !== '/login' && currentPath !== '/register') {
      window.location.replace('/login');
    }
  }
  private async handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
    if (response.status === 401) {
      this.handleUnauthorized();
      throw new Error('Sessão expirada. Redirecionando para login...');
    }
    let data;
    try {
      data = response.status === 204 ? null : await response.json();
    } catch {
      data = null;
    }
    if (!response.ok && response.status !== 401) {
      const errorMessage = data?.message || data?.detail || response.statusText || 'Erro na requisição';
      throw new Error(`Erro ${response.status}: ${errorMessage}`);
    }
    return {
      data,
      status: response.status,
      statusText: response.statusText
    };
  }
  private getAuthHeaders(): Record<string, string> {
    const token = localStorage.getItem('authToken');
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'ngrok-skip-browser-warning': 'true'
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }
  async get<T = unknown>(endpoint: string, params?: Record<string, string | number | boolean>): Promise<ApiResponse<T>> {
    const url = new URL(`${this.baseURL}${endpoint}`);
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key] !== undefined && params[key] !== null) {
          url.searchParams.append(key, params[key].toString());
        }
      });
    }
    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse<T>(response);
  }
  async post<T = unknown>(endpoint: string, data?: unknown): Promise<ApiResponse<T>> {
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: data ? JSON.stringify(data) : undefined,
    });
    return this.handleResponse<T>(response);
  }
  async postFormData<T = unknown>(endpoint: string, formData: FormData): Promise<ApiResponse<T>> {
    const token = localStorage.getItem('authToken');
    const headers: Record<string, string> = {
      'ngrok-skip-browser-warning': 'true'
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'POST',
      headers,
      body: formData,
    });
    return this.handleResponse<T>(response);
  }
  async put<T = unknown>(endpoint: string, data?: unknown): Promise<ApiResponse<T>> {
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: data ? JSON.stringify(data) : undefined,
    });
    return this.handleResponse<T>(response);
  }
  async delete<T = unknown>(endpoint: string): Promise<ApiResponse<T>> {
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse<T>(response);
  }
}
const api = new ApiService();
export default api;
