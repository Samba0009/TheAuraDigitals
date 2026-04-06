import { useState, useEffect } from 'react';

export default function SalesSuite() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [newClient, setNewClient] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [leads, setLeads] = useState([]);

  const fetchSales = () => {
    fetch('/api/v1/sales/overview')
      .then(res => res.json())
      .then(data => {
        if (data.error) throw new Error(data.error);
        setMetrics(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError('Ensure you ran sales-schema.sql in Supabase and have credentials set!');
        setLoading(false);
      });
  };

  const fetchLeads = () => {
    fetch('/api/v1/crm/leads')
      .then(res => res.json())
      .then(data => {
         if (data.leads) setLeads(data.leads.filter(l => l.stage !== 'Lost'));
      })
      .catch(console.error);
  };

  useEffect(() => {
    fetchSales();
    fetchLeads();
  }, []);

  const handleLeadSelect = (e) => {
    const selectedId = e.target.value;
    if (selectedId === 'walkin') {
       setNewClient('');
       setNewEmail('');
       return;
    }
    const lead = leads.find(l => l.id.toString() === selectedId);
    if (lead) {
       setNewClient(lead.name || '');
       setNewEmail(lead.email || '');
    }
  };

  const handleCreateInvoice = async (e) => {
    e.preventDefault();
    if (!newClient || !newEmail || !newAmount) {
      setError('Please fill in Client Name, Email, and Amount.');
      return;
    }
    
    try {
      const res = await fetch('/api/v1/sales/invoice/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ client_name: newClient, client_email: newEmail, amount: parseInt(newAmount, 10), description: newDescription })
      });
      if (res.ok) {
        setNewClient('');
        setNewEmail('');
        setNewDescription('');
        setNewAmount('');
        setError('');
        fetchSales();
      } else {
        const errorData = await res.json();
        setError(errorData.error || `Failed to save invoice.`);
      }
    } catch (err) {
      console.error(err);
      setError('Network error connecting to backend API.');
    }
  };

  if (loading) return <div className="text-slate-400 p-8 flex items-center justify-center animate-pulse">Loading Sales Dashboard...</div>;

  return (
    <div className="flex-1 w-full flex flex-col gap-6">
      <header className="mb-4 flex justify-between items-center bg-slate-800/20 p-6 rounded-2xl border border-slate-800/50 backdrop-blur">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-white mb-2">Sales Suite</h2>
          <p className="text-slate-400">Track revenue, generate invoices, and monitor business health.</p>
        </div>
      </header>

      {error && (
        <div className="bg-red-950/40 border border-red-900/50 text-red-200 p-6 rounded-xl flex items-center shadow-lg">
          <span className="mr-4 text-2xl">⚠️</span> {error}
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900/40 p-6 rounded-2xl border-emerald-500/50 border-t-4 shadow-lg shadow-emerald-900/10">
          <h3 className="text-slate-400 font-semibold mb-2 text-sm uppercase tracking-wider flex items-center">
            <span className="mr-2">💰</span> Total Collected
          </h3>
          <div className="text-4xl font-black text-emerald-400 mb-2">₹{(metrics?.revenue || 0).toLocaleString('en-IN')}</div>
        </div>
        
        <div className="bg-slate-900/40 p-6 rounded-2xl border-amber-500/50 border-t-4 shadow-lg shadow-amber-900/10">
          <h3 className="text-slate-400 font-semibold mb-2 text-sm uppercase tracking-wider flex items-center">
            <span className="mr-2">⏳</span> Pending Revenue
          </h3>
          <div className="text-4xl font-black text-amber-400 mb-2">₹{(metrics?.outstanding || 0).toLocaleString('en-IN')}</div>
        </div>
        
        <div className="bg-slate-900/40 p-6 rounded-2xl border-blue-500/50 border-t-4 shadow-lg shadow-blue-900/10">
          <h3 className="text-slate-400 font-semibold mb-2 text-sm uppercase tracking-wider flex items-center">
            <span className="mr-2">📄</span> Total Invoices
          </h3>
          <div className="text-4xl font-black text-blue-400 mb-2">{metrics?.total_invoices || 0}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-4">
        {/* Invoice Generator */}
        <div className="xl:col-span-1 bg-slate-900/40 border border-slate-800/60 p-6 rounded-2xl flex flex-col shadow-xl shadow-black/20 h-fit">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center tracking-tight">
            <span className="mr-3 text-cyan-500 text-2xl">🧾</span> New Invoice
          </h3>
          <form onSubmit={handleCreateInvoice} className="flex flex-col gap-5">
            <div>
              <label className="text-xs text-slate-400 uppercase font-semibold mb-2 block tracking-wider">Select CRM Lead</label>
              <select 
                onChange={handleLeadSelect}
                className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500 transition-colors shadow-inner appearance-none mb-2"
              >
                <option value="walkin">-- Custom / Walk-in --</option>
                {leads.map(l => (
                   <option key={l.id} value={l.id}>{l.name} ({l.company || 'Direct'})</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-slate-400 uppercase font-semibold mb-2 block tracking-wider">Client Name</label>
                <input 
                  type="text" 
                  value={newClient} 
                  onChange={e => setNewClient(e.target.value)} 
                  className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500 transition-colors shadow-inner" 
                  placeholder="e.g. Acme Corp"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 uppercase font-semibold mb-2 block tracking-wider">Client Email</label>
                <input 
                  type="email" 
                  value={newEmail} 
                  onChange={e => setNewEmail(e.target.value)} 
                  className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500 transition-colors shadow-inner" 
                  placeholder="client@example.com"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-slate-400 uppercase font-semibold mb-2 block tracking-wider">Description</label>
              <input 
                type="text" 
                value={newDescription} 
                onChange={e => setNewDescription(e.target.value)} 
                className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500 transition-colors shadow-inner" 
                placeholder="e.g. Social Media Management Retainer"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 uppercase font-semibold mb-2 block tracking-wider">Invoice Amount (₹)</label>
              <input 
                type="number" 
                value={newAmount} 
                onChange={e => setNewAmount(e.target.value)} 
                className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500 transition-colors shadow-inner font-mono" 
                placeholder="e.g. 50000"
              />
            </div>
            <button type="submit" className="mt-4 px-4 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-bold rounded-xl hover:brightness-110 transition-all shadow-lg shadow-cyan-900/50 active:scale-[0.98]">
              Generate & Save Links
            </button>
          </form>
        </div>

        {/* Invoice Table */}
        <div className="xl:col-span-2 bg-slate-900/40 border border-slate-800/60 p-6 rounded-2xl flex flex-col shadow-xl shadow-black/20 overflow-hidden">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-white tracking-tight">Invoice History</h3>
            <span className="text-sm font-semibold text-slate-400 px-3 py-1 bg-slate-800 rounded-full">Recent</span>
          </div>
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left text-sm text-slate-400 whitespace-nowrap">
              <thead className="text-xs text-slate-500 uppercase font-bold tracking-wider bg-slate-800/40">
                <tr>
                  <th className="px-5 py-4 rounded-tl-xl w-1/3">Client</th>
                  <th className="px-5 py-4">Total Amount</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 rounded-tr-xl">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {metrics?.invoices?.map(inv => (
                  <tr key={inv.id} className="hover:bg-slate-800/30 transition-colors group">
                    <td className="px-5 py-4 font-semibold text-slate-200">{inv.client_name}</td>
                    <td className="px-5 py-4 font-mono text-cyan-400">₹{inv.amount.toLocaleString('en-IN')}</td>
                    <td className="px-5 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide shadow-sm border ${
                        inv.status === 'Paid' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                        inv.status === 'Overdue' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 
                        'bg-amber-500/10 text-amber-400 border-amber-500/20'
                      }`}>
                        {inv.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-4">
                        <a href={inv.payment_link} target="_blank" rel="noreferrer" className="inline-flex items-center text-blue-400 hover:text-cyan-400 font-medium transition-colors">
                          View Link <span className="ml-1 opacity-0 group-hover:opacity-100 transition-opacity">↗</span>
                        </a>
                        <a href={`/api/v1/sales/invoice/${inv.id}/download`} download className="inline-flex items-center text-emerald-400 hover:text-emerald-300 font-medium transition-colors">
                          📄 Download PDF 
                        </a>
                      </div>
                    </td>
                  </tr>
                ))}
                {(!metrics?.invoices || metrics.invoices.length === 0) && (
                  <tr>
                    <td colSpan="4" className="text-center py-12 text-slate-500">
                      <div className="flex flex-col items-center opacity-60">
                        <span className="text-3xl mb-3">🗂️</span>
                        <span className="text-xs uppercase tracking-widest font-bold">No Invoices Found</span>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
