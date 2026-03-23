import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../utils/api';
import ItemCard from '../components/ItemCard';

function Home() {
  const [recentItems, setRecentItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecent = async () => {
      try {
        const res = await API.get('/items');
        setRecentItems(res.data.slice(0, 6));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchRecent();
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <div style={styles.hero}>
        <h1 style={styles.heroTitle}>Lost Something? Found Something?</h1>
        <p style={styles.heroSub}>
          Our Lost and Found Management System helps reunite people with their belongings.
        </p>
        <div style={styles.heroButtons}>
          <Link to="/report" style={{ ...styles.heroBtn, backgroundColor: '#e74c3c' }}>
            Report Lost Item
          </Link>
          <Link to="/report" style={{ ...styles.heroBtn, backgroundColor: '#27ae60' }}>
            Report Found Item
          </Link>
          <Link to="/search" style={{ ...styles.heroBtn, backgroundColor: '#2980b9' }}>
            Search Items
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div style={styles.stats}>
        <div style={styles.statBox}>🔴 Report items you've lost</div>
        <div style={styles.statBox}>🟢 Report items you've found</div>
        <div style={styles.statBox}>🔍 Search & connect with others</div>
      </div>

      {/* Recent Items */}
      <div style={styles.section}>
        <h2  style={styles.heading2} >Recent Reports</h2>
        {loading ? (
          <p>Loading...</p>
        ) : recentItems.length === 0 ? (
          <p>No items reported yet. Be the first to report!</p>
        ) : (
          <div style={styles.grid}>
            {recentItems.map((item) => (
              <ItemCard key={item._id} item={item} />
            ))}
          </div>
        )}
        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <Link to="/search" style={styles.viewAllBtn}>View All Items →</Link>
        </div>
      </div>
    </div>
  );
}

const styles = {
  hero: {
    backgroundColor: '#2c3e50',
    color: 'white',
    padding: '60px 24px',
    textAlign: 'center',
  },
  heroTitle: { fontSize: '2rem', margin: '0 0 12px 0' },
  heroSub: { fontSize: '1.1rem', color: '#bdc3c7', marginBottom: '28px' },
  heroButtons: { display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' },
  heroBtn: {
    color: 'white',
    padding: '12px 24px',
    borderRadius: '6px',
    textDecoration: 'none',
    fontWeight: 'bold',
    fontSize: '0.95rem',
  },
  stats: {
    display: 'flex',
    justifyContent: 'center',
    gap: '20px',
    padding: '24px',
    backgroundColor: '#ecf0f1',
    flexWrap: 'wrap',
  },
  statBox: {
    backgroundColor: 'white',
    padding: '16px 24px',
    borderRadius: '8px',
    fontWeight: 'bold',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    fontSize: '0.95rem',
  },
  heading2: {paddingBottom: '20px'},
  section: { padding: '32px 24px', maxWidth: '1100px', margin: '0 auto' },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '20px',
  },
  viewAllBtn: {
    color: '#2980b9',
    textDecoration: 'none',
    fontWeight: 'bold',
    fontSize: '1rem',
  },
};

export default Home;
