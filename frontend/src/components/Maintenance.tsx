import React, { useState } from 'react';
import { MaintenanceRequest, Property, Tenant } from '../types';
import { 
  PlusCircle, 
  Clock, 
  Play, 
  CheckCircle, 
  MapPin, 
  User, 
  AlertCircle,
  ChevronRight,
  ChevronLeft,
  Wrench
} from 'lucide-react';

interface MaintenanceProps {
  requests: MaintenanceRequest[];
  properties: Property[];
  tenants: Tenant[];
  onAddRequest: (request: Omit<MaintenanceRequest, 'id'>) => void;
  onUpdateStatus: (id: string, status: 'Pending' | 'In Progress' | 'Resolved') => void;
  userRole: 'Landlord' | 'Tenant';
  tenantAssignedPropertyId?: string;
  tenantId?: string;
}

export const Maintenance: React.FC<MaintenanceProps> = ({
  requests,
  properties,
  tenants,
  onAddRequest,
  onUpdateStatus,
  userRole,
  tenantAssignedPropertyId,
  tenantId,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Ticket Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [propertyId, setPropertyId] = useState(tenantAssignedPropertyId || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!propertyId) {
      alert('Please select a property for this request.');
      return;
    }

    // Determine tenant ID logging this
    const loggingTenantId = userRole === 'Tenant' ? (tenantId || 'ten-1') : '';

    onAddRequest({
      propertyId,
      tenantId: loggingTenantId,
      title,
      description,
      priority,
      status: 'Pending',
      dateSubmitted: new Date().toISOString().split('T')[0],
    });

    setIsModalOpen(false);
    setTitle('');
    setDescription('');
    setPriority('Medium');
    if (userRole === 'Landlord') setPropertyId('');
  };

  // Group requests by status
  const pendingRequests = requests.filter(r => r.status === 'Pending');
  const progressRequests = requests.filter(r => r.status === 'In Progress');
  const resolvedRequests = requests.filter(r => r.status === 'Resolved');

  const getPriorityBadgeClass = (priority: string) => {
    switch (priority) {
      case 'High': return 'priority-high';
      case 'Medium': return 'priority-medium';
      case 'Low': return 'priority-low';
      default: return '';
    }
  };

  const getPropertyName = (pId: string) => {
    const p = properties.find(prop => prop.id === pId);
    return p ? p.name : 'Unknown Property';
  };

  const getTenantName = (tId: string) => {
    if (!tId) return 'Landlord Initiated';
    const t = tenants.find(ten => ten.id === tId);
    return t ? t.name : 'Resident';
  };

  return (
    <div className="animate-fade-in">
      
      {/* 1. Page Header Action */}
      <div className="actions-row">
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: '700' }}>Maintenance Work Orders</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Track utility repairs, structural upgrades, and resident service tickets.</p>
        </div>

        <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
          <PlusCircle size={18} />
          <span>New Work Order</span>
        </button>
      </div>

      {/* 2. Kanban Columns */}
      <div className="kanban-board">
        {/* Column 1: Pending */}
        <div className="kanban-column">
          <div className="kanban-column-header">
            <div className="kanban-column-title">
              <Clock size={16} style={{ color: 'var(--color-danger)' }} />
              <span>Pending Review</span>
            </div>
            <span className="kanban-card-count">{pendingRequests.length}</span>
          </div>

          <div className="kanban-cards-wrapper">
            {pendingRequests.map(req => (
              <div key={req.id} className="kanban-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className={`priority-tag ${getPriorityBadgeClass(req.priority)}`}>
                    {req.priority} Priority
                  </span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{req.dateSubmitted}</span>
                </div>

                <h4 className="kanban-card-title">{req.title}</h4>
                <p className="kanban-card-desc">{req.description}</p>

                <div style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '4px', borderTop: '1px dashed var(--border-color)', paddingTop: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <MapPin size={11} /> <span>{getPropertyName(req.propertyId)}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <User size={11} /> <span>{getTenantName(req.tenantId)}</span>
                  </div>
                </div>

                {userRole === 'Landlord' && (
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '4px' }}>
                    <button 
                      onClick={() => onUpdateStatus(req.id, 'In Progress')}
                      className="btn-primary" 
                      style={{ padding: '4px 10px', fontSize: '11px', borderRadius: 'var(--radius-xs)', width: 'auto', boxShadow: 'none' }}
                    >
                      <span>Start Repair</span>
                      <Play size={10} />
                    </button>
                  </div>
                )}
              </div>
            ))}
            {pendingRequests.length === 0 && (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px 0', fontSize: '13px' }}>
                No pending work orders.
              </div>
            )}
          </div>
        </div>

        {/* Column 2: In Progress */}
        <div className="kanban-column">
          <div className="kanban-column-header">
            <div className="kanban-column-title">
              <Play size={16} style={{ color: 'var(--color-warning)' }} />
              <span>In Progress</span>
            </div>
            <span className="kanban-card-count">{progressRequests.length}</span>
          </div>

          <div className="kanban-cards-wrapper">
            {progressRequests.map(req => (
              <div key={req.id} className="kanban-card" style={{ borderLeft: '3px solid var(--color-warning)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className={`priority-tag ${getPriorityBadgeClass(req.priority)}`}>
                    {req.priority} Priority
                  </span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{req.dateSubmitted}</span>
                </div>

                <h4 className="kanban-card-title">{req.title}</h4>
                <p className="kanban-card-desc">{req.description}</p>

                <div style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '4px', borderTop: '1px dashed var(--border-color)', paddingTop: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <MapPin size={11} /> <span>{getPropertyName(req.propertyId)}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <User size={11} /> <span>{getTenantName(req.tenantId)}</span>
                  </div>
                </div>

                {userRole === 'Landlord' && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                    <button 
                      onClick={() => onUpdateStatus(req.id, 'Pending')}
                      className="btn-secondary" 
                      style={{ padding: '4px 8px', fontSize: '11px', borderRadius: 'var(--radius-xs)' }}
                    >
                      <ChevronLeft size={10} />
                      <span>Put Back</span>
                    </button>
                    
                    <button 
                      onClick={() => onUpdateStatus(req.id, 'Resolved')}
                      className="btn-primary" 
                      style={{ padding: '4px 8px', fontSize: '11px', borderRadius: 'var(--radius-xs)', backgroundColor: 'var(--color-success)', boxShadow: 'none' }}
                    >
                      <span>Resolve</span>
                      <CheckCircle size={10} />
                    </button>
                  </div>
                )}
              </div>
            ))}
            {progressRequests.length === 0 && (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px 0', fontSize: '13px' }}>
                No active repairs in progress.
              </div>
            )}
          </div>
        </div>

        {/* Column 3: Resolved */}
        <div className="kanban-column">
          <div className="kanban-column-header">
            <div className="kanban-column-title">
              <CheckCircle size={16} style={{ color: 'var(--color-success)' }} />
              <span>Resolved</span>
            </div>
            <span className="kanban-card-count">{resolvedRequests.length}</span>
          </div>

          <div className="kanban-cards-wrapper">
            {resolvedRequests.map(req => (
              <div key={req.id} className="kanban-card" style={{ opacity: 0.75, borderLeft: '3px solid var(--color-success)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="priority-tag" style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', color: 'var(--text-muted)', border: '1px solid var(--border-color)' }}>
                    Resolved
                  </span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{req.dateSubmitted}</span>
                </div>

                <h4 className="kanban-card-title" style={{ textDecoration: 'line-through' }}>{req.title}</h4>
                <p className="kanban-card-desc">{req.description}</p>

                <div style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '4px', borderTop: '1px dashed var(--border-color)', paddingTop: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <MapPin size={11} /> <span>{getPropertyName(req.propertyId)}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <User size={11} /> <span>{getTenantName(req.tenantId)}</span>
                  </div>
                </div>

                {userRole === 'Landlord' && (
                  <div style={{ display: 'flex', justifyContent: 'flex-start', marginTop: '8px' }}>
                    <button 
                      onClick={() => onUpdateStatus(req.id, 'In Progress')}
                      className="btn-secondary" 
                      style={{ padding: '4px 8px', fontSize: '11px', borderRadius: 'var(--radius-xs)' }}
                    >
                      <ChevronLeft size={10} />
                      <span>Re-open</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
            {resolvedRequests.length === 0 && (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px 0', fontSize: '13px' }}>
                No completed work orders yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. Modal Form: File Support Request */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="glass-card modal-content">
            <div className="modal-header">
              <h2 style={{ fontSize: '20px', fontWeight: '700' }}>Submit Support Request</h2>
              <button className="modal-close-btn" onClick={() => setIsModalOpen(false)}>✕</button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Issue Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="form-input"
                  placeholder="e.g. Toilet clogs repeatedly / Leaky showerhead"
                />
              </div>

              <div className="form-group">
                <label>Linked Real-Estate Property Unit *</label>
                {userRole === 'Tenant' && tenantAssignedPropertyId ? (
                  <input
                    type="text"
                    disabled
                    value={getPropertyName(tenantAssignedPropertyId)}
                    className="form-input"
                    style={{ opacity: 0.7, cursor: 'not-allowed' }}
                  />
                ) : (
                  <select
                    required
                    value={propertyId}
                    onChange={(e) => setPropertyId(e.target.value)}
                    className="form-select"
                  >
                    <option value="">-- Choose property --</option>
                    {properties.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.address})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="form-group">
                <label>Urgency / Priority Level *</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as any)}
                  className="form-select"
                >
                  <option value="Low">Low (Non-urgent cosmetic or minor repairs)</option>
                  <option value="Medium">Medium (Standard repair, functional nuisance)</option>
                  <option value="High">High (Immediate service required, safety/hazard issue)</option>
                </select>
              </div>

              <div className="form-group">
                <label>Detailed Issue Description *</label>
                <textarea
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="form-textarea"
                  placeholder="Please describe the issue in detail, including physical location and any troubleshooting steps already completed..."
                />
              </div>

              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Submit Work Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
