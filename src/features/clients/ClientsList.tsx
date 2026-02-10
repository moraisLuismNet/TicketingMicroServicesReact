import { useState, useEffect } from 'react';
import { userService } from '../../core/services';
import type { User } from '../../core/models';
import { UserRole } from '../../core/models';

export const ClientsList: React.FC = () => {
  const [clients, setClients] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    setIsLoading(true);
    setError('');

    try {
      const clientsData = await userService.getUsers(UserRole.Customer);
      setClients(clientsData);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load clients');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="clients-list">
      <div className="clients-header">
        <h1 className="page-title">Users Management</h1>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <div className="clients-table-container card">
        <table className="clients-table">
          <thead>
            <tr>
              <th>FULL NAME</th>
              <th>EMAIL</th>
              <th>STATUS</th>
            </tr>
          </thead>
          <tbody>
            {clients.map((client) => (
              <tr key={client.id}>
                <td>{client.fullName}</td>
                <td>{client.email}</td>
                <td>
                  <span className={`badge ${client.isActive ? 'badge-status-resolved' : 'badge-status-closed'}`}>
                    {client.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {clients.length === 0 && (
          <div className="no-clients">
            No clients found.
          </div>
        )}
      </div>
    </div>
  );
};