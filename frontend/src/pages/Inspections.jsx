import React, { useEffect, useState } from 'react';
import { MdAdd, MdEdit, MdDelete, MdSearch } from 'react-icons/md';
import { inspectionApi, extApi, userApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';
import StatusBadge from '../components/StatusBadge';

const STATUSES = ['pending', 'in_progress', 'completed', 'overdue', 'cancelled'];
const RESULTS = ['pass', 'fail', 'needs_attention'];

const Inspections = () => {
  const { user, isAdmin, isInspector } = useAuth();
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filterStatus, setFilterStatus] = useState('');
  const [extinguishers, setExtinguishers] = useState([]);
  const [inspectors, setInspectors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ extinguisherId: '', inspectorId: '', scheduledDate: '', scheduledTime: '09:00', notes: '' });
  const [editForm, setEditForm] = useState({ status: '', result: '', notes: '' });
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const limit = 10;

  const load = async (p = page) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: p, limit });
      if (filterStatus) params.append('status', filterStatus);
      const res = await inspectionApi.get(`/api/inspections?${params}`);
      setData(res.data.inspections);
      setTotal(res.data.total);
    } catch {}
    setLoading(false);
  };

  useEffect(() => {
    extApi.get('/api/extinguishers?limit=100').then(r => setExtinguishers(r.data.extinguishers || [])).catch(() => {});
    userApi.get('/api/users/inspectors').then(r => setInspectors(r.data.inspectors || [])).catch(() => {});
  }, []);

  useEffect(() => { load(1); setPage(1); }, [filterStatus]);
  useEffect(() => { load(page); }, [page]);

  const handleSchedule = async () => {
    setError(''); setSaving(true);
    try {
      await inspectionApi.post('/api/inspections', { ...form, inspectorId: form.inspectorId || user.id });
      setModal(null); load(page);
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Failed');
    } finally { setSaving(false); }
  };

  const handleUpdate = async () => {
    setError(''); setSaving(true);
    try {
      await inspectionApi.put(`/api/inspections/${selected.id}`, editForm);
      setModal(null); load(page);
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this inspection?')) return;
    try { await inspectionApi.delete(`/api/inspections/${id}`); load(page); }
    catch (err) { alert(err.response?.data?.message || 'Delete failed'); }
  };

  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">Inspections</div><div className="page-subtitle">{total} total records</div></div>
        <button className="btn btn-primary" onClick={() => { setForm({ extinguisherId: '', inspectorId: user.userId, scheduledDate: '', scheduledTime: '09:00', notes: '' }); setError(''); setModal('add'); }}>
          <MdAdd /> Schedule
        </button>
      </div>

      <div className="toolbar">
        <select className="filter-select" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </select>
      </div>

      <div className="card">
        {loading ? <div className="loading"><div className="spinner" /></div> : data.length ? (
          <>
            <div className="table-wrapper">
              <table>
                <thead><tr><th>Extinguisher ID</th><th>Scheduled Date</th><th>Time</th><th>Status</th><th>Result</th><th>Notes</th><th>Actions</th></tr></thead>
                <tbody>
                  {data.map(i => (
                    <tr key={i.id}>
                      <td className="fw-bold" style={{fontFamily:'monospace', fontSize:12}}>{i.extinguisherId.slice(0,8)}...</td>
                      <td>{i.scheduledDate}</td>
                      <td>{i.scheduledTime}</td>
                      <td><StatusBadge value={i.status} /></td>
                      <td>{i.result ? <StatusBadge value={i.result} /> : <span className="text-muted">—</span>}</td>
                      <td className="text-muted" style={{maxWidth:180, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>{i.notes || '—'}</td>
                      <td>
                        <div className="flex-center">
                          {(isAdmin || isInspector) && (
                            <button className="btn btn-secondary btn-sm btn-icon" onClick={() => { setSelected(i); setEditForm({ status: i.status, result: i.result || '', notes: i.notes || '' }); setError(''); setModal('edit'); }} title="Update">
                              <MdEdit />
                            </button>
                          )}
                          {isAdmin && <button className="btn btn-danger btn-sm btn-icon" style={{marginLeft:4}} onClick={() => handleDelete(i.id)} title="Delete"><MdDelete /></button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination currentPage={page} totalPages={Math.ceil(total / limit)} onPageChange={setPage} />
          </>
        ) : <div className="empty-state"><div className="empty-icon">📋</div><p>No inspections found</p></div>}
      </div>

      <Modal isOpen={modal === 'add'} onClose={() => setModal(null)} title="Schedule Inspection"
        footer={<><button className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button><button className="btn btn-primary" onClick={handleSchedule} disabled={saving}>{saving ? 'Saving...' : 'Schedule'}</button></>}>
        {error && <div className="alert alert-error mb-4">{error}</div>}
        <div className="form-group">
          <label className="form-label">Fire Extinguisher</label>
          <select className="form-control" value={form.extinguisherId} onChange={e => setForm({...form, extinguisherId: e.target.value})}>
            <option value="">Select extinguisher</option>
            {extinguishers.map(e => <option key={e.id} value={e.id}>{e.serialNumber} — {e.location}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Assign Inspector</label>
          <select className="form-control" value={form.inspectorId} onChange={e => setForm({...form, inspectorId: e.target.value})}>
            <option value="">Select inspector</option>
            {inspectors.map(i => (
              <option key={i.id} value={i.id}>
                {i.firstName} {i.lastName} ({i.role})
              </option>
            ))}
          </select>
        </div>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Date</label>
            <input className="form-control" type="date" value={form.scheduledDate} onChange={e => setForm({...form, scheduledDate: e.target.value})} />
          </div>
          <div className="form-group">
            <label className="form-label">Time</label>
            <input className="form-control" type="time" value={form.scheduledTime} onChange={e => setForm({...form, scheduledTime: e.target.value})} />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Notes</label>
          <textarea className="form-control" rows={3} value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} placeholder="Optional notes..." />
        </div>
      </Modal>

      <Modal isOpen={modal === 'edit'} onClose={() => setModal(null)} title="Update Inspection"
        footer={<><button className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button><button className="btn btn-primary" onClick={handleUpdate} disabled={saving}>{saving ? 'Saving...' : 'Update'}</button></>}>
        {error && <div className="alert alert-error mb-4">{error}</div>}
        <div className="form-group">
          <label className="form-label">Status</label>
          <select className="form-control" value={editForm.status} onChange={e => setEditForm({...editForm, status: e.target.value})}>
            {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Result</label>
          <select className="form-control" value={editForm.result} onChange={e => setEditForm({...editForm, result: e.target.value})}>
            <option value="">No result yet</option>
            {RESULTS.map(r => <option key={r} value={r}>{r.replace('_', ' ')}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Notes</label>
          <textarea className="form-control" rows={3} value={editForm.notes} onChange={e => setEditForm({...editForm, notes: e.target.value})} />
        </div>
      </Modal>
    </div>
  );
};

export default Inspections;
