import { apiClient } from '../../services/api';
import type { AuthResponse, LoginRequest, RegisterRequest, User } from '../models';
import { UserRole } from '../models';

class AuthService {
  private readonly TOKEN_KEY = 'auth_token';
  private readonly USER_KEY = 'current_user';

  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await apiClient.post<any>('/auth/login', credentials);
    const data = response.data;
    const normalized: AuthResponse = {
      token: data.token || data.Token,
      user: data.user || data.User
    };
    const derivedUser = this.setSession(normalized);
    // Return the derived user so AuthContext gets the full object (including decoded token data)
    return { ...normalized, user: derivedUser || normalized.user }; 
  }

  async register(data: RegisterRequest): Promise<AuthResponse> {
    const response = await apiClient.post<any>('/auth/register', data);
    const dataResponse = response.data;
    const normalized: AuthResponse = {
      token: dataResponse.token || dataResponse.Token,
      user: dataResponse.user || dataResponse.User
    };
    const derivedUser = this.setSession(normalized);
    return { ...normalized, user: derivedUser || normalized.user };
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    window.location.href = '/auth/login';
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expiry = payload.exp * 1000;
      return Date.now() < expiry;
    } catch {
      return false;
    }
  }

  getCurrentUser(): User | null {
    const userJson = localStorage.getItem(this.USER_KEY);
    if (userJson) {
      try {
        return JSON.parse(userJson);
      } catch {
        return null;
      }
    }
    return null;
  }

  isAdmin(): boolean {
    const user = this.getCurrentUser();
    return user?.role === UserRole.Admin;
  }

  isAgent(): boolean {
    const user = this.getCurrentUser();
    return user?.role === UserRole.Agent || user?.role === UserRole.Admin;
  }

  private setSession(authResult: AuthResponse): User | null {
    const rawUser = authResult.user || (authResult as any).User;
    const token = authResult.token || (authResult as any).Token;

    let user = this.normalizeUser(rawUser);

    if (!user && token) {
      user = this.getUserFromToken(token);
    }
    
    if (token) {
      localStorage.setItem(this.TOKEN_KEY, token);
    }
    
    if (user) {
      localStorage.setItem(this.USER_KEY, JSON.stringify(user));
    } else {
      console.error('Could not derive user from response or token');
    }

    return user;
  }

  private getUserFromToken(token: string): User | null {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));

      const roleClaim = payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || payload.role || payload.Role;
      let role = UserRole.Customer;

      if (typeof roleClaim === 'string') {
        const roleLower = roleClaim.toLowerCase();
        if (roleLower === 'admin') role = UserRole.Admin;
        else if (roleLower === 'agent') role = UserRole.Agent;
      } else if (typeof roleClaim === 'number') {
        role = roleClaim;
      }

      return {
        id: parseInt(payload.id || payload.sub || '0', 10),
        username: payload.unique_name || payload.sub || payload.email || '',
        email: payload.email || payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'] || '',
        fullName: payload.given_name || payload.unique_name || payload.email || 'User',
        role: role,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
    } catch (e) {
      console.error('Error decoding token:', e);
      return null;
    }
  }

  private normalizeUser(data: any): User | null {
    if (!data) return null;
    
    let role = data.role !== undefined ? data.role : data.Role;
    
    // Handle string roles from backend if necessary
    if (typeof role === 'string') {
      const roleLower = role.toLowerCase();
      if (roleLower === 'admin') role = UserRole.Admin;
      else if (roleLower === 'agent') role = UserRole.Agent;
      else role = UserRole.Customer;
    }

    return {
      id: data.id || data.Id,
      username: data.username || data.Username,
      email: data.email || data.Email,
      fullName: data.fullName || data.FullName,
      role: role,
      isActive: data.isActive !== undefined ? data.isActive : data.IsActive,
      createdAt: data.createdAt || data.CreatedAt,
      updatedAt: data.updatedAt || data.UpdatedAt
    } as User;
  }
}

export const authService = new AuthService();