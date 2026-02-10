import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { ticketService } from '../../core/services';
import type { Ticket } from '../../core/models';
import { TicketStatus, TicketPriority } from '../../core/models';
import { Pagination } from '../../shared/components';
import { TicketCreate } from './TicketCreate';
import { TicketDetail } from './TicketDetail';

export const TicketsList: React.FC = () => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedTicketId, setSelectedTicketId] = useState<number | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const { user, isAdmin, isAgent } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [totalCount, setTotalCount] = useState(0);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedPriority, setSelectedPriority] = useState('');

  const ticketStatuses = [
    { value: TicketStatus.Open, label: 'Open' },
    { value: TicketStatus.InProgress, label: 'In Progress' },
    { value: TicketStatus.Resolved, label: 'Resolved' },
    { value: TicketStatus.Closed, label: 'Closed' },
    { value: TicketStatus.Canceled, label: 'Canceled' }
  ];

  const ticketPriorities = [
    { value: TicketPriority.Low, label: 'Low' },
    { value: TicketPriority.Medium, label: 'Medium' },
    { value: TicketPriority.High, label: 'High' },
    { value: TicketPriority.Critical, label: 'Critical' }
  ];

  const loadTickets = async () => {
    setIsLoading(true);
    setError('');

    try {
      const filters: any = {
        page: currentPage,
        pageSize
      };

      if (selectedStatus) filters.status = selectedStatus;
      if (selectedPriority) filters.priority = selectedPriority;
      if (searchTerm) filters.search = searchTerm;

      const response = isAdmin || isAgent 
        ? await ticketService.getTickets(filters)
        : await ticketService.getMyTickets(filters);
        
      setTickets(response.data);
      setTotalCount(response.total);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load tickets');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, [currentPage, selectedStatus, selectedPriority, searchTerm]);

  const getStatusBadgeClass = (status: TicketStatus): string => {
    switch (status) {
      case TicketStatus.Open: return 'badge-status-open';
      case TicketStatus.InProgress: return 'badge-status-in-progress';
      case TicketStatus.Resolved: return 'badge-status-resolved';
      case TicketStatus.Closed: return 'badge-status-closed';
      case TicketStatus.Canceled: return 'badge-status-closed';
      default: return 'badge-status-open';
    }
  };

  const getPriorityBadgeClass = (priority: TicketPriority): string => {
    switch (priority) {
      case TicketPriority.Low: return 'badge-priority-low';
      case TicketPriority.Medium: return 'badge-priority-medium';
      case TicketPriority.High: return 'badge-priority-high';
      case TicketPriority.Critical: return 'badge-priority-critical';
      default: return 'badge-priority-medium';
    }
  };

  const getStatusLabel = (status: TicketStatus): string => {
    const statusObj = ticketStatuses.find(s => s.value === status);
    return statusObj?.label || status.toString();
  };

  const getPriorityLabel = (priority: TicketPriority): string => {
    const priorityObj = ticketPriorities.find(p => p.value === priority);
    return priorityObj?.label || priority.toString();
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedStatus('');
    setSelectedPriority('');
    setCurrentPage(1);
  };

  const handleAssign = async (ticketId: number) => {
    if (!user) return;
    setIsLoading(true);
    try {
      await ticketService.assignTicket(ticketId, user.id);
      await loadTickets();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to assign ticket');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="tickets-list">
      <div className="tickets-header">
        <h1 className="page-title">Tickets Management</h1>
        {!isAdmin && !isAgent && (
          <button onClick={() => setShowCreateModal(true)} className="btn btn-primary">
            Create Ticket
          </button>
        )}
      </div>

      {showCreateModal && (
        <TicketCreate 
          onClose={() => setShowCreateModal(false)} 
          onCreated={loadTickets} 
        />
      )}

      {selectedTicketId && (
        <TicketDetail
          ticketId={selectedTicketId}
          onClose={() => setSelectedTicketId(null)}
          onUpdate={loadTickets}
        />
      )}

      {/* Filters */}
      <div className="tickets-filters card">
        <form onSubmit={handleSearch} className="filters-form">
          <div className="filters-row">
            <div className="form-group">
              <input
                type="text"
                placeholder="Search tickets..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-input"
              />
            </div>

            <div className="form-group">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="form-select"
              >
                <option value="">All Status</option>
                {ticketStatuses.map(status => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <select
                value={selectedPriority}
                onChange={(e) => setSelectedPriority(e.target.value)}
                className="form-select"
              >
                <option value="">All Priority</option>
                {ticketPriorities.map(priority => (
                  <option key={priority.value} value={priority.value}>
                    {priority.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="filters-actions">
              <button type="submit" className="btn btn-secondary">
                Search
              </button>
              <button type="button" onClick={clearFilters} className="btn btn-secondary">
                Clear
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Error Message */}
      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="loading-container">
          <div className="spinner"></div>
        </div>
      )}

      {/* Tickets Table */}
      {!isLoading && !error && (
        <div className="tickets-table-container card">
          <table className="tickets-table">
            <thead>
              <tr>
                <th>DATE</th>
                {(isAdmin || isAgent) && <th>USER</th>}
                <th>TITLE</th>
                <th>STATUS</th>
                <th>PRIORITY</th>
                {isAgent && !isAdmin && <th></th>}
                <th></th>
              </tr>
            </thead>
            <tbody>
              {tickets?.map((ticket) => (
                <tr key={ticket.id}>
                  <td>{new Date(ticket.createdAt).toLocaleDateString()}</td>
                  {(isAdmin || isAgent) && <td>{ticket.creatorName}</td>}
                  <td>
                    {ticket.title}
                  </td>
                  <td>
                    <span className={`badge ${getStatusBadgeClass(ticket.status)}`}>
                      {getStatusLabel(ticket.status)}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${getPriorityBadgeClass(ticket.priority)}`}>
                      {getPriorityLabel(ticket.priority)}
                    </span>
                  </td>
                  {isAgent && !isAdmin && (
                    <td>
                      {!ticket.assignedAgentId && (
                        <button 
                          onClick={() => handleAssign(ticket.id)} 
                          className="btn btn-sm btn-primary"
                        >
                          Assigned
                        </button>
                      )}
                    </td>
                  )}
                  <td>
                    <button 
                      onClick={() => setSelectedTicketId(ticket.id)} 
                      className="btn btn-sm btn-secondary"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {tickets?.length === 0 && (
            <div className="no-tickets">
              No tickets found matching your criteria.
            </div>
          )}
        </div>
      )}

      {/* Pagination */}
      {totalCount > 0 && (
        <Pagination
          totalItems={totalCount}
          pageSize={pageSize}
          currentPage={currentPage}
          onPageChange={setCurrentPage}
        />
      )}
    </div>
  );
};