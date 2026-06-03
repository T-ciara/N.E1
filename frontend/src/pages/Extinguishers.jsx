import React, { useEffect, useState } from 'react';
import { MdAdd, MdEdit, MdDelete, MdSearch, MdFireExtinguisher } from 'react-icons/md';
import { extApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';
import StatusBadge from '../components/StatusBadge';

const TYPES = ['water', 'co2', 'foam', 'dry_chemical'];
const SIZES = ['2.5lb', '5lb', '9lb', '12lb'];
const STATUSES = ['active', 'inactive', 'expired', 'under_maintenance'];

const empty = { serialNumber: '', location: '', type: 'water', size: '5lb', installationDate: '', expiryDate: '', status: 'active' };

const Extinguishers = () => {
  const { isAdmin, isInspector } = useAuth();
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterType, setFilterType] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const limit = 10;

  const load = async (p = page) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: p, limit });
      if (filterStatus) params.append('status', filterStatus);
      if (filterType) params.append('type', filterType);
      if (search) params.append('location', search);
      const res = await extApi.get(`/api/extinguishers?${params}`);
      setData(res.data.extinguishers);
      setTotal(res.data.total);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(1); setPage(1); }, [filterStatus, filterType, search]);
  useEffect(() => { load(page); }, [page]);

  const openAdd = () => { setForm(empty); setError(''); setModal('add'); };
  const openEdit = (e) => { setForm({ ...e }); setError(''); setModal('edit'); };

  const handleSave = async () => {
    setError(''); setSaving(true);
    try {
      if (modal === 'add') await extApi.post('/api/extinguishers', form);
      else await extApi.put(`/api/extinguishers/${form.id}`, form);
      setModal(null); load(page);
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Failed to save');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this extinguisher?')) return;
    try { await extApi.delete(`/api/extinguishers/${id}`); load(page); }
    catch (err) { alert(err.response?.data?.message || 'Delete failed'); }
  };

  const today = new Date().toISOString().split('T')[0];
  const canWrite = isAdmin || isInspector;

  const FormBody = (
    <>
      {error && <div className="alert alert-error mb-4">{error}</div>}
      <div className="form-grid">
        <div className="form-group">
          <label className="form-label">Serial Number</label>
          <input className="form-control" value={form.serialNumber} onChange={e => setForm({...form, serialNumber: e.target.value})} placeholder="EXT-001" disabled={modal === 'edit'} />
        </div>
        <div className="form-group">
          <label className="form-label">Location</label>
          <input className="form-control" value={form.location} onChange={e => setForm({...form, location: e.target.value})} placeholder="Building A - Floor 1" />
        </div>
        <div className="form-group">
          <label className="form-label">Type</label>
          <select className="form-control" value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
            {TYPES.map(t => <option key={t} value={t}>{t.replace('_', ' ').toUpperCase()}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Size</label>
          <select className="form-control" value={form.size} onChange={e => setForm({...form, size: e.target.value})}>
            {SIZES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Installation Date</label>
          <input className="form-control" type="date" value={form.installationDate} onChange={e => setForm({...form, installationDate: e.target.value})} />
        </div>
        <div className="form-group">
          <label className="form-label">Expiry Date</label>
          <input className="form-control" type="date" value={form.expiryDate} onChange={e => setForm({...form, expiryDate: e.target.value})} />
        </div>
      </div>
      <div className="form-group">
        <label className="form-label">Status</label>
        <select className="form-control" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
          {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </select>
      </div>
    </>
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Fire Extinguishers</div>
          <div className="page-subtitle">{total} total records</div>
        </div>
        {canWrite && <button className="btn btn-primary" onClick={openAdd}><MdAdd /> Register New</button>}
      </div>

      <div className="toolbar">
        <div className="search-box">
          <MdSearch className="search-icon" />
          <input placeholder="Search by location..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="filter-select" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </select>
        <select className="filter-select" value={filterType} onChange={e => setFilterType(e.target.value)}>
          <option value="">All Types</option>
          {TYPES.map(t => <option key={t} value={t}>{t.replace('_', ' ').toUpperCase()}</option>)}
        </select>
      </div>

      <div className="card">
        {loading ? <div className="loading"><div className="spinner" /></div> : data.length ? (
          <>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr><th>Serial No.</th><th>Location</th><th>Type</th><th>Size</th><th>Installed</th><th>Expiry</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {data.map(e => (
                    <tr key={e.id}>
                      <td className="fw-bold flex-center"><MdFireExtinguisher style={{color:'var(--fire)'}} /> {e.serialNumber}</td>
                      <td>{e.location}</td>
                      <td style={{textTransform:'uppercase'}}>{e.type.replace('_',' ')}</td>
                      <td>{e.size}</td>
                      <td className="text-muted">{e.installationDate}</td>
                      <td style={{color: e.expiryDate < today ? 'var(--fire)' : 'inherit', fontWeight: e.expiryDate < today ? 600 : 400}}>{e.expiryDate}</td>
                      <td><StatusBadge value={e.status} /></td>
                      <td>
                        <div className="flex-center">
                          {canWrite && <button className="btn btn-secondary btn-sm btn-icon" onClick={() => openEdit(e)} title="Edit"><MdEdit /></button>}
                          {isAdmin && <button className="btn btn-danger btn-sm btn-icon" onClick={() => handleDelete(e.id)} title="Delete" style={{marginLeft:4}}><MdDelete /></button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination currentPage={page} totalPages={Math.ceil(total / limit)} onPageChange={setPage} />
          </>
        ) : <div className="empty-state"><div className="empty-icon">🧯</div><p>No extinguishers found</p></div>}
      </div>

      <Modal isOpen={modal === 'add' || modal === 'edit'} onClose={() => setModal(null)}
        title={modal === 'add' ? 'Register Extinguisher' : 'Update Extinguisher'}
        footer={<><button className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button><button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button></>}>
        {FormBody}
      </Modal>
    </div>
  );
};

export default Extinguishers;
