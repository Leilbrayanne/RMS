import React, { useState } from 'react';
import { Property, Tenant, MaintenanceRequest, Transaction } from '../types';
import { 
  Building2, 
  DollarSign, 
  Wrench, 
  Percent, 
  ArrowUpRight, 
  ArrowDownRight,
  TrendingUp,
  Activity,
  PlusCircle,
  FileText
} from 'lucide-react';

interface DashboardProps {
  properties: Property[];
  tenants: Tenant[];
  maintenanceRequests: MaintenanceRequest[];
  transactions: Transaction[];
  setActiveTab: (tab: string) => void;
  openAddPropertyModal: () => void;
  openAddMaintenanceModal: () => void;
  openAddTransactionModal: () => void;
  userRole: 'Landlord' | 'Tenant';
}

export const Dashboard: React.FC<DashboardProps> = ({
  properties,
  tenants,
  maintenanceRequests,
  transactions,
  setActiveTab,
  openAddPropertyModal,
  openAddMaintenanceModal,
  openAddTransactionModal,
  userRole,
}) => {
  const [hoveredBarIndex, setHoveredBarIndex] = useState<number | null>(null);

  // 1. Calculations for Statistics
  const totalProperties = properties.length;
  const occupiedProperties = properties.filter(p => p.status === 'Occupied').length;
  const maintenanceProperties = properties.filter(p => p.status === 'Maintenance').length;
  const vacantProperties = properties.filter(p => p.status === 'Vacant').length;
  
  const occupancyRate = totalProperties > 0 
    ? Math.round((occupiedProperties / totalProperties) * 100) 
    : 0;

  // Monthly Revenue (from active leases)
  const monthlyRevenue = tenants.reduce((sum, t) => sum + t.rentAmount, 0);

  // Active Maintenance requests (Pending + In Progress)
  const activeMaintenance = maintenanceRequests.filter(r => r.status !== 'Resolved').length;

  // Recent 4 Transactions
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 4);

  // Chart 1: Revenue Trends over the last 6 months (Mock calculation)
  const revenueData = [
    { month: 'Dec', amount: 8400 },
    { month: 'Jan', amount: 9300 },
    { month: 'Feb', amount: 9300 },
    { month: 'Mar', amount: 10100 },
    { month: 'Apr', amount: 10100 },
    { month: 'May', amount: monthlyRevenue || 10100 },
  ];

  const maxRevenue = Math.max(...revenueData.map(d => d.amount));

  // Donut Chart Math for Occupancy Breakdown
  const totalOccupancyTypes = occupiedProperties + vacantProperties + maintenanceProperties;
  const degOccupied = totalOccupancyTypes > 0 ? (occupiedProperties / totalOccupancyTypes) * 360 : 0;
  const degVacant = totalOccupancyTypes > 0 ? (vacantProperties / totalOccupancyTypes) * 360 : 0;
  
  // Custom Donut values (using stroke-dasharray for absolute build security)
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeOccupied = totalOccupancyTypes > 0 ? (occupiedProperties / totalOccupancyTypes) * circumference : 0;
  const strokeVacant = totalOccupancyTypes > 0 ? (vacantProperties / totalOccupancyTypes) * circumference : 0;
  const strokeMaint = totalOccupancyTypes > 0 ? (maintenanceProperties / totalOccupancyTypes) * circumference : 0;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      {/* 1. Statistics Cards Grid */}
      <div className="stats-grid">
        {/* Card 1: Monthly Income */}
        <div className="glass-card stat-card">
          <div>
            <span className="stat-label">Monthly Rent Income</span>
            <div className="stat-value">${monthlyRevenue.toLocaleString()}</div>
            <div className="stat-trend up">
              <TrendingUp size={14} />
              <span>+6.2% vs last month</span>
            </div>
          </div>
          <div className="stat-icon-wrapper" style={{ backgroundColor: 'var(--color-primary-glow)', color: 'var(--color-primary)' }}>
            <DollarSign size={22} />
          </div>
        </div>

        {/* Card 2: Occupancy Rate */}
        <div className="glass-card stat-card" style={{ cursor: 'pointer' }} onClick={() => setActiveTab('properties')}>
          <div>
            <span className="stat-label">Occupancy Rate</span>
            <div className="stat-value">{occupancyRate}%</div>
            <div className="stat-trend up">
              <span>{occupiedProperties} of {totalProperties} units filled</span>
            </div>
          </div>
          <div className="stat-icon-wrapper" style={{ backgroundColor: 'var(--color-secondary-glow)', color: 'var(--color-secondary)' }}>
            <Percent size={22} />
          </div>
        </div>

        {/* Card 3: Active Tickets */}
        <div className="glass-card stat-card" style={{ cursor: 'pointer' }} onClick={() => setActiveTab('maintenance')}>
          <div>
            <span className="stat-label">Active Work Orders</span>
            <div className="stat-value">{activeMaintenance}</div>
            <div className="stat-trend down" style={{ color: activeMaintenance > 2 ? 'var(--color-warning)' : 'var(--color-success)' }}>
              <span>{maintenanceRequests.filter(r => r.status === 'Pending').length} pending review</span>
            </div>
          </div>
          <div className="stat-icon-wrapper" style={{ 
            backgroundColor: activeMaintenance > 2 ? 'var(--color-warning-glow)' : 'var(--color-success-glow)', 
            color: activeMaintenance > 2 ? 'var(--color-warning)' : 'var(--color-success)' 
          }}>
            <Wrench size={22} />
          </div>
        </div>

        {/* Card 4: Total Properties */}
        <div className="glass-card stat-card" style={{ cursor: 'pointer' }} onClick={() => setActiveTab('properties')}>
          <div>
            <span className="stat-label">Managed Properties</span>
            <div className="stat-value">{totalProperties}</div>
            <div className="stat-trend" style={{ color: 'var(--text-muted)' }}>
              <span>{vacantProperties} vacant units listed</span>
            </div>
          </div>
          <div className="stat-icon-wrapper" style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', color: 'var(--text-main)' }}>
            <Building2 size={22} />
          </div>
        </div>
      </div>

      {/* 2. Visual Analytics Section */}
      <div className="dashboard-layout-grid">
        {/* Left Column: Custom SVG Revenue Bar Chart */}
        <div className="glass-card">
          <div className="chart-header">
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: '600' }}>Rent Revenue Growth</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Overview of rental cash flows (USD) received monthly</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-success)', fontSize: '14px', fontWeight: '600' }}>
              <ArrowUpRight size={18} />
              <span>Steady Climb</span>
            </div>
          </div>

          <div className="chart-container">
            {revenueData.map((d, index) => {
              // Calculate percentage height
              const heightPercent = maxRevenue > 0 ? (d.amount / maxRevenue) * 80 : 0; // capped at 80% for aesthetics
              return (
                <div key={d.month} className="chart-bar-wrapper">
                  <div 
                    className="chart-bar" 
                    style={{ height: `${heightPercent}%` }}
                    onMouseEnter={() => setHoveredBarIndex(index)}
                    onMouseLeave={() => setHoveredBarIndex(null)}
                  >
                    <div 
                      className="chart-tooltip" 
                      style={{ opacity: hoveredBarIndex === index ? 1 : 0 }}
                    >
                      ${d.amount.toLocaleString()}
                    </div>
                  </div>
                  <span className="chart-label">{d.month}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Custom SVG Donut Occupancy Breakdown */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '4px' }}>Unit Distribution</h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '24px' }}>Real-time occupancy status rates</p>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', position: 'relative', height: '140px' }}>
            <svg width="140" height="140" viewBox="0 0 120 120" style={{ transform: 'rotate(-90deg)' }}>
              {/* Backing Circle */}
              <circle 
                cx="60" 
                cy="60" 
                r={radius} 
                fill="transparent" 
                stroke="var(--border-color)" 
                strokeWidth="10" 
              />
              
              {/* Occupied Segment */}
              {strokeOccupied > 0 && (
                <circle 
                  cx="60" 
                  cy="60" 
                  r={radius} 
                  fill="transparent" 
                  stroke="var(--color-primary)" 
                  strokeWidth="10" 
                  strokeDasharray={`${strokeOccupied} ${circumference}`}
                  strokeDashoffset="0"
                  style={{ transition: 'stroke-dasharray 0.5s ease-out' }}
                />
              )}

              {/* Vacant Segment */}
              {strokeVacant > 0 && (
                <circle 
                  cx="60" 
                  cy="60" 
                  r={radius} 
                  fill="transparent" 
                  stroke="var(--color-info)" 
                  strokeWidth="10" 
                  strokeDasharray={`${strokeVacant} ${circumference}`}
                  strokeDashoffset={-strokeOccupied}
                  style={{ transition: 'stroke-dasharray 0.5s ease-out' }}
                />
              )}

              {/* Maintenance Segment */}
              {strokeMaint > 0 && (
                <circle 
                  cx="60" 
                  cy="60" 
                  r={radius} 
                  fill="transparent" 
                  stroke="var(--color-warning)" 
                  strokeWidth="10" 
                  strokeDasharray={`${strokeMaint} ${circumference}`}
                  strokeDashoffset={-(strokeOccupied + strokeVacant)}
                  style={{ transition: 'stroke-dasharray 0.5s ease-out' }}
                />
              )}
            </svg>
            
            <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <span style={{ fontSize: '20px', fontWeight: '700', fontFamily: 'var(--font-heading)' }}>
                {totalProperties}
              </span>
              <span style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Total Units
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--color-primary)' }}></div>
                <span style={{ color: 'var(--text-muted)' }}>Occupied</span>
              </div>
              <span style={{ fontWeight: '600' }}>{occupiedProperties} ({totalProperties > 0 ? Math.round((occupiedProperties/totalProperties)*100) : 0}%)</span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--color-info)' }}></div>
                <span style={{ color: 'var(--text-muted)' }}>Vacant</span>
              </div>
              <span style={{ fontWeight: '600' }}>{vacantProperties} ({totalProperties > 0 ? Math.round((vacantProperties/totalProperties)*100) : 0}%)</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--color-warning)' }}></div>
                <span style={{ color: 'var(--text-muted)' }}>Under Service</span>
              </div>
              <span style={{ fontWeight: '600' }}>{maintenanceProperties} ({totalProperties > 0 ? Math.round((maintenanceProperties/totalProperties)*100) : 0}%)</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Recent Activity & Action Hub */}
      <div className="dashboard-layout-grid" style={{ gridTemplateColumns: userRole === 'Landlord' ? '2fr 1fr' : '1fr' }}>
        {/* Activity Ledger Panel */}
        <div className="glass-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <Activity size={18} style={{ color: 'var(--color-primary)' }} />
            <h3 style={{ fontSize: '18px', fontWeight: '600' }}>Recent Financial Activity</h3>
          </div>

          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Ref</th>
                  <th>Source / Unit</th>
                  <th>Date</th>
                  <th>Flow</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentTransactions.map((tx) => (
                  <tr key={tx.id}>
                    <td style={{ fontWeight: '600', color: 'var(--color-primary)' }}>{tx.id.toUpperCase()}</td>
                    <td>
                      <div>{tx.tenantName}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{tx.propertyName}</div>
                    </td>
                    <td>{tx.date}</td>
                    <td className={`tx-amount ${tx.amount > 0 ? 'income' : 'expense'}`}>
                      {tx.amount > 0 ? `+ $${tx.amount.toLocaleString()}` : `- $${Math.abs(tx.amount).toLocaleString()}`}
                    </td>
                    <td>
                      <span className={`status-badge status-${tx.status.toLowerCase()}`}>
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Actions Shortcuts (For Landlord only) */}
        {userRole === 'Landlord' && (
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '4px' }}>Administrative Hub</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Quick operations shortcuts</p>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <button className="btn-secondary" style={{ width: '100%', justifyContent: 'flex-start' }} onClick={openAddPropertyModal}>
                <PlusCircle size={16} style={{ color: 'var(--color-primary)' }} />
                <span>Add Property Asset</span>
              </button>

              <button className="btn-secondary" style={{ width: '100%', justifyContent: 'flex-start' }} onClick={openAddMaintenanceModal}>
                <Wrench size={16} style={{ color: 'var(--color-warning)' }} />
                <span>Issue Work Order</span>
              </button>

              <button className="btn-secondary" style={{ width: '100%', justifyContent: 'flex-start' }} onClick={openAddTransactionModal}>
                <DollarSign size={16} style={{ color: 'var(--color-success)' }} />
                <span>Log Transaction Invoice</span>
              </button>
              
              <button className="btn-secondary" style={{ width: '100%', justifyContent: 'flex-start' }} onClick={() => setActiveTab('tenants')}>
                <FileText size={16} style={{ color: 'var(--color-info)' }} />
                <span>View Active Leases</span>
              </button>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};
