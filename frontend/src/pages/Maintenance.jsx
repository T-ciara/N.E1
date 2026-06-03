import React, { useEffect, useState } from 'react';
import { MdAdd, MdEdit, MdDelete } from 'react-icons/md';
import { inspectionApi, extApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';

const Maintenance = () => {
  const { isAdmin, isInspector } = useAuth();
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [extinguishers, setExtinguishers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ extinguisherId: '', actionTaken: '', maintenanceDate: '', issuesIdentified: '', notes: '', recommendations: '' });
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const limit = 10;

  const load = async (p = page) => {
    setLoading(true);
    try {
      const res = await inspectionApi.get(`/api/maintenance?page=${p}&limit=${limit}`);
      setData(res.data.maintenanceLogs);
      setTotal(res.data.total);
    } catch {}
    setLoading(false);
  };

  useEffect(() => {
    extApi.get('/api/extinguishers?limit=100').then(r => setExtinguishers(r.data.extinguishers || [])).catch(() => {});
    load(1);
  }, []);
  useEffect(() => { load(page); }, [page]);

  const handleSave = async () => {
    setError(''); setSaving(true);
    try {
      if (modal === 'add') await inspectionApi.post('/api/maintenance', form);
      else await inspectionApi.put(`/api/maintenance/${selected.id}`, form);
      setModal(null); load(page);
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this log?')) return;
    try { await inspectionApi.delete(`/api/maintenance/${id}`); load(page); }
    catch (err) { alert(err.response?.data?.message || 'Delete failed'); }
  };

  const canWrite = isAdmin || isInspector;

  const FormBody = (
    <>
      {error && <div className="alert alert-error mb-4">{error}</div>}
      <div className="form-group">
        <label className="form-label">Fire Extinguisher</label>
        <select className="form-control" value={form.extinguisherId} onChange={e => setForm({...form, extinguisherId: e.target.value})}>
          <option value="">Select extinguisher</option>
          {extinguishers.map(e => <option key={e.id} value={e.id}>{e.serialNumber} — {e.location}</option>)}
        </select>
      </div>
      <div className="form-grid">
        <div className="form-group">
          <label className="form-label">Action Taken</label>
          <input className="form-control" value={form.actionTaken} onChange={e => setForm({...form, actionTaken: e.target.value})} placeholder="e.g. Replaced pressure gauge" />
        </div>
        <div className="form-group">
          <label className="form-label">Maintenance Date</label>
          <input className="form-control" type="date" value={form.maintenanceDate} onChange={e => setForm({...form, maintenanceDate: e.target.value})} />
        </div>
      </div>
      <div className="form-group">
        <label className="form-label">Issues Identified</label>
        <textarea className="form-control" rows={2} value={form.issuesIdentified} onChange={e => setForm({...form, issuesIdentified: e.target.value})} placeholder="Describe any issues found..." />
      </div>
      <div className="form-group">
        <label className="form-label">Notes</label>
        <textarea className="form-control" rows={2} value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} placeholder="Additional notes..." />
      </div>
      <div className="form-group">
        <label className="form-label">Recommendations</label>
        <textarea className="form-control" rows={2} value={form.recommendations} onChange={e => setForm({...form, recommendations: e.target.value})} placeholder="Future recommendations..." />
      </div>
    </>
  );

  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">Maintenance Logs</div><div className="page-subtitle">{total} total records</div></div>
        {canWrite && (
          <button className="btn btn-primary" onClick={() => {
            setForm({ extinguisherId: '', actionTaken: '', maintenanceDate: '', issuesIdentified: '', notes: '', recommendations: '' });
            setError(''); setModal('add');
          }}>
            <MdAdd /> Log Maintenance
          </button>
        )}
      </div>

      <div className="card">
        {loading ? <div className="loading"><div className="spinner" /></div> : data.length ? (
          <>
            <div className="table-wrapper">
              <table>
                <thead><tr><th>Extinguisher</th><th>Action Taken</th><th>Date</th><th>Issues</th><th>Recommendations</th><th>Actions</th></tr></thead>
                <tbody>
                  {data.map(l => (
                    <tr key={l.id}>
                      <td className="fw-bold" style={{fontFamily:'monospace', fontSize:12}}>{l.extinguisherId.slice(0,8)}...</td>
                      <td>{l.actionTaken}</td>
                      <td>{l.maintenanceDate}</td>
                      <td className="text-muted" style={{maxWidth:160, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>{l.issuesIdentified || '—'}</td>
                      <td className="text-muted" style={{maxWidth:160, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>{l.recommendations || '—'}</td>
                      <td>
                        <div className="flex-center">
                          {canWrite && <button className="btn btn-secondary btn-sm btn-icon" onClick={() => { setSelected(l); setForm({...l}); setError(''); setModal('edit'); }} title="Edit"><MdEdit /></button>}
                          {isAdmin && <button className="btn btn-danger btn-sm btn-icon" style={{marginLeft:4}} onClick={() => handleDelete(l.id)}><MdDelete /></button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination currentPage={page} totalPages={Math.ceil(total / limit)} onPageChange={setPage} />
          </>
        ) : <div className="empty-state"><div className="empty-icon">🔧</div><p>No maintenance logs yet</p></div>}
      </div>

      <Modal isOpen={modal === 'add' || modal === 'edit'} onClose={() => setModal(null)}
        title={modal === 'add' ? 'Log Maintenance Activity' : 'Edit Maintenance Log'}
        footer={<><button className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button><button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button></>}>
        {FormBody}
      </Modal>
    </div>
  );
};

export default Maintenance;
