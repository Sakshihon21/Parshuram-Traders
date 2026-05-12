import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Package, 
  Archive, 
  FileText, 
  Users, 
  BarChart2, 
  MessageSquare,
  LogOut
} from 'lucide-react';

const Sidebar = () => {
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navItems = [
    { path: '/dashboard', name: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { path: '/products', name: 'Products', icon: <Package size={20} /> },
    { path: '/inventory', name: 'Inventory', icon: <Archive size={20} /> },
    { path: '/billing', name: 'Billing', icon: <FileText size={20} /> },
    { path: '/customers', name: 'Customers', icon: <Users size={20} /> },
  ];

  return (
    <div style={{
      width: '260px',
      backgroundColor: 'var(--sidebar-bg)',
      color: 'var(--sidebar-text)',
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      transition: 'all 0.3s ease'
    }}>
      <div style={{ padding: '2rem 1.5rem', borderBottom: '1px solid #374151' }}>
        <h1 style={{ color: 'white', fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ width: '32px', height: '32px', backgroundColor: 'var(--primary-color)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>P</span>
          </div>
          Parashuram
        </h1>
      </div>

      <nav style={{ flex: 1, padding: '1.5rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.75rem 1rem',
              borderRadius: '0.5rem',
              color: isActive ? 'white' : '#9ca3af',
              backgroundColor: isActive ? 'var(--primary-color)' : 'transparent',
              transition: 'all 0.2s ease'
            })}
            onMouseEnter={(e) => {
              if (e.currentTarget.style.backgroundColor === 'transparent') {
                e.currentTarget.style.backgroundColor = 'var(--sidebar-hover)';
                e.currentTarget.style.color = 'white';
              }
            }}
            onMouseLeave={(e) => {
              if (e.currentTarget.getAttribute('aria-current') !== 'page') {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = '#9ca3af';
              }
            }}
          >
            {item.icon}
            <span style={{ fontWeight: 500 }}>{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div style={{ padding: '1rem', borderTop: '1px solid #374151' }}>
        {user && (
          <div style={{ padding: '0.5rem 1rem', marginBottom: '0.5rem' }}>
            <div style={{ color: 'white', fontWeight: 600, fontSize: '0.875rem' }}>{user.name}</div>
            <div style={{ color: '#6b7280', fontSize: '0.75rem', textTransform: 'capitalize' }}>{user.role}</div>
          </div>
        )}
        <button onClick={handleLogout} style={{
          display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', color: '#9ca3af',
          background: 'none', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer', fontSize: '1rem'
        }}>
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
