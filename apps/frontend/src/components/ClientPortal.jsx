import { useState, useEffect } from 'react';

export default function ClientPortal() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  const fetchPortalData = () => {
    // In a real app, 'alpha-corp' would be dynamic based on the logged-in client's session
    fetch('/api/v1/crm/client-portal/alpha-corp')
      .then(res => res.json())
      .then(fetchedData => {
        setData(fetchedData);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load client portal data', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchPortalData();
  }, []);

  const handleFileUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('clientId', 'alpha-corp');

    try {
      const res = await fetch('/api/v1/crm/deliverables/upload', {
        method: 'POST',
        body: formData
      });
      if (res.ok) {
        setSelectedFile(null);
        fetchPortalData(); // Refresh list after upload
      } else {
        alert('Upload failed.');
      }
    } catch (err) {
      console.error(err);
      alert('Upload error.');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 w-full h-full flex flex-col items-center justify-center relative">
        <div className="w-12 h-12 rounded-full border-4 border-cyan-500/30 border-t-cyan-500 animate-spin"></div>
        <p className="text-slate-400 mt-4 tracking-widest uppercase text-sm animate-pulse">Loading Portal...</p>
      </div>
    );
  }

  if (!data) {
    return <div className="p-8 text-red-400">Failed to load portal configuration.</div>;
  }

  return (
    <div className="flex-1 w-full h-full flex flex-col relative animate-in fade-in duration-500">
      <header className="mb-8 flex justify-between items-center bg-slate-800/20 p-6 rounded-2xl border border-slate-800/50 backdrop-blur shadow-lg">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-white mb-2 flex items-center">
             <span className="text-blue-500 mr-3">✦</span> {data.client_name || 'Client Portal'}
          </h2>
          <p className="text-slate-400 font-medium">Welcome back! Here is the latest on your project.</p>
        </div>
        <div className="flex items-center gap-3 bg-slate-900/50 p-3 rounded-xl border border-slate-700/50">
           <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-cyan-600 to-blue-500 flex items-center justify-center text-white font-bold text-lg shadow-md">
             {data.client_name ? data.client_name.charAt(0) : 'C'}
           </div>
           <div className="hidden sm:block">
             <div className="text-sm font-bold text-slate-200">Executive Access</div>
             <div className="text-xs text-emerald-400 flex items-center">
               <span className="w-2 h-2 rounded-full bg-emerald-400 mr-2 shadow-[0_0_8px_rgba(52,211,153,0.8)]"></span> Secure Session
             </div>
           </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 overflow-y-auto pb-8 custom-scrollbar">
        
        {/* Main Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Project Progress */}
          <div className="bg-slate-900/40 rounded-2xl p-6 border border-slate-800/60 shadow-xl overflow-hidden relative group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-3xl -mr-16 -mt-16 transition-opacity group-hover:opacity-100 opacity-50"></div>
            <h3 className="text-lg font-bold text-slate-100 mb-6 flex items-center">
               🚀 Current Project Status
            </h3>
            
            <div className="mb-4 flex justify-between items-end">
              <div>
                <div className="text-3xl font-bold text-white mb-1">{data.project_progress}% Connected</div>
                <div className="text-sm text-cyan-400 font-semibold">{data.current_phase || 'Development Phase'}</div>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-500 uppercase tracking-widest mb-1">Target Completion</div>
                <div className="text-sm text-slate-300 font-bold">{data.target_completion || 'Next Month'}</div>
              </div>
            </div>
            
            <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden shadow-inner">
              <div 
                className="h-full bg-gradient-to-r from-blue-600 to-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.5)] transition-all duration-1000 ease-out relative"
                style={{ width: `${data.project_progress}%` }}
              >
                <div className="absolute inset-0 bg-white/20 w-full h-full animate-[shimmer_2s_infinite]"></div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-800/50">
              <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Milestones</h4>
              <div className="space-y-4">
                {(data.milestones || []).map((milestone, idx) => (
                  <div key={idx} className="flex items-start">
                    <div className={`mt-1 flex-shrink-0 w-4 h-4 rounded-full border-2 ${milestone.completed ? 'bg-emerald-500 border-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]' : 'bg-transparent border-slate-600'} mr-4`}></div>
                    <div>
                      <div className={`text-sm font-bold ${milestone.completed ? 'text-slate-200' : 'text-slate-500'}`}>{milestone.title}</div>
                      <div className="text-xs text-slate-500 mt-1">{milestone.date}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Deliverables */}
          <div className="bg-slate-900/40 rounded-2xl p-6 border border-slate-800/60 shadow-xl">
             <h3 className="text-lg font-bold text-slate-100 mb-6 flex items-center">
               📁 Latest Deliverables
             </h3>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {(data.deliverables || []).map((file, idx) => (
                 <a key={idx} href="#" className="flex items-center p-4 bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 rounded-xl transition-all group hover:-translate-y-1 hover:shadow-lg hover:shadow-cyan-900/20">
                   <div className="w-10 h-10 bg-blue-900/40 text-blue-400 rounded-lg flex items-center justify-center mr-4 group-hover:scale-110 transition-transform text-lg">{file.icon || '📄'}</div>
                   <div className="flex-1 min-w-0">
                     <div className="text-sm font-bold text-slate-200 truncate">{file.name}</div>
                     <div className="text-xs text-slate-500">{file.size} • {file.date}</div>
                   </div>
                   <div className="text-slate-500 group-hover:text-cyan-400 ml-2">↓</div>
                 </a>

               ))}
               {(!data.deliverables || data.deliverables.length === 0) && (
                 <div className="col-span-2 p-6 text-center text-slate-500 dashed-border rounded-xl border border-dashed border-slate-700">No deliverables yet.</div>
               )}
             </div>
          </div>
        </div>

        {/* Side Column */}
        <div className="space-y-6">
          
          {/* Admin File Upload */}
          <div className="bg-slate-900 border-2 border-dashed border-fuchsia-500/30 rounded-2xl p-6 shadow-[0_0_15px_rgba(217,70,239,0.1)] relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-fuchsia-500 text-white text-[10px] font-bold px-2 py-1 rounded-bl-lg uppercase">Admin Toggle</div>
            <h3 className="text-lg font-bold text-fuchsia-400 mb-2 flex items-center">
              <span className="mr-2">⬆️</span> Upload Deliverable
            </h3>
            <p className="text-xs text-slate-400 mb-4">Upload a new document for this client directly to the backend.</p>
            <form onSubmit={handleFileUpload} className="space-y-3">
              <input 
                type="file" 
                onChange={e => setSelectedFile(e.target.files[0])}
                className="w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-fuchsia-500/10 file:text-fuchsia-400 hover:file:bg-fuchsia-500/20"
              />
              <button 
                type="submit" 
                disabled={!selectedFile || uploading}
                className="w-full py-2 bg-fuchsia-600 hover:bg-fuchsia-500 disabled:opacity-50 text-white font-bold rounded-xl transition-colors shadow-lg text-sm"
              >
                {uploading ? 'Uploading...' : 'Upload File'}
              </button>
            </form>
          </div>

          {/* Quick Contact */}
          <div className="bg-gradient-to-br from-blue-900/40 to-cyan-900/20 rounded-2xl p-6 border border-cyan-800/30 shadow-xl overflow-hidden relative">
            <div className="absolute -top-10 -right-10 text-9xl opacity-5">💬</div>
            <h3 className="text-lg font-bold text-white mb-2 relative z-10">Need Assistance?</h3>
            <p className="text-sm text-cyan-100/70 mb-6 relative z-10">Your dedicated account manager is available.</p>
            <div className="flex items-center mb-6 bg-slate-900/50 p-3 rounded-xl border border-slate-700/50">
              <div className="w-12 h-12 bg-slate-800 rounded-full mr-4 flex items-center justify-center text-xl overflow-hidden ring-2 ring-cyan-500/50">
                <img src={`https://ui-avatars.com/api/?name=${data.account_manager || 'AM'}&background=random`} alt="AM Profile" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-200">{data.account_manager || 'Sarah Jenkins'}</div>
                <div className="text-xs text-cyan-400">Account Manager</div>
              </div>
            </div>
            <button className="w-full py-3 bg-white text-blue-900 font-bold rounded-xl hover:bg-cyan-50 transition-colors shadow-lg active:scale-95 duration-200 relative z-10">
              Schedule Call
            </button>
          </div>

          {/* Invoices */}
          <div className="bg-slate-900/40 rounded-2xl p-6 border border-slate-800/60 shadow-xl">
            <h3 className="text-lg font-bold text-slate-100 mb-6 flex items-center justify-between">
              <span>💳 Billing</span>
              <span className="text-xs text-cyan-400 font-medium cursor-pointer hover:underline">View All</span>
            </h3>
            <div className="space-y-3">
              {(data.recent_invoices || []).map((inv, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 bg-slate-800/40 rounded-xl border border-slate-700/30">
                  <div>
                    <div className="text-sm font-bold text-slate-200">{inv.id}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{inv.date}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-white">{inv.amount}</div>
                    <div className={`text-xs font-bold mt-1 px-2 py-0.5 rounded-md inline-block ${inv.status === 'Paid' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                      {inv.status}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}
