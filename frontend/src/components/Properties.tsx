import React, { useState } from 'react';
import { Property } from '../types';
import { 
  PlusCircle, 
  Search, 
  MapPin, 
  BedDouble, 
  Bath, 
  Square, 
  Calendar,
  Edit2, 
  Trash2,
  Home,
  Building2
} from 'lucide-react';

interface PropertiesProps {
  properties: Property[];
  onAddProperty: (property: Omit<Property, 'id'>) => void;
  onEditProperty: (property: Property) => void;
  onDeleteProperty: (id: string) => void;
  userRole: 'Landlord' | 'Tenant';
  tenantAssignedPropertyId?: string;
}

export const Properties: React.FC<PropertiesProps> = ({
  properties,
  onAddProperty,
  onEditProperty,
  onDeleteProperty,
  userRole,
  tenantAssignedPropertyId,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Edit/Add State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [price, setPrice] = useState(2000);
  const [type, setType] = useState<'Apartment' | 'House' | 'Condo' | 'Commercial'>('Apartment');
  const [bedrooms, setBedrooms] = useState(2);
  const [bathrooms, setBathrooms] = useState(2);
  const [image, setImage] = useState('');
  const [status, setStatus] = useState<'Occupied' | 'Vacant' | 'Maintenance'>('Vacant');
  const [description, setDescription] = useState('');
  const [size, setSize] = useState(1200);
  const [yearBuilt, setYearBuilt] = useState(2020);

  const openAddModal = () => {
    setEditingProperty(null);
    setName('');
    setAddress('');
    setPrice(2000);
    setType('Apartment');
    setBedrooms(2);
    setBathrooms(2);
    setImage('');
    setStatus('Vacant');
    setDescription('');
    setSize(1200);
    setYearBuilt(2020);
    setIsModalOpen(true);
  };

  const openEditModal = (property: Property) => {
    setEditingProperty(property);
    setName(property.name);
    setAddress(property.address);
    setPrice(property.price);
    setType(property.type);
    setBedrooms(property.bedrooms);
    setBathrooms(property.bathrooms);
    setImage(property.image);
    setStatus(property.status);
    setDescription(property.description);
    setSize(property.size);
    setYearBuilt(property.yearBuilt);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalImage = image.trim() || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?q=80&w=600&auto=format&fit=crop';
    
    if (editingProperty) {
      onEditProperty({
        id: editingProperty.id,
        name,
        address,
        price,
        type,
        bedrooms,
        bathrooms,
        image: finalImage,
        status,
        description,
        size,
        yearBuilt,
      });
    } else {
      onAddProperty({
        name,
        address,
        price,
        type,
        bedrooms,
        bathrooms,
        image: finalImage,
        status,
        description,
        size,
        yearBuilt,
      });
    }
    setIsModalOpen(false);
  };

  // Filter Properties
  const filteredProperties = properties.filter((prop) => {
    const matchesSearch = prop.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          prop.address.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'All' || prop.type === typeFilter;
    const matchesStatus = statusFilter === 'All' || prop.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  const tenantHome = properties.find(p => p.id === tenantAssignedPropertyId);

  return (
    <div className="animate-fade-in">
      
      {/* 1. Tenant Spotlight Banner */}
      {userRole === 'Tenant' && tenantHome && (
        <div className="glass-card" style={{ 
          marginBottom: '32px', 
          borderLeft: '4px solid var(--color-primary)', 
          background: 'linear-gradient(90deg, var(--color-primary-glow), transparent)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '24px',
          flexWrap: 'wrap'
        }}>
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
            <div className="stat-icon-wrapper" style={{ backgroundColor: 'var(--color-primary)', color: 'var(--text-inverse)' }}>
              <Home size={22} />
            </div>
            <div>
              <span style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted)' }}>My Resident Home</span>
              <h2 style={{ fontSize: '22px', fontWeight: '700', margin: '4px 0' }}>{tenantHome.name}</h2>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{tenantHome.address}</p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '32px' }}>
            <div>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Monthly Rent</span>
              <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--color-primary)', fontFamily: 'var(--font-heading)' }}>
                ${tenantHome.price.toLocaleString()}
              </h3>
            </div>
            <div>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Unit Details</span>
              <p style={{ fontSize: '14px', fontWeight: '600' }}>
                {tenantHome.bedrooms} Bed / {tenantHome.bathrooms} Bath ({tenantHome.size} sqft)
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 2. Controls & Actions */}
      <div className="actions-row">
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', flexGrow: 1 }}>
          <div className="search-wrapper" style={{ width: '320px' }}>
            <Search className="search-icon" />
            <input
              type="text"
              placeholder="Search properties or addresses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="filter-select"
          >
            <option value="All">All Types</option>
            <option value="Apartment">Apartments</option>
            <option value="House">Houses</option>
            <option value="Condo">Condos</option>
            <option value="Commercial">Commercial</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="filter-select"
          >
            <option value="All">All Statuses</option>
            <option value="Occupied">Occupied</option>
            <option value="Vacant">Vacant</option>
            <option value="Maintenance">Maintenance</option>
          </select>
        </div>

        {userRole === 'Landlord' && (
          <button className="btn-primary" onClick={openAddModal}>
            <PlusCircle size={18} />
            <span>Add Property</span>
          </button>
        )}
      </div>

      {/* 3. Properties Grid */}
      {filteredProperties.length === 0 ? (
        <div className="glass-card" style={{ padding: '80px', textAlign: 'center', color: 'var(--text-muted)' }}>
          <Building2 size={48} style={{ margin: '0 auto 16px', opacity: 0.3 }} />
          <h3>No properties match your filter selection</h3>
          <p style={{ fontSize: '14px', marginTop: '6px' }}>Try relaxing search criteria or add new properties.</p>
        </div>
      ) : (
        <div className="properties-grid">
          {filteredProperties.map((prop) => (
            <div key={prop.id} className="glass-card property-card">
              <div className="property-image-wrapper">
                <img src={prop.image} alt={prop.name} className="property-img" />
                <span className={`property-badge badge-${prop.status.toLowerCase()}`}>
                  {prop.status}
                </span>
              </div>

              <div className="property-details">
                <div className="property-title">
                  <h3>{prop.name}</h3>
                  <p><MapPin size={13} /> {prop.address}</p>
                </div>

                <div className="property-specs">
                  {prop.bedrooms > 0 && (
                    <div className="spec-item">
                      <BedDouble size={14} />
                      <span>{prop.bedrooms} Bed</span>
                    </div>
                  )}
                  <div className="spec-item">
                    <Bath size={14} />
                    <span>{prop.bathrooms} Bath</span>
                  </div>
                  <div className="spec-item">
                    <Square size={14} />
                    <span>{prop.size} sqft</span>
                  </div>
                  <div className="spec-item">
                    <Calendar size={14} />
                    <span>{prop.yearBuilt}</span>
                  </div>
                </div>

                <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: '1.5', minHeight: '60px' }}>
                  {prop.description}
                </p>

                <div className="property-price-row">
                  <div className="property-price">
                    ${prop.price.toLocaleString()}<span>/mo</span>
                  </div>

                  {userRole === 'Landlord' && (
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button 
                        className="header-icon-btn" 
                        onClick={() => openEditModal(prop)}
                        title="Edit property details"
                        style={{ width: '36px', height: '36px' }}
                      >
                        <Edit2 size={14} />
                      </button>
                      <button 
                        className="header-icon-btn" 
                        onClick={() => {
                          if (confirm(`Are you sure you want to delete ${prop.name}?`)) {
                            onDeleteProperty(prop.id);
                          }
                        }}
                        title="Remove property"
                        style={{ width: '36px', height: '36px', borderColor: 'rgba(239, 68, 68, 0.2)', color: 'var(--color-danger)' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 4. Overlay Modal Form (Add/Edit) */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="glass-card modal-content">
            <div className="modal-header">
              <h2 style={{ fontSize: '20px', fontWeight: '700' }}>
                {editingProperty ? `Edit ${editingProperty.name}` : 'Add New Property'}
              </h2>
              <button className="modal-close-btn" onClick={() => setIsModalOpen(false)}>✕</button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Property Name *</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  required 
                  className="form-input"
                  placeholder="e.g. Skyline Luxury Loft"
                />
              </div>

              <div className="form-group">
                <label>Street Address *</label>
                <input 
                  type="text" 
                  value={address} 
                  onChange={(e) => setAddress(e.target.value)} 
                  required 
                  className="form-input"
                  placeholder="e.g. 104 Pine Street, City Center"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label>Property Type *</label>
                  <select 
                    value={type} 
                    onChange={(e) => setType(e.target.value as any)} 
                    className="form-select"
                  >
                    <option value="Apartment">Apartment</option>
                    <option value="House">House</option>
                    <option value="Condo">Condo</option>
                    <option value="Commercial">Commercial</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Monthly Rent Price (USD) *</label>
                  <input 
                    type="number" 
                    value={price} 
                    onChange={(e) => setPrice(Number(e.target.value))} 
                    required 
                    min={1}
                    className="form-input"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label>Bedrooms *</label>
                  <input 
                    type="number" 
                    value={bedrooms} 
                    onChange={(e) => setBedrooms(Number(e.target.value))} 
                    required 
                    min={0}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label>Bathrooms *</label>
                  <input 
                    type="number" 
                    value={bathrooms} 
                    onChange={(e) => setBathrooms(Number(e.target.value))} 
                    required 
                    min={0}
                    step={0.5}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label>Size (sqft) *</label>
                  <input 
                    type="number" 
                    value={size} 
                    onChange={(e) => setSize(Number(e.target.value))} 
                    required 
                    min={1}
                    className="form-input"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label>Year Constructed *</label>
                  <input 
                    type="number" 
                    value={yearBuilt} 
                    onChange={(e) => setYearBuilt(Number(e.target.value))} 
                    required 
                    min={1800}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label>Asset Status *</label>
                  <select 
                    value={status} 
                    onChange={(e) => setStatus(e.target.value as any)} 
                    className="form-select"
                  >
                    <option value="Vacant">Vacant</option>
                    <option value="Occupied">Occupied</option>
                    <option value="Maintenance">Under Maintenance</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Image URL</label>
                <input 
                  type="text" 
                  value={image} 
                  onChange={(e) => setImage(e.target.value)} 
                  className="form-input"
                  placeholder="https://unsplash.com/..."
                />
              </div>

              <div className="form-group">
                <label>Property Description *</label>
                <textarea 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)} 
                  required 
                  className="form-textarea"
                  placeholder="Summarize the core selling points and interior highlights of this unit..."
                />
              </div>

              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingProperty ? 'Save Changes' : 'Create Listing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
