import React, { useState, useEffect, useRef } from 'react';
import { MdNotifications, MdNotificationsNone, MdClose, MdDoneAll } from 'react-icons/md';
import { notifApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

const typeIcons = {
  inspection_scheduled: '📋',
  inspection_reminder:  '⏰',
  maintenance_due:      '🔧',
  password_reset:       '🔐',
  general:              '📢',
};

const NotificationBell = () => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const ref = useRef(null);

  const load = async () => {
    if (!user?.id) return;
    try {
      const res = await notifApi.get(`/api/notifications/user/${user.id}?limit=10`);
      const items = res.data.notifications || [];
      setNotifications(items);
      setUnread(items.filter(n => !n.isRead).length);
    } catch {}
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const markRead = async (id) => {
    try {
      await notifApi.put(`/api/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
      setUnread(prev => Math.max(0, prev - 1));
    } catch {}
  };

  const markAllRead = async () => {
    const unreadItems = notifications.filter(n => !n.isRead);
    await Promise.all(unreadItems.map(n => notifApi.put(`/api/notifications/${n.id}/read`).catch(() => {})));
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    setUnread(0);
  };

  const timeAgo = (date) => {
    const diff = Date.now() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        onClick={() => { setOpen(!open); if (!open) load(); }}
        style={{
          background: 'none',
          border: '1px solid var(--border)',
          borderRadius: '40px',
          padding: '8px 12px',
          color: unread > 0 ? 'var(--fire)' : 'var(--text-secondary)',
          fontSize: 20,
          display: 'flex', alignItems: 'center',
          cursor: 'pointer',
          transition: 'var(--transition)',
          position: 'relative',
        }}
      >
        {unread > 0 ? <MdNotifications /> : <MdNotificationsNone />}
        {unread > 0 && (
          <span style={{
            position: 'absolute', top: 4, right: 4,
            width: 16, height: 16,
            background: 'var(--fire)',
            borderRadius: '50%',
            fontSize: 9, fontWeight: 700,
            color: 'white',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '2px solid var(--bg-secondary)',
          }}>
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 10px)', right: 0,
          width: 340,
          background: 'var(--bg-card)',
          border: '1px solid var(--border-light)',
          borderRadius: 'var(--radius)',
          boxShadow: 'var(--shadow)',
          zIndex: 200,
          animation: 'slideUp 0.15s ease',
          overflow: 'hidden',
        }}>
          {/* Header */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '14px 16px',
            borderBottom: '1px solid var(--border)',
          }}>
            <div>
              <span style={{ fontWeight: 700, fontSize: 14 }}>Notifications</span>
              {unread > 0 && (
                <span className="badge badge-red" style={{ marginLeft: 8, fontSize: 10 }}>{unread} new</span>
              )}
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              {unread > 0 && (
                <button onClick={markAllRead} title="Mark all as read"
                  style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 18, display: 'flex', alignItems: 'center' }}>
                  <MdDoneAll />
                </button>
              )}
              <button onClick={() => setOpen(false)}
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 18, display: 'flex', alignItems: 'center' }}>
                <MdClose />
              </button>
            </div>
          </div>

          {/* List */}
          <div style={{ maxHeight: 360, overflowY: 'auto' }}>
            {notifications.length === 0 ? (
              <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>🔔</div>
                <p style={{ fontSize: 13 }}>No notifications yet</p>
              </div>
            ) : (
              notifications.map(n => (
                <div
                  key={n.id}
                  onClick={() => !n.isRead && markRead(n.id)}
                  style={{
                    padding: '12px 16px',
                    borderBottom: '1px solid var(--border)',
                    background: n.isRead ? 'transparent' : 'rgba(255,68,68,0.04)',
                    cursor: n.isRead ? 'default' : 'pointer',
                    transition: 'var(--transition)',
                    display: 'flex', gap: 12, alignItems: 'flex-start',
                  }}
                >
                  <span style={{ fontSize: 20, marginTop: 2, flexShrink: 0 }}>
                    {typeIcons[n.type] || '📢'}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 13, fontWeight: n.isRead ? 400 : 600, color: 'var(--text-primary)' }}>
                        {n.title}
                      </span>
                      {!n.isRead && (
                        <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--fire)', flexShrink: 0 }} />
                      )}
                    </div>
                    <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2, lineHeight: 1.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {n.message}
                    </p>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, display: 'block' }}>
                      {timeAgo(n.createdAt)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
