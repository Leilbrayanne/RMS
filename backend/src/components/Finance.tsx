import React, { useState } from 'react';
import { Transaction, Property } from '../types';
import { 
  PlusCircle, 
  Search, 
  ArrowUpRight, 
  ArrowDownRight, 
  FileText,
  DollarSign,
  TrendingUp,
  Download,
  Printer
} from 'lucide-react';

interface FinanceProps {
  transactions: Transaction[];
  properties: Property[];
  onAddTransaction: (transaction: Omit<Transaction, 'id'>) => void;
}

export const Finance: React.FC<FinanceProps> = ({
  transactions,
  properties,
  onAddTransaction,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  
  // Ledger forms state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [propertyId, setPropertyId] = useState('');
  const [tenantName, setTenantName] = useState('');
  const [amount, setAmount] = useState(1500);
  const [type, setType] = useState<'Rent' | 'Maintenance' | 'Expense' | 'Other'>('Rent');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [status, setStatus] = useState<'Completed' | 'Pending' | 'Failed'>('Completed');

  // Invoice visual state
  const [selectedInvoice, setSelectedInvoice] = useState<Transaction | null>(null);

  // Financial aggregation
  const completedTx = transactions.filter(tx => tx.status === 'Completed');
  const totalIncome = completedTx.reduce((sum, tx) => sum + (tx.amount > 0 ? tx.amount : 0), 0);
  const totalExpense = completedTx.reduce((sum, tx) => sum + (tx.amount < 0 ? Math.abs(tx.amount) : 0), 0);
  const netProfit = totalIncome - totalExpense;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!propertyId) {
      alert('Please select a linked property.');
      return;
    }

    const linkedProperty = properties.find(p => p.id === propertyId);
    const propertyName = linkedProperty ? linkedProperty.name : 'General Unit';

    // Positive if Rent, negative if Expense/Maintenance
    const adjustedAmount = (type === 'Expense' || type === 'Maintenance') 
      ? -Math.abs(amount) 
      : Math.abs(amount);

    onAddTransaction({
      propertyId,
      propertyName,
      tenantName,
      amount: adjustedAmount,
      type,
      date,
      status,
    });

    setIsModalOpen(false);
    setPropertyId('');
    setTenantName('');
    setAmount(1500);
    setType('Rent');
  };

  // Filters
  const filteredTransactions = transactions.filter(tx => {
    const matchesSearch = tx.tenantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          tx.propertyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          tx.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'All' || tx.type === typeFilter;
    const matchesStatus = statusFilter === 'All' || tx.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  return (
    <div className="animate-fade-in">
      
      {/* 1. Statistics Cards Row */}
      <div className="stats-grid">
        {/* Total revenue */}
        <div className="glass-card stat-card">
          <div>
            <span className="stat-label">Total Revenue Collected</span>
            <div className="stat-value" style={{ color: 'var(--color-success)' }}>
              +${totalIncome.toLocaleString()}
            </div>
            <div className="stat-trend up">
              <TrendingUp size={14} />
              <span>Gross cash inflow</span>
            </div>
          </div>
          <div className="stat-icon-wrapper" style={{ backgroundColor: 'var(--color-success-glow)', color: 'var(--color-success)' }}>
            <ArrowUpRight size={22} />
          </div>
        </div>

        {/* Operating Expenses */}
        <div className="glass-card stat-card">
          <div>
            <span className="stat-label">Operating Expenses</span>
            <div className="stat-value" style={{ color: 'var(--color-danger)' }}>
              -${totalExpense.toLocaleString()}
            </div>
            <div className="stat-trend down">
              <span>Maintenance & utility bills</span>
            </div>
          </div>
          <div className="stat-icon-wrapper" style={{ backgroundColor: 'var(--color-danger-glow)', color: 'var(--color-danger)' }}>
            <ArrowDownRight size={22} />
          </div>
        </div>

        {/* Net cash flow */}
        <div className="glass-card stat-card" style={{ gridColumn: 'span 2' }}>
          <div>
            <span className="stat-label">Net Operating Profit</span>
            <div className="stat-value" style={{ color: 'var(--color-primary)' }}>
              ${netProfit.toLocaleString()}
            </div>
            <div className="stat-trend" style={{ color: netProfit >= 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>
              <span>Cash reserve standing</span>
            </div>
          </div>
          <div className="stat-icon-wrapper" style={{ backgroundColor: 'var(--color-primary-glow)', color: 'var(--color-primary)' }}>
            <DollarSign size={22} />
          </div>
        </div>
      </div>

      {/* 2. Transaction controls */}
      <div className="actions-row">
        <div style={{ display: 'flex', gap: '16px', flexGrow: 1, flexWrap: 'wrap' }}>
          <div className="search-wrapper" style={{ width: '300px' }}>
            <Search className="search-icon" />
            <input
              type="text"
              placeholder="Search ref, payee, property..."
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
            <option value="All">All Categories</option>
            <option value="Rent">Rent Receipts</option>
            <option value="Maintenance">Maintenance Fees</option>
            <option value="Expense">General Expenses</option>
            <option value="Other">Other Flows</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="filter-select"
          >
            <option value="All">All Statuses</option>
            <option value="Completed">Completed</option>
            <option value="Pending">Pending</option>
            <option value="Failed">Failed</option>
          </select>
        </div>

        <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
          <PlusCircle size={18} />
          <span>Record Transaction</span>
        </button>
      </div>

      {/* 3. Ledger table */}
      {filteredTransactions.length === 0 ? (
        <div className="glass-card" style={{ padding: '80px', textAlign: 'center', color: 'var(--text-muted)' }}>
          <DollarSign size={48} style={{ margin: '0 auto 16px', opacity: 0.3 }} />
          <h3>No financial records found</h3>
          <p style={{ fontSize: '14px', marginTop: '6px' }}>Try adjusting ledger filters or record a new transaction.</p>
        </div>
      ) : (
        <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Reference ID</th>
                  <th>Property Asset</th>
                  <th>Payee / Source</th>
                  <th>Category</th>
                  <th>Posting Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Invoices</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map((tx) => (
                  <tr key={tx.id}>
                    <td style={{ fontWeight: '600', color: 'var(--color-primary)' }}>{tx.id.toUpperCase()}</td>
                    <td>{tx.propertyName}</td>
                    <td style={{ fontWeight: '500' }}>{tx.tenantName}</td>
                    <td>
                      <span style={{ fontSize: '12px', fontWeight: '550', color: 'var(--text-muted)' }}>
                        {tx.type}
                      </span>
                    </td>
                    <td>{tx.date}</td>
                    <td className={`tx-amount ${tx.amount > 0 ? 'income' : 'expense'}`} style={{ fontFamily: 'var(--font-heading)' }}>
                      {tx.amount > 0 ? `+$${tx.amount.toLocaleString()}` : `-$${Math.abs(tx.amount).toLocaleString()}`}
                    </td>
                    <td>
                      <span className={`status-badge status-${tx.status.toLowerCase()}`}>
                        {tx.status}
                      </span>
                    </td>
                    <td>
                      <button 
                        className="btn-secondary"
                        onClick={() => setSelectedInvoice(tx)}
                        style={{ padding: '6px 12px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}
                      >
                        <FileText size={12} />
                        <span>View Invoice</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. Modal Form: Log Transaction */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="glass-card modal-content">
            <div className="modal-header">
              <h2 style={{ fontSize: '20px', fontWeight: '700' }}>Log Ledger Transaction</h2>
              <button className="modal-close-btn" onClick={() => setIsModalOpen(false)}>✕</button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Linked Real-Estate Asset *</label>
                <select
                  required
                  value={propertyId}
                  onChange={(e) => setPropertyId(e.target.value)}
                  className="form-select"
                >
                  <option value="">-- Choose property --</option>
                  {properties.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.address})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Payee / Payor Full Name *</label>
                <input
                  type="text"
                  required
                  value={tenantName}
                  onChange={(e) => setTenantName(e.target.value)}
                  className="form-input"
                  placeholder="e.g. Alexandra Vance / City Power Board"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label>Transaction Category *</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="form-select"
                  >
                    <option value="Rent">Rent (Inflow)</option>
                    <option value="Maintenance">Maintenance Charge (Outflow)</option>
                    <option value="Expense">Operational Expense (Outflow)</option>
                    <option value="Other">Other (Adjustable)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Amount (USD) *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="form-input"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label>Posting Date *</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label>Posting Status *</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="form-select"
                  >
                    <option value="Completed">Completed</option>
                    <option value="Pending">Pending</option>
                    <option value="Failed">Failed</option>
                  </select>
                </div>
              </div>

              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Commit Ledger entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. Printable Interactive Invoice Popup */}
      {selectedInvoice && (
        <div className="modal-overlay">
          <div className="glass-card modal-content" style={{ maxWidth: '600px', padding: '0', overflow: 'hidden', border: '1px solid var(--border-color-hover)' }}>
            
            {/* Modal Control Panel */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 24px', backgroundColor: 'var(--bg-sidebar)', borderBottom: '1px solid var(--border-color)' }}>
              <span style={{ fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--color-primary)' }}>Receipt Invoice Reference</span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' }} onClick={() => window.print()}>
                  <Printer size={12} />
                  <span>Print</span>
                </button>
                <button className="modal-close-btn" style={{ fontSize: '16px' }} onClick={() => setSelectedInvoice(null)}>✕</button>
              </div>
            </div>

            {/* Visual Invoice Core */}
            <div style={{ padding: '40px', display: 'flex', flexDirection: 'column', gap: '32px', backgroundColor: 'var(--bg-card)' }}>
              
              {/* Header Branding */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h1 style={{ fontSize: '28px', fontWeight: '800', background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>
                    REMS
                  </h1>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Real Estate Solutions</span>
                </div>
                
                <div style={{ textAlign: 'right' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>INVOICE RECEIPT</h3>
                  <p style={{ fontSize: '12px', color: 'var(--color-primary)', fontWeight: '700', marginTop: '4px' }}># {selectedInvoice.id.toUpperCase()}</p>
                </div>
              </div>

              {/* Sender / Receiver metadata */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', fontSize: '13px', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)', padding: '20px 0' }}>
                <div>
                  <h4 style={{ color: 'var(--text-muted)', fontSize: '11px', textTransform: 'uppercase', marginBottom: '8px' }}>Properties Asset Context</h4>
                  <p style={{ fontWeight: '600', fontSize: '14px' }}>{selectedInvoice.propertyName}</p>
                  <p style={{ color: 'var(--text-muted)', marginTop: '2px', fontSize: '12px' }}>
                    {properties.find(p => p.id === selectedInvoice.propertyId)?.address || 'General Holding Unit'}
                  </p>
                </div>
                
                <div style={{ textAlign: 'right' }}>
                  <h4 style={{ color: 'var(--text-muted)', fontSize: '11px', textTransform: 'uppercase', marginBottom: '8px' }}>Payer / Billing Entity</h4>
                  <p style={{ fontWeight: '600', fontSize: '14px' }}>{selectedInvoice.tenantName}</p>
                  <p style={{ color: 'var(--text-muted)', marginTop: '2px', fontSize: '12px' }}>Posting Date: {selectedInvoice.date}</p>
                </div>
              </div>

              {/* Items Table */}
              <div>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                      <th style={{ textAlign: 'left', paddingBottom: '8px', color: 'var(--text-muted)', fontWeight: '600' }}>Itemized Description</th>
                      <th style={{ textAlign: 'center', paddingBottom: '8px', color: 'var(--text-muted)', fontWeight: '600' }}>Category</th>
                      <th style={{ textAlign: 'right', paddingBottom: '8px', color: 'var(--text-muted)', fontWeight: '600' }}>Line Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '16px 0' }}>
                        <p style={{ fontWeight: '600' }}>
                          {selectedInvoice.type === 'Rent' 
                            ? 'Residential Lease Settlement' 
                            : selectedInvoice.type === 'Maintenance' 
                              ? 'Operational Repair Services' 
                              : 'General Property Inflow/Bill Payment'}
                        </p>
                        <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                          Post transaction reference: {selectedInvoice.id}
                        </p>
                      </td>
                      <td style={{ textAlign: 'center', padding: '16px 0', fontWeight: '500' }}>{selectedInvoice.type}</td>
                      <td style={{ textAlign: 'right', padding: '16px 0', fontWeight: '700', fontFamily: 'var(--font-heading)' }}>
                        ${Math.abs(selectedInvoice.amount).toLocaleString()}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Totals Summary */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '2px solid var(--border-color)', paddingTop: '20px', marginTop: '10px' }}>
                <div>
                  <span className={`status-badge status-${selectedInvoice.status.toLowerCase()}`} style={{ fontSize: '12px', padding: '6px 12px' }}>
                    Payment Status: {selectedInvoice.status}
                  </span>
                </div>
                
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Amount Settled</span>
                  <h2 style={{ fontSize: '28px', fontWeight: '800', color: selectedInvoice.amount > 0 ? 'var(--color-success)' : 'var(--color-danger)', fontFamily: 'var(--font-heading)', marginTop: '4px' }}>
                    ${Math.abs(selectedInvoice.amount).toLocaleString()} <span style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: '400' }}>USD</span>
                  </h2>
                </div>
              </div>

              {/* Thank you note */}
              <div style={{ borderTop: '1px dashed var(--border-color)', paddingTop: '20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '11px' }}>
                <p>This is a system-generated electronic receipt issued by REMS Software System.</p>
                <p style={{ marginTop: '4px' }}>Nexus Group Holdings © 2026. All rights reserved.</p>
              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
};
