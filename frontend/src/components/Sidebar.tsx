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
  LogOut,
  Globe
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  userRole: 'Landlord' | 'Tenant';
  setUserRole: (role: 'Landlord' | 'Tenant') => void;
  onLogout?: () => void;
  userName?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  theme,
  toggleTheme,
  userRole,
  onLogout,
  userName,
}) => {
  const { t, language, setLanguage } = useLanguage();

  const menuItems = [
    { id: 'dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard },
    { id: 'properties', labelKey: 'nav.properties', icon: Building2 },
    { id: 'tenants', labelKey: 'nav.tenants', icon: Users, role: 'Landlord' },
    { id: 'maintenance', labelKey: 'nav.maintenance', icon: Wrench },
    { id: 'finance', labelKey: 'nav.finance', icon: DollarSign, role: 'Landlord' },
  ];

  const visibleMenuItems = menuItems.filter(item => !item.role || item.role === userRole);

  // Initials for avatar
  const initials = userName
    ? userName.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
    : 'AD';

  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        {/* Logo */}
        <div className="logo-container">
          <div className="logo-icon">
            <Building size={20} />
          </div>
          <span>REMS</span>
        </div>

        {/* Nav links */}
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
                <span>{t(item.labelKey)}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-bottom">
        {/* User profile */}
        <div className="user-profile" style={{ flexDirection: 'column', gap: '10px', alignItems: 'flex-start' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%' }}>
            <div style={{
              width: '36px', height: '36px', borderRadius: '50%',
              background: 'linear-gradient(135deg, #6366f1, #06b6d4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontWeight: 700, fontSize: '13px', flexShrink: 0
            }}>
              {initials}
            </div>
            <div style={{ overflow: 'hidden', flex: 1 }}>
              <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {userName || 'Administrator'}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 500 }}>
                {userRole === 'Tenant' ? t('roles.tenant') : t('roles.landlord')}
              </div>
            </div>
          </div>

          {/* Language toggle */}
          <div style={{
            display: 'flex', width: '100%',
            background: 'var(--bg-input)', border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-xs)', padding: '3px', gap: '3px'
          }}>
            <button
              onClick={() => setLanguage('fr')}
              style={{
                flex: 1, padding: '5px', border: 'none', borderRadius: '5px',
                background: language === 'fr' ? '#6366f1' : 'transparent',
                color: language === 'fr' ? 'white' : 'var(--text-muted)',
                fontSize: '12px', fontWeight: 700, cursor: 'pointer',
                fontFamily: 'var(--font-body)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px',
                transition: 'all 0.15s'
              }}
            >
              <Globe size={11} /> FR
            </button>
            <button
              onClick={() => setLanguage('en')}
              style={{
                flex: 1, padding: '5px', border: 'none', borderRadius: '5px',
                background: language === 'en' ? '#6366f1' : 'transparent',
                color: language === 'en' ? 'white' : 'var(--text-muted)',
                fontSize: '12px', fontWeight: 700, cursor: 'pointer',
                fontFamily: 'var(--font-body)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px',
                transition: 'all 0.15s'
              }}
            >
              <Globe size={11} /> EN
            </button>
          </div>
        </div>

        {/* Theme Toggle */}
        <button className="theme-toggle-btn" onClick={toggleTheme}>
          {theme === 'dark' ? (
            <><Sun size={16} style={{ color: 'var(--color-warning)' }} /><span>{t('theme.light')}</span></>
          ) : (
            <><Moon size={16} style={{ color: 'var(--color-primary)' }} /><span>{t('theme.dark')}</span></>
          )}
        </button>

        {/* Logout */}
        {onLogout && (
          <button
            onClick={onLogout}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: '10px',
              padding: '10px 14px', background: 'rgba(239,68,68,0.06)',
              border: '1px solid rgba(239,68,68,0.15)', borderRadius: 'var(--radius-xs)',
              color: '#ef4444', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
              fontFamily: 'var(--font-body)', transition: 'all 0.15s', marginTop: '4px'
            }}
          >
            <LogOut size={15} />
            {t('nav.logout')}
          </button>
        )}
      </div>
    </aside>
  );
};
