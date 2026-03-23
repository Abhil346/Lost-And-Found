import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../utils/api';
import { useAuth } from '../utils/AuthContext';

const statusColors = { lost: '#e74c3c', found: '#27ae60', claimed: '#7f8c8d' };

function Dashboard() {
  const { user } = useAuth();
  const [myItems, setMyItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMyItems = async () => {
    try {
      // Admin route gives ALL items; we filter by current user
      const res = await API.get('/admin/items');
      const mine = res.data.filter((item) => item.reportedBy?._id === user._id);
      setMyItems(mine);
    } catch {
      // Fallback for non-admin: use public route (only approved)
      try {
        const res = await API.get('/items');
        const mine = res.data.filter((item) => item.reportedBy?._id === user._id);
        setMyItems(mine);
      } catch (err) {
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMyItems(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    try {
      await API.delete(`/items/${id}`);
      setMyItems(myItems.filter((item) => item._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed');
    }
  };

  const lostCount    = myItems.filter((i) => i.status === 'lost').length;
  const foundCount   = myItems.filter((i) => i.status === 'found').length;
  const claimedCount = myItems.filter((i) => i.status === 'claimed').length;
  const pendingCount = myItems.filter((i) => !i.approved).length;

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h2>Welcome, {user.name}! 👋</h2>
          <p style={{ color: '#888' }}>{user.email}</p>
        </div>
        <Link to="/report" style={styles.reportBtn}>+ Report New Item</Link>
      </div>

      {/* Summary */}
      <div style={styles.statsRow}>
        {[
          { label: 'Lost Reported',  value: lostCount,    color: '#e74c3c' },
          { label: 'Found Reported', value: foundCount,   color: '#27ae60' },
          { label: 'Claimed',        value: claimedCount, color: '#7f8c8d' },
          { label: 'Pending Approval', value: pendingCount, color: '#e67e22' },
        ].map((s) => (
          <div key={s.label} style={{ ...styles.statCard, borderLeft: `4px solid ${s.color}` }}>
            <div style={{ ...styles.statNum, color: s.color }}>{s.value}</div>
            <div style={styles.statLabel}>{s.label}</div>
          </div>
        ))}
      </div>

      {pendingCount > 0 && (
        <div style={styles.notice}>
          ⏳ You have <strong>{pendingCount}</strong> item(s) waiting for admin approval before they appear publicly.
        </div>
      )}

      <h3>My Reported Items</h3>
      {loading ? (
        <p>Loading your items...</p>
      ) : myItems.length === 0 ? (
        <div style={styles.emptyState}>
          <Link to="/report" style={styles.reportBtn}>Report Your First Item</Link>
        </div>
      ) : (
        <div style={styles.grid}>
          {myItems.map((item) => (
            <div key={item._id} style={styles.card}>
              {item.image && (
                <img src={item.image} alt={item.title} style={styles.cardImg}
                  onError={(e) => (e.target.style.display = 'none')} />
              )}
              <div style={styles.cardBody}>
                <div style={styles.cardHeader}>
                  <h4 style={styles.cardTitle}>{item.title}</h4>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    <span style={{ ...styles.badge, backgroundColor: statusColors[item.status] || '#888' }}>
                      {item.status?.toUpperCase()}
                    </span>
                    <span style={{ ...styles.badge, backgroundColor: item.approved ? '#27ae60' : '#e67e22' }}>
                      {item.approved ? '✅ Approved' : '⏳ Pending'}
                    </span>
                  </div>
                </div>
                <p style={styles.cardDesc}>{item.description}</p>
                <div style={styles.cardMeta}>
                  <span>📂 {item.category}</span>
                  <span>📍 {item.location}</span>
                </div>
                {!item.approved && (
                  <p style={styles.pendingNote}>This item is awaiting admin approval and is not yet visible to others.</p>
                )}
                <button onClick={() => handleDelete(item._id)} style={styles.deleteBtn}>🗑 Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { padding: '24px', maxWidth: '1100px', margin: '0 auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '24px' },
  reportBtn: { backgroundColor: '#27ae60', color: 'white', padding: '10px 20px', borderRadius: '6px', textDecoration: 'none', fontWeight: 'bold' },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '16px', marginBottom: '20px' },
  statCard: { backgroundColor: 'white', padding: '16px', borderRadius: '8px', boxShadow: '0 2px 6px rgba(0,0,0,0.08)' },
  statNum: { fontSize: '2rem', fontWeight: 'bold' },
  statLabel: { color: '#888', fontSize: '0.85rem', marginTop: '4px' },
  notice: { backgroundColor: '#fff3cd', border: '1px solid #ffc107', padding: '12px 16px', borderRadius: '6px', marginBottom: '20px', fontSize: '0.9rem' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' },
  card: { backgroundColor: 'white', border: '1px solid #ddd', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 2px 4px rgba(0,0,0,0.08)' },
  cardImg: { width: '100%', height: '160px', objectFit: 'cover' },
  cardBody: { padding: '14px' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px', flexWrap: 'wrap', gap: '6px' },
  cardTitle: { margin: 0, fontSize: '1rem', color: '#2c3e50' },
  badge: { color: 'white', padding: '3px 8px', borderRadius: '12px', fontSize: '0.72rem', fontWeight: 'bold' },
  cardDesc: { color: '#555', fontSize: '0.88rem', margin: '8px 0' },
  cardMeta: { display: 'flex', gap: '12px', flexWrap: 'wrap', fontSize: '0.82rem', color: '#666' },
  pendingNote: { fontSize: '0.82rem', color: '#e67e22', marginTop: '8px', fontStyle: 'italic' },
  deleteBtn: { marginTop: '12px', backgroundColor: '#e74c3c', color: 'white', border: 'none', padding: '7px 14px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.88rem' },
  emptyState: { textAlign: 'center', padding: '40px', color: '#888' },
};

export default Dashboard;
