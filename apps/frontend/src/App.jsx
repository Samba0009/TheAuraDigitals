import { useState, useEffect } from 'react';
import CrmBoard from './components/CrmBoard';
import SalesSuite from './components/SalesSuite';
import MarketingHub from './components/MarketingHub';
import ClientPortal from './components/ClientPortal';

function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [masterSwitch, setMasterSwitch] = useState(true);
  const [backendStatus, setBackendStatus] = useState('Checking connection...');

  useEffect(() => {
    fetch('/health')
      .then(res => res.json())
      .then(data => setBackendStatus(data.status))
      .catch(err => setBackendStatus('Backend Disconnected'));
  }, []);

  return (
    <div className="flex h-screen bg-[#0f172a] text-slate-50 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between">
        <div className="p-6">
          <h1 className="text-2xl font-bold tracking-wider text-cyan-400 mb-8">
            AURA DIGITALS
          </h1>
          <nav className="space-y-4">
            <button onClick={() => setActiveTab('sales')} className={`w-full flex items-center space-x-3 text-slate-300 hover:text-white group ${activeTab === 'sales' ? 'text-white' : ''}`}>
              <span className={`bg-slate-800 flex-shrink-0 group-hover:bg-emerald-500 rounded-md p-2 transition-colors ${activeTab === 'sales' ? 'bg-emerald-600 shadow-lg shadow-emerald-500/50' : ''}`}>💰</span>
              <span className="font-semibold text-left">Sales Suite</span>
            </button>
            <button onClick={() => setActiveTab('crm')} className={`w-full flex items-center space-x-3 text-slate-300 hover:text-white group ${activeTab === 'crm' ? 'text-white' : ''}`}>
              <span className={`bg-slate-800 flex-shrink-0 group-hover:bg-blue-500 rounded-md p-2 transition-colors ${activeTab === 'crm' ? 'bg-blue-600 shadow-lg shadow-blue-500/50' : ''}`}>👥</span>
              <span className="font-semibold text-left">CRM Pipeline</span>
            </button>
            <button onClick={() => setActiveTab('overview')} className={`w-full flex items-center space-x-3 text-slate-300 hover:text-white group ${activeTab === 'overview' ? 'text-white' : ''}`}>
              <span className={`bg-slate-800 flex-shrink-0 group-hover:bg-cyan-500 rounded-md p-2 transition-colors ${activeTab === 'overview' ? 'bg-cyan-600 shadow-lg shadow-cyan-500/50' : ''}`}>📊</span>
              <span className="font-semibold text-left">Internal Overview</span>
            </button>
            <button onClick={() => setActiveTab('marketing')} className={`w-full flex items-center space-x-3 text-slate-300 hover:text-white group ${activeTab === 'marketing' ? 'text-white' : ''}`}>
              <span className={`bg-slate-800 flex-shrink-0 group-hover:bg-fuchsia-500 rounded-md p-2 transition-colors ${activeTab === 'marketing' ? 'bg-fuchsia-600 shadow-lg shadow-fuchsia-500/50' : ''}`}>📈</span>
              <span className="font-semibold text-left">Marketing Hub</span>
            </button>
            <div className="pt-4 mt-4 border-t border-slate-800"></div>
            <button onClick={() => setActiveTab('client-portal')} className={`w-full flex items-center space-x-3 text-slate-300 hover:text-white group ${activeTab === 'client-portal' ? 'text-white' : ''}`}>
              <span className={`bg-slate-800 flex-shrink-0 group-hover:bg-indigo-500 rounded-md p-2 transition-colors ${activeTab === 'client-portal' ? 'bg-indigo-600 shadow-lg shadow-indigo-500/50' : ''}`}>🌐</span>
              <span className="font-semibold text-left">Client Portal (Demo)</span>
            </button>
          </nav>
        </div>
        
        {/* Master Control */}
        <div className="p-6 border-t border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-slate-400 uppercase tracking-wider">Master Control</span>
            <button 
              onClick={() => setMasterSwitch(!masterSwitch)}
              className={`w-12 h-6 rounded-full flex items-center transition-colors duration-300 ${masterSwitch ? 'bg-cyan-500' : 'bg-slate-700'}`}
            >
              <div className={`w-4 h-4 rounded-full bg-white shadow-md transform transition-transform duration-300 mx-1 ${masterSwitch ? 'translate-x-6' : 'translate-x-0'}`}></div>
            </button>
          </div>
          <p className="text-xs text-slate-500 mt-2">Active Features: {masterSwitch ? 'All Enabled' : 'Restricted'}</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        {activeTab === 'overview' ? (
          <>
            <header className="flex justify-between items-center mb-10">
          <div>
            <h2 className="text-3xl font-bold">Dashboard Overview</h2>
            <div className="mt-2 flex items-center space-x-2 text-sm">
              <div className={`w-2 h-2 rounded-full ${backendStatus.includes('active') ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'bg-red-500 animate-pulse'}`}></div>
              <span className="text-slate-400 font-medium">API: {backendStatus}</span>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center font-bold shadow-lg">
              SA
            </div>
            <div>
              <p className="text-sm font-semibold">Super Admin</p>
              <p className="text-xs text-slate-400">Manage Platform</p>
            </div>
          </div>
        </header>

        {/* Widgets Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="glass-panel p-6">
            <h3 className="text-slate-400 font-semibold mb-2 text-sm uppercase">Monthly Revenue</h3>
            <div className="text-4xl font-bold text-white mb-2">$124,500</div>
            <p className="text-sm text-emerald-400 flex items-center">+14% from last month</p>
          </div>
          
          <div className="glass-panel p-6 border-cyan-500/30">
            <h3 className="text-slate-400 font-semibold mb-2 text-sm uppercase">Active Leads</h3>
            <div className="text-4xl font-bold text-cyan-400 mb-2">48</div>
            <p className="text-sm text-slate-400 flex items-center">Pipeline is healthy</p>
          </div>

          <div className="glass-panel p-6">
            <h3 className="text-slate-400 font-semibold mb-2 text-sm uppercase">Active Campaigns</h3>
            <div className="text-4xl font-bold text-white mb-2">3</div>
            <p className="text-sm text-emerald-400 flex items-center">ROAS: 2.4x avg</p>
          </div>
        </div>

        {/* Invoice Generator Mock */}
        <div className="mt-10 glass-panel p-8">
          <h3 className="text-xl font-bold mb-4 flex items-center">
            <span className="mr-3 text-blue-500">📄</span> 
            Quick Generate Invoice
          </h3>
          <p className="text-slate-400 mb-6 max-w-2xl">Create professional PDF invoices instantly. Integrates directly with Razorpay for automated link generation.</p>
          <div className="flex space-x-4">
            <button className="btn-primary">Generate PDF</button>
            <button className="btn-secondary">View History</button>
          </div>
        </div>
          </>
        ) : activeTab === 'sales' ? (
          <SalesSuite />
        ) : activeTab === 'crm' ? (
          <CrmBoard />
        ) : activeTab === 'marketing' ? (
          <MarketingHub />
        ) : (
          <ClientPortal />
        )}
      </main>
    </div>
  );
}

export default App;
