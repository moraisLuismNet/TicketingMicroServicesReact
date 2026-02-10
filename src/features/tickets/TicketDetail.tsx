import { useState, useEffect } from 'react';
import { ticketService } from '../../core/services';
import type { Ticket, UpdateTicketDTO } from '../../core/models';
import { TicketStatus, TicketPriority } from '../../core/models';
import { useAuth } from '../../contexts/AuthContext';

interface TicketDetailProps {
  ticketId: number;
  onClose: () => void;
  onUpdate?: () => void;
}

export const TicketDetail: React.FC<TicketDetailProps> = ({ ticketId, onClose, onUpdate }) => {
  const { user, isAgent, isAdmin } = useAuth();
  
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState<UpdateTicketDTO>({});
  const [isDirty, setIsDirty] = useState(false);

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

  useEffect(() => {
    if (ticketId) {
      loadTicket(ticketId);
    }
  }, [ticketId]);

  const loadTicket = async (id: number) => {
    setIsLoading(true);
    setError('');

    try {
      const ticketData = await ticketService.getTicketById(id);
      setTicket(ticketData);
      const initialForm = {
        title: ticketData.title,
        description: ticketData.description,
        status: ticketData.status,
        priority: ticketData.priority,
        assignedAgentId: ticketData.assignedAgentId
      };
      setForm(initialForm);
      setIsDirty(false);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load ticket');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: keyof UpdateTicketDTO, value: any) => {
    setForm(prev => {
      const newForm = { ...prev, [field]: value };
      // Simple dirty check
      if (ticket) {
        const hasChanged = 
          newForm.title !== ticket.title ||
          newForm.description !== ticket.description ||
          newForm.status !== ticket.status ||
          newForm.priority !== ticket.priority;
        setIsDirty(hasChanged);
      }
      return newForm;
    });
  };

  const handleSave = async () => {
    if (!ticket) return;

    setIsSaving(true);
    setError('');

    try {
      const updatedTicket = await ticketService.updateTicket(ticket.id, form);
      setTicket(updatedTicket);
      setIsDirty(false);
      if (onUpdate) onUpdate();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update ticket');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    if (ticket) {
      setForm({
        title: ticket.title,
        description: ticket.description,
        status: ticket.status,
        priority: ticket.priority,
        assignedAgentId: ticket.assignedAgentId
      });
      setIsDirty(false);
    }
    onClose();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!ticket || !e.target.files?.length) return;

    const file = e.target.files[0];
    setIsUploading(true);

    try {
      const attachment = await ticketService.uploadAttachment(ticket.id, file);
      setTicket(prev => prev ? {
        ...prev,
        attachments: [...(prev.attachments || []), attachment]
      } : null);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to upload attachment');
    } finally {
      setIsUploading(false);
    }
  };

  const isImage = (fileName: string) => {
    return /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(fileName);
  };

  const isVideo = (fileName: string) => {
    return /\.(mp4|webm|ogv|mov|avi|mkv)$/i.test(fileName);
  };

  const getFileIcon = (fileName: string) => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'pdf': return '📕';
      case 'doc': case 'docx': case 'txt': return '📄';
      case 'xls': case 'xlsx': case 'csv': return '📊';
      case 'zip': case 'rar': case '7z': return '📦';
      default: return '📎';
    }
  };

  const canChangeStatus = isAdmin || (isAgent && ticket?.assignedAgentId === user?.id);
  const canAddAttachment = !isAgent && !isAdmin;

  return (
    <div className="ticket-detail-panel-wrapper">
      <div className="panel-overlay" onClick={isDirty ? undefined : onClose}></div>
      <div className="panel-content side-panel">
        <div className="panel-header">
          <button onClick={onClose} className="btn-back">
            ← Go back
          </button>
        </div>

        <div className="panel-body">
          {isLoading && !ticket ? (
            <div className="loading-container">
              <div className="spinner"></div>
            </div>
          ) : error && !ticket ? (
            <div className="error-message">{error}</div>
          ) : ticket ? (
            <>
              {error && <div className="error-message toast">{error}</div>}
              <div className="ticket-header">
                <h2>{ticket.title}</h2>
                <div className="ticket-meta">
                  {ticket.creatorEmail && (
                    <span className="meta-item" title="Customer Email">
                      📧 {ticket.creatorEmail}
                    </span>
                  )}
                  {ticket.assignedAgentEmail && (
                    <span className="meta-item" title="Assigned Agent">
                      👤 {ticket.assignedAgentEmail}
                    </span>
                  )}
                  <span className="meta-item">
                    📅 {new Date(ticket.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
              </div>

              <div className="ticket-form">
                <div className="form-section">
                  <label className="form-label">Current Status:</label>
                  <select
                    value={form.status ?? ''}
                    onChange={(e) => handleInputChange('status', parseInt(e.target.value))}
                    disabled={!canChangeStatus}
                    className="form-select"
                  >
                    {ticketStatuses.map(status => (
                      <option key={status.value} value={status.value}>{status.label}</option>
                    ))}
                  </select>
                </div>

                <div className="form-section">
                  <label className="form-label">Title:</label>
                  <input
                    type="text"
                    value={form.title || ''}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    className="form-input"
                  />
                </div>

                <div className="form-section">
                  <label className="form-label">Description:</label>
                  <textarea
                    value={form.description || ''}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    className="form-textarea"
                    rows={4}
                  />
                </div>

                <div className="form-section">
                  <label className="form-label">Priority:</label>
                  <select
                    value={form.priority ?? ''}
                    onChange={(e) => handleInputChange('priority', parseInt(e.target.value))}
                    className="form-select"
                  >
                    {ticketPriorities.map(priority => (
                      <option key={priority.value} value={priority.value}>{priority.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="attachments-section">
                <h3>Attachments</h3>
                <div className="attachments-list">
                  {ticket.attachments && ticket.attachments.length > 0 ? (
                    ticket.attachments.map(att => (
                      <div key={att.id} className={`attachment-item ${isImage(att.fileName) || isVideo(att.fileName) ? 'preview-mode' : ''}`}>
                        {isImage(att.fileName) ? (
                          <>
                            <div className="image-preview">
                              <img src={att.filePath} alt={att.fileName} />
                            </div>
                            <div className="attachment-meta">
                              <span className="attachment-name">{att.fileName}</span>
                              <span className="attachment-size">({(att.size / 1024).toFixed(1)} KB)</span>
                            </div>
                          </>
                        ) : isVideo(att.fileName) ? (
                          <>
                            <div className="video-preview">
                              <video src={att.filePath} controls preload="metadata" />
                            </div>
                            <div className="attachment-meta">
                              <span className="attachment-name">{att.fileName} (Video)</span>
                              <span className="attachment-size">({(att.size / 1024).toFixed(1)} KB)</span>
                            </div>
                          </>
                        ) : (
                          <>
                            <span className="attachment-icon">{getFileIcon(att.fileName)}</span>
                            <a href={att.filePath} target="_blank" rel="noopener noreferrer" className="attachment-name">
                              {att.fileName}
                            </a>
                            <span className="attachment-size">({(att.size / 1024).toFixed(1)} KB)</span>
                          </>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="no-attachments">No attachments yet.</p>
                  )}
                </div>

                {canAddAttachment && (
                  <div className="upload-section">
                    <input
                      type="file"
                      id="side-panel-file-upload"
                      onChange={handleFileUpload}
                      style={{ display: 'none' }}
                    />
                    <button
                      type="button"
                      className="btn-upload"
                      onClick={() => document.getElementById('side-panel-file-upload')?.click()}
                      disabled={isUploading}
                    >
                      {isUploading ? 'Uploading...' : '+ Add Attachment'}
                    </button>
                  </div>
                )}
              </div>

              {isDirty && (
                <div className="footer-actions">
                  <button onClick={handleCancel} disabled={isSaving} className="btn btn-secondary">
                    Cancel Changes
                  </button>
                  <button onClick={handleSave} disabled={isSaving} className="btn btn-primary">
                    {isSaving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              )}
            </>
          ) : (
             <div className="not-found">Ticket not found</div>
          )}
        </div>
      </div>
    </div>
  );
};