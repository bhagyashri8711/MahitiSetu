import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  ShieldCheck,
  LogIn,
  Lock,
  Mail,
  Vote,
  User,
  Building2,
  Sparkles,
  MapPin,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Globe,
  Search,
  ExternalLink,
} from 'lucide-react';
import { authService, DEMO_ACCOUNTS } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const Login = ({ isFirstPage = false }) => {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'official' ? 'official' : 'citizen';
  const [activeTab, setActiveTab] = useState(initialRole); // 'citizen' or 'official'

  // Citizen credentials
  const [voterId, setVoterId] = useState(DEMO_ACCOUNTS.citizen.voterId);
  const [citizenPassword, setCitizenPassword] = useState(DEMO_ACCOUNTS.citizen.password);
  const [residentDistrict, setResidentDistrict] = useState('Belagavi');
  const [residentTaluk, setResidentTaluk] = useState('Belagavi Urban');

  // Official credentials
  const [officialIdentifier, setOfficialIdentifier] = useState(DEMO_ACCOUNTS.official.email);
  const [officialPassword, setOfficialPassword] = useState(DEMO_ACCOUNTS.official.password);
  const [department, setDepartment] = useState('PWD');

  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSwitchForm, setShowSwitchForm] = useState(false);
  const { user, login, logout, isAuthenticated, updateAuthorityWorkspace } = useAuth();
  const { t, language } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    if (searchParams.get('role') === 'official') {
      setActiveTab('official');
    } else if (searchParams.get('role') === 'citizen') {
      setActiveTab('citizen');
    }
  }, [searchParams]);

  // Citizen submit handler -> redirects to the 2nd picture (/home)
  const handleCitizenSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const res = await authService.login({
        email: voterId,
        voterId,
        password: citizenPassword,
      });

      if (res.success && res.data) {
        const enrichedUser = {
          ...res.data.user,
          voterId: voterId || 'KA/08/042/198234',
          district: residentDistrict,
          taluk: residentTaluk,
          role: 'citizen',
        };
        login(enrichedUser, res.data.token);
        // Direct redirect to Voting Citizen Dashboard with features unlocked
        navigate('/citizen-dashboard');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Citizen login failed. Please verify your Voter ID and password.');
    } finally {
      setLoading(false);
    }
  };

  // Official submit handler -> redirects to admin
  const handleOfficialSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const res = await authService.login({
        email: officialIdentifier,
        kgid: officialIdentifier,
        password: officialPassword,
      });

      if (res.success && res.data) {
        updateAuthorityWorkspace({ departmentId: '', districtId: '', talukaId: '', gramPanchayatId: '' });
        login(res.data.user, res.data.token);
        navigate('/admin');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Official authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  // Instant 1-click demo login helper
  const handleQuickDemo = (roleKey) => {
    const creds = DEMO_ACCOUNTS[roleKey];
    if (!creds) return;
    setErrorMsg('');

    if (roleKey === 'citizen') {
      setActiveTab('citizen');
      setVoterId(creds.voterId || creds.email);
      setCitizenPassword(creds.password);
      const userObj = {
        id: 'demo-citizen-id',
        name: creds.name,
        email: creds.email,
        role: 'citizen',
        voterId: creds.voterId,
        constituency: creds.constituency,
        district: creds.district,
        taluk: creds.taluk,
        designation: creds.designation,
      };
      login(userObj, 'mock-jwt-token-citizen-' + Date.now());
      // Direct redirect to Voting Citizen Dashboard
      navigate('/citizen-dashboard');
    } else {
      setActiveTab('official');
      setOfficialIdentifier(creds.email);
      setOfficialPassword(creds.password);
      const userObj = {
        id: 'demo-' + roleKey + '-id',
        name: creds.name,
        email: creds.email,
        role: creds.role,
        designation: creds.designation,
        department: creds.department,
      };
      updateAuthorityWorkspace({ departmentId: '', districtId: '', talukaId: '', gramPanchayatId: '' });
      login(userObj, 'mock-jwt-token-' + roleKey + '-' + Date.now());
      navigate('/admin');
    }
  };

  return (
    <div style={{ backgroundColor: '#f1f5f9', minHeight: '88vh', padding: '2.5rem 1rem 4rem' }}>
      <div style={{ maxWidth: '640px', margin: '0 auto' }}>
        {/* State Emblem & Gov Header Block */}
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div
            style={{
              width: '68px',
              height: '68px',
              borderRadius: '50%',
              backgroundColor: '#ffffff',
              boxShadow: '0 4px 14px rgba(0,0,0,0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 0.75rem',
              border: '2px solid #0284c7',
            }}
          >
            <ShieldCheck size={38} color="#0284c7" />
          </div>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              backgroundColor: '#e0f2fe',
              color: '#0369a1',
              padding: '0.25rem 0.85rem',
              borderRadius: '9999px',
              fontSize: '0.74rem',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              marginBottom: '0.4rem',
            }}
          >
            ಕರ್ನಾಟಕ ಸರ್ಕಾರ • Government of Karnataka SSO
          </div>

          <h1 style={{ fontSize: '1.85rem', fontWeight: 900, color: '#0f294a', margin: '0.2rem 0', lineHeight: 1.2 }}>
            {t('portalSignIn')}
          </h1>
          <p style={{ color: '#475569', fontSize: '0.88rem', maxWidth: '480px', margin: '0 auto' }}>
            {t('portalSignInSubtitle')}
          </p>
        </div>

        {/* If user is already authenticated and visits this page */}
        {isAuthenticated && !showSwitchForm && (
          <div
            className="card"
            style={{
              padding: '1.75rem',
              borderRadius: '16px',
              border: '2px solid #10b981',
              backgroundColor: '#ffffff',
              boxShadow: '0 6px 20px rgba(16, 185, 129, 0.12)',
              marginBottom: '2rem',
              textAlign: 'center',
            }}
          >
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#059669', fontWeight: 800, fontSize: '0.86rem', marginBottom: '0.5rem' }}>
              <CheckCircle2 size={18} />
              <span>You are currently signed in</span>
            </div>
            <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#0f294a' }}>
              {user.name}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '1.25rem' }}>
              Role: <strong>{user.role === 'citizen' ? 'Voting Citizen Auditor (Belagavi)' : 'Government Official'}</strong>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', maxWidth: '360px', margin: '0 auto' }}>
              {/* Button to proceed to the 2nd picture */}
              <Link
                to="/home"
                style={{
                  backgroundColor: '#0f294a',
                  color: '#ffffff',
                  padding: '0.75rem 1.25rem',
                  borderRadius: '8px',
                  fontWeight: 800,
                  fontSize: '0.92rem',
                  textDecoration: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  boxShadow: '0 4px 12px rgba(15, 41, 74, 0.2)',
                  border: '1px solid #38bdf8',
                }}
              >
                <Globe size={18} color="#38bdf8" />
                <span>Go to Public Portal (2nd Picture: mahitsetu.karnataka.gov.in) →</span>
              </Link>

              {user.role === 'citizen' ? (
                <Link
                  to="/citizen-dashboard"
                  style={{
                    backgroundColor: '#f59e0b',
                    color: '#0f172a',
                    padding: '0.65rem 1.25rem',
                    borderRadius: '8px',
                    fontWeight: 800,
                    fontSize: '0.88rem',
                    textDecoration: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.45rem',
                  }}
                >
                  <Vote size={17} />
                  <span>Open Voting Citizen Area Audit Dashboard</span>
                </Link>
              ) : (
                <Link
                  to="/admin"
                  style={{
                    backgroundColor: '#0284c7',
                    color: '#ffffff',
                    padding: '0.65rem 1.25rem',
                    borderRadius: '8px',
                    fontWeight: 800,
                    fontSize: '0.88rem',
                    textDecoration: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.45rem',
                  }}
                >
                  <Building2 size={17} />
                  <span>Open Authorized Official Console</span>
                </Link>
              )}

              <button
                type="button"
                onClick={() => setShowSwitchForm(true)}
                style={{
                  background: 'none',
                  border: '1px solid #cbd5e1',
                  color: '#475569',
                  padding: '0.45rem',
                  borderRadius: '6px',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  marginTop: '0.25rem',
                }}
              >
                Sign In with a Different Account / Switch User
              </button>
            </div>
          </div>
        )}

        {/* =========================================================================
            PORTAL SIGN IN / IDENTITY: DUAL BUTTON SELECTOR (EXACT MATCH TO PICTURE 1)
        ========================================================================== */}
        {(!isAuthenticated || showSwitchForm) && (
          <>
            <div
              style={{
                backgroundColor: '#0f294a',
                padding: '1.25rem 1.25rem 1rem',
                borderRadius: '16px 16px 0 0',
                boxShadow: '0 8px 24px rgba(15, 41, 74, 0.15)',
                borderBottom: '3px solid #ff9933',
              }}
            >
              {/* Header: PORTAL SIGN IN / IDENTITY (as in Picture 1) */}
              <div
                style={{
                  fontSize: '0.78rem',
                  fontWeight: 900,
                  color: '#94a3b8',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  marginBottom: '0.75rem',
                  textAlign: 'left',
                }}
              >
                PORTAL SIGN IN / IDENTITY
              </div>

              {/* The Two Distinct Buttons as in Picture 1 */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                {/* 1. Voter Login (Amber button) */}
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('citizen');
                    setErrorMsg('');
                  }}
                  style={{
                    backgroundColor: activeTab === 'citizen' ? '#f59e0b' : 'rgba(245, 158, 11, 0.2)',
                    color: activeTab === 'citizen' ? '#0f172a' : '#fef08a',
                    border: activeTab === 'citizen' ? '2px solid #ffffff' : '1px solid #f59e0b',
                    padding: '0.8rem 1rem',
                    borderRadius: '8px',
                    fontWeight: 900,
                    fontSize: '0.94rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    boxShadow: activeTab === 'citizen' ? '0 4px 14px rgba(245, 158, 11, 0.45)' : 'none',
                    transition: 'all 0.2s',
                  }}
                >
                  <Vote size={18} />
                  <span>🗳️ Voter Login</span>
                </button>

                {/* 2. Official Sign In (Navy button) */}
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('official');
                    setErrorMsg('');
                  }}
                  style={{
                    backgroundColor: activeTab === 'official' ? '#0284c7' : 'rgba(255, 255, 255, 0.1)',
                    color: '#ffffff',
                    border: activeTab === 'official' ? '2px solid #ffffff' : '1px solid rgba(255, 255, 255, 0.25)',
                    padding: '0.8rem 1rem',
                    borderRadius: '8px',
                    fontWeight: 900,
                    fontSize: '0.94rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    boxShadow: activeTab === 'official' ? '0 4px 14px rgba(2, 132, 199, 0.45)' : 'none',
                    transition: 'all 0.2s',
                  }}
                >
                  <LogIn size={17} />
                  <span>🏛️ Official Sign In</span>
                </button>
              </div>
            </div>

            {/* Login Form Body Card */}
            <div
              className="card"
              style={{
                borderRadius: '0 0 16px 16px',
                padding: '2rem 2.25rem',
                backgroundColor: '#ffffff',
                boxShadow: '0 12px 32px rgba(15, 23, 42, 0.1)',
                borderTop: 'none',
                marginBottom: '1.5rem',
              }}
            >
              {errorMsg && (
                <div
                  style={{
                    backgroundColor: '#fef2f2',
                    border: '1px solid #fecaca',
                    color: '#b91c1c',
                    padding: '0.75rem 1rem',
                    borderRadius: '8px',
                    fontSize: '0.82rem',
                    marginBottom: '1.25rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                  }}
                >
                  <AlertCircle size={16} />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* TAB 1: VOTING CITIZEN LOGIN */}
              {activeTab === 'citizen' && (
                <form onSubmit={handleCitizenSubmit}>
                  <div
                    style={{
                      backgroundColor: '#fffbeb',
                      border: '1px solid #fef3c7',
                      padding: '0.85rem 1rem',
                      borderRadius: '8px',
                      fontSize: '0.82rem',
                      color: '#92400e',
                      marginBottom: '1.25rem',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.5rem',
                    }}
                  >
                    <Vote size={18} color="#f59e0b" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <div>
                      <strong>Voting Citizen Social Audit Portal:</strong> Authenticate using your Electoral Photo Identity Card (EPIC) to audit public works in your resident taluk and district.
                    </div>
                  </div>

                  {/* Voter ID / EPIC Input */}
                  <div style={{ marginBottom: '1.1rem' }}>
                    <label className="form-label" style={{ fontWeight: 700, fontSize: '0.84rem' }}>
                      {t('voterIdInput')}
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Vote size={16} color="#94a3b8" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g. KA/08/042/198234 or citizen@mahitsetu.gov.in"
                        value={voterId}
                        onChange={(e) => setVoterId(e.target.value)}
                        style={{ paddingLeft: '2.5rem', fontWeight: 600, fontFamily: 'monospace', fontSize: '0.92rem' }}
                        required
                      />
                    </div>
                  </div>

                  {/* Resident District & Taluk Dropdown (Karnataka Focus) */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.1rem' }}>
                    <div>
                      <label className="form-label" style={{ fontWeight: 700, fontSize: '0.82rem' }}>
                        Resident District
                      </label>
                      <select
                        className="form-control"
                        value={residentDistrict}
                        onChange={(e) => setResidentDistrict(e.target.value)}
                        style={{ fontSize: '0.85rem', fontWeight: 600 }}
                      >
                        <option value="Belagavi">Belagavi (ಬೆಳಗಾವಿ)</option>
                        <option value="Dharwad">Dharwad (ಧಾರವಾಡ)</option>
                        <option value="Bengaluru Urban">Bengaluru Urban (ಬೆಂಗಳೂರು)</option>
                        <option value="Mysuru">Mysuru (ಮೈಸೂರು)</option>
                        <option value="Kalaburagi">Kalaburagi (ಕಲಬುರಗಿ)</option>
                      </select>
                    </div>

                    <div>
                      <label className="form-label" style={{ fontWeight: 700, fontSize: '0.82rem' }}>
                        Resident Taluk
                      </label>
                      <select
                        className="form-control"
                        value={residentTaluk}
                        onChange={(e) => setResidentTaluk(e.target.value)}
                        style={{ fontSize: '0.85rem', fontWeight: 600 }}
                      >
                        <option value="Belagavi Urban">Belagavi Urban (ಬೆಳಗಾವಿ ನಗರ)</option>
                        <option value="Belagavi Rural">Belagavi Rural (ಗ್ರಾಮೀಣ)</option>
                        <option value="Athani">Athani (ಅಥಣಿ)</option>
                        <option value="Bailhongal">Bailhongal (ಬೈಲಹೊಂಗಲ)</option>
                        <option value="Chikkodi">Chikkodi (ಚಿಕ್ಕೋಡಿ)</option>
                        <option value="Gokak">Gokak (ಗೋಕಾಕ್)</option>
                        <option value="Saundatti-Yellamma">Saundatti (ಸವದತ್ತಿ)</option>
                      </select>
                    </div>
                  </div>

                  {/* Password Input */}
                  <div style={{ marginBottom: '1.5rem' }}>
                    <label className="form-label" style={{ fontWeight: 700, fontSize: '0.82rem' }}>
                      {t('passwordInput')}
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Lock size={16} color="#94a3b8" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
                      <input
                        type="password"
                        className="form-control"
                        placeholder="Enter security password"
                        value={citizenPassword}
                        onChange={(e) => setCitizenPassword(e.target.value)}
                        style={{ paddingLeft: '2.5rem' }}
                        required
                      />
                    </div>
                  </div>

                  {/* Primary Action: Sign In as Voting Citizen -> opens 2nd Picture */}
                  <button
                    type="submit"
                    disabled={loading}
                    style={{
                      width: '100%',
                      backgroundColor: '#f59e0b',
                      color: '#0f172a',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '0.8rem',
                      fontSize: '0.98rem',
                      fontWeight: 800,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem',
                      boxShadow: '0 4px 12px rgba(245, 158, 11, 0.35)',
                    }}
                  >
                    <Vote size={18} />
                    <span>{loading ? 'Authenticating Voter...' : 'Sign In as Voting Citizen → (Opens Portal)'}</span>
                  </button>
                </form>
              )}

              {/* TAB 2: AUTHORIZED GOVERNMENT OFFICIAL LOGIN */}
              {activeTab === 'official' && (
                <form onSubmit={handleOfficialSubmit}>
                  <div
                    style={{
                      backgroundColor: '#f0f9ff',
                      border: '1px solid #bae6fd',
                      padding: '0.85rem 1rem',
                      borderRadius: '8px',
                      fontSize: '0.82rem',
                      color: '#0369a1',
                      marginBottom: '1.25rem',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.5rem',
                    }}
                  >
                    <Building2 size={18} color="#0284c7" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <div>
                      <strong>Authorized Officer Console:</strong> Restricted to designated Executive Engineers, Line Ministry Officers, Vigilance Officers, and State Auditors.
                    </div>
                  </div>

                  {/* Gov Email / KGID Input */}
                  <div style={{ marginBottom: '1.1rem' }}>
                    <label className="form-label" style={{ fontWeight: 700, fontSize: '0.82rem' }}>
                      {t('officialEmailInput')}
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Mail size={16} color="#94a3b8" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g. officer.belagavi@mahitsetu.gov.in or KGID-882941"
                        value={officialIdentifier}
                        onChange={(e) => setOfficialIdentifier(e.target.value)}
                        style={{ paddingLeft: '2.5rem', fontWeight: 600, fontSize: '0.92rem' }}
                        required
                      />
                    </div>
                  </div>

                  {/* Department Dropdown */}
                  <div style={{ marginBottom: '1.1rem' }}>
                    <label className="form-label" style={{ fontWeight: 700, fontSize: '0.82rem' }}>
                      Line Ministry / Department
                    </label>
                    <select
                      className="form-control"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      style={{ fontSize: '0.85rem', fontWeight: 600 }}
                    >
                      <option value="PWD">Public Works Department (PWD &amp; Highways)</option>
                      <option value="Health">Department of Health &amp; Family Welfare</option>
                      <option value="Education">Department of School Education &amp; Literacy</option>
                      <option value="Water">Water Resources &amp; Irrigation Department</option>
                      <option value="Treasury">State Treasury &amp; Directorate of Accounts</option>
                    </select>
                  </div>

                  {/* Password Input */}
                  <div style={{ marginBottom: '1.5rem' }}>
                    <label className="form-label" style={{ fontWeight: 700, fontSize: '0.82rem' }}>
                      {t('passwordInput')}
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Lock size={16} color="#94a3b8" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
                      <input
                        type="password"
                        className="form-control"
                        placeholder="Enter official security password"
                        value={officialPassword}
                        onChange={(e) => setOfficialPassword(e.target.value)}
                        style={{ paddingLeft: '2.5rem' }}
                        required
                      />
                    </div>
                  </div>

                  {/* Primary Action: Sign In as Official */}
                  <button
                    type="submit"
                    disabled={loading}
                    style={{
                      width: '100%',
                      backgroundColor: '#0284c7',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '0.8rem',
                      fontSize: '0.98rem',
                      fontWeight: 800,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem',
                      boxShadow: '0 4px 12px rgba(2, 132, 199, 0.3)',
                    }}
                  >
                    <Building2 size={18} />
                    <span>{loading ? 'Authenticating Official...' : 'Sign In to Officer Console →'}</span>
                  </button>
                </form>
              )}

              {/* Quick One-Click Demo Access Bar */}
              <div
                style={{
                  marginTop: '1.75rem',
                  borderTop: '1px solid #e2e8f0',
                  paddingTop: '1.25rem',
                }}
              >
                <div style={{ fontSize: '0.74rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', marginBottom: '0.6rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Sparkles size={14} color="#f59e0b" /> 1-Click Instant Demo Access
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={() => handleQuickDemo('citizen')}
                    style={{
                      backgroundColor: '#fffbeb',
                      border: '1px solid #fde68a',
                      color: '#92400e',
                      borderRadius: '8px',
                      padding: '0.65rem 0.85rem',
                      fontSize: '0.82rem',
                      fontWeight: 800,
                      cursor: 'pointer',
                      textAlign: 'left',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <span>⚡ 🗳️ Instant 1-Click Login as Belagavi Voter</span>
                    <span style={{ fontSize: '0.72rem', color: '#b45309' }}>Voter ID: KA/08/042/198234 &rarr;</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickDemo('official')}
                    style={{
                      backgroundColor: '#f0f9ff',
                      border: '1px solid #bae6fd',
                      color: '#0369a1',
                      borderRadius: '8px',
                      padding: '0.65rem 0.85rem',
                      fontSize: '0.82rem',
                      fontWeight: 800,
                      cursor: 'pointer',
                      textAlign: 'left',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <span>⚡ 🏛️ Instant 1-Click Login as PWD Officer</span>
                    <span style={{ fontSize: '0.72rem', color: '#0284c7' }}>KGID: 882941 &rarr;</span>
                  </button>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Back to Introduction Landing Page */}
        <div style={{ textAlign: 'center', marginTop: '1.5rem', marginBottom: '1rem' }}>
          <Link
            to="/"
            style={{
              color: '#0284c7',
              fontSize: '0.86rem',
              fontWeight: 700,
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
            }}
          >
            <span>&larr; Back to Introduction Page • ಮುಖಪುಟ ಪರಿಚಯಕ್ಕೆ ಹಿಂತಿರುಗಿ</span>
          </Link>
        </div>

        {/* Register link */}
        <div style={{ textAlign: 'center', fontSize: '0.84rem', color: '#64748b' }}>
          New citizen without an audit account?{' '}
          <Link to="/register" style={{ color: '#0284c7', fontWeight: 700 }}>
            Register as Citizen Auditor
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
