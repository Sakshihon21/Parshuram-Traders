import React, { useState } from 'react';
import { MessageSquare, Mail, User, CheckCircle } from 'lucide-react';

const Inquiry = () => {
  const [inquiries, setInquiries] = useState([
    { id: 1, name: 'Sanjay Deshmukh', email: 'sanjay@example.com', date: '06 May 2026', message: 'I need bulk tiles for my new construction project in Vashi. Please provide catalog and discount rates.', status: 'Pending' },
    { id: 2, name: 'Pooja Builders', email: 'purchase@poojabuilders.com', date: '05 May 2026', message: 'Looking for Jaquar bathroom fittings quotation for 10 flats.', status: 'Reviewed' },
    { id: 3, name: 'Arun Hardware', email: 'arun@hardware.com', date: '02 May 2026', message: 'Do you have Godrej locks in wholesale?', status: 'Resolved' },
  ]);

  const updateStatus = (id, newStatus) => {
    setInquiries(inquiries.map(inq => inq.id === id ? { ...inq, status: newStatus } : inq));
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1>Customer Inquiries</h1>
          <p className="text-gray">Manage and respond to website inquiries.</p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {inquiries.map((inq) => (
          <div key={inq.id} className="card" style={{ borderLeft: `4px solid ${
            inq.status === 'Pending' ? '#ef4444' : inq.status === 'Reviewed' ? '#f59e0b' : '#10b981'
          }` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                  <h3 style={{ margin: 0 }}>{inq.name}</h3>
                  <span className={`badge ${
                    inq.status === 'Pending' ? 'badge-danger' : inq.status === 'Reviewed' ? 'badge-warning' : 'badge-success'
                  }`}>{inq.status}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', fontSize: '0.875rem', color: 'var(--text-light)', marginBottom: '1rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Mail size={14}/> {inq.email}</span>
                  <span>{inq.date}</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {inq.status !== 'Resolved' && (
                  <button 
                    onClick={() => updateStatus(inq.id, 'Resolved')}
                    className="btn btn-outline" 
                    style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                  >
                    <CheckCircle size={16} /> Mark Resolved
                  </button>
                )}
              </div>
            </div>
            
            <div style={{ backgroundColor: 'var(--bg-color)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <MessageSquare size={18} color="var(--primary-color)" />
                <span style={{ fontWeight: 600 }}>Message:</span>
              </div>
              <p style={{ margin: 0, lineHeight: '1.5' }}>{inq.message}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Inquiry;
