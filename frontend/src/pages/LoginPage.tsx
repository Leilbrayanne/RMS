import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../auth/AuthContext';
import {
  Building2, Lock, Mail, User,
  ArrowRight, Eye, EyeOff, AlertCircle, Info
} from 'lucide-react';
import './LoginPage.css';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { t, language, setLanguage } = useLanguage();
  const { login } = useAuth();

  const [role, setRole] = useState<'landlord' | 'tenant'>('landlord');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const success = await login(email, password, role);
      if (success) {
        navigate('/dashboard');
      } else {
        setError(t('login.invalidCredentials'));
      }
    } catch {
      setError(t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => {
    if (role === 'landlord') {
      setEmail('admin@rems.cm');
      setPassword('admin123');
    } else {
      setEmail('tenant@rems.cm');
      setPassword('tenant123');
    }
  };

  return (
    <div className="lp-page">

      {/* Language toggle (floating) */}
      <div className="lp-lang-toggle">
        <button className={`lp-lang-btn ${language === 'fr' ? 'active' : ''}`} onClick={() => setLanguage('fr')}>FR</button>
        <button className={`lp-lang-btn ${language === 'en' ? 'active' : ''}`} onClick={() => setLanguage('en')}>EN</button>
      </div>

      {/* ---- LEFT DECORATIVE PANEL ---- */}
      <div className="lp-left">
        <div className="lp-left-bg" />
        <div className="lp-left-overlay" />

        {/* Brand logo */}
        <div className="lp-brand">
          <div className="lp-brand-icon">R</div>
          <span className="lp-brand-name">REMS</span>
        </div>

        <div className="lp-left-content">
          <div className="lp-tagline-badge">
            <Building2 size={12} />
            Douala, Cameroun
          </div>
          <h2 className="lp-tagline-title">{t('login.tagline')}</h2>
          <p className="lp-tagline-desc">{t('login.taglineDesc')}</p>

          <div className="lp-feature-pills">
            <span className="lp-pill">✓ MTN Mobile Money</span>
            <span className="lp-pill">✓ Orange Money</span>
            <span className="lp-pill">✓ FCFA</span>
            <span className="lp-pill">✓ EN / FR</span>
            <span className="lp-pill">✓ Douala, Cameroun</span>
          </div>
        </div>
      </div>

      {/* ---- RIGHT FORM PANEL ---- */}
      <div className="lp-right">
        <div className="lp-form-container">
          <div className="lp-form-header">
            <h1 className="lp-form-title">{t('login.title')}</h1>
            <p className="lp-form-subtitle">{t('login.subtitle')}</p>
          </div>

          {/* Role toggle */}
          <div className="lp-role-toggle">
            <button
              type="button"
              className={`lp-role-btn ${role === 'landlord' ? 'active' : ''}`}
              onClick={() => { setRole('landlord'); setError(''); }}
            >
              <Building2 size={15} />
              {t('login.roleLandlord')}
            </button>
            <button
              type="button"
              className={`lp-role-btn ${role === 'tenant' ? 'active' : ''}`}
              onClick={() => { setRole('tenant'); setError(''); }}
            >
              <User size={15} />
              {t('login.roleTenant')}
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Error */}
            {error && (
              <div className="lp-error">
                <AlertCircle size={15} />
                {error}
              </div>
            )}

            {/* Email */}
            <div className="lp-field">
              <label className="lp-label">{t('login.emailLabel')}</label>
              <div className="lp-input-wrapper">
                <span className="lp-input-icon"><Mail size={16} /></span>
                <input
                  type="email"
                  className="lp-input"
                  placeholder={t('login.emailPlaceholder')}
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Password */}
            <div className="lp-field">
              <label className="lp-label">{t('login.passwordLabel')}</label>
              <div className="lp-input-wrapper">
                <span className="lp-input-icon"><Lock size={16} /></span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="lp-input"
                  placeholder={t('login.passwordPlaceholder')}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="lp-password-toggle"
                  onClick={() => setShowPassword(p => !p)}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Forgot */}
            <div className="lp-forgot">
              <a href="#">{t('login.forgotPassword')}</a>
            </div>

            {/* Submit */}
            <button type="submit" className="lp-submit-btn" disabled={loading}>
              {loading ? (
                <><div className="lp-spinner" /> {t('login.loggingIn')}</>
              ) : (
                <>{t('login.loginButton')} <ArrowRight size={16} /></>
              )}
            </button>
          </form>

          {/* Demo credentials */}
          <div className="lp-demo-box">
            <div className="lp-demo-title">
              <Info size={12} />
              {t('login.demoHint')}
              <button
                type="button"
                onClick={fillDemo}
                style={{
                  marginLeft: 'auto', background: 'rgba(6,182,212,0.12)',
                  border: '1px solid rgba(6,182,212,0.25)', color: '#06b6d4',
                  borderRadius: '5px', padding: '2px 8px', cursor: 'pointer',
                  fontSize: '11px', fontWeight: 600, fontFamily: 'var(--font-body)'
                }}
              >
                {language === 'fr' ? 'Remplir' : 'Fill'}
              </button>
            </div>
            <div className="lp-demo-credential">{t('login.demoLandlord')}</div>
            <div className="lp-demo-credential">{t('login.demoTenant')}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
