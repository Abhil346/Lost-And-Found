import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './utils/AuthContext';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ReportItem from './pages/ReportItem';
import Search from './pages/Search';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div style={{ minHeight: '100vh', backgroundColor: '#f5f6fa', fontFamily: 'Arial, sans-serif' }}>
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/search" element={<Search />} />
            <Route
              path="/dashboard"
              element={
                <PrivateRoute>
                  <Dashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/report"
              element={
                <PrivateRoute>
                  <ReportItem />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <PrivateRoute adminOnly={true}>
                  <AdminDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="*"
              element={
                <div style={{ textAlign: 'center', padding: '80px', color: '#888' }}>
                  <h2>404 - Page Not Found</h2>
                  <a href="/">Go back home</a>
                </div>
              }
            />
          </Routes>
          <footer style={footerStyle}>
            <p>© 2024 Lost & Found Management System</p>
          </footer>
        </div>
      </Router>
    </AuthProvider>
  );
}

const footerStyle = {
  textAlign: 'center',
  padding: '20px',
  backgroundColor: '#2c3e50',
  color: '#bdc3c7',
  fontSize: '0.85rem',
  marginTop: '40px',
};

export default App;
