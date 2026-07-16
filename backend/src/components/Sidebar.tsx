import React from 'react';
import { 
  LayoutDashboard, 
  Building2, 
  Users, 
  Wrench, 
  DollarSign, 
  Sun, 
  Moon, 
  Building,
  Shield
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  userRole: 'Landlord' | 'Tenant';
  setUserRole: (role: 'Landlord' | 'Tenant') => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  theme,
  toggleTheme,
  userRole,
  setUserRole,
}) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'properties', label: 'Properties', icon: Building2 },
    { id: 'tenants', label: 'Tenants', icon: Users, role: 'Landlord' },
    { id: 'maintenance', label: 'Maintenance', icon: Wrench },
    { id: 'finance', label: 'Finance', icon: DollarSign, role: 'Landlord' },
  ];

  // Filter menu items by role
  const visibleMenuItems = menuItems.filter(item => !item.role || item.role === userRole);

  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <div className="logo-container">
          <div className="logo-icon">
            <Building size={20} />
          </div>
          <span>REMS</span>
        </div>

        <nav className="nav-links">
          {visibleMenuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`nav-link ${activeTab === item.id ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-bottom">
        {/* Simulator Role Selector */}
        <div className="user-profile">
          <div className="user-details" style={{ width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <Shield size={14} className="text-primary" style={{ color: 'var(--color-primary)' }} />
              <span style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Role Simulator</span>
            </div>
            <select
              value={userRole}
              onChange={(e) => {
                const newRole = e.target.value as 'Landlord' | 'Tenant';
                setUserRole(newRole);
                // Redirect if active tab is unauthorized for the new role
                if (newRole === 'Tenant' && (activeTab === 'tenants' || activeTab === 'finance')) {
                  setActiveTab('dashboard');
                }
              }}
              style={{
                width: '100%',
                padding: '6px 10px',
                borderRadius: 'var(--radius-xs)',
                backgroundColor: 'var(--bg-input)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-main)',
                fontSize: '13px',
                fontWeight: '600',
                cursor: 'pointer',
                outline: 'none'
              }}
            >
              <option value="Landlord">Administrator (Landlord)</option>
              <option value="Tenant">Resident (Tenant)</option>
            </select>
          </div>
        </div>

        {/* Theme Toggle Button */}
        <button className="theme-toggle-btn" onClick={toggleTheme}>
          {theme === 'dark' ? (
            <>
              <Sun size={16} style={{ color: 'var(--color-warning)' }} />
              <span>Light Mode</span>
            </>
          ) : (
            <>
              <Moon size={16} style={{ color: 'var(--color-primary)' }} />
              <span>Dark Mode</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
};
