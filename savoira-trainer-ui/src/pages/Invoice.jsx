import { useEffect, useState } from "react";
import PortalLayout from "../layouts/PortalLayout";
import { getInvoices } from "../api/invoices";

export default function Invoice() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    invoice_number: '',
    client_name: '',
    project_title: '',
    days: '',
    gross_amount: '',
    tds_amount: '',
    net_amount: '',
    status: 'pending',
    training_date: ''
  });

  useEffect(() => {
    async function loadInvoices() {
      try {
        const data = await getInvoices();
        setInvoices(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }

    loadInvoices();
  }, []);

  const totalInvoiced = invoices.reduce(
    (sum, invoice) => sum + Number(invoice.gross_amount || 0),
    0
  );

  const totalPending = invoices.reduce(
    (sum, invoice) => sum + (invoice.status === "pending" ? Number(invoice.gross_amount || 0) : 0),
    0
  );

  const totalPaid = invoices.reduce(
    (sum, invoice) => sum + (invoice.status === "paid" ? Number(invoice.net_amount || 0) : 0),
    0
  );

  const totalOverdue = invoices.reduce(
    (sum, invoice) => sum + (invoice.status === "overdue" ? Number(invoice.gross_amount || 0) : 0),
    0
  );

  const monthlyChartData = invoices.reduce((acc, invoice) => {
    const date = invoice.training_date || invoice.created_at || invoice.paid_on;
    if (!date) return acc;

    const month = new Date(date).toLocaleString("en-US", {
      month: "short",
      year: "numeric",
    });

    acc[month] = (acc[month] || 0) + Number(invoice.gross_amount || 0);
    return acc;
  }, {});

  const chartMonths = Object.entries(monthlyChartData).slice(-6);

  return (
    <PortalLayout>
      <section className="section">
        <div className="page-header">
          <div className="page-header__main">
            <h1 className="page-header__title">Invoices</h1>
            <p className="page-header__subtitle">
              View your invoice performance, outstanding balances, and recent billing history.
            </p>
          </div>

          <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ New Invoice</button>
        </div>

        {loading ? (
          <p>Loading invoices…</p>
        ) : invoices.length > 0 ? (
          <div className="stack-md">
            <div className="grid-cards grid-cards--compact">
              <div className="card card--stat">
                <p className="text-eyebrow">Total Invoiced</p>
                <p className="text-card-h3">₹{totalInvoiced.toLocaleString()}</p>
              </div>
              <div className="card card--stat">
                <p className="text-eyebrow">Pending</p>
                <p className="text-card-h3">₹{totalPending.toLocaleString()}</p>
              </div>
              <div className="card card--stat">
                <p className="text-eyebrow">Paid This Month</p>
                <p className="text-card-h3">₹{totalPaid.toLocaleString()}</p>
              </div>
              <div className="card card--stat">
                <p className="text-eyebrow">Overdue</p>
                <p className="text-card-h3">₹{totalOverdue.toLocaleString()}</p>
              </div>
            </div>
 
              {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                  <div className="modal card--modal" onClick={(e) => e.stopPropagation()}>
                    <div className="profile-section__header">
                      <div>
                        <h3 className="profile-section__title">Create Invoice</h3>
                        <p className="profile-section__subtitle">Enter basic invoice details.</p>
                      </div>
                      <div>
                        <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Close</button>
                      </div>
                    </div>

                    <form onSubmit={(e) => {
                      e.preventDefault();
                      const newInvoice = {
                        id: Date.now(),
                        invoice_number: form.invoice_number || `INV-${Date.now()}`,
                        client_name: form.client_name || 'Client',
                        project_title: form.project_title,
                        days: form.days,
                        gross_amount: Number(form.gross_amount || 0),
                        tds_amount: Number(form.tds_amount || 0),
                        net_amount: Number(form.net_amount || 0),
                        status: form.status,
                        training_date: form.training_date || new Date().toISOString(),
                      };

                      const updated = [newInvoice, ...invoices];
                      setInvoices(updated);
                      // notify other pages (dashboard) about change
                      window.dispatchEvent(new CustomEvent('invoices:changed', { detail: updated }));
                      setShowModal(false);
                      setForm({ invoice_number: '', client_name: '', project_title: '', days: '', gross_amount: '', tds_amount: '', net_amount: '', status: 'pending', training_date: '' });
                    }}>
                      <div className="profile-field-grid">
                        <div className="profile-field">
                          <label className="profile-field__label">Invoice number</label>
                          <input className="input" value={form.invoice_number} onChange={(e) => setForm(f => ({ ...f, invoice_number: e.target.value }))} />
                        </div>

                        <div className="profile-field">
                          <label className="profile-field__label">Client</label>
                          <input className="input" value={form.client_name} onChange={(e) => setForm(f => ({ ...f, client_name: e.target.value }))} />
                        </div>

                        <div className="profile-field">
                          <label className="profile-field__label">Project title</label>
                          <input className="input" value={form.project_title} onChange={(e) => setForm(f => ({ ...f, project_title: e.target.value }))} />
                        </div>

                        <div className="profile-field">
                          <label className="profile-field__label">Days</label>
                          <input className="input" value={form.days} onChange={(e) => setForm(f => ({ ...f, days: e.target.value }))} />
                        </div>

                        <div className="profile-field">
                          <label className="profile-field__label">Gross amount</label>
                          <input className="input" type="number" value={form.gross_amount} onChange={(e) => setForm(f => ({ ...f, gross_amount: e.target.value }))} />
                        </div>

                        <div className="profile-field">
                          <label className="profile-field__label">TDS amount</label>
                          <input className="input" type="number" value={form.tds_amount} onChange={(e) => setForm(f => ({ ...f, tds_amount: e.target.value }))} />
                        </div>

                        <div className="profile-field">
                          <label className="profile-field__label">Net amount</label>
                          <input className="input" type="number" value={form.net_amount} onChange={(e) => setForm(f => ({ ...f, net_amount: e.target.value }))} />
                        </div>

                        <div className="profile-field">
                          <label className="profile-field__label">Status</label>
                          <select className="input" value={form.status} onChange={(e) => setForm(f => ({ ...f, status: e.target.value }))}>
                            <option value="pending">pending</option>
                            <option value="paid">paid</option>
                            <option value="overdue">overdue</option>
                          </select>
                        </div>

                        <div className="profile-field">
                          <label className="profile-field__label">Invoice date</label>
                          <input className="input" type="date" value={form.training_date} onChange={(e) => setForm(f => ({ ...f, training_date: e.target.value }))} />
                        </div>
                      </div>

                      <div style={{ marginTop: '16px', display: 'flex', gap: '12px' }}>
                        <button className="btn btn-primary" type="submit">Create</button>
                        <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

            <div className="card invoice-chart-card">
              <div className="profile-section__header">
                <div>
                  <h3 className="profile-section__title">Invoiced vs Received</h3>
                  <p className="profile-section__subtitle">
                    Monthly invoiced amounts by available date data.
                  </p>
                </div>
              </div>

              {chartMonths.length > 0 ? (
                <div className="invoice-chart-grid">
                  {chartMonths.map(([month, amount]) => {
                    const height = Math.min(100, Math.max(8, (amount / Math.max(...Object.values(monthlyChartData))) * 100));
                    return (
                      <div key={month} className="invoice-chart-bar">
                        <div className="invoice-chart-bar__fill" style={{ height: `${height}%` }} />
                        <span>{month}</span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p>TODO: display monthly invoiced chart when monthly date data is available.</p>
              )}
            </div>

            <div className="card invoice-table-card">
              <table className="table">
                <thead>
                  <tr>
                    <th>Invoice Number</th>
                    <th>Client</th>
                    <th>Project Title</th>
                    <th>Days</th>
                    <th>Gross Amount</th>
                    <th>TDS</th>
                    <th>Net Amount</th>
                    <th>Status</th>
                    <th>Invoice Date</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((invoice) => (
                    <tr key={invoice.id}>
                      <td>{invoice.invoice_number}</td>
                      <td>{invoice.client_name || invoice.client_id || "Unknown"}</td>
                      <td>{invoice.project_title}</td>
                      <td>{invoice.days}</td>
                      <td>₹{Number(invoice.gross_amount || 0).toLocaleString()}</td>
                      <td>₹{Number(invoice.tds_amount || 0).toLocaleString()}</td>
                      <td>₹{Number(invoice.net_amount || 0).toLocaleString()}</td>
                      <td>
                        <span className={`badge invoice-status-pill invoice-status-pill--${invoice.status}`}>
                          {invoice.status}
                        </span>
                      </td>
                      <td>{new Date(invoice.training_date || invoice.created_at || invoice.paid_on).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <p>No invoices found.</p>
        )}
      </section>
    </PortalLayout>
  );
}
