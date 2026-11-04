import React from 'react';
import { Shield, FileCheck, PhoneCall, Globe } from 'lucide-react';

const Footer = () => {
  return (
    <footer style={{ backgroundColor: '#0f172a', color: '#94a3b8', marginTop: '4rem', paddingTop: '3.5rem', paddingBottom: '2rem', borderTop: '1px solid #1e293b' }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '2.5rem', marginBottom: '2.5rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#ffffff', fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem' }}>
              <Shield size={24} color="#38bdf8" /> MahitiSetu Portal
            </div>
            <p style={{ fontSize: '0.875rem', lineHeight: 1.6, color: '#94a3b8' }}>
              A centralized government fund transparency, project tracking, and citizen grievance redressal initiative empowering citizens with real-time public development data.
            </p>
          </div>

          <div>
            <h4 style={{ color: '#ffffff', fontSize: '0.95rem', fontWeight: 600, marginBottom: '1rem' }}>Key Modules</h4>
            <ul style={{ listStyle: 'none', fontSize: '0.875rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <li><a href="/projects" style={{ color: '#cbd5e1' }}>Public Projects Directory</a></li>
              <li><a href="/transparency" style={{ color: '#cbd5e1' }}>Department Budget & Outlay</a></li>
              <li><a href="/file-complaint" style={{ color: '#cbd5e1' }}>File Grievance / Discrepancy</a></li>
              <li><a href="/track-complaint" style={{ color: '#cbd5e1' }}>Public Complaint Tracking</a></li>
            </ul>
          </div>

          <div>
            <h4 style={{ color: '#ffffff', fontSize: '0.95rem', fontWeight: 600, marginBottom: '1rem' }}>Administrative Compliance</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.875rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#cbd5e1' }}>
                <FileCheck size={16} color="#10b981" /> Right to Information (RTI) Ready
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#cbd5e1' }}>
                <Globe size={16} color="#38bdf8" /> Cloudinary Secure Document Store
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#cbd5e1' }}>
                <Shield size={16} color="#f59e0b" /> Geo-tagged Evidence Auditing
              </div>
            </div>
          </div>

          <div>
            <h4 style={{ color: '#ffffff', fontSize: '0.95rem', fontWeight: 600, marginBottom: '1rem' }}>Citizen Helpline</h4>
            <p style={{ fontSize: '0.875rem', color: '#cbd5e1', marginBottom: '0.5rem' }}>
              Toll-Free Grievance Desk: <strong>1800-11-2026</strong>
            </p>
            <p style={{ fontSize: '0.875rem', color: '#94a3b8' }}>
              Support Email: <strong>transparency@mahitsetu.gov.in</strong>
            </p>
          </div>
        </div>

        <div style={{ borderTop: '1px solid #1e293b', paddingTop: '1.5rem', textAlign: 'center', fontSize: '0.8rem', color: '#64748b' }}>
          &copy; {new Date().getFullYear()} MahitiSetu. Built for Public Transparency & Accountability. Hosted on Vercel & MongoDB Atlas.
        </div>
      </div>
    </footer>
  );
};

export default Footer;

