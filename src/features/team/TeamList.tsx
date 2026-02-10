import { useState, useEffect } from 'react';
import { userService } from '../../core/services';
import type { User } from '../../core/models';
import { UserRole } from '../../core/models';

export const TeamList: React.FC = () => {
  const [team, setTeam] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadTeam();
  }, []);

  const loadTeam = async () => {
    setIsLoading(true);
    setError('');

    try {
      const agents = await userService.getUsers(UserRole.Agent);
      setTeam(agents);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load team members');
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
    <div className="team-list">
      <div className="team-header">
        <h1 className="page-title">Agents Management</h1>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <div className="team-table-container card">
        <table className="team-table">
          <thead>
            <tr>
              <th>FULL NAME</th>
              <th>EMAIL</th>
              <th>STATUS</th>
            </tr>
          </thead>
          <tbody>
            {team.map((member) => (
              <tr key={member.id}>
                <td>{member.fullName}</td>
                <td>{member.email}</td>
                <td>
                  <span className={`badge ${member.isActive ? 'badge-status-resolved' : 'badge-status-closed'}`}>
                    {member.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {team.length === 0 && (
          <div className="no-team">
            No team members found.
          </div>
        )}
      </div>
    </div>
  );
};