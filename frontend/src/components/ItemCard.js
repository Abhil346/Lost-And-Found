import React from 'react';

const statusColors = {
  lost: '#e74c3c',
  found: '#27ae60',
  claimed: '#7f8c8d',
};

function ItemCard({ item, onDelete, showDelete }) {
  const formattedDate = new Date(item.date).toLocaleDateString();

  return (
    <div style={styles.card}>
      {item.image && (
        <img
          src={item.image}
          alt={item.title}
          style={styles.image}
          onError={(e) => (e.target.style.display = 'none')}
        />
      )}
      <div style={styles.content}>
        <div style={styles.header}>
          <h3 style={styles.title}>{item.title}</h3>
          <span style={{ ...styles.badge, backgroundColor: statusColors[item.status] }}>
            {item.status.toUpperCase()}
          </span>
        </div>
        <p style={styles.desc}>{item.description}</p>
        <div style={styles.meta}>
          <span>📂 {item.category}</span>
          <span>📍 {item.location}</span>
          <span>📅 {formattedDate}</span>
        </div>
        <p style={styles.reporter}>
          Reported by: <strong>{item.reportedBy?.name || 'Unknown'}</strong>
        </p>
        {showDelete && (
          <button onClick={() => onDelete(item._id)} style={styles.deleteBtn}>
            🗑 Delete
          </button>
        )}
      </div>
    </div>
  );
}

const styles = {
  card: {
    border: '1px solid #ddd',
    borderRadius: '8px',
    overflow: 'hidden',
    backgroundColor: 'white',
    boxShadow: '0 2px 4px rgba(0,0,0,0.08)',
    marginBottom: '16px',
  },
  image: { width: '100%', height: '180px', objectFit: 'cover' },
  content: { padding: '16px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' },
  title: { margin: 0, fontSize: '1.1rem', color: '#2c3e50' },
  badge: {
    color: 'white',
    padding: '3px 10px',
    borderRadius: '12px',
    fontSize: '0.75rem',
    fontWeight: 'bold',
    whiteSpace: 'nowrap',
  },
  desc: { color: '#555', fontSize: '0.9rem', margin: '8px 0' },
  meta: { display: 'flex', gap: '14px', flexWrap: 'wrap', fontSize: '0.85rem', color: '#666', margin: '8px 0' },
  reporter: { fontSize: '0.85rem', color: '#888', marginTop: '8px' },
  deleteBtn: {
    marginTop: '10px',
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    padding: '7px 14px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.9rem',
  },
};

export default ItemCard;
