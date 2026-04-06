import { useState, useEffect } from 'react';

export default function MarketingHub() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [channel, setChannel] = useState('email');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [triggerStatus, setTriggerStatus] = useState('');
  
  const [signals, setSignals] = useState([]);
  const [signalsError, setSignalsError] = useState('');
  const [campaigns, setCampaigns] = useState([]);

  const fetchMetrics = () => {
    fetch('/api/v1/marketing/ads/metrics')
      .then(res => res.json())
      .then(data => {
        if (data.error) throw new Error(data.error);
        setMetrics(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError('Failed to load marketing metrics. Note: Backend requires Mongoose/MongoDB logic fully bypassed or running!');
        setLoading(false);
      });
  };

  const fetchSignals = () => {
    fetch('/api/v1/marketing/signals')
      .then(res => res.json())
      .then(data => {
        if (!data.error) setSignals(data);
        else setSignalsError(data.error);
      })
      .catch(err => {
        setSignalsError('Signal stream disconnected.');
        console.error("Signal Fetch Error:", err);
      });
  };

  const fetchCampaigns = () => {
    fetch('/api/v1/marketing/campaigns')
      .then(res => res.json())
      .then(data => setCampaigns(data))
      .catch(err => console.error(err));
  };

  useEffect(() => {
    fetchMetrics();
    fetchSignals();
    fetchCampaigns();
    
    // Auto-poll every 10 seconds
    const interval = setInterval(() => {
      fetchSignals();
    }, 10000);
    
    return () => clearInterval(interval);
  }, []);

  const handleTriggerCampaign = async (e) => {
    e.preventDefault();
    if (!message) return;
    
    setTriggerStatus('Sending...');
    try {
      const res = await fetch('/api/v1/marketing/campaigns/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channel, message, subject })
      });
      
      const data = await res.json();
      if (res.ok) {
        setTriggerStatus(`✅ ${data.message}`);
        setMessage('');
        setSubject('');
        fetchCampaigns();
        setTimeout(() => setTriggerStatus(''), 5000);
      } else {
        setTriggerStatus('❌ Error triggering campaign.');
      }
    } catch (err) {
      console.error(err);
      setTriggerStatus('❌ Network error.');
    }
  };

  if (loading) return <div className="text-slate-400 p-8 flex items-center justify-center animate-pulse">Aggregating Global Ads...</div>;

  return (
    <div className="flex-1 w-full flex flex-col gap-6">
      <header className="mb-4 flex justify-between items-center bg-slate-800/20 p-6 rounded-2xl border border-slate-800/50 backdrop-blur">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-white mb-2">Marketing Hub</h2>
          <p className="text-slate-400">Real-time Ad Metrics and Outbound Campaign Dispatcher.</p>
        </div>
      </header>

      {error && (
        <div className="bg-red-950/40 border border-red-900/50 text-red-200 p-6 rounded-xl flex items-center shadow-lg mb-4">
          <span className="mr-4 text-2xl">⚠️</span> {error}
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-900/40 p-6 rounded-2xl border-blue-500/50 border-t-4 shadow-lg shadow-blue-900/10">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-slate-400 font-semibold text-sm uppercase tracking-wider flex items-center">
              <span className="mr-2">🔵</span> Meta Ads (Facebook/Instagram)
            </h3>
            <span className="bg-blue-600 border border-blue-500 rounded-full py-1 px-3 text-xs font-bold shadow-[0_0_12px_rgba(37,99,235,0.6)]">Active</span>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-800/30 p-4 rounded-xl border border-slate-800">
              <p className="text-xs text-slate-500 mb-1 font-bold uppercase tracking-widest">Total Spend</p>
              <p className="text-2xl font-black text-white">${metrics?.meta_ads?.spend || 0}</p>
            </div>
            <div className="bg-slate-800/30 p-4 rounded-xl border border-slate-800">
              <p className="text-xs text-slate-500 mb-1 font-bold uppercase tracking-widest">Global ROAS</p>
              <p className="text-2xl font-black text-emerald-400">{metrics?.meta_ads?.roas || '0.0'}x</p>
            </div>
            <div className="bg-slate-800/30 p-4 rounded-xl border border-slate-800 col-span-2 flex items-center justify-between">
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Net Conversions</p>
              <p className="text-3xl font-black text-cyan-400">{metrics?.meta_ads?.conversions || 0}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-slate-900/40 p-6 rounded-2xl border-red-500/50 border-t-4 shadow-lg shadow-red-900/10">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-slate-400 font-semibold text-sm uppercase tracking-wider flex items-center">
              <span className="mr-2">🔴</span> Google Search Network
            </h3>
            <span className="bg-emerald-600 border border-emerald-500 rounded-full py-1 px-3 text-xs font-bold shadow-[0_0_12px_rgba(52,211,153,0.6)]">Optimized</span>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-800/30 p-4 rounded-xl border border-slate-800">
              <p className="text-xs text-slate-500 mb-1 font-bold uppercase tracking-widest">Total Spend</p>
              <p className="text-2xl font-black text-white">${metrics?.google_ads?.spend || 0}</p>
            </div>
            <div className="bg-slate-800/30 p-4 rounded-xl border border-slate-800">
              <p className="text-xs text-slate-500 mb-1 font-bold uppercase tracking-widest">Avg CPC</p>
              <p className="text-2xl font-black text-amber-400">${metrics?.google_ads?.cpc || '0.00'}</p>
            </div>
            <div className="bg-slate-800/30 p-4 rounded-xl border border-slate-800 col-span-2 flex items-center justify-between">
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Impressions</p>
              <p className="text-3xl font-black text-cyan-400">{(metrics?.google_ads?.impressions || 0).toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mt-4">
        {/* Campaign Triggers */}
        <div className="xl:col-span-1 bg-slate-900/40 border border-slate-800/60 p-6 rounded-2xl flex flex-col shadow-xl shadow-black/20">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center tracking-tight">
            <span className="mr-3 text-fuchsia-500 text-2xl">🚀</span> Outbound Dispatcher
          </h3>
          <form onSubmit={handleTriggerCampaign} className="flex flex-col gap-5">
            <div>
              <label className="text-xs text-slate-400 uppercase font-semibold mb-2 block tracking-wider">Communication Channel</label>
              <select 
                value={channel} 
                onChange={e => setChannel(e.target.value)} 
                className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-fuchsia-500 transition-colors shadow-inner appearance-none"
              >
                <option value="email">Email Campaign (Sendgrid)</option>
                <option value="sms">Global SMS (Twilio)</option>
                <option value="meta_dm">Instagram/Facebook DM</option>
              </select>
            </div>
            {channel === 'email' && (
              <div>
                <label className="text-xs text-slate-400 uppercase font-semibold mb-2 block tracking-wider">Subject Line</label>
                <input 
                  type="text"
                  value={subject} 
                  onChange={e => setSubject(e.target.value)} 
                  className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-fuchsia-500 transition-colors shadow-inner" 
                  placeholder="e.g. Special Offer from Aura Digitals"
                />
              </div>
            )}
            <div>
              <label className="text-xs text-slate-400 uppercase font-semibold mb-2 block tracking-wider">Payload / Message</label>
              <textarea 
                value={message} 
                onChange={e => setMessage(e.target.value)} 
                className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-fuchsia-500 transition-colors shadow-inner h-32 resize-none" 
                placeholder="Type your strategic outbound message here..."
              />
            </div>
            <div className="flex items-center justify-between">
              <button type="submit" className="px-6 py-3 bg-gradient-to-r from-fuchsia-600 to-purple-600 text-white font-bold rounded-xl hover:brightness-110 transition-all shadow-lg shadow-purple-900/50 active:scale-[0.98]">
                Deploy Campaign
              </button>
              {triggerStatus && (
                <span className="text-sm font-semibold animate-pulse text-indigo-300 bg-indigo-900/40 px-3 py-1 rounded-full border border-indigo-500/50">
                  {triggerStatus}
                </span>
              )}
            </div>
          </form>
        </div>

        {/* Campaign History Log */}
        <div className="xl:col-span-1 bg-slate-900/40 border border-slate-800/60 p-6 rounded-2xl flex flex-col shadow-xl shadow-black/20">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-white tracking-tight">Campaign History</h3>
            <span className="text-xs text-fuchsia-400 font-semibold uppercase tracking-wider border border-fuchsia-500/30 bg-fuchsia-500/10 px-2 py-1 rounded">Dispatched</span>
          </div>
          
          <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-3 max-h-[400px]">
             {(!campaigns || campaigns.length === 0) ? (
               <div className="flex flex-col items-center justify-center p-8 opacity-40 h-full border border-dashed border-slate-700 rounded-xl">
                 <span className="text-2xl mb-2">✉️</span>
                 <span className="text-xs font-bold uppercase tracking-widest text-slate-400">No campaigns yet.</span>
               </div>
             ) : (
               campaigns.map((camp, idx) => (
                 <div key={idx} className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 flex flex-col gap-2 hover:bg-slate-800 transition-colors border-l-4 border-l-fuchsia-500">
                   <div className="flex justify-between items-start">
                     <h4 className="font-bold text-slate-200 text-sm">{camp.subject}</h4>
                     <span className="text-[10px] text-slate-500">{new Date(camp.created_at).toLocaleDateString()}</span>
                   </div>
                   <div className="text-xs text-slate-400 line-clamp-1">{camp.message}</div>
                   <div className="flex items-center gap-4 mt-2 border-t border-slate-700/50 pt-2">
                     <span className="text-[10px] font-bold text-fuchsia-400 uppercase tracking-widest bg-fuchsia-500/10 px-2 py-0.5 rounded">
                       {camp.target_count} Recipients
                     </span>
                     <span className="text-[10px] text-emerald-400 font-bold tracking-widest uppercase items-center flex">
                       <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full mr-1.5"></div> {camp.status}
                     </span>
                   </div>
                 </div>
               ))
             )}
          </div>
        </div>

        {/* Global Activity Log */}
        <div className="xl:col-span-2 bg-slate-900/40 border border-slate-800/60 p-6 rounded-2xl flex flex-col shadow-xl shadow-black/20">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-white tracking-tight">Signal Stream</h3>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Live Polling</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]"></span>
            </div>
          </div>
          
          <div className="flex-1 flex flex-col border border-slate-800/80 rounded-xl bg-slate-900/50 shadow-inner overflow-hidden max-h-[350px]">
            {signalsError ? (
              <div className="p-4 text-xs text-red-400 opacity-80 border-b border-red-500/20 bg-red-950/20">{signalsError} Ensure `meta_webhooks` table exists in Supabase.</div>
            ) : null}
            
            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar flex flex-col gap-3">
              {signals.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-8 opacity-40 h-full">
                  <span className="text-2xl mb-2">📡</span>
                  <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Awaiting Signals...</span>
                </div>
              ) : (
                signals.map((sig) => (
                  <div key={sig.id} className="bg-slate-800/70 border border-slate-700/50 rounded-lg p-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 rounded">Incoming Hook</span>
                      <span className="text-xs text-slate-500">{new Date(sig.created_at).toLocaleTimeString()}</span>
                    </div>
                    <pre className="text-[10px] text-slate-300 font-mono bg-slate-950/50 p-3 rounded-md overflow-x-auto whitespace-pre-wrap border border-slate-800/80">
                      {JSON.stringify(sig.payload, null, 2)}
                    </pre>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
