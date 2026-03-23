import React, { useEffect, useState } from 'react';
import API from '../utils/api';
import ItemCard from '../components/ItemCard';

const CATEGORIES = ['Electronics', 'Clothing', 'Accessories', 'Documents', 'Keys', 'Bags', 'Other'];

function Search() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');

  const fetchItems = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (category) params.category = category;
      if (status) params.status = status;
      const res = await API.get('/items', { params });
      setItems(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchItems();
  };

  const handleReset = () => {
    setSearch('');
    setCategory('');
    setStatus('');
    setTimeout(fetchItems, 0);
  };

  return (
    <div style={styles.container}>
      <h2>Search Items</h2>
      <p style={{ color: '#888' }}>Find lost or found items reported by the community</p>

      {/* Search Form */}
      <form onSubmit={handleSearch} style={styles.searchForm}>
        <input
          type="text"
          placeholder="Search by title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={styles.searchInput}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)} style={styles.select}>
          <option value="">All Categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} style={styles.select}>
          <option value="">All Status</option>
          <option value="lost">Lost</option>
          <option value="found">Found</option>
          <option value="claimed">Claimed</option>
        </select>
        <button type="submit" style={styles.searchBtn}>Search</button>
        <button type="button" onClick={handleReset} style={styles.resetBtn}>Reset</button>
      </form>

      {/* Results */}
      <div style={styles.resultsHeader}>
        <span>{items.length} item(s) found</span>
      </div>

      {loading ? (
        <p>Searching...</p>
      ) : items.length === 0 ? (
        <div style={styles.noResults}>
          <p>😕 No items match your search.</p>
          <p>Try different keywords or filters.</p>
        </div>
      ) : (
        <div style={styles.grid}>
          {items.map((item) => (
            <ItemCard key={item._id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { padding: '24px', maxWidth: '1100px', margin: '0 auto' },
  searchForm: { display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '20px', alignItems: 'center' },
  searchInput: { flex: 2, minWidth: '200px', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '1rem' },
  select: { flex: 1, minWidth: '140px', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '0.95rem' },
  searchBtn: { padding: '10px 24px', backgroundColor: '#2c3e50', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.95rem' },
  resetBtn: { padding: '10px 16px', backgroundColor: '#95a5a6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.95rem' },
  resultsHeader: { marginBottom: '16px', color: '#666', fontWeight: 'bold' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' },
  noResults: { textAlign: 'center', padding: '60px', color: '#888' },
};

export default Search;
