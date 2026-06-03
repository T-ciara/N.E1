import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MdFireExtinguisher, MdAssignment, MdBuild, MdWarning } from 'react-icons/md';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { extApi, inspectionApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';

const COLORS = ['#00d4a8', '#ff4444', '#ffb347', '#4a9eff', '#a78bfa'];

const Dashboard = () => {
  const { user } = useAuth();
  const [extinguishers, setExtinguishers] = useState([]);
  const [inspections, setInspections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [extRes, insRes] = await Promise.all([
          extApi.get('/api/extinguishers?limit=100'),
          inspectionApi.get('/api/inspections?limit=100'),
        ]);
        setExtinguishers(extRes.data.extinguishers || []);
        setInspections(insRes.data.inspections || []);
      } catch {}
      setLoading(false);
    };
    load();
  }, []);

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  const today = new Date().toISOString().split('T')[0];
  const active = extinguishers.filter((e) => e.status === 'active').length;
  const expired = extinguishers.filter((e) => e.expiryDate < today || e.status === 'expired').length;
  const pending = inspections.filter((i) => i.status === 'pending').length;
  const overdue = inspections.filter((i) => i.status === 'pending' && i.scheduledDate < today).length;

  const statusData = [
    { name: 'Active', value: extinguishers.filter(e => e.status === 'active').length },
    { name: 'Expired', value: extinguishers.filter(e => e.status === 'expired').length },
    { name: 'Maintenance', value: extinguishers.filter(e => e.status === 'under_maintenance').length },
    { name: 'Inactive', value: extinguishers.filter(e => e.status === 'inactive').length },
  ].filter(d => d.value > 0);

  const typeData = ['water', 'co2', 'foam', 'dry_chemical'].map((t) => ({
    name: t === 'dry_chemical' ? 'Dry Chem' : t.toUpperCase(),
    count: extinguishers.filter((e) => e.type === t).length,
  })).filter(d => d.count > 0);

  const recent = [...extinguishers].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Good {new Date().getHours() < 12 ? 'morning' : 'afternoon'}, {user?.firstName} 👋</div>
          <div className="page-subtitle">Here's what's happening with your fire safety system today.</div>
        </div>
      </div>

      <div className="stats-grid">
        {[
          { icon: '🧯', label: 'Total Extinguishers', value: extinguishers.length, color: '#4a9eff', bg: 'rgba(74,158,255,0.1)' },
          { icon: '✅', label: 'Active', value: active, color: '#00d4a8', bg: 'rgba(0,212,168,0.1)' },
          { icon: '📋', label: 'Pending Inspections', value: pending, color: '#ffb347', bg: 'rgba(255,179,71,0.1)' },
          { icon: '⚠️', label: 'Expired', value: expired, color: '#ff4444', bg: 'rgba(255,68,68,0.1)' },
        ].map((s) => (
          <div className="stat-card" key={s.label}>
            <div className="stat-icon" style={{ background: s.bg, color: s.color }}>{s.icon}</div>
            <div className="stat-info">
              <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {overdue > 0 && (
        <div className="alert alert-error mb-6" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <MdWarning size={20} />
          <strong>{overdue} inspection{overdue > 1 ? 's are' : ' is'} overdue.</strong>
          <Link to="/inspections" style={{ marginLeft: 'auto', color: 'var(--fire)', fontWeight: 600 }}>View →</Link>
        </div>
      )}

      <div className="grid-2 mb-6">
        <div className="card">
          <div className="card-header">
            <div><div className="card-title">Status Distribution</div><div className="card-subtitle">Extinguishers by status</div></div>
          </div>
          {statusData.length ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                  {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)' }} />
                <Legend wrapperStyle={{ fontSize: 12, color: 'var(--text-secondary)' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : <div className="empty-state"><div className="empty-icon">📊</div><p>No data yet</p></div>}
        </div>

        <div className="card">
          <div className="card-header">
            <div><div className="card-title">By Type</div><div className="card-subtitle">Extinguishers by type</div></div>
          </div>
          {typeData.length ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={typeData} barSize={32}>
                <XAxis dataKey="name" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)' }} />
                <Bar dataKey="count" fill="var(--fire)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="empty-state"><div className="empty-icon">📊</div><p>No data yet</p></div>}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div><div className="card-title">Recent Extinguishers</div><div className="card-subtitle">Latest additions to inventory</div></div>
          <Link to="/extinguishers" className="btn btn-secondary btn-sm">View All</Link>
        </div>
        {recent.length ? (
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Serial No.</th><th>Location</th><th>Type</th><th>Expiry</th><th>Status</th></tr></thead>
              <tbody>
                {recent.map((e) => (
                  <tr key={e.id}>
                    <td className="fw-bold">{e.serialNumber}</td>
                    <td>{e.location}</td>
                    <td style={{ textTransform: 'uppercase' }}>{e.type}</td>
                    <td style={{ color: e.expiryDate < today ? 'var(--fire)' : 'inherit' }}>{e.expiryDate}</td>
                    <td><StatusBadge value={e.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <div className="empty-state"><div className="empty-icon">🧯</div><p>No extinguishers registered yet</p></div>}
      </div>
    </div>
  );
};

export default Dashboard;
