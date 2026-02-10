import { useState, useEffect } from 'react';
import { auditLogService } from '../../core/services';
import type { AuditLog } from '../../core/models';
import { Pagination } from '../../shared/components';

export const AuditLogsList: React.FC = () => {
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(4);
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    loadAuditLogs();
  }, [currentPage]);

  const loadAuditLogs = async () => {
    setIsLoading(true);
    setError('');

    try {
      const response = await auditLogService.getAll(currentPage, pageSize);
      setAuditLogs(response.data);
      setTotalCount(response.total);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load audit logs');
    } finally {
      setIsLoading(false);
    }
  };

  const getActionBadgeClass = (action: string): string => {
    const actionLower = action.toLowerCase();
    if (actionLower.includes('create')) return 'badge-status-resolved';
    if (actionLower.includes('update')) return 'badge-status-in-progress';
    if (actionLower.includes('delete')) return 'badge-status-closed';
    return 'badge-status-open';
  };

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="audit-logs-list">
      <div className="audit-logs-header">
        <h1 className="page-title">Audit Logs</h1>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <div className="audit-logs-table-container card">
        <table className="audit-logs-table">
          <thead>
            <tr>
              <th>Date & Time</th>
              <th>Entity</th>
              <th>Record ID</th>
              <th>Action</th>
              <th>Changes</th>
            </tr>
          </thead>
          <tbody>
            {auditLogs.map((log: AuditLog) => (
              <tr key={log.id}>
                <td>{new Date(log.createdAt).toLocaleString()}</td>
                <td>{log.entityName}</td>
                <td>#{log.recordId}</td>
                <td>
                  <span className={`badge ${getActionBadgeClass(log.action)}`}>
                    {log.action}
                  </span>
                </td>
                <td>
                  <div className="audit-changes">
                    {log.oldValues && (
                      <div className="change-item">
                        <strong>Old:</strong> {log.oldValues}
                      </div>
                    )}
                    {log.newValues && (
                      <div className="change-item">
                        <strong>New:</strong> {log.newValues}
                      </div>
                    )}
                    {!log.oldValues && !log.newValues && (
                      <span className="no-changes">No detailed changes</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {auditLogs.length === 0 && (
          <div className="no-logs">
            No audit logs found.
          </div>
        )}
      </div>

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