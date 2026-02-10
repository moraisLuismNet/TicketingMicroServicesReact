import { apiClient } from '../../services/api';
import type { AuditLog } from '../models';

interface PaginatedResponse<T> {
  data: T[];
  total: number;
}

class AuditLogService {
  private readonly apiUrl = '/audit-logs';

  async getAll(page: number = 1, pageSize: number = 10): Promise<PaginatedResponse<AuditLog>> {
    const params = new URLSearchParams({
      page: page.toString(),
      pageSize: pageSize.toString()
    });
    const response = await apiClient.get<PaginatedResponse<AuditLog>>(`${this.apiUrl}?${params}`);
    return response.data;
  }

  async getByEntity(entityName: string, recordId: number): Promise<AuditLog[]> {
    const response = await apiClient.get<AuditLog[]>(`${this.apiUrl}/entity/${entityName}/${recordId}`);
    return response.data;
  }
}

export const auditLogService = new AuditLogService();