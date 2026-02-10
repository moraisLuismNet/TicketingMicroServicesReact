import { apiClient } from '../../services/api';
import type { 
  Ticket, 
  CreateTicketDTO, 
  UpdateTicketDTO, 
  UpdateTicketStatusDTO, 
  TicketAttachment 
} from '../models';

interface TicketFilters {
  status?: string;
  priority?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

interface PaginatedResponse<T> {
  data: T[];
  total: number;
}

class TicketService {
  private readonly apiUrl = '/tickets';

  async getTickets(filters?: TicketFilters): Promise<PaginatedResponse<Ticket>> {
    const params = new URLSearchParams();
    
    if (filters) {
      if (filters.status) params.append('status', filters.status);
      if (filters.priority) params.append('priority', filters.priority);
      if (filters.search) params.append('search', filters.search);
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.pageSize) params.append('pageSize', filters.pageSize.toString());
    }

    const response = await apiClient.get<PaginatedResponse<Ticket>>(`${this.apiUrl}?${params}`);
    return response.data;
  }

  async getMyTickets(filters?: TicketFilters): Promise<PaginatedResponse<Ticket>> {
    const params = new URLSearchParams();
    
    if (filters) {
      if (filters.status) params.append('status', filters.status);
      if (filters.priority) params.append('priority', filters.priority);
      if (filters.search) params.append('search', filters.search);
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.pageSize) params.append('pageSize', filters.pageSize.toString());
    }

    const response = await apiClient.get<PaginatedResponse<Ticket>>(`${this.apiUrl}/my?${params}`);
    return response.data;
  }

  async getTicketById(id: number): Promise<Ticket> {
    const response = await apiClient.get<Ticket>(`${this.apiUrl}/${id}`);
    return response.data;
  }

  async createTicket(data: CreateTicketDTO): Promise<Ticket> {
    const response = await apiClient.post<Ticket>(this.apiUrl, data);
    return response.data;
  }

  async updateTicket(id: number, data: UpdateTicketDTO): Promise<Ticket> {
    const response = await apiClient.put<Ticket>(`${this.apiUrl}/${id}`, data);
    return response.data;
  }

  async updateTicketStatus(id: number, data: UpdateTicketStatusDTO): Promise<Ticket> {
    const response = await apiClient.patch<Ticket>(`${this.apiUrl}/${id}/status`, data);
    return response.data;
  }

  async deleteTicket(id: number): Promise<void> {
    await apiClient.delete(`${this.apiUrl}/${id}`);
  }

  async assignTicket(id: number, agentId: number): Promise<Ticket> {
    const response = await apiClient.post<Ticket>(`${this.apiUrl}/${id}/assign`, { agentId });
    return response.data;
  }

  async uploadAttachment(ticketId: number, file: File): Promise<TicketAttachment> {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await apiClient.upload<TicketAttachment>(
      `${this.apiUrl}/${ticketId}/attachments`, 
      formData
    );
    return response.data;
  }

  async downloadAttachment(ticketId: number, attachmentId: number): Promise<Blob> {
    const response = await apiClient.get<Blob>(
      `${this.apiUrl}/${ticketId}/attachments/${attachmentId}`,
      { responseType: 'blob' }
    );
    return response.data;
  }
}

export const ticketService = new TicketService();