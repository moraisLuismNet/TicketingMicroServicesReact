const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://localhost:7079/api';

interface RequestConfig extends RequestInit {
  params?: URLSearchParams | Record<string, string>;
  responseType?: 'json' | 'blob' | 'text';
}

interface ApiResponse<T = any> {
  data: T;
  status: number;
  statusText: string;
  headers: Headers;
}

class ApiClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = API_BASE_URL;
  }

  private async request<T = any>(
    url: string,
    config: RequestConfig = {}
  ): Promise<ApiResponse<T>> {
    const { params, responseType = 'json', ...init } = config;

    // Build URL with params
    let fullUrl = url.startsWith('http') ? url : `${this.baseUrl}${url}`;
    if (params) {
      const searchParams = params instanceof URLSearchParams 
        ? params 
        : new URLSearchParams(params);
      const separator = fullUrl.includes('?') ? '&' : '?';
      fullUrl = `${fullUrl}${separator}${searchParams.toString()}`;
    }

    // Default headers
    const headers = new Headers(init.headers);
    if (!headers.has('Content-Type') && !(init.body instanceof FormData)) {
      headers.set('Content-Type', 'application/json');
    }

    // Auth interceptor (Request)
    const token = localStorage.getItem('auth_token');
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    const response = await fetch(fullUrl, {
      ...init,
      headers,
    });

    // Response interceptor (401 Handling)
    if (response.status === 401) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('current_user');
      window.location.href = '/auth/login';
      throw new Error('Unauthorized');
    }

    if (!response.ok) {
      // Mimic axios error structure if needed
      const error: any = new Error(response.statusText);
      error.response = {
        status: response.status,
        data: await response.json().catch(() => null),
      };
      throw error;
    }

    // Handle different response types
    let data: any;
    if (responseType === 'blob') {
      data = await response.blob();
    } else if (responseType === 'text') {
      data = await response.text();
    } else {
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        data = await response.text();
      }
    }

    return {
      data,
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
    };
  }

  public get<T = any>(url: string, config?: RequestConfig) {
    return this.request<T>(url, { ...config, method: 'GET' });
  }

  public post<T = any>(url: string, data?: any, config?: RequestConfig) {
    return this.request<T>(url, {
      ...config,
      method: 'POST',
      body: data instanceof FormData ? data : JSON.stringify(data),
    });
  }

  public put<T = any>(url: string, data?: any, config?: RequestConfig) {
    return this.request<T>(url, {
      ...config,
      method: 'PUT',
      body: data instanceof FormData ? data : JSON.stringify(data),
    });
  }

  public delete<T = any>(url: string, config?: RequestConfig) {
    return this.request<T>(url, { ...config, method: 'DELETE' });
  }

  public patch<T = any>(url: string, data?: any, config?: RequestConfig) {
    return this.request<T>(url, {
      ...config,
      method: 'PATCH',
      body: data instanceof FormData ? data : JSON.stringify(data),
    });
  }

  public upload<T = any>(url: string, formData: FormData, config?: RequestConfig) {
    return this.request<T>(url, {
      ...config,
      method: 'POST',
      body: formData,
    });
  }
}

export const apiClient = new ApiClient();