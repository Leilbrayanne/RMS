import React, { useState } from 'react';
import { Tenant, Property } from '../types';
import { 
  PlusCircle, 
  Search, 
  Mail, 
  Phone, 
  FileText, 
  Calendar,
  XCircle,
  Building,
  DollarSign
} from 'lucide-react';

interface TenantsProps {
  tenants: Tenant[];
  properties: Property[];
  onAddTenant: (tenant: Omit<Tenant, 'id'>) => void;
  onEndLease: (id: string, propertyId: string) => void;
}

export const Tenants: React.FC<TenantsProps> = ({
  tenants,
  properties,
  onAddTenant,
  onEndLease,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  
  // Add State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [propertyId, setPropertyId] = useState('');
  const [rentStatus, setRentStatus] = useState<'Paid' | 'Unpaid' | 'Overdue'>('Paid');
  const [leaseStart, setLeaseStart] = useState(new Date().toISOString().split('T')[0]);
  const [leaseEnd, setLeaseEnd] = useState(() => {
    const nextYear = new Date();
    nextYear.setFullYear(nextYear.getFullYear() + 1);
    return nextYear.toISOString().split('T')[0];
  });

  // Calculate Lease Percentage Completed
  const calculateLeaseProgress = (start: string, end: string) => {
    const startDate = new Date(start).getTime();
    const endDate = new Date(end).getTime();
    const today = new Date().getTime();

    if (today <= startDate) return 0;
    if (today >= endDate) return 100;

    const total = endDate - startDate;
    const current = today - startDate;
    return Math.round((current / total) * 100);
  };

  const vacantProperties = properties.filter(p => p.status === 'Vacant');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!propertyId) {
      alert('Please select a vacant property for the lease.');
      return;
    }

    const linkedProperty = properties.find(p => p.id === propertyId);
    const rentAmount = linkedProperty ? linkedProperty.price : 2000;

    onAddTenant({
      name,
      email,
      phone,
      propertyId,
      rentStatus,
      leaseStart,
      leaseEnd,
      rentAmount,
    });

    setIsModalOpen(false);
    // Reset Form
    setName('');
    setEmail('');
    setPhone('');
    setPropertyId('');
    setRentStatus('Paid');
  };

  // Filter Tenants
  const filteredTenants = tenants.filter(t => {
    const property = properties.find(p => p.id === t.propertyId);
    const propertyName = property ? property.name : '';
    
    const matchesSearch = t.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          t.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          propertyName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'All' || t.rentStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="animate-fade-in">
      
      {/* 1. Filter Row */}
      <div className="actions-row">
        <div style={{ display: 'flex', gap: '16px', flexGrow: 1, flexWrap: 'wrap' }}>
          <div className="search-wrapper" style={{ width: '320px' }}>
            <Search className="search-icon" />
            <input
              type="text"
              placeholder="Search tenants, emails, properties..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="filter-select"
          >
            <option value="All">All Rent Statuses</option>
            <option value="Paid">Paid</option>
            <option value="Unpaid">Unpaid</option>
            <option value="Overdue">Overdue</option>
          </select>
        </div>

        <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
          <PlusCircle size={18} />
          <span>New Lease Agreement</span>
        </button>
      </div>

      {/* 2. Tenants Table */}
      {filteredTenants.length === 0 ? (
        <div className="glass-card" style={{ padding: '80px', textAlign: 'center', color: 'var(--text-muted)' }}>
          <FileText size={48} style={{ margin: '0 auto 16px', opacity: 0.3 }} />
          <h3>No lease agreements found</h3>
          <p style={{ fontSize: '14px', marginTop: '6px' }}>Try relaxing search filters or sign a new lease agreement.</p>
        </div>
      ) : (
        <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Resident</th>
                  <th>Assigned Property</th>
                  <th>Lease Term</th>
                  <th>Rent Rate</th>
                  <th>Payment Status</th>
                  <th>Lease Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTenants.map((tenant) => {
                  const property = properties.find(p => p.id === tenant.propertyId);
                  const progress = calculateLeaseProgress(tenant.leaseStart, tenant.leaseEnd);

                  return (
                    <tr key={tenant.id}>
                      {/* Name & Contact */}
                      <td>
                        <div style={{ fontWeight: '600', fontSize: '15px' }}>{tenant.name}</div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginTop: '4px', fontSize: '12px', color: 'var(--text-muted)' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Mail size={12} /> {tenant.email}
                          </span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Phone size={12} /> {tenant.phone}
                          </span>
                        </div>
                      </td>

                      {/* Property */}
                      <td>
                        {property ? (
                          <div>
                            <div style={{ fontWeight: '500' }}>{property.name}</div>
                            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>{property.address}</div>
                          </div>
                        ) : (
                          <span style={{ color: 'var(--color-danger)', fontSize: '13px' }}>Unassigned Asset</span>
                        )}
                      </td>

                      {/* Lease Period */}
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
                          <Calendar size={13} style={{ color: 'var(--color-primary)' }} />
                          <span>{tenant.leaseStart}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', marginTop: '4px', color: 'var(--text-muted)' }}>
                          <span style={{ width: '13px', display: 'inline-block' }}></span>
                          <span>to {tenant.leaseEnd}</span>
                        </div>
                      </td>

                      {/* Rent */}
                      <td>
                        <div style={{ fontWeight: '700', color: 'var(--color-primary)', fontFamily: 'var(--font-heading)' }}>
                          ${tenant.rentAmount.toLocaleString()}<span>/mo</span>
                        </div>
                      </td>

                      {/* Status Badge */}
                      <td>
                        <span className={`status-badge status-${tenant.rentStatus.toLowerCase()}`}>
                          {tenant.rentStatus}
                        </span>
                      </td>

                      {/* Progress Bar */}
                      <td style={{ minWidth: '150px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>
                          <span>Completed</span>
                          <span>{progress}%</span>
                        </div>
                        <div className="progress-bar-container">
                          <div className="progress-bar-fill" style={{ width: `${progress}%` }}></div>
                        </div>
                      </td>

                      {/* End Lease Action */}
                      <td>
                        <button
                          onClick={() => {
                            if (confirm(`Are you sure you want to terminate the lease for ${tenant.name}? The unit will become vacant.`)) {
                              onEndLease(tenant.id, tenant.propertyId);
                            }
                          }}
                          className="header-icon-btn"
                          title="Terminate lease agreement"
                          style={{ borderColor: 'rgba(239, 68, 68, 0.2)', color: 'var(--color-danger)' }}
                        >
                          <XCircle size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. Modal Form: New Lease */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="glass-card modal-content">
            <div className="modal-header">
              <h2 style={{ fontSize: '20px', fontWeight: '700' }}>New Resident Lease</h2>
              <button className="modal-close-btn" onClick={() => setIsModalOpen(false)}>✕</button>
            </div>

            {vacantProperties.length === 0 ? (
              <div style={{ padding: '20px 0', textAlign: 'center' }}>
                <Building size={40} style={{ color: 'var(--color-warning)', opacity: 0.7, marginBottom: '12px' }} />
                <h3>No Vacant Properties Available</h3>
                <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: '4px' }}>
                  You must mark a property as "Vacant" or add a new property before onboarding a tenant.
                </p>
                <div className="form-actions" style={{ justifyContent: 'center' }}>
                  <button type="button" className="btn-primary" onClick={() => setIsModalOpen(false)}>
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Resident Full Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="form-input"
                    placeholder="e.g. Alexandra Vance"
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div className="form-group">
                    <label>Email Address *</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="form-input"
                      placeholder="alexandra@nexus.io"
                    />
                  </div>

                  <div className="form-group">
                    <label>Phone Number *</label>
                    <input
                      type="text"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="form-input"
                      placeholder="+1 (555) 123-4567"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Assign Vacant Unit *</label>
                  <select
                    required
                    value={propertyId}
                    onChange={(e) => setPropertyId(e.target.value)}
                    className="form-select"
                  >
                    <option value="">-- Choose a Vacant Property --</option>
                    {vacantProperties.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name} - ${p.price.toLocaleString()}/mo ({p.address})
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div className="form-group">
                    <label>Lease Start Date *</label>
                    <input
                      type="date"
                      required
                      value={leaseStart}
                      onChange={(e) => setLeaseStart(e.target.value)}
                      className="form-input"
                    />
                  </div>

                  <div className="form-group">
                    <label>Lease End Date *</label>
                    <input
                      type="date"
                      required
                      value={leaseEnd}
                      onChange={(e) => setLeaseEnd(e.target.value)}
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Initial Rent Payment Status *</label>
                  <select
                    value={rentStatus}
                    onChange={(e) => setRentStatus(e.target.value as any)}
                    className="form-select"
                  >
                    <option value="Paid">Paid</option>
                    <option value="Unpaid">Unpaid</option>
                    <option value="Overdue">Overdue</option>
                  </select>
                </div>

                <div className="form-actions">
                  <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary">
                    Sign Agreement
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
