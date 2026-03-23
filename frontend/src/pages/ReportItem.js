import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../utils/api';

const CATEGORIES = ['Electronics', 'Clothing', 'Accessories', 'Documents', 'Keys', 'Bags', 'Other'];

function ReportItem() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    location: '',
    date: '',
    status: 'lost',
  });
  const [image, setImage] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const formData = new FormData();
    Object.keys(form).forEach((key) => formData.append(key, form[key]));
    if (image) formData.append('image', image);

    try {
      await API.post('/items', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSuccess(true);
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to report item');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div style={{ ...styles.container, textAlign: 'center' }}>
        <div style={styles.successBox}>
          <h2>✅ Item Reported Successfully!</h2>
          <p>Redirecting to your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Report an Item</h2>
        <p style={styles.sub}>Fill in the details about the lost or found item</p>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          {/* Status Toggle */}
          <div style={styles.statusRow}>
            <label style={styles.label}>Item Type</label>
            <div style={styles.toggleGroup}>
              <button
                type="button"
                onClick={() => setForm({ ...form, status: 'lost' })}
                style={{ ...styles.toggleBtn, ...(form.status === 'lost' ? styles.toggleLost : {}) }}
              >
                🔴 I Lost Something
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, status: 'found' })}
                style={{ ...styles.toggleBtn, ...(form.status === 'found' ? styles.toggleFound : {}) }}
              >
                🟢 I Found Something
              </button>
            </div>
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Title *</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              style={styles.input}
              placeholder="e.g. Black iPhone 14 Pro"
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Description *</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              required
              rows={4}
              style={{ ...styles.input, resize: 'vertical' }}
              placeholder="Describe the item in detail..."
            />
          </div>

          <div style={styles.row}>
            <div style={{ ...styles.field, flex: 1 }}>
              <label style={styles.label}>Category *</label>
              <select name="category" value={form.category} onChange={handleChange} required style={styles.input}>
                <option value="">Select Category</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div style={{ ...styles.field, flex: 1 }}>
              <label style={styles.label}>Date *</label>
              <input
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                required
                style={styles.input}
                max={new Date().toISOString().split('T')[0]}
              />
            </div>
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Location *</label>
            <input
              type="text"
              name="location"
              value={form.location}
              onChange={handleChange}
              required
              style={styles.input}
              placeholder="e.g. Main Library, 2nd Floor"
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Image (optional)</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImage(e.target.files[0])}
              style={styles.fileInput}
            />
            <small style={{ color: '#888' }}>Max file size: 5MB</small>
          </div>

          <button type="submit" style={styles.btn} disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Report'}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  container: { padding: '32px 24px', maxWidth: '700px', margin: '0 auto' },
  card: { backgroundColor: 'white', padding: '32px', borderRadius: '10px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' },
  title: { margin: '0 0 6px 0', color: '#2c3e50' },
  sub: { color: '#888', marginBottom: '24px' },
  error: { backgroundColor: '#fdecea', color: '#c0392b', padding: '10px', borderRadius: '4px', marginBottom: '16px', fontSize: '0.9rem' },
  successBox: { backgroundColor: '#eafaf1', padding: '40px', borderRadius: '10px', color: '#27ae60' },
  statusRow: { marginBottom: '20px' },
  toggleGroup: { display: 'flex', gap: '12px', marginTop: '8px' },
  toggleBtn: { flex: 1, padding: '12px', border: '2px solid #ddd', borderRadius: '6px', cursor: 'pointer', backgroundColor: 'white', fontSize: '0.95rem', fontWeight: 'bold' },
  toggleLost: { borderColor: '#e74c3c', backgroundColor: '#fdecea', color: '#c0392b' },
  toggleFound: { borderColor: '#27ae60', backgroundColor: '#eafaf1', color: '#1e8449' },
  field: { marginBottom: '16px' },
  row: { display: 'flex', gap: '16px', flexWrap: 'wrap' },
  label: { display: 'block', marginBottom: '6px', color: '#555', fontWeight: 'bold', fontSize: '0.9rem' },
  input: { width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '1rem', boxSizing: 'border-box' },
  fileInput: { display: 'block', marginBottom: '4px', fontSize: '0.9rem' },
  btn: { width: '100%', padding: '12px', backgroundColor: '#2c3e50', color: 'white', border: 'none', borderRadius: '4px', fontSize: '1rem', cursor: 'pointer', marginTop: '8px' },
};

export default ReportItem;
