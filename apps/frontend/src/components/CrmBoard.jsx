import { useState, useEffect } from 'react';

export default function CrmBoard() {
  const [pipeline, setPipeline] = useState([]);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [newLead, setNewLead] = useState({ name: '', company: '', email: '', value: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchLeads = () => {
    fetch('/api/v1/crm/leads')
      .then(res => {
        if (!res.ok) throw new Error('API failed');
        return res.json();
      })
      .then(data => {
        setPipeline(data.pipeline || []);
        setLeads(data.leads || []);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError('Make sure you ran the SQL script in Supabase and added your .env variables!');
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const handleCreateLead = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/v1/crm/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name: newLead.name, 
          company: newLead.company, 
          email: newLead.email, 
          value: parseInt(newLead.value || 0, 10),
          stage: 'New'
        })
      });
      if (!res.ok) throw new Error('Failed to create lead');
      
      setShowModal(false);
      setNewLead({ name: '', company: '', email: '', value: '' });
      fetchLeads();
    } catch (err) {
      alert("Creation Failed: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAdvanceStage = async (lead) => {
    if (lead.stage === 'Won' || lead.stage === 'Lost') return;
    
    // Find next linear stage
    let nextStage = '';
    if (lead.stage === 'New') nextStage = 'Contacted';
    else if (lead.stage === 'Contacted') nextStage = 'Proposal Sent';
    else if (lead.stage === 'Proposal Sent') nextStage = 'Won';
    
    if (nextStage) {
      try {
        const res = await fetch(`/api/v1/crm/leads/${lead.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ stage: nextStage })
        });
        if (res.ok) fetchLeads();
      } catch (err) {
        console.error("Failed to advance stage:", err);
      }
    }
  };

  const handleMarkLost = async (lead) => {
    try {
        const res = await fetch(`/api/v1/crm/leads/${lead.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ stage: 'Lost' })
        });
        if (res.ok) fetchLeads();
      } catch (err) {
        console.error("Failed to mark lost:", err);
      }
  };

  if (loading) return <div className="text-slate-400 p-8 flex items-center justify-center animate-pulse">Loading Pipeline...</div>;

  return (
    <div className="flex-1 w-full h-full flex flex-col relative">
      <header className="mb-8 flex justify-between items-center bg-slate-800/20 p-6 rounded-2xl border border-slate-800/50 backdrop-blur">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-white mb-2">Sales Pipeline</h2>
          <p className="text-slate-400">Track and advance high-value leads dynamically.</p>
        </div>
        <button onClick={() => setShowModal(true)} className="px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-bold rounded-xl hover:brightness-110 transition-all shadow-lg shadow-cyan-900/50 active:scale-[0.98] flex items-center">
          <span className="mr-2 text-xl font-light">+</span> New Lead
        </button>
      </header>

      {error ? (
        <div className="bg-red-950/40 border border-red-900/50 text-red-200 p-6 rounded-xl flex items-center shadow-lg">
          <span className="mr-4 text-2xl">⚠️</span> {error}
        </div>
      ) : (
        <div className="flex gap-6 overflow-x-auto pb-8 flex-1 custom-scrollbar">
          {pipeline.map(stage => {
            const stageLeads = leads.filter(l => l.stage === stage);
            return (
              <div key={stage} className="flex-shrink-0 w-80 flex flex-col">
                <div className="flex items-center justify-between mb-4 px-2">
                  <h3 className="font-bold text-slate-300 uppercase tracking-wider text-xs flex items-center">
                    {stage}
                    <div className={`ml-2 w-2 h-2 rounded-full ${stage === 'Won' ? 'bg-emerald-400' : stage === 'Lost' ? 'bg-red-500' : 'bg-cyan-500'}`}></div>
                  </h3>
                  <span className="bg-slate-800 text-xs py-1 px-3 rounded-full text-slate-400 font-semibold shadow-inner">{stageLeads.length}</span>
                </div>
                
                <div className="bg-slate-900/40 rounded-2xl p-4 flex-1 overflow-y-auto border border-slate-800/60 flex flex-col gap-3 min-h-[500px]">
                  {stageLeads.map(lead => (
                    <div key={lead.id} className="bg-slate-800 border-l-4 border-l-cyan-500 border border-slate-700/50 rounded-xl p-5 hover:-translate-y-1 hover:shadow-xl hover:shadow-cyan-900/20 transition-all group flex flex-col justify-between">
                      <div>
                        <h4 className="font-bold text-slate-100 group-hover:text-cyan-400 transition-colors text-lg truncate">{lead.name}</h4>
                        <p className="text-sm text-slate-400 mb-4 font-medium flex items-center">
                           🏢 {lead.company || 'Direct Contact'}
                        </p>
                      </div>
                      <div className="flex justify-between items-center mt-auto pt-4 border-t border-slate-700/50">
                        <span className="text-emerald-400 font-bold tracking-tight">
                          ₹{(lead.value || 0).toLocaleString('en-IN')}
                        </span>
                        
                        {stage !== 'Won' && stage !== 'Lost' && (
                          <div className="flex gap-2">
                            <button onClick={() => handleMarkLost(lead)} className="w-8 h-8 rounded-full bg-slate-700 hover:bg-red-500/20 hover:text-red-400 flex items-center justify-center text-xs font-bold text-slate-400 transition-colors" title="Mark Lost">
                              ✕
                            </button>
                            <button onClick={() => handleAdvanceStage(lead)} className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center text-xs font-bold text-white shadow-md hover:brightness-110 active:scale-95 transition-all" title="Advance Stage">
                              →
                            </button>
                          </div>
                        )}

                        {stage === 'Won' && (
                            <span className="text-xs font-bold bg-emerald-500/10 text-emerald-400 py-1 px-3 rounded-full border border-emerald-500/20">Closed Won</span>
                        )}
                        {stage === 'Lost' && (
                            <span className="text-xs font-bold bg-red-500/10 text-red-400 py-1 px-3 rounded-full border border-red-500/20">Closed Lost</span>
                        )}
                      </div>
                    </div>
                  ))}
                  
                  {stageLeads.length === 0 && (
                    <div className="flex flex-col items-center justify-center p-8 text-slate-500 h-32 border-2 border-dashed border-slate-800/50 rounded-xl bg-slate-900/30">
                      <span className="text-2xl mb-2 opacity-50">📥</span>
                      <span className="text-xs font-semibold uppercase tracking-wider">Empty</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* New Lead Modal Overlay */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 relative">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
              <h3 className="text-xl font-bold text-white flex items-center">
                <span className="text-cyan-500 mr-2">✦</span> Add New Lead
              </h3>
              <button type="button" onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white transition-colors p-2 text-xl font-bold rounded-full hover:bg-slate-800 w-10 h-10 flex items-center justify-center">✕</button>
            </div>
            
            <form onSubmit={handleCreateLead} className="p-6 flex flex-col gap-5">
              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label className="text-xs text-slate-400 uppercase font-semibold mb-2 block tracking-wider">Name *</label>
                  <input required type="text" value={newLead.name} onChange={e => setNewLead({...newLead, name: e.target.value})} className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500 transition-colors shadow-inner" placeholder="John Doe" />
                </div>
                <div>
                  <label className="text-xs text-slate-400 uppercase font-semibold mb-2 block tracking-wider">Company</label>
                  <input type="text" value={newLead.company} onChange={e => setNewLead({...newLead, company: e.target.value})} className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500 transition-colors shadow-inner" placeholder="Acme Inc" />
                </div>
              </div>
              
              <div>
                <label className="text-xs text-slate-400 uppercase font-semibold mb-2 block tracking-wider">Email</label>
                <input type="email" value={newLead.email} onChange={e => setNewLead({...newLead, email: e.target.value})} className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500 transition-colors shadow-inner" placeholder="john@acme.com" />
              </div>
              
              <div>
                <label className="text-xs text-slate-400 uppercase font-semibold mb-2 block tracking-wider">Estimated Value (₹) *</label>
                <input required type="number" value={newLead.value} onChange={e => setNewLead({...newLead, value: e.target.value})} className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500 transition-colors shadow-inner font-mono" placeholder="50000" />
              </div>
              
              <div className="mt-4 flex gap-4 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3 px-4 rounded-xl font-bold text-slate-300 bg-slate-800 hover:bg-slate-700 transition-colors">
                  Cancel
                </button>
                <button disabled={isSubmitting} type="submit" className={`flex-1 py-3 px-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-bold rounded-xl hover:brightness-110 disabled:opacity-50 transition-all shadow-lg shadow-cyan-900/50 ${isSubmitting ? 'animate-pulse' : ''}`}>
                  {isSubmitting ? 'Saving...' : 'Save Lead'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
