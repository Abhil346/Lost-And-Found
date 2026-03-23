import React, { useEffect, useState } from 'react';
import API from '../utils/api';

const ALL_FIELDS = ['title', 'description', 'category', 'location', 'date', 'status', 'image'];
const statusColors = { lost: '#e74c3c', found: '#27ae60', claimed: '#7f8c8d' };
const fieldLabels = {
  title: 'Title', description: 'Description', category: 'Category',
  location: 'Location', date: 'Date', status: 'Status', image: 'Image',
};

function AdminDashboard() {
  const [stats, setStats]         = useState(null);
  const [items, setItems]         = useState([]);
  const [users, setUsers]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [activeTab, setActiveTab] = useState('pending');
  const [fieldSelections, setFieldSelections] = useState({});

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, itemsRes, usersRes] = await Promise.all([
        API.get('/admin/stats'),
        API.get('/admin/items'),
        API.get('/admin/users'),
      ]);
      setStats(statsRes.data);
      setItems(itemsRes.data);
      setUsers(usersRes.data);

      const sel = {};
      itemsRes.data.forEach((item) => {
        sel[item._id] = item.visibleFields || [...ALL_FIELDS];
      });
      setFieldSelections(sel);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const toggleField = (itemId, field) => {
    setFieldSelections((prev) => {
      const current = prev[itemId] || [...ALL_FIELDS];
      const updated = current.includes(field)
        ? current.filter((f) => f !== field)
        : [...current, field];
      return { ...prev, [itemId]: updated };
    });
  };

  const handleApprove = async (itemId) => {
    try {
      const visibleFields = fieldSelections[itemId] || ALL_FIELDS;
      await API.put(`/admin/items/${itemId}/approve`, { visibleFields });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Approve failed');
    }
  };

  const handleReject = async (itemId) => {
    if (!window.confirm('Reject and hide this item from public?')) return;
    try {
      await API.put(`/admin/items/${itemId}/reject`);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Reject failed');
    }
  };

  const handleUpdateFields = async (itemId) => {
    try {
      const visibleFields = fieldSelections[itemId] || ALL_FIELDS;
      await API.put(`/admin/items/${itemId}/fields`, { visibleFields });
      alert('Visible fields updated!');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Update failed');
    }
  };

  const handleDeleteItem = async (id) => {
    if (!window.confirm('Delete this item permanently?')) return;
    try {
      await API.delete(`/items/${id}`);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Delete this user permanently?')) return;
    try {
      await API.delete(`/admin/users/${id}`);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed');
    }
  };

  const pendingItems  = items.filter((i) => !i.approved);
  const approvedItems = items.filter((i) => i.approved);

  if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Loading admin data...</div>;

  return (
    <div style={styles.container}>
      <h2>🛡 Admin Dashboard</h2>

      {/* Stats */}
      {stats && (
        <div style={styles.statsRow}>
          {[
            { label: 'Total Users',    value: stats.totalUsers,   color: '#2980b9' },
            { label: 'Pending Review', value: stats.pending,      color: '#e67e22' },
            { label: 'Total Items',    value: stats.totalItems,   color: '#8e44ad' },
            { label: 'Lost',           value: stats.totalLost,    color: '#e74c3c' },
            { label: 'Found',          value: stats.totalFound,   color: '#27ae60' },
            { label: 'Claimed',        value: stats.totalClaimed, color: '#7f8c8d' },
          ].map((s) => (
            <div key={s.label} style={{ ...styles.statCard, borderTop: `4px solid ${s.color}` }}>
              <div style={{ ...styles.statNum, color: s.color }}>{s.value}</div>
              <div style={styles.statLabel}>{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div style={styles.tabs}>
        {[
          { key: 'pending',  label: `⏳ Pending (${pendingItems.length})` },
          { key: 'approved', label: `✅ Approved (${approvedItems.length})` },
          { key: 'users',    label: `👥 Users (${users.length})` },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{ ...styles.tab, ...(activeTab === tab.key ? styles.activeTab : {}) }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* PENDING TAB */}
      {activeTab === 'pending' && (
        <div>
          <p style={styles.hint}>
            Review each item, choose which fields to show publicly, then click <strong>Approve</strong>.
          </p>
          {pendingItems.length === 0 ? (
            <p style={styles.empty}>🎉 No items pending review.</p>
          ) : (
            pendingItems.map((item) => (
              <ItemReviewCard
                key={item._id}
                item={item}
                fieldSelection={fieldSelections[item._id] || ALL_FIELDS}
                onToggleField={toggleField}
                onApprove={handleApprove}
                onDelete={handleDeleteItem}
                mode="pending"
              />
            ))
          )}
        </div>
      )}

      {/* APPROVED TAB */}
      {activeTab === 'approved' && (
        <div>
          <p style={styles.hint}>
            These items are visible to the public. Adjust fields, unpublish, or delete them.
          </p>
          {approvedItems.length === 0 ? (
            <p style={styles.empty}>No approved items yet.</p>
          ) : (
            approvedItems.map((item) => (
              <ItemReviewCard
                key={item._id}
                item={item}
                fieldSelection={fieldSelections[item._id] || ALL_FIELDS}
                onToggleField={toggleField}
                onReject={handleReject}
                onUpdateFields={handleUpdateFields}
                onDelete={handleDeleteItem}
                mode="approved"
              />
            ))
          )}
        </div>
      )}

      {/* USERS TAB */}
      {activeTab === 'users' && (
        <div>
          <h3>All Users ({users.length})</h3>
          <table style={styles.table}>
            <thead>
              <tr style={styles.theadRow}>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>Email</th>
                <th style={styles.th}>Role</th>
                <th style={styles.th}>Joined</th>
                <th style={styles.th}>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} style={styles.trow}>
                  <td style={styles.td}>{u.name}</td>
                  <td style={styles.td}>{u.email}</td>
                  <td style={styles.td}>
                    <span style={{ ...styles.roleBadge, backgroundColor: u.role === 'admin' ? '#8e44ad' : '#2980b9' }}>
                      {u.role}
                    </span>
                  </td>
                  <td style={styles.td}>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td style={styles.td}>
                    {u.role !== 'admin' && (
                      <button onClick={() => handleDeleteUser(u._id)} style={styles.deleteBtn}>Delete</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── Item Review Card (separate component, no duplicate constants) ────────────
function ItemReviewCard({ item, fieldSelection, onToggleField, onApprove, onReject, onUpdateFields, onDelete, mode }) {
  const formattedDate = item.date ? new Date(item.date).toLocaleDateString() : '—';

  return (
    <div style={cardStyles.card}>
      <div style={cardStyles.header}>
        <div>
          <h3 style={cardStyles.title}>{item.title}</h3>
          <span style={{ ...cardStyles.badge, backgroundColor: statusColors[item.status] || '#888' }}>
            {item.status?.toUpperCase()}
          </span>
          {!item.approved && <span style={cardStyles.pendingBadge}>⏳ PENDING</span>}
        </div>
        <div style={cardStyles.meta}>
          <span>📂 {item.category}</span>
          <span>📍 {item.location}</span>
          <span>📅 {formattedDate}</span>
          <span>👤 {item.reportedBy?.name}</span>
        </div>
      </div>

      <p style={cardStyles.desc}>{item.description}</p>

      {item.image && (
        <img src={item.image} alt="item" style={cardStyles.img}
          onError={(e) => (e.target.style.display = 'none')} />
      )}

      {/* Field Visibility Checkboxes */}
      <div style={cardStyles.fieldsSection}>
        <p style={cardStyles.fieldsLabel}>📋 Fields visible to public:</p>
        <div style={cardStyles.checkboxRow}>
          {ALL_FIELDS.map((field) => (
            <label key={field} style={cardStyles.checkLabel}>
              <input
                type="checkbox"
                checked={fieldSelection.includes(field)}
                onChange={() => onToggleField(item._id, field)}
                style={{ marginRight: '5px' }}
              />
              {fieldLabels[field]}
            </label>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div style={cardStyles.actions}>
        {mode === 'pending' && (
          <>
            <button onClick={() => onApprove(item._id)} style={cardStyles.approveBtn}>
              ✅ Approve & Publish
            </button>
            <button onClick={() => onDelete(item._id)} style={cardStyles.deleteBtn}>
              🗑 Delete
            </button>
          </>
        )}
        {mode === 'approved' && (
          <>
            <button onClick={() => onUpdateFields(item._id)} style={cardStyles.updateBtn}>
              💾 Update Visible Fields
            </button>
            <button onClick={() => onReject(item._id)} style={cardStyles.rejectBtn}>
              ❌ Unpublish
            </button>
            <button onClick={() => onDelete(item._id)} style={cardStyles.deleteBtn}>
              🗑 Delete
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = {
  container: { padding: '24px', maxWidth: '1000px', margin: '0 auto' },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '14px', margin: '20px 0' },
  statCard: { backgroundColor: 'white', padding: '16px', borderRadius: '8px', boxShadow: '0 2px 6px rgba(0,0,0,0.08)', textAlign: 'center' },
  statNum: { fontSize: '2rem', fontWeight: 'bold' },
  statLabel: { color: '#888', fontSize: '0.8rem', marginTop: '4px' },
  tabs: { display: 'flex', gap: '8px', margin: '24px 0 16px 0', borderBottom: '2px solid #eee' },
  tab: { padding: '10px 20px', border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '0.95rem', color: '#888', borderBottom: '2px solid transparent', marginBottom: '-2px' },
  activeTab: { color: '#2c3e50', borderBottomColor: '#2c3e50', fontWeight: 'bold' },
  hint: { color: '#666', marginBottom: '16px', fontSize: '0.9rem' },
  empty: { textAlign: 'center', padding: '40px', color: '#aaa' },
  table: { width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 2px 6px rgba(0,0,0,0.08)' },
  theadRow: { backgroundColor: '#2c3e50', color: 'white' },
  th: { padding: '12px 16px', textAlign: 'left', fontSize: '0.9rem' },
  trow: { borderBottom: '1px solid #eee' },
  td: { padding: '12px 16px', fontSize: '0.9rem', color: '#555' },
  roleBadge: { color: 'white', padding: '3px 10px', borderRadius: '12px', fontSize: '0.8rem' },
  deleteBtn: { backgroundColor: '#e74c3c', color: 'white', border: 'none', padding: '5px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' },
};

const cardStyles = {
  card: { backgroundColor: 'white', border: '1px solid #ddd', borderRadius: '8px', padding: '20px', marginBottom: '20px', boxShadow: '0 2px 6px rgba(0,0,0,0.06)' },
  header: { display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginBottom: '10px' },
  title: { margin: '0 0 6px 0', color: '#2c3e50' },
  badge: { color: 'white', padding: '3px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 'bold', marginRight: '6px' },
  pendingBadge: { backgroundColor: '#e67e22', color: 'white', padding: '3px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 'bold' },
  meta: { display: 'flex', gap: '14px', flexWrap: 'wrap', fontSize: '0.85rem', color: '#666' },
  desc: { color: '#555', fontSize: '0.9rem', margin: '10px 0' },
  img: { width: '100%', maxHeight: '180px', objectFit: 'cover', borderRadius: '6px', marginBottom: '12px' },
  fieldsSection: { backgroundColor: '#f8f9fa', border: '1px solid #e9ecef', borderRadius: '6px', padding: '14px', marginBottom: '14px' },
  fieldsLabel: { margin: '0 0 10px 0', fontWeight: 'bold', fontSize: '0.9rem', color: '#555' },
  checkboxRow: { display: 'flex', flexWrap: 'wrap', gap: '12px' },
  checkLabel: { display: 'flex', alignItems: 'center', fontSize: '0.9rem', color: '#444', cursor: 'pointer', userSelect: 'none' },
  actions: { display: 'flex', gap: '10px', flexWrap: 'wrap' },
  approveBtn: { backgroundColor: '#27ae60', color: 'white', border: 'none', padding: '9px 20px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.9rem' },
  rejectBtn: { backgroundColor: '#e67e22', color: 'white', border: 'none', padding: '9px 20px', borderRadius: '5px', cursor: 'pointer', fontSize: '0.9rem' },
  updateBtn: { backgroundColor: '#2980b9', color: 'white', border: 'none', padding: '9px 20px', borderRadius: '5px', cursor: 'pointer', fontSize: '0.9rem' },
  deleteBtn: { backgroundColor: '#e74c3c', color: 'white', border: 'none', padding: '9px 20px', borderRadius: '5px', cursor: 'pointer', fontSize: '0.9rem' },
};

export default AdminDashboard;