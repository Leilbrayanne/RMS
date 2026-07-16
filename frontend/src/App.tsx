import React, { useState, useEffect } from 'react';
import './App.css';
import { Property, Tenant, MaintenanceRequest, Transaction } from './types';
import {
  INITIAL_PROPERTIES,
  INITIAL_TENANTS,
  INITIAL_MAINTENANCE_REQUESTS,
  INITIAL_TRANSACTIONS
} from './mockData';
import { useAuth } from './auth/AuthContext';
import { useLanguage } from './i18n/LanguageContext';

// Component Imports
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { Properties } from './components/Properties';
import { Tenants } from './components/Tenants';
import { Maintenance } from './components/Maintenance';
import { Finance } from './components/Finance';

// Icon imports for Header
import { Bell, ShieldAlert, Calendar } from 'lucide-react';

function App() {
  const { user, logout } = useAuth();
  const { t } = useLanguage();

  // Derive userRole from authenticated user
  const userRole: 'Landlord' | 'Tenant' = user?.role === 'tenant' ? 'Tenant' : 'Landlord';

  // 1. Core States with LocalStorage Syncing
  const [properties, setProperties] = useState<Property[]>(() => {
    const saved = localStorage.getItem('rems_properties');
    return saved ? JSON.parse(saved) : INITIAL_PROPERTIES;
  });

  const [tenants, setTenants] = useState<Tenant[]>(() => {
    const saved = localStorage.getItem('rems_tenants');
    return saved ? JSON.parse(saved) : INITIAL_TENANTS;
  });

  const [maintenanceRequests, setMaintenanceRequests] = useState<MaintenanceRequest[]>(() => {
    const saved = localStorage.getItem('rems_maintenance');
    return saved ? JSON.parse(saved) : INITIAL_MAINTENANCE_REQUESTS;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('rems_transactions');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [activeTab, setActiveTab] = useState('dashboard');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // Load data from backend API with fallback to localStorage
  useEffect(() => {
    const loadData = async () => {
      try {
        const [propsRes, tenantsRes, maintenanceRes, financeRes] = await Promise.all([
          fetch('/api/properties').then(r => r.ok ? r.json() : Promise.reject()),
          fetch('/api/tenants').then(r => r.ok ? r.json() : Promise.reject()),
          fetch('/api/maintenance').then(r => r.ok ? r.json() : Promise.reject()),
          fetch('/api/finance').then(r => r.ok ? r.json() : Promise.reject())
        ]);
        
        setProperties(propsRes);
        setTenants(tenantsRes);
        setMaintenanceRequests(maintenanceRes);
        setTransactions(financeRes);
      } catch (err) {
        console.warn('Backend API offline or failed, falling back to local state:', err);
      }
    };
    loadData();
  }, []);

  // Sync localStorage
  useEffect(() => { localStorage.setItem('rems_properties', JSON.stringify(properties)); }, [properties]);
  useEffect(() => { localStorage.setItem('rems_tenants', JSON.stringify(tenants)); }, [tenants]);
  useEffect(() => { localStorage.setItem('rems_maintenance', JSON.stringify(maintenanceRequests)); }, [maintenanceRequests]);
  useEffect(() => { localStorage.setItem('rems_transactions', JSON.stringify(transactions)); }, [transactions]);

  // Sync theme
  useEffect(() => {
    if (theme === 'light') {
      document.body.classList.add('light-theme');
    } else {
      document.body.classList.remove('light-theme');
    }
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  // Tenant context (if tenant role, use their assigned property)
  const simulatedTenantId = user?.id === 'user-2' ? 'ten-1' : undefined;
  const simulatedPropertyId = simulatedTenantId ? 'prop-1' : undefined;

  // FCFA formatter
  const formatFCFA = (n: number) =>
    new Intl.NumberFormat('fr-CM').format(Math.abs(n)) + ' FCFA';

  // 2. DATA MUTATION HANDLERS

  const handleAddProperty = async (newProp: Omit<Property, 'id'>) => {
    try {
      const res = await fetch('/api/properties', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProp)
      });
      if (res.ok) {
        const property = await res.json();
        setProperties(prev => [property, ...prev]);
        const logTx: Omit<Transaction, 'id'> = {
          propertyId: property.id,
          propertyName: property.name,
          tenantName: 'Registre Propriété',
          amount: -150000,
          type: 'Expense',
          date: new Date().toISOString().split('T')[0],
          status: 'Completed'
        };
        await handleAddTransaction(logTx);
      }
    } catch (err) {
      console.error('Failed to add property to backend:', err);
    }
  };

  const handleEditProperty = async (updatedProp: Property) => {
    try {
      const res = await fetch(`/api/properties/${updatedProp.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedProp)
      });
      if (res.ok) {
        const property = await res.json();
        setProperties(prev => prev.map(p => p.id === property.id ? property : p));
      }
    } catch (err) {
      console.error('Failed to edit property on backend:', err);
    }
  };

  const handleDeleteProperty = async (id: string) => {
    try {
      const res = await fetch(`/api/properties/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setProperties(prev => prev.filter(p => p.id !== id));
        setTenants(prev => prev.filter(t => t.propertyId !== id));
      }
    } catch (err) {
      console.error('Failed to delete property on backend:', err);
    }
  };

  const handleSignLease = async (newTenant: Omit<Tenant, 'id'>) => {
    try {
      const res = await fetch('/api/tenants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTenant)
      });
      if (res.ok) {
        const tenant = await res.json();
        setTenants(prev => [tenant, ...prev]);
        setProperties(prev => prev.map(p => p.id === tenant.propertyId ? { ...p, status: 'Occupied' } : p));
        const logTx: Omit<Transaction, 'id'> = {
          propertyId: tenant.propertyId,
          propertyName: properties.find(p => p.id === tenant.propertyId)?.name || 'Propriété',
          tenantName: tenant.name,
          amount: tenant.rentAmount,
          type: 'Rent',
          date: tenant.leaseStart,
          status: tenant.rentStatus === 'Paid' ? 'Completed' : tenant.rentStatus === 'Overdue' ? 'Failed' : 'Pending'
        };
        await handleAddTransaction(logTx);
      }
    } catch (err) {
      console.error('Failed to sign lease on backend:', err);
    }
  };

  const handleEndLease = async (id: string, propertyId: string) => {
    try {
      const res = await fetch(`/api/tenants/${id}/terminate`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setTenants(prev => prev.filter(t => t.id !== id));
        setProperties(prev => prev.map(p => p.id === propertyId ? { ...p, status: 'Vacant' } : p));
      }
    } catch (err) {
      console.error('Failed to terminate lease on backend:', err);
    }
  };

  const handleAddMaintenanceRequest = async (newReq: Omit<MaintenanceRequest, 'id'>) => {
    try {
      const res = await fetch('/api/maintenance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newReq)
      });
      if (res.ok) {
        const request = await res.json();
        setMaintenanceRequests(prev => [request, ...prev]);
        if (request.priority === 'High') {
          const prop = properties.find(p => p.id === request.propertyId);
          if (prop) {
            await handleEditProperty({ ...prop, status: 'Maintenance' });
          }
        }
      }
    } catch (err) {
      console.error('Failed to add maintenance request on backend:', err);
    }
  };

  const handleUpdateMaintenanceStatus = async (id: string, status: 'Pending' | 'In Progress' | 'Resolved') => {
    try {
      const res = await fetch(`/api/maintenance/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        const updatedReq = await res.json();
        setMaintenanceRequests(prev => prev.map(r => r.id === id ? updatedReq : r));
        if (status === 'Resolved') {
          const targetReq = maintenanceRequests.find(r => r.id === id);
          if (targetReq) {
            const prop = properties.find(p => p.id === targetReq.propertyId);
            const cost = targetReq.priority === 'High' ? -175000 : targetReq.priority === 'Medium' ? -85000 : -35000;
            const logTx: Omit<Transaction, 'id'> = {
              propertyId: targetReq.propertyId,
              propertyName: prop ? prop.name : 'Service Maintenance',
              tenantName: 'Technicien',
              amount: cost,
              type: 'Maintenance',
              date: new Date().toISOString().split('T')[0],
              status: 'Completed'
            };
            await handleAddTransaction(logTx);
            if (prop && prop.status === 'Maintenance') {
              const hasResident = tenants.some(t => t.propertyId === prop.id);
              await handleEditProperty({ ...prop, status: hasResident ? 'Occupied' : 'Vacant' });
            }
          }
        }
      }
    } catch (err) {
      console.error('Failed to update maintenance status on backend:', err);
    }
  };

  const handleAddTransaction = async (newTx: Omit<Transaction, 'id'>) => {
    try {
      const res = await fetch('/api/finance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTx)
      });
      if (res.ok) {
        const tx = await res.json();
        setTransactions(prev => [tx, ...prev]);
        if (tx.type === 'Rent') {
          setTenants(prev => prev.map(t => {
            if (t.name === tx.tenantName && t.propertyId === tx.propertyId) {
              return {
                ...t,
                rentStatus: tx.status === 'Completed' ? 'Paid' : tx.status === 'Failed' ? 'Overdue' : 'Unpaid'
              };
            }
            return t;
          }));
        }
      }
    } catch (err) {
      console.error('Failed to add transaction on backend:', err);
    }
  };

  const getHeaderTitle = () => {
    switch (activeTab) {
      case 'dashboard': return t('dashboard.title');
      case 'properties': return t('properties.title');
      case 'tenants': return t('tenants.title');
      case 'maintenance': return t('maintenance.title');
      case 'finance': return t('finance.title');
      default: return 'REMS';
    }
  };

  return (
    <div className="app-container">
      {/* 1. Navigation Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        theme={theme}
        toggleTheme={toggleTheme}
        userRole={userRole}
        setUserRole={() => {}}
        onLogout={logout}
        userName={user?.name || 'Administrator'}
      />

      {/* 2. Main content viewport */}
      <div className="main-viewport">
        <header className="app-header">
          <div className="header-title-section">
            <h1>{getHeaderTitle()}</h1>
            <p>{t('dashboard.welcomeBack')}, {user?.name} • {userRole === 'Tenant' ? t('roles.tenant') : t('roles.landlord')}</p>
          </div>

          <div className="header-controls">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', padding: '6px 12px', borderRadius: 'var(--radius-xs)', backgroundColor: 'var(--bg-input)', border: '1px solid var(--border-color)' }}>
              <ShieldAlert size={14} style={{ color: 'var(--color-primary)' }} />
              <span style={{ fontWeight: '600' }}>{t('dashboard.activeEnv')}</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-muted)' }}>
              <Calendar size={15} />
              <span>{new Date().toLocaleDateString('fr-CM', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
            </div>

            <button className="header-icon-btn">
              <Bell size={18} />
              <div className="notification-badge"></div>
            </button>
          </div>
        </header>

        <main className="content-area">
          {activeTab === 'dashboard' && (
            <Dashboard
              properties={properties}
              tenants={tenants}
              maintenanceRequests={maintenanceRequests}
              transactions={transactions}
              setActiveTab={setActiveTab}
              openAddPropertyModal={() => setActiveTab('properties')}
              openAddMaintenanceModal={() => setActiveTab('maintenance')}
              openAddTransactionModal={() => setActiveTab('finance')}
              userRole={userRole}
            />
          )}

          {activeTab === 'properties' && (
            <Properties
              properties={properties}
              onAddProperty={handleAddProperty}
              onEditProperty={handleEditProperty}
              onDeleteProperty={handleDeleteProperty}
              userRole={userRole}
              tenantAssignedPropertyId={userRole === 'Tenant' ? simulatedPropertyId : undefined}
            />
          )}

          {activeTab === 'tenants' && userRole === 'Landlord' && (
            <Tenants
              tenants={tenants}
              properties={properties}
              onAddTenant={handleSignLease}
              onEndLease={handleEndLease}
            />
          )}

          {activeTab === 'maintenance' && (
            <Maintenance
              requests={maintenanceRequests}
              properties={properties}
              tenants={tenants}
              onAddRequest={handleAddMaintenanceRequest}
              onUpdateStatus={handleUpdateMaintenanceStatus}
              userRole={userRole}
              tenantAssignedPropertyId={userRole === 'Tenant' ? simulatedPropertyId : undefined}
              tenantId={userRole === 'Tenant' ? simulatedTenantId : undefined}
            />
          )}

          {activeTab === 'finance' && userRole === 'Landlord' && (
            <Finance
              transactions={transactions}
              properties={properties}
              onAddTransaction={handleAddTransaction}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
