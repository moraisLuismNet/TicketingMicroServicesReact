import { apiClient } from '../../services/api';
import type { User, UserRole } from '../models';

class UserService {
  private readonly apiUrl = '/users';

  async getUsers(role?: UserRole): Promise<User[]> {
    const params = new URLSearchParams();
    if (role !== undefined) {
      params.append('role', role.toString());
    }

    const response = await apiClient.get<User[]>(`${this.apiUrl}?${params}`);
    return response.data;
  }

  async getUserById(id: number): Promise<User> {
    const response = await apiClient.get<User>(`${this.apiUrl}/${id}`);
    return response.data;
  }

  async updateUser(id: number, data: Partial<User>): Promise<User> {
    const response = await apiClient.put<User>(`${this.apiUrl}/${id}`, data);
    return response.data;
  }

  async deleteUser(id: number): Promise<void> {
    await apiClient.delete(`${this.apiUrl}/${id}`);
  }
}

export const userService = new UserService();