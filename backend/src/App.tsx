import React, { useState, useEffect } from 'react';
import './App.css';
import { Property, Tenant, MaintenanceRequest, Transaction } from './types';
import { 
  INITIAL_PROPERTIES, 
  INITIAL_TENANTS, 
  INITIAL_MAINTENANCE_REQUESTS, 
  INITIAL_TRANSACTIONS 
} from './mockData';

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
  const [userRole, setUserRole] = useState<'Landlord' | 'Tenant'>('Landlord');

  // Trigger localStorage writes on state change
  useEffect(() => {
    localStorage.setItem('rems_properties', JSON.stringify(properties));
  }, [properties]);

  useEffect(() => {
    localStorage.setItem('rems_tenants', JSON.stringify(tenants));
  }, [tenants]);

  useEffect(() => {
    localStorage.setItem('rems_maintenance', JSON.stringify(maintenanceRequests));
  }, [maintenanceRequests]);

  useEffect(() => {
    localStorage.setItem('rems_transactions', JSON.stringify(transactions));
  }, [transactions]);

  // Sync theme to document body
  useEffect(() => {
    if (theme === 'light') {
      document.body.classList.add('light-theme');
    } else {
      document.body.classList.remove('light-theme');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  // Mock Tenant context (Alexandra Vance is tenant 'ten-1' in 'prop-1')
  const simulatedTenantId = 'ten-1';
  const simulatedPropertyId = 'prop-1';

  // 2. DATA MUTATION HANDLERS
  
  // -- Property CRUD handlers
  const handleAddProperty = (newProp: Omit<Property, 'id'>) => {
    const property: Property = {
      ...newProp,
      id: `prop-${Date.now()}`,
    };
    setProperties(prev => [property, ...prev]);

    // Log administrative action in transactions
    const logTx: Transaction = {
      id: `tx-${Math.random().toString(36).substr(2, 9)}`,
      propertyId: property.id,
      propertyName: property.name,
      tenantName: 'Property Registry',
      amount: -1500, // setup/administrative expense
      type: 'Expense',
      date: new Date().toISOString().split('T')[0],
      status: 'Completed'
    };
    setTransactions(prev => [logTx, ...prev]);
  };

  const handleEditProperty = (updatedProp: Property) => {
    setProperties(prev => prev.map(p => p.id === updatedProp.id ? updatedProp : p));
  };

  const handleDeleteProperty = (id: string) => {
    setProperties(prev => prev.filter(p => p.id !== id));
    // Free up any tenant living there
    setTenants(prev => prev.filter(t => t.propertyId !== id));
  };

  // -- Tenant / Lease handlers
  const handleSignLease = (newTenant: Omit<Tenant, 'id'>) => {
    const tenantId = `ten-${Date.now()}`;
    const tenant: Tenant = {
      ...newTenant,
      id: tenantId,
    };
    setTenants(prev => [tenant, ...prev]);

    // Update Property status to Occupied
    setProperties(prev => prev.map(p => p.id === tenant.propertyId ? { ...p, status: 'Occupied' } : p));

    // Log the transaction
    const logTx: Transaction = {
      id: `tx-${Math.random().toString(36).substr(2, 9)}`,
      propertyId: tenant.propertyId,
      propertyName: properties.find(p => p.id === tenant.propertyId)?.name || 'General Holding Unit',
      tenantName: tenant.name,
      amount: tenant.rentAmount,
      type: 'Rent',
      date: tenant.leaseStart,
      status: tenant.rentStatus === 'Paid' ? 'Completed' : tenant.rentStatus === 'Overdue' ? 'Failed' : 'Pending'
    };
    setTransactions(prev => [logTx, ...prev]);
  };

  const handleEndLease = (id: string, propertyId: string) => {
    setTenants(prev => prev.filter(t => t.id !== id));
    // Set property back to vacant
    setProperties(prev => prev.map(p => p.id === propertyId ? { ...p, status: 'Vacant' } : p));
  };

  // -- Maintenance / Repair handlers
  const handleAddMaintenanceRequest = (newReq: Omit<MaintenanceRequest, 'id'>) => {
    const request: MaintenanceRequest = {
      ...newReq,
      id: `req-${Date.now()}`,
    };
    setMaintenanceRequests(prev => [request, ...prev]);

    // If High priority, mark property under service/maintenance
    if (request.priority === 'High') {
      setProperties(prev => prev.map(p => p.id === request.propertyId ? { ...p, status: 'Maintenance' } : p));
    }
  };

  const handleUpdateMaintenanceStatus = (id: string, status: 'Pending' | 'In Progress' | 'Resolved') => {
    setMaintenanceRequests(prev => prev.map(r => r.id === id ? { ...r, status } : r));

    // Log resolved expenses
    if (status === 'Resolved') {
      const targetReq = maintenanceRequests.find(r => r.id === id);
      if (targetReq) {
        const prop = properties.find(p => p.id === targetReq.propertyId);
        
        // Log transaction expense for repair
        const cost = targetReq.priority === 'High' ? -450 : targetReq.priority === 'Medium' ? -180 : -75;
        const logTx: Transaction = {
          id: `tx-${Math.random().toString(36).substr(2, 9)}`,
          propertyId: targetReq.propertyId,
          propertyName: prop ? prop.name : 'Repair Service',
          tenantName: 'Maintenance Dispatcher',
          amount: cost,
          type: 'Maintenance',
          date: new Date().toISOString().split('T')[0],
          status: 'Completed'
        };
        setTransactions(prev => [logTx, ...prev]);

        // Revert property status to Occupied if it was in maintenance, since repair is complete
        setProperties(prev => prev.map(p => {
          if (p.id === targetReq.propertyId && p.status === 'Maintenance') {
            const hasResident = tenants.some(t => t.propertyId === p.id);
            return { ...p, status: hasResident ? 'Occupied' : 'Vacant' };
          }
          return p;
        }));
      }
    }
  };

  // -- Finance / Ledger handlers
  const handleAddTransaction = (newTx: Omit<Transaction, 'id'>) => {
    const tx: Transaction = {
      ...newTx,
      id: `tx-${Date.now()}`,
    };
    setTransactions(prev => [tx, ...prev]);

    // Reactive: if it's a rent transaction with status Completed, update the tenant status to Paid!
    if (tx.type === 'Rent') {
      setTenants(prev => prev.map(t => {
        const property = properties.find(p => p.id === tx.propertyId);
        if (t.name === tx.tenantName && t.propertyId === tx.propertyId) {
          return { 
            ...t, 
            rentStatus: tx.status === 'Completed' ? 'Paid' : tx.status === 'Failed' ? 'Overdue' : 'Unpaid' 
          };
        }
        return t;
      }));
    }
  };

  // Quick navigation helpers for dashboard shortcuts

  const getHeaderTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Dashboard Overview';
      case 'properties': return 'Real Estate Asset Portfolio';
      case 'tenants': return 'Resident Lease Catalog';
      case 'maintenance': return 'Maintenance Operations Kanban';
      case 'finance': return 'Cash Inflow & Operating Ledger';
      default: return 'REMS Portal';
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
        setUserRole={setUserRole}
      />

      {/* 2. Main content viewport */}
      <div className="main-viewport">
        <header className="app-header">
          <div className="header-title-section">
            <h1>{getHeaderTitle()}</h1>
            <p>Welcome back, Administrator • Simulating {userRole} role</p>
          </div>

          <div className="header-controls">
            {/* Simulation Banner */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', padding: '6px 12px', borderRadius: 'var(--radius-xs)', backgroundColor: 'var(--bg-input)', border: '1px solid var(--border-color)' }}>
              <ShieldAlert size={14} style={{ color: 'var(--color-primary)' }} />
              <span style={{ fontWeight: '600' }}>Active Env: Dev-Sandbox</span>
            </div>

            {/* Current Calendar date display */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-muted)' }}>
              <Calendar size={15} />
              <span>{new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
            </div>

            {/* Notification system icon */}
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
