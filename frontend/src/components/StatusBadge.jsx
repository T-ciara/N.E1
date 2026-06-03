import React from 'react';

const statusMap = {
  active:            { cls: 'badge-green',  label: 'Active' },
  inactive:          { cls: 'badge-gray',   label: 'Inactive' },
  expired:           { cls: 'badge-red',    label: 'Expired' },
  under_maintenance: { cls: 'badge-amber',  label: 'Maintenance' },
  pending:           { cls: 'badge-blue',   label: 'Pending' },
  in_progress:       { cls: 'badge-purple', label: 'In Progress' },
  completed:         { cls: 'badge-green',  label: 'Completed' },
  overdue:           { cls: 'badge-red',    label: 'Overdue' },
  cancelled:         { cls: 'badge-gray',   label: 'Cancelled' },
  pass:              { cls: 'badge-green',  label: 'Pass' },
  fail:              { cls: 'badge-red',    label: 'Fail' },
  needs_attention:   { cls: 'badge-amber',  label: 'Needs Attention' },
  admin:             { cls: 'badge-red',    label: 'Admin' },
  inspector:         { cls: 'badge-blue',   label: 'Inspector' },
  user:              { cls: 'badge-gray',   label: 'User' },
};

const StatusBadge = ({ value }) => {
  const s = statusMap[value] || { cls: 'badge-gray', label: value };
  return <span className={`badge ${s.cls}`}>{s.label}</span>;
};

export default StatusBadge;
