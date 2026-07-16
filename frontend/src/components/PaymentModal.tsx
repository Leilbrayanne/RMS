import React, { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { X, Phone, CreditCard, Check, Loader2 } from 'lucide-react';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  amount: number;
  propertyName: string;
  tenantName: string;
  onPaymentSuccess: (method: string, reference: string) => void;
}

type PaymentMethod = 'mtn' | 'orange' | 'card';

const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen, onClose, amount, propertyName, tenantName, onPaymentSuccess
}) => {
  const { t, language } = useLanguage();
  const [method, setMethod] = useState<PaymentMethod>('mtn');
  const [phone, setPhone] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [reference, setReference] = useState('');

  if (!isOpen) return null;

  const formatFCFA = (n: number) =>
    new Intl.NumberFormat('fr-CM').format(Math.abs(n)) + ' FCFA';

  const formatCardNumber = (v: string) =>
    v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();

  const formatExpiry = (v: string) => {
    const d = v.replace(/\D/g, '').slice(0, 4);
    return d.length >= 2 ? d.slice(0, 2) + '/' + d.slice(2) : d;
  };

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise(r => setTimeout(r, 2000));
    const ref = 'REMS-' + Math.random().toString(36).toUpperCase().slice(2, 10);
    setReference(ref);
    setSuccess(true);
    setLoading(false);
    setTimeout(() => onPaymentSuccess(method, ref), 1500);
  };

  const methodConfig = {
    mtn: { label: t('payment.mtnMomo'), color: '#ffcc00', bg: 'rgba(255,204,0,0.1)', border: 'rgba(255,204,0,0.3)', textColor: '#b8860b' },
    orange: { label: t('payment.orangeMoney'), color: '#ff6600', bg: 'rgba(255,102,0,0.1)', border: 'rgba(255,102,0,0.3)', textColor: '#cc5500' },
    card: { label: t('payment.creditCard'), color: '#6366f1', bg: 'rgba(99,102,241,0.1)', border: 'rgba(99,102,241,0.3)', textColor: '#6366f1' },
  };

  const cfg = methodConfig[method];

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '24px', animation: 'fadeIn 0.2s ease'
    }}>
      <div style={{
        background: '#0d111a', border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '24px', width: '100%', maxWidth: '460px',
        boxShadow: '0 25px 60px rgba(0,0,0,0.6)', overflow: 'hidden',
        animation: 'fadeIn 0.25s ease'
      }}>
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '24px 28px', borderBottom: '1px solid rgba(255,255,255,0.06)'
        }}>
          <div>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '18px', fontWeight: 700, color: '#f1f5f9', margin: 0 }}>
              {t('payment.title')}
            </h2>
            <p style={{ fontSize: '13px', color: '#64748b', margin: '4px 0 0' }}>{propertyName}</p>
          </div>
          <button onClick={onClose} style={{
            background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '8px', width: '34px', height: '34px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', color: '#94a3b8'
          }}>
            <X size={16} />
          </button>
        </div>

        {success ? (
          /* Success state */
          <div style={{ padding: '48px 28px', textAlign: 'center' }}>
            <div style={{
              width: '72px', height: '72px', borderRadius: '50%',
              background: 'rgba(16,185,129,0.12)', border: '2px solid #10b981',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 20px', color: '#10b981'
            }}>
              <Check size={32} />
            </div>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '22px', color: '#f1f5f9', margin: '0 0 10px' }}>
              {t('payment.success')}
            </h3>
            <p style={{ fontSize: '14px', color: '#64748b', margin: '0 0 6px' }}>
              {t('payment.amount')}: <strong style={{ color: '#10b981' }}>{formatFCFA(amount)}</strong>
            </p>
            <p style={{ fontSize: '13px', color: '#475569' }}>
              {t('payment.reference')}: <code style={{ color: '#06b6d4', background: 'rgba(6,182,212,0.1)', padding: '2px 8px', borderRadius: '4px' }}>{reference}</code>
            </p>
          </div>
        ) : (
          <form onSubmit={handlePay}>
            {/* Amount display */}
            <div style={{ padding: '20px 28px 0' }}>
              <div style={{
                background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: '12px', padding: '16px', marginBottom: '20px',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center'
              }}>
                <div>
                  <p style={{ fontSize: '12px', color: '#475569', margin: '0 0 4px' }}>{t('payment.forProperty')}</p>
                  <p style={{ fontSize: '14px', color: '#94a3b8', margin: 0 }}>{tenantName}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: '12px', color: '#475569', margin: '0 0 4px' }}>{t('payment.amount')}</p>
                  <p style={{ fontFamily: 'var(--font-heading)', fontSize: '20px', fontWeight: 700, color: '#f1f5f9', margin: 0 }}>
                    {formatFCFA(amount)}
                  </p>
                </div>
              </div>

              {/* Method tabs */}
              <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '10px', fontWeight: 500 }}>
                {t('payment.method')}
              </p>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
                {(['mtn', 'orange', 'card'] as PaymentMethod[]).map(m => (
                  <button key={m} type="button" onClick={() => setMethod(m)} style={{
                    flex: 1, padding: '10px 8px', border: `1.5px solid ${method === m ? methodConfig[m].border : 'rgba(255,255,255,0.07)'}`,
                    borderRadius: '10px', background: method === m ? methodConfig[m].bg : 'transparent',
                    color: method === m ? methodConfig[m].color : '#64748b',
                    fontSize: '11px', fontWeight: 700, cursor: 'pointer',
                    fontFamily: 'var(--font-body)', transition: 'all 0.15s',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px'
                  }}>
                    {m === 'mtn' && <span style={{ fontSize: '18px' }}>📱</span>}
                    {m === 'orange' && <span style={{ fontSize: '18px' }}>🟠</span>}
                    {m === 'card' && <CreditCard size={18} />}
                    <span>{m === 'mtn' ? 'MTN MoMo' : m === 'orange' ? 'Orange' : language === 'fr' ? 'Carte' : 'Card'}</span>
                  </button>
                ))}
              </div>

              {/* Phone fields (MTN / Orange) */}
              {(method === 'mtn' || method === 'orange') && (
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ fontSize: '13px', color: '#94a3b8', display: 'block', marginBottom: '7px', fontWeight: 500 }}>
                    {t('payment.phoneNumber')}
                  </label>
                  <div style={{ position: 'relative' }}>
                    <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#475569' }}>
                      <Phone size={16} />
                    </span>
                    <input
                      type="tel"
                      placeholder={t('payment.phonePlaceholder')}
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      required
                      style={{
                        width: '100%', padding: '12px 14px 12px 42px',
                        background: 'rgba(255,255,255,0.04)', border: `1px solid ${cfg.border}`,
                        borderRadius: '10px', color: '#f1f5f9', fontSize: '14px',
                        fontFamily: 'var(--font-body)', outline: 'none'
                      }}
                    />
                  </div>
                  <p style={{ fontSize: '12px', color: '#475569', marginTop: '6px' }}>
                    {method === 'mtn' ? '🟡 MTN Mobile Money — Cameroun' : '🟠 Orange Money — Cameroun'}
                  </p>
                </div>
              )}

              {/* Card fields */}
              {method === 'card' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '16px' }}>
                  <div>
                    <label style={{ fontSize: '13px', color: '#94a3b8', display: 'block', marginBottom: '7px', fontWeight: 500 }}>
                      {t('payment.cardHolder')}
                    </label>
                    <input
                      placeholder={t('payment.cardHolderPlaceholder')}
                      value={cardHolder}
                      onChange={e => setCardHolder(e.target.value)}
                      required
                      style={{
                        width: '100%', padding: '11px 14px',
                        background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(99,102,241,0.25)',
                        borderRadius: '10px', color: '#f1f5f9', fontSize: '14px',
                        fontFamily: 'var(--font-body)', outline: 'none'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '13px', color: '#94a3b8', display: 'block', marginBottom: '7px', fontWeight: 500 }}>
                      {t('payment.cardNumber')}
                    </label>
                    <input
                      placeholder={t('payment.cardPlaceholder')}
                      value={cardNumber}
                      onChange={e => setCardNumber(formatCardNumber(e.target.value))}
                      required maxLength={19}
                      style={{
                        width: '100%', padding: '11px 14px',
                        background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(99,102,241,0.25)',
                        borderRadius: '10px', color: '#f1f5f9', fontSize: '14px',
                        fontFamily: 'monospace', outline: 'none', letterSpacing: '2px'
                      }}
                    />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '13px', color: '#94a3b8', display: 'block', marginBottom: '7px', fontWeight: 500 }}>
                        {t('payment.expiry')}
                      </label>
                      <input
                        placeholder={t('payment.expiryPlaceholder')}
                        value={expiry}
                        onChange={e => setExpiry(formatExpiry(e.target.value))}
                        required maxLength={5}
                        style={{
                          width: '100%', padding: '11px 14px',
                          background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(99,102,241,0.25)',
                          borderRadius: '10px', color: '#f1f5f9', fontSize: '14px',
                          fontFamily: 'var(--font-body)', outline: 'none'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '13px', color: '#94a3b8', display: 'block', marginBottom: '7px', fontWeight: 500 }}>
                        {t('payment.cvv')}
                      </label>
                      <input
                        placeholder={t('payment.cvvPlaceholder')}
                        value={cvv}
                        onChange={e => setCvv(e.target.value.replace(/\D/g, '').slice(0, 3))}
                        required maxLength={3}
                        type="password"
                        style={{
                          width: '100%', padding: '11px 14px',
                          background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(99,102,241,0.25)',
                          borderRadius: '10px', color: '#f1f5f9', fontSize: '14px',
                          fontFamily: 'var(--font-body)', outline: 'none'
                        }}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Pay button */}
            <div style={{ padding: '0 28px 28px' }}>
              <button type="submit" disabled={loading} style={{
                width: '100%', padding: '13px',
                background: method === 'mtn'
                  ? 'linear-gradient(135deg, #f5c400, #e6a800)'
                  : method === 'orange'
                    ? 'linear-gradient(135deg, #ff6600, #e55a00)'
                    : 'linear-gradient(135deg, #6366f1, #06b6d4)',
                border: 'none', borderRadius: '11px',
                color: method === 'mtn' ? '#333' : 'white',
                fontSize: '15px', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
                fontFamily: 'var(--font-body)', display: 'flex', alignItems: 'center',
                justifyContent: 'center', gap: '8px', opacity: loading ? 0.8 : 1,
                boxShadow: method === 'mtn' ? '0 6px 20px rgba(245,196,0,0.3)'
                  : method === 'orange' ? '0 6px 20px rgba(255,102,0,0.3)'
                    : '0 6px 20px rgba(99,102,241,0.3)',
                transition: 'all 0.2s'
              }}>
                {loading
                  ? <><Loader2 size={18} style={{ animation: 'spin 0.7s linear infinite' }} /> {t('payment.processing')}</>
                  : <>{t('payment.payNow')} — {formatFCFA(amount)}</>
                }
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default PaymentModal;
