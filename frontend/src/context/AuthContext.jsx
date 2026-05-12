import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

const API = 'http://localhost:5000/api';

// Inactivity timeout settings
const INACTIVITY_LIMIT = 15 * 60 * 1000; // 15 minutes
const WARNING_BEFORE   =  1 * 60 * 1000; // warn 1 minute before logout

export const AuthProvider = ({ children }) => {
  const [user, setUser]               = useState(null);
  const [token, setToken]             = useState(localStorage.getItem('token') || null);
  const [loading, setLoading]         = useState(true);
  const [showWarning, setShowWarning] = useState(false);

  const inactivityTimer = useRef(null);
  const warningTimer    = useRef(null);

  // ── Clear timers ────────────────────────────────────────────────────────────
  const clearTimers = useCallback(() => {
    if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
    if (warningTimer.current)    clearTimeout(warningTimer.current);
  }, []);

  // ── Clear session ───────────────────────────────────────────────────────────
  const clearSession = useCallback(() => {
    clearTimers();
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    setShowWarning(false);
    delete axios.defaults.headers.common['Authorization'];
  }, [clearTimers]);

  // ── Reset inactivity timer on any user action ───────────────────────────────
  const resetInactivityTimer = useCallback(() => {
    if (!localStorage.getItem('token')) return;
    clearTimers();
    setShowWarning(false);

    // Show warning 1 min before auto-logout
    warningTimer.current = setTimeout(() => {
      setShowWarning(true);
    }, INACTIVITY_LIMIT - WARNING_BEFORE);

    // Auto-logout after 15 min of inactivity
    inactivityTimer.current = setTimeout(() => {
      clearSession();
      window.location.href = '/';
    }, INACTIVITY_LIMIT);
  }, [clearTimers, clearSession]);

  // ── Attach activity listeners when logged in ────────────────────────────────
  useEffect(() => {
    if (!token) return;
    const events = ['mousemove', 'keydown', 'mousedown', 'scroll', 'touchstart', 'click'];
    events.forEach(e => window.addEventListener(e, resetInactivityTimer));
    resetInactivityTimer(); // start timer on login
    return () => {
      events.forEach(e => window.removeEventListener(e, resetInactivityTimer));
      clearTimers();
    };
  }, [token, resetInactivityTimer, clearTimers]);

  // ── Set axios Authorization header ─────────────────────────────────────────
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
    }
  }, [token]);

  // ── Intercept 401 from server (JWT expired) ─────────────────────────────────
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      res => res,
      err => {
        if (err.response?.status === 401) {
          clearSession();
          window.location.href = '/';
        }
        return Promise.reject(err);
      }
    );
    return () => axios.interceptors.response.eject(interceptor);
  }, [clearSession]);

  // ── Validate stored token on app load ──────────────────────────────────────
  useEffect(() => {
    const validateSession = async () => {
      if (!token) { setLoading(false); return; }
      try {
        const res = await axios.get(`${API}/auth/me`);
        setUser(res.data.user);
      } catch {
        clearSession();
      } finally {
        setLoading(false);
      }
    };
    validateSession();
  }, []); // eslint-disable-line

  // ── Login ───────────────────────────────────────────────────────────────────
  const login = async (email, password) => {
    const res = await axios.post(`${API}/auth/login`, { email, password });
    const { token: newToken, user: newUser } = res.data;
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    return res.data;
  };

  // ── Register ────────────────────────────────────────────────────────────────
  const register = async (name, email, password) => {
    const res = await axios.post(`${API}/auth/register`, { name, email, password });
    const { token: newToken, user: newUser } = res.data;
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    return res.data;
  };

  // ── Logout ──────────────────────────────────────────────────────────────────
  const logout = () => clearSession();

  const isAuthenticated = !!token && !!user;

  return (
    <AuthContext.Provider value={{ user, token, loading, isAuthenticated, login, register, logout }}>
      {children}

      {/* Inactivity Warning Toast */}
      {showWarning && (
        <div style={{
          position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 9999,
          background: '#1f2937', border: '1px solid #f59e0b',
          borderRadius: '12px', padding: '1.2rem 1.5rem',
          boxShadow: '0 10px 30px rgba(0,0,0,0.5)', maxWidth: '320px',
          animation: 'slideIn 0.3s ease'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '1.4rem' }}>⚠️</span>
            <div>
              <div style={{ color: '#f59e0b', fontWeight: 700, fontSize: '0.95rem' }}>Session Expiring Soon</div>
              <div style={{ color: '#9ca3af', fontSize: '0.8rem' }}>
                You will be logged out in 1 minute due to inactivity.
              </div>
            </div>
          </div>
          <button
            onClick={() => { setShowWarning(false); resetInactivityTimer(); }}
            style={{
              width: '100%', padding: '0.5rem', background: '#f59e0b', color: '#000',
              border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', fontSize: '0.85rem'
            }}
          >
            Stay Logged In
          </button>
        </div>
      )}

      <style>{`
        @keyframes slideIn {
          from { transform: translateY(20px); opacity: 0; }
          to   { transform: translateY(0);    opacity: 1; }
        }
      `}</style>
    </AuthContext.Provider>
  );
};

// Custom hook
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
};

export default AuthContext;
