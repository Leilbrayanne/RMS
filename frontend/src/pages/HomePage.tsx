import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import {
  Building2, Shield, BarChart3, Wrench,
  ArrowRight, Phone, Mail, MapPin, Globe
} from 'lucide-react';
import './HomePage.css';

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { t, language, setLanguage } = useLanguage();

  return (
    <div style={{ minHeight: '100vh', background: '#07090e', color: '#f1f5f9', fontFamily: 'var(--font-body)' }}>

      {/* ---- NAVBAR ---- */}
      <nav className="hp-navbar">
        <a href="/" className="hp-logo">
          <div className="hp-logo-icon">R</div>
          <span className="hp-logo-text">RE<span>MS</span></span>
        </a>

        <ul className="hp-nav-links">
          <li><a href="#features">{t('nav.features')}</a></li>
          <li><a href="#contact">{t('nav.contact')}</a></li>
        </ul>

        <div className="hp-nav-actions">
          <div className="hp-lang-toggle">
            <button
              className={`hp-lang-btn ${language === 'fr' ? 'active' : ''}`}
              onClick={() => setLanguage('fr')}
            >FR</button>
            <button
              className={`hp-lang-btn ${language === 'en' ? 'active' : ''}`}
              onClick={() => setLanguage('en')}
            >EN</button>
          </div>
          <button className="hp-login-btn" onClick={() => navigate('/login')}>
            {t('nav.login')}
          </button>
        </div>
      </nav>

      {/* ---- HERO SECTION ---- */}
      <section className="hp-hero">
        <div className="hp-hero-bg" />
        <div className="hp-hero-overlay" />
        <div className="hp-hero-glow" />
        <div className="hp-hero-glow-2" />

        <div className="hp-hero-content">
          <div className="hp-hero-badge">
            <div className="hp-hero-badge-dot" />
            <Globe size={13} />
            Douala, Cameroun — FCFA
          </div>

          <h1 className="hp-hero-title">
            {language === 'fr' ? (
              <>Gérez vos biens immobiliers à <span className="hp-hero-title-accent">Douala</span> en toute simplicité</>
            ) : (
              <>Manage Your Real Estate in <span className="hp-hero-title-accent">Douala</span> with Ease</>
            )}
          </h1>

          <p className="hp-hero-subtitle">{t('home.heroSubtitle')}</p>

          <div className="hp-hero-ctas">
            <button className="hp-btn-primary" onClick={() => navigate('/login')}>
              {t('home.ctaStart')} <ArrowRight size={18} />
            </button>
            <button className="hp-btn-outline" onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}>
              {t('home.ctaLearn')}
            </button>
          </div>

          <div className="hp-hero-stats">
            <div className="hp-hero-stat">
              <span className="hp-hero-stat-value">500+</span>
              <span className="hp-hero-stat-label">{t('home.statsProperties')}</span>
            </div>
            <div className="hp-hero-stat-divider" />
            <div className="hp-hero-stat">
              <span className="hp-hero-stat-value">1 200+</span>
              <span className="hp-hero-stat-label">{t('home.statsTenants')}</span>
            </div>
            <div className="hp-hero-stat-divider" />
            <div className="hp-hero-stat">
              <span className="hp-hero-stat-value">98%</span>
              <span className="hp-hero-stat-label">{t('home.statsSatisfaction')}</span>
            </div>
            <div className="hp-hero-stat-divider" />
            <div className="hp-hero-stat">
              <span className="hp-hero-stat-value">5</span>
              <span className="hp-hero-stat-label">{t('home.statsCities')}</span>
            </div>
          </div>
        </div>
      </section>

      {/* ---- FEATURES SECTION ---- */}
      <section id="features" className="hp-features">
        <div className="hp-section-header">
          <div className="hp-section-badge">✦ {t('nav.features')}</div>
          <h2 className="hp-section-title">{t('home.featuresTitle')}</h2>
          <p className="hp-section-subtitle">{t('home.featuresSubtitle')}</p>
        </div>

        <div className="hp-features-grid">
          <div className="hp-feature-card">
            <div className="hp-feature-icon hp-feature-icon-1">
              <Building2 size={24} />
            </div>
            <h3 className="hp-feature-title">{t('home.featureProperty')}</h3>
            <p className="hp-feature-desc">{t('home.featurePropertyDesc')}</p>
          </div>

          <div className="hp-feature-card">
            <div className="hp-feature-icon hp-feature-icon-2">
              <Shield size={24} />
            </div>
            <h3 className="hp-feature-title">{t('home.featureTenant')}</h3>
            <p className="hp-feature-desc">{t('home.featureTenantDesc')}</p>
          </div>

          <div className="hp-feature-card">
            <div className="hp-feature-icon hp-feature-icon-3">
              <BarChart3 size={24} />
            </div>
            <h3 className="hp-feature-title">{t('home.featureFinance')}</h3>
            <p className="hp-feature-desc">{t('home.featureFinanceDesc')}</p>
          </div>

          <div className="hp-feature-card">
            <div className="hp-feature-icon hp-feature-icon-4">
              <Wrench size={24} />
            </div>
            <h3 className="hp-feature-title">{t('home.featureMaintenance')}</h3>
            <p className="hp-feature-desc">{t('home.featureMaintenanceDesc')}</p>
          </div>
        </div>
      </section>

      {/* ---- STATS SECTION ---- */}
      <section className="hp-stats-section">
        <div className="hp-stats-inner">
          <div>
            <div className="hp-stat-item-value">500+</div>
            <div className="hp-stat-item-label">{language === 'fr' ? 'Propriétés gérées' : 'Properties managed'}</div>
          </div>
          <div>
            <div className="hp-stat-item-value">1 200+</div>
            <div className="hp-stat-item-label">{language === 'fr' ? 'Locataires actifs' : 'Active tenants'}</div>
          </div>
          <div>
            <div className="hp-stat-item-value">2.4B</div>
            <div className="hp-stat-item-label">{language === 'fr' ? 'FCFA collectés/an' : 'FCFA collected/year'}</div>
          </div>
          <div>
            <div className="hp-stat-item-value">5</div>
            <div className="hp-stat-item-label">{language === 'fr' ? 'Villes couvertes' : 'Cities covered'}</div>
          </div>
        </div>
      </section>

      {/* ---- CTA SECTION ---- */}
      <section className="hp-cta-section">
        <div className="hp-cta-card">
          <h2 className="hp-cta-title">{t('home.ctaReady')}</h2>
          <p className="hp-cta-desc">{t('home.ctaReadyDesc')}</p>
          <button className="hp-btn-primary" onClick={() => navigate('/login')}>
            {t('home.ctaButton')} <ArrowRight size={18} />
          </button>
        </div>
      </section>

      {/* ---- FOOTER ---- */}
      <footer id="contact" style={{ background: 'rgba(0,0,0,0.3)', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="hp-footer">
          <div className="hp-footer-grid">
            <div className="hp-footer-brand">
              <div className="hp-logo">
                <div className="hp-logo-icon">R</div>
                <span className="hp-logo-text">RE<span>MS</span></span>
              </div>
              <p>{language === 'fr' ? 'La plateforme de gestion immobilière premium du Cameroun.' : 'The premium real estate management platform of Cameroon.'}</p>
              <div className="hp-footer-contact">
                <div className="hp-footer-contact-item"><MapPin size={14} /> {t('home.footerAddress')}</div>
                <div className="hp-footer-contact-item"><Phone size={14} /> {t('home.footerPhone')}</div>
                <div className="hp-footer-contact-item"><Mail size={14} /> {t('home.footerEmail')}</div>
              </div>
            </div>

            <div>
              <h4 className="hp-footer-col-title">{t('home.footerCompany')}</h4>
              <ul className="hp-footer-links">
                <li><a href="#">{t('home.footerAbout')}</a></li>
                <li><a href="#">{t('home.footerCareers')}</a></li>
                <li><a href="#">{t('home.footerBlog')}</a></li>
              </ul>
            </div>

            <div>
              <h4 className="hp-footer-col-title">{t('home.footerSupport')}</h4>
              <ul className="hp-footer-links">
                <li><a href="#">{t('home.footerHelp')}</a></li>
                <li><a href="#">{t('home.footerPrivacy')}</a></li>
                <li><a href="#">{t('home.footerTerms')}</a></li>
              </ul>
            </div>

            <div>
              <h4 className="hp-footer-col-title">{language === 'fr' ? 'Paiements' : 'Payments'}</h4>
              <ul className="hp-footer-links">
                <li><a href="#">MTN Mobile Money</a></li>
                <li><a href="#">Orange Money</a></li>
                <li><a href="#">{language === 'fr' ? 'Carte Bancaire' : 'Credit Card'}</a></li>
              </ul>
            </div>
          </div>

          <div className="hp-footer-bottom">
            <span>{t('home.footerRights')}</span>
            <span>🇨🇲 Made with ❤️ in Douala</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
