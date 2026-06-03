import React, { useEffect, useState } from 'react';
import { MdSearch, MdDelete, MdEdit } from 'react-icons/md';
import { userApi } from '../services/api';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';
import StatusBadge from '../components/StatusBadge';

const Users = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ role: '', isActive: true });
  const [saving, setSaving] = useState(false);
  const limit = 10;

  const load = async () => {
    setLoading(true);
    try {
      const res = await userApi.get('/api/users');
      setData(res.data.users);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const filtered = data.filter(u =>
    `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(search.toLowerCase())
  );
  const paged = filtered.slice((page - 1) * limit, page * limit);

  const handleUpdate = async () => {
    setSaving(true);
    try {
      await userApi.put(`/api/users/${selected.id}`, form);
      setModal(null); load();
    } catch (err) {
      alert(err.response?.data?.message || 'Update failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this user?')) return;
    try { await userApi.delete(`/api/users/${id}`); load(); }
    catch (err) { alert(err.response?.data?.message || 'Delete failed'); }
  };

  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">Users</div><div className="page-subtitle">{data.length} registered users</div></div>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <MdSearch className="search-icon" />
          <input placeholder="Search by name or email..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
      </div>

      <div className="card">
        {loading ? <div className="loading"><div className="spinner" /></div> : paged.length ? (
          <>
            <div className="table-wrapper">
              <table>
                <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Verified</th><th>Active</th><th>Joined</th><th>Actions</th></tr></thead>
                <tbody>
                  {paged.map(u => (
                    <tr key={u.id}>
                      <td className="fw-bold">{u.firstName} {u.lastName}</td>
                      <td className="text-muted">{u.email}</td>
                      <td><StatusBadge value={u.role} /></td>
                      <td>{u.isVerified ? <span className="badge badge-green">Yes</span> : <span className="badge badge-red">No</span>}</td>
                      <td>{u.isActive ? <span className="badge badge-green">Active</span> : <span className="badge badge-gray">Inactive</span>}</td>
                      <td className="text-muted">{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td>
                        <div className="flex-center">
                          <button className="btn btn-secondary btn-sm btn-icon" onClick={() => { setSelected(u); setForm({ role: u.role, isActive: u.isActive }); setModal('edit'); }} title="Edit"><MdEdit /></button>
                          <button className="btn btn-danger btn-sm btn-icon" style={{marginLeft:4}} onClick={() => handleDelete(u.id)} title="Delete"><MdDelete /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination currentPage={page} totalPages={Math.ceil(filtered.length / limit)} onPageChange={setPage} />
          </>
        ) : <div className="empty-state"><div className="empty-icon">👥</div><p>No users found</p></div>}
      </div>

      <Modal isOpen={modal === 'edit'} onClose={() => setModal(null)} title="Edit User"
        footer={<><button className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button><button className="btn btn-primary" onClick={handleUpdate} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button></>}>
        <div className="form-group">
          <label className="form-label">Role</label>
          <select className="form-control" value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
            <option value="user">User</option>
            <option value="inspector">Inspector</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Status</label>
          <select className="form-control" value={form.isActive} onChange={e => setForm({...form, isActive: e.target.value === 'true'})}>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </div>
      </Modal>
    </div>
  );
};

export default Users;
