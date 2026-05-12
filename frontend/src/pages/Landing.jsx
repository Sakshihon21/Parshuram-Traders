import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Package, 
  FileText, 
  Users, 
  TrendingUp, 
  ShieldCheck, 
  Zap,
  ArrowRight
} from 'lucide-react';
import './Landing.css';

const Landing = () => {
  return (
    <div className="landing-container">
      {/* Navigation Bar */}
      <nav className="landing-nav">
        <div className="landing-logo">
          <Package size={28} color="var(--primary-color)" />
          Parashuram <span>Traders</span>
        </div>
        <div className="landing-nav-actions" style={{ display: 'flex', gap: '1rem' }}>
          <Link to="/login" className="btn-landing btn-landing-outline">Login</Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="landing-hero">
        <div className="hero-glow"></div>
        <div className="landing-hero-content">
          <div className="hero-badge">
            <Zap size={16} fill="currentColor" />
            <span>v2.0 is now live</span>
          </div>
          <h1 className="landing-title">
            The Ultimate <span>Management</span> System for Modern Traders
          </h1>
          <p className="landing-subtitle">
            Streamline your inventory, automate your billing, and manage customers effortlessly in one secure, intuitive platform.
          </p>
          <div className="hero-actions">
            <Link to="/signup" className="btn-landing btn-landing-primary">
              Get Started <ArrowRight size={20} />
            </Link>
            <a href="#features" className="btn-landing btn-landing-outline">
              Explore Features
            </a>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="features-section">
        <div className="section-header">
          <h2 className="section-title">Everything you need to scale</h2>
          <p className="section-subtitle">Powerful tools designed for your business operations</p>
        </div>
        
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon-wrapper">
              <Package size={32} />
            </div>
            <h3 className="feature-title">Smart Inventory</h3>
            <p className="feature-desc">
              Track stock levels in real-time, manage product categories, and get low-stock alerts before you run out of essential items.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper">
              <FileText size={32} />
            </div>
            <h3 className="feature-title">Automated Billing</h3>
            <p className="feature-desc">
              Generate professional GST-compliant invoices instantly. Support for multiple payment modes, discounts, and print-ready PDF exports.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper">
              <Users size={32} />
            </div>
            <h3 className="feature-title">Customer CRM</h3>
            <p className="feature-desc">
              Maintain a detailed customer directory, track purchase history, manage credit balances, and build stronger relationships.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper">
              <TrendingUp size={32} />
            </div>
            <h3 className="feature-title">Advanced Reports</h3>
            <p className="feature-desc">
              Gain actionable insights with detailed sales analytics, daily revenue tracking, and comprehensive business performance dashboards.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper">
              <ShieldCheck size={32} />
            </div>
            <h3 className="feature-title">Secure & Reliable</h3>
            <p className="feature-desc">
              Enterprise-grade security with JWT authentication, encrypted data storage, and strict role-based access controls.
            </p>
          </div>
          
          <div className="feature-card" style={{ background: 'linear-gradient(135deg, rgba(230,57,70,0.2) 0%, rgba(31,41,55,0.8) 100%)', borderColor: 'rgba(230,57,70,0.3)' }}>
            <div className="feature-icon-wrapper" style={{ background: 'var(--primary-color)', color: 'white' }}>
              <Zap size={32} fill="white" />
            </div>
            <h3 className="feature-title">Ready to Start?</h3>
            <p className="feature-desc" style={{ marginBottom: '1.5rem' }}>
              Join Parashuram Traders today and transform the way you run your business.
            </p>
            <Link to="/signup" className="btn-landing btn-landing-primary" style={{ width: '100%' }}>
              Create Free Account
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <p>&copy; {new Date().getFullYear()} Parashuram Traders. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Landing;
