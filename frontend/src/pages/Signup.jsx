import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, User, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Signup = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { register, isAuthenticated } = useAuth();

  // If already logged in, redirect
  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard');
  }, [isAuthenticated, navigate]);

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await register(name, email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred during signup.');
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, var(--sidebar-bg) 0%, #1f2937 100%)',
      padding: '2rem'
    }}>
      <div style={{
        background: 'rgba(255, 255, 255, 0.05)',
        backdropFilter: 'blur(10px)',
        borderRadius: '1rem',
        padding: '3rem',
        width: '100%',
        maxWidth: '450px',
        border: '1px solid rgba(255,255,255,0.1)',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ 
            width: '60px', height: '60px', 
            backgroundColor: 'var(--primary-color)', 
            borderRadius: '1rem', 
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1rem',
            boxShadow: '0 10px 15px -3px rgba(230, 57, 70, 0.4)'
          }}>
            <span style={{ color: 'white', fontSize: '2rem', fontWeight: 'bold' }}>P</span>
          </div>
          <h2 style={{ color: 'white', fontSize: '1.8rem', fontWeight: 700 }}>Create Account</h2>
          <p style={{ color: '#9ca3af', marginTop: '0.5rem' }}>Join Parashuram Traders</p>
        </div>

        {error && <div style={{ backgroundColor: 'rgba(220, 38, 38, 0.1)', color: '#ef4444', padding: '0.75rem', borderRadius: '0.5rem', marginBottom: '1.5rem', textAlign: 'center', border: '1px solid rgba(220, 38, 38, 0.2)' }}>{error}</div>}

        <form onSubmit={handleSignup}>
          <div className="form-group" style={{ position: 'relative' }}>
            <label style={{ color: '#d1d5db', fontSize: '0.875rem', marginBottom: '0.5rem', display: 'block' }}>Full Name</label>
            <div style={{ position: 'relative' }}>
              <User style={{ position: 'absolute', top: '50%', transform: 'translateY(-50%)', left: '1rem', color: '#6b7280' }} size={20} />
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{
                  width: '100%', padding: '0.75rem 1rem 0.75rem 3rem',
                  backgroundColor: 'rgba(0,0,0,0.2)', border: '1px solid #4b5563',
                  borderRadius: '0.5rem', color: 'white', fontSize: '1rem', outline: 'none'
                }}
                placeholder="John Doe"
                required
              />
            </div>
          </div>

          <div className="form-group" style={{ position: 'relative', marginTop: '1.5rem' }}>
            <label style={{ color: '#d1d5db', fontSize: '0.875rem', marginBottom: '0.5rem', display: 'block' }}>Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail style={{ position: 'absolute', top: '50%', transform: 'translateY(-50%)', left: '1rem', color: '#6b7280' }} size={20} />
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  width: '100%', padding: '0.75rem 1rem 0.75rem 3rem',
                  backgroundColor: 'rgba(0,0,0,0.2)', border: '1px solid #4b5563',
                  borderRadius: '0.5rem', color: 'white', fontSize: '1rem', outline: 'none'
                }}
                placeholder="staff@parashuram.com"
                required
              />
            </div>
          </div>

          <div className="form-group" style={{ position: 'relative', marginTop: '1.5rem' }}>
            <label style={{ color: '#d1d5db', fontSize: '0.875rem', marginBottom: '0.5rem', display: 'block' }}>Password</label>
            <div style={{ position: 'relative' }}>
              <Lock style={{ position: 'absolute', top: '50%', transform: 'translateY(-50%)', left: '1rem', color: '#6b7280' }} size={20} />
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{
                  width: '100%', padding: '0.75rem 1rem 0.75rem 3rem',
                  backgroundColor: 'rgba(0,0,0,0.2)', border: '1px solid #4b5563',
                  borderRadius: '0.5rem', color: 'white', fontSize: '1rem', outline: 'none'
                }}
                placeholder="••••••••"
                required
                minLength={6}
              />
            </div>
          </div>

          <button type="submit" style={{
            width: '100%', padding: '0.875rem', marginTop: '2rem',
            backgroundColor: 'var(--primary-color)', color: 'white',
            border: 'none', borderRadius: '0.5rem', fontSize: '1rem', fontWeight: 600,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
            cursor: 'pointer', transition: 'all 0.2s',
            boxShadow: '0 4px 6px -1px rgba(230, 57, 70, 0.4)'
          }}>
            Sign Up <ArrowRight size={20} />
          </button>

          <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
            <span style={{ color: '#9ca3af', fontSize: '0.875rem' }}>Already have an account? </span>
            <Link to="/login" style={{ color: 'var(--primary-color)', textDecoration: 'none', fontWeight: 600, fontSize: '0.875rem' }}>Login</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Signup;
