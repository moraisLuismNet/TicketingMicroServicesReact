import { useState, useRef } from 'react';
import { ticketService } from '../../core/services';
import { TicketPriority } from '../../core/models';

interface TicketCreateProps {
  onClose: () => void;
  onCreated: () => void;
}

export const TicketCreate: React.FC<TicketCreateProps> = ({ onClose, onCreated }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: TicketPriority.Medium
  });
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const ticketPriorities = [
    { value: TicketPriority.Low, label: 'Low' },
    { value: TicketPriority.Medium, label: 'Medium' },
    { value: TicketPriority.High, label: 'High' },
    { value: TicketPriority.Critical, label: 'Critical' }
  ];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: name === 'priority' ? parseInt(value) : value 
    }));
  };

  const onFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setSelectedFiles(prev => [...prev, ...filesArray]);
    }
    // Reset input so same file can be selected again
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const isFormValid = formData.title.trim().length >= 3 && formData.description.trim().length >= 10;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isFormValid) return;

    setIsLoading(true);
    setError('');

    try {
      const newTicket = await ticketService.createTicket(formData);
      
      // Upload attachments if any
      if (selectedFiles.length > 0) {
        await Promise.all(
          selectedFiles.map(file => ticketService.uploadAttachment(newTicket.id, file))
        );
      }
      
      onCreated();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create ticket');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="ticket-create-panel">
      <div className="panel-overlay" onClick={onClose}></div>
      
      <div className="panel-content">
        <div className="panel-header">
          <h2>Create New Ticket</h2>
          <button className="btn-close-modal" onClick={onClose} title="Close">
            ✕
          </button>
        </div>

        <div className="panel-body">
          <form onSubmit={handleSubmit} className="ticket-form">
            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            <div className="form-section">
              <label className="form-label">Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className="form-input"
                placeholder="What is the issue?"
                required
              />
            </div>

            <div className="form-section">
              <label className="form-label">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="form-textarea"
                rows={5}
                placeholder="Provide more details about your request..."
                required
              />
            </div>

            <div className="form-section">
              <label className="form-label">Priority</label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className="form-select"
              >
                {ticketPriorities.map(p => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </select>
            </div>

            <div className="form-section">
              <label className="form-label">Attachments</label>
              <div className="file-upload-container">
                <input
                  type="file"
                  multiple
                  onChange={onFileSelected}
                  className="file-input"
                  id="fileInput"
                  ref={fileInputRef}
                />
                <label htmlFor="fileInput" className="file-upload-label">
                  <span className="upload-icon">📎</span>
                  <span>Choose files...</span>
                </label>
              </div>

              {selectedFiles.length > 0 && (
                <div className="selected-files-list">
                  {selectedFiles.map((file, index) => (
                    <div className="file-item" key={index}>
                      <span className="file-name">{file.name}</span>
                      <button type="button" className="btn-remove-file" onClick={() => removeFile(index)} title="Remove file">
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClose}
                disabled={isLoading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isLoading || !isFormValid}
              >
                {isLoading ? 'Creating...' : 'Create Ticket'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};