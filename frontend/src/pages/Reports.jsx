import React, { useState, useEffect } from 'react';
import { MdDownload, MdRefresh } from 'react-icons/md';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { reportApi } from '../services/api';
import StatusBadge from '../components/StatusBadge';

const COLORS = ['#00d4a8', '#ff4444', '#ffb347', '#4a9eff', '#a78bfa'];

const Reports = () => {
  const [activeTab, setActiveTab] = useState('inventory');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const endpoints = {
    inventory: '/api/reports/inventory',
    inspections_pending: '/api/reports/inspections/pending',
    inspections_completed: '/api/reports/inspections/completed',
    inspections_overdue: '/api/reports/inspections/overdue',
    compliance: '/api/reports/compliance/status',
    expired: '/api/reports/compliance/expired',
    upcoming: '/api/reports/compliance/upcoming',
    maintenance: '/api/reports/maintenance/history',
  };

  const load = async (tab = activeTab) => {
    setLoading(true); setData(null);
    try {
      const res = await reportApi.get(endpoints[tab]);
      setData(res.data);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(activeTab); }, [activeTab]);

  const exportFile = async (type) => {
    const reportType = activeTab.startsWith('inspection') ? 'inspections' : activeTab === 'maintenance' ? 'maintenance' : 'inventory';
    try {
      const res = await reportApi.get(`/api/reports/export/${type}?type=${reportType}`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url; a.download = `${reportType}-report.${type}`; a.click();
      URL.revokeObjectURL(url);
    } catch { alert('Export failed'); }
  };

  const tabs = [
    { key: 'inventory', label: '📦 Inventory' },
    { key: 'inspections_pending', label: '📋 Pending' },
    { key: 'inspections_completed', label: '✅ Completed' },
    { key: 'inspections_overdue', label: '⏰ Overdue' },
    { key: 'compliance', label: '🛡️ Compliance' },
    { key: 'expired', label: '❌ Expired' },
    { key: 'upcoming', label: '⚠️ Upcoming' },
    { key: 'maintenance', label: '🔧 Maintenance' },
  ];

  const renderContent = () => {
    if (loading) return <div className="loading"><div className="spinner" /></div>;
    if (!data) return <div className="empty-state"><div className="empty-icon">📊</div><p>No data available</p></div>;

    if (activeTab === 'inventory') {
      const byStatus = data.summary?.byStatus || {};
      const byType = data.summary?.byType || {};
      const chartStatus = Object.entries(byStatus).map(([name, value]) => ({ name, value }));
      const chartType = Object.entries(byType).map(([name, count]) => ({ name: name === 'dry_chemical' ? 'Dry Chem' : name.toUpperCase(), count }));

      return (
        <>
          <div className="stats-grid mb-6" style={{gridTemplateColumns:'repeat(4,1fr)'}}>
            {[
              { label: 'Total', value: data.summary?.total || 0, color: 'var(--blue)' },
              { label: 'Active', value: byStatus.active || 0, color: 'var(--green)' },
              { label: 'Expired', value: byStatus.expired || 0, color: 'var(--fire)' },
              { label: 'Maintenance', value: byStatus.under_maintenance || 0, color: 'var(--amber)' },
            ].map(s => (
              <div className="stat-card" key={s.label}>
                <div className="stat-info"><div className="stat-value" style={{color:s.color}}>{s.value}</div><div className="stat-label">{s.label}</div></div>
              </div>
            ))}
          </div>
          <div className="grid-2 mb-6">
            <div className="card">
              <div className="card-header"><div className="card-title">By Status</div></div>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart><Pie data={chartStatus} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value">
                  {chartStatus.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                </Pie><Tooltip contentStyle={{background:'var(--bg-elevated)',border:'1px solid var(--border)',borderRadius:8,color:'var(--text-primary)'}} /><Legend wrapperStyle={{fontSize:12,color:'var(--text-secondary)'}} /></PieChart>
              </ResponsiveContainer>
            </div>
            <div className="card">
              <div className="card-header"><div className="card-title">By Type</div></div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={chartType} barSize={28}><XAxis dataKey="name" tick={{fill:'var(--text-secondary)',fontSize:11}} axisLine={false} tickLine={false} /><YAxis tick={{fill:'var(--text-secondary)',fontSize:11}} axisLine={false} tickLine={false} /><Tooltip contentStyle={{background:'var(--bg-elevated)',border:'1px solid var(--border)',borderRadius:8,color:'var(--text-primary)'}} /><Bar dataKey="count" fill="var(--fire)" radius={[6,6,0,0]} /></BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      );
    }

    if (activeTab === 'compliance') {
      return (
        <div className="stats-grid">
          {[
            { label: 'Total', value: data.total || 0, color: 'var(--blue)' },
            { label: 'Compliant', value: data.compliant || 0, color: 'var(--green)' },
            { label: 'Non-Compliant', value: data.nonCompliant || 0, color: 'var(--fire)' },
            { label: 'Compliance Rate', value: data.complianceRate || '0%', color: 'var(--amber)' },
          ].map(s => (
            <div className="stat-card" key={s.label}>
              <div className="stat-info"><div className="stat-value" style={{color:s.color,fontSize:22}}>{s.value}</div><div className="stat-label">{s.label}</div></div>
            </div>
          ))}
        </div>
      );
    }

    const items = data.extinguishers || data.inspections || data.maintenanceLogs || [];
    if (!items.length) return <div className="empty-state"><div className="empty-icon">📋</div><p>No records found</p></div>;

    const keys = Object.keys(items[0]).filter(k => !['id','createdAt','updatedAt','createdBy','inspectorId','scheduledBy'].includes(k));
    return (
      <div className="table-wrapper">
        <table>
          <thead><tr>{keys.map(k => <th key={k}>{k.replace(/([A-Z])/g,' $1').trim()}</th>)}</tr></thead>
          <tbody>
            {items.map((item, i) => (
              <tr key={i}>
                {keys.map(k => (
                  <td key={k}>{k === 'status' || k === 'result' ? <StatusBadge value={item[k]} /> : String(item[k] ?? '—')}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">Reports</div><div className="page-subtitle">Real-time fire safety analytics</div></div>
        <div className="flex-center">
          <button className="btn btn-secondary" onClick={() => load()}><MdRefresh /> Refresh</button>
          <button className="btn btn-secondary" onClick={() => exportFile('csv')}><MdDownload /> CSV</button>
          <button className="btn btn-primary" onClick={() => exportFile('pdf')}><MdDownload /> PDF</button>
        </div>
      </div>

      <div className="flex-center mb-6" style={{gap:6, flexWrap:'wrap'}}>
        {tabs.map(t => (
          <button key={t.key} className={`btn ${activeTab === t.key ? 'btn-primary' : 'btn-secondary'} btn-sm`} onClick={() => setActiveTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="card">{renderContent()}</div>
    </div>
  );
};

export default Reports;
