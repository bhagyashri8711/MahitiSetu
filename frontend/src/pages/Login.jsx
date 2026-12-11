import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  ShieldCheck,
  LogIn,
  Lock,
  Mail,
  Vote,
  Building2,
  CheckCircle2,
  AlertCircle,
  Globe,
} from 'lucide-react';
import { authService } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { KARNATAKA_DISTRICTS } from '../data/karnatakaHierarchy';
import { AUTHORITY_DEPARTMENTS, resolveUserDepartmentId } from '../data/authorityHierarchy';

const Login = () => {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'official' ? 'official' : 'citizen';
  const [activeTab, setActiveTab] = useState(initialRole); // 'citizen' or 'official'

  // Citizen credentials (starts empty - no dummy prefill)
  const [voterId, setVoterId] = useState('');
  const [citizenPassword, setCitizenPassword] = useState('');
  const [residentDistrict, setResidentDistrict] = useState('Belagavi');
  const [residentTaluk, setResidentTaluk] = useState('Belagavi Urban');

  // Official credentials (starts empty - no dummy prefill)
  const [officialIdentifier, setOfficialIdentifier] = useState('');
  const [officialPassword, setOfficialPassword] = useState('');
  const [department, setDepartment] = useState('PWD');

  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSwitchForm, setShowSwitchForm] = useState(false);
  const { user, login, isAuthenticated, updateAuthorityWorkspace } = useAuth();
  const { t, language } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    if (searchParams.get('role') === 'official') {
      setActiveTab('official');
    } else if (searchParams.get('role') === 'citizen') {
      setActiveTab('citizen');
    }
  }, [searchParams]);

  const selectedDistrictObj =
    KARNATAKA_DISTRICTS.find((d) => d.name === residentDistrict) || KARNATAKA_DISTRICTS[0];

  const handleDistrictChange = (newDistrictName) => {
    setResidentDistrict(newDistrictName);
    const found = KARNATAKA_DISTRICTS.find((d) => d.name === newDistrictName);
    if (found && found.taluks?.length > 0) {
      setResidentTaluk(found.taluks[0].name);
    }
  };

  // Citizen submit handler -> strict Voter ID (EPIC) ONLY, registered citizen only
  const handleCitizenSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanVoterId = voterId.trim().toUpperCase();
    if (!cleanVoterId || cleanVoterId.includes('@') || !/^[A-Z]{3}[0-9]{7}$/.test(cleanVoterId)) {
      setErrorMsg(
        'Please enter a valid 10-character Voter ID / EPIC Number (3 letters + 7 digits, e.g. KRN1982341). Email login is not allowed for citizens.'
      );
      return;
    }

    setLoading(true);

    try {
      const res = await authService.login({
        loginType: 'citizen',
        voterId: cleanVoterId,
        password: citizenPassword,
      });

      if (res.success && res.data) {
        const enrichedUser = {
          ...res.data.user,
          voterId: res.data.user?.voterId || cleanVoterId,
          district: res.data.user?.district || residentDistrict,
          taluk: res.data.user?.taluk || residentTaluk,
          role: res.data.user?.role || 'citizen',
        };
        login(enrichedUser, res.data.token);
        navigate('/citizen-dashboard');
      }
    } catch (err) {
      setErrorMsg(
        err.message || 'Citizen login failed. Only registered citizens with a valid Voter ID (EPIC No) can sign in.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Official submit handler -> strict KGID + Security PIN + Department verification
  const handleOfficialSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanKgid = officialIdentifier.trim().toUpperCase();
    if (!cleanKgid || cleanKgid.includes('@')) {
      setErrorMsg(
        'Officials must sign in using their KGID Number and Security PIN only (email sign-in is not allowed).'
      );
      return;
    }

    setLoading(true);

    try {
      const res = await authService.login({
        loginType: 'official',
        kgid: cleanKgid,
        departmentId: department,
        password: officialPassword,
      });

      if (res.success && res.data) {
        const loggedUser = res.data.user;
        const dbDeptId = resolveUserDepartmentId(loggedUser);
        const resolvedDeptId =
          loggedUser.role === 'official'
            ? dbDeptId || department || 'PWD'
            : dbDeptId || '';

        updateAuthorityWorkspace({
          departmentId: resolvedDeptId,
          districtId: 'ALL',
          talukaId: '',
          gramPanchayatId: '',
        });
        login({ ...loggedUser, departmentId: resolvedDeptId }, res.data.token);
        navigate('/admin');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Official authentication failed. Please verify your KGID, Security PIN, and Department.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        backgroundColor: '#f1f5f9',
        minHeight: 'calc(100vh - 205px)',
        padding: '0.6rem 1rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div style={{ maxWidth: '720px', width: '100%', margin: '0 auto' }}>
        {/* Compact Inline Gov Header Strip */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.75rem',
            marginBottom: '0.55rem',
            flexWrap: 'wrap',
          }}
        >
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: '#ffffff',
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '2px solid #0284c7',
              flexShrink: 0,
            }}
          >
            <ShieldCheck size={22} color="#0284c7" />
          </div>

          <div style={{ textAlign: 'left' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: '1.25rem', fontWeight: 900, color: '#0f294a', margin: 0, lineHeight: 1.15 }}>
                {t('portalSignIn')}
              </h1>
              <span
                style={{
                  backgroundColor: '#e0f2fe',
                  color: '#0369a1',
                  padding: '0.15rem 0.55rem',
                  borderRadius: '9999px',
                  fontSize: '0.68rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.03em',
                }}
              >
                Government of Karnataka SSO
              </span>
            </div>
            <p style={{ color: '#475569', fontSize: '0.76rem', margin: '0.15rem 0 0' }}>
              {t('portalSignInSubtitle')}
            </p>
          </div>
        </div>

        {/* Already authenticated view */}
        {isAuthenticated && !showSwitchForm && (
          <div
            className="card"
            style={{
              padding: '1.25rem 1.5rem',
              borderRadius: '14px',
              border: '2px solid #10b981',
              backgroundColor: '#ffffff',
              boxShadow: '0 6px 20px rgba(16, 185, 129, 0.12)',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                color: '#059669',
                fontWeight: 800,
                fontSize: '0.84rem',
                marginBottom: '0.35rem',
              }}
            >
              <CheckCircle2 size={16} />
              <span>You are currently signed in</span>
            </div>
            <div style={{ fontSize: '1.08rem', fontWeight: 900, color: '#0f294a' }}>
              {user.name}
            </div>
            <div style={{ fontSize: '0.78rem', color: '#64748b', marginBottom: '0.9rem' }}>
              Role: <strong>{user.role === 'citizen' ? 'Voting Citizen Auditor' : 'Government Official'}</strong>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxWidth: '360px', margin: '0 auto' }}>
              <Link
                to="/home"
                style={{
                  backgroundColor: '#0f294a',
                  color: '#ffffff',
                  padding: '0.6rem 1rem',
                  borderRadius: '8px',
                  fontWeight: 800,
                  fontSize: '0.86rem',
                  textDecoration: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.45rem',
                  border: '1px solid #38bdf8',
                }}
              >
                <Globe size={16} color="#38bdf8" />
                <span>Go to Public Portal →</span>
              </Link>

              {user.role === 'citizen' ? (
                <Link
                  to="/citizen-dashboard"
                  style={{
                    backgroundColor: '#f59e0b',
                    color: '#0f172a',
                    padding: '0.58rem 1rem',
                    borderRadius: '8px',
                    fontWeight: 800,
                    fontSize: '0.86rem',
                    textDecoration: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.4rem',
                  }}
                >
                  <Vote size={16} />
                  <span>Open Citizen Audit Dashboard</span>
                </Link>
              ) : (
                <Link
                  to="/admin"
                  style={{
                    backgroundColor: '#0284c7',
                    color: '#ffffff',
                    padding: '0.58rem 1rem',
                    borderRadius: '8px',
                    fontWeight: 800,
                    fontSize: '0.86rem',
                    textDecoration: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.4rem',
                  }}
                >
                  <Building2 size={16} />
                  <span>Open Official Console</span>
                </Link>
              )}

              <button
                type="button"
                onClick={() => setShowSwitchForm(true)}
                style={{
                  background: 'none',
                  border: '1px solid #cbd5e1',
                  color: '#475569',
                  padding: '0.4rem',
                  borderRadius: '6px',
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Sign In with a Different Account
              </button>
            </div>
          </div>
        )}

        {/* Dual Identity Sign In Card */}
        {(!isAuthenticated || showSwitchForm) && (
          <>
            <div
              style={{
                backgroundColor: '#0f294a',
                padding: '0.65rem 1rem',
                borderRadius: '14px 14px 0 0',
                boxShadow: '0 8px 20px rgba(15, 41, 74, 0.14)',
                borderBottom: '3px solid #ff9933',
              }}
            >
              <div
                style={{
                  fontSize: '0.68rem',
                  fontWeight: 900,
                  color: '#94a3b8',
                  textTransform: 'uppercase',
                  letterSpacing: '0.07em',
                  marginBottom: '0.45rem',
                }}
              >
                PORTAL SIGN IN / IDENTITY
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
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
                    padding: '0.5rem 0.75rem',
                    borderRadius: '8px',
                    fontWeight: 900,
                    fontSize: '0.88rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.45rem',
                    transition: 'all 0.2s',
                  }}
                >
                  <Vote size={16} />
                  <span>Voter Login</span>
                </button>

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
                    padding: '0.5rem 0.75rem',
                    borderRadius: '8px',
                    fontWeight: 900,
                    fontSize: '0.88rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.45rem',
                    transition: 'all 0.2s',
                  }}
                >
                  <LogIn size={16} />
                  <span>Official Sign In</span>
                </button>
              </div>
            </div>

            <div
              className="card"
              style={{
                borderRadius: '0 0 14px 14px',
                padding: '1rem 1.35rem',
                backgroundColor: '#ffffff',
                boxShadow: '0 10px 28px rgba(15, 23, 42, 0.1)',
                borderTop: 'none',
              }}
            >
              {errorMsg && (
                <div
                  style={{
                    backgroundColor: '#fef2f2',
                    border: '1px solid #fecaca',
                    color: '#b91c1c',
                    padding: '0.48rem 0.75rem',
                    borderRadius: '8px',
                    fontSize: '0.8rem',
                    marginBottom: '0.7rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                  }}
                >
                  <AlertCircle size={15} />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* TAB 1: VOTING CITIZEN LOGIN */}
              {activeTab === 'citizen' && (
                <form onSubmit={handleCitizenSubmit}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                      gap: '0.65rem',
                      marginBottom: '0.65rem',
                    }}
                  >
                    <div>
                      <label className="form-label" style={{ fontWeight: 700, fontSize: '0.76rem', marginBottom: '0.2rem' }}>
                        {t('voterIdInput')}
                      </label>
                      <div style={{ position: 'relative' }}>
                        <Vote size={15} color="#94a3b8" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
                        <input
                          type="text"
                          className="form-control"
                          placeholder="e.g. KRN1982341 (3 letters + 7 digits)"
                          value={voterId}
                          onChange={(e) => setVoterId(e.target.value.toUpperCase())}
                          maxLength={10}
                          style={{ padding: '0.45rem 0.75rem 0.45rem 2.25rem', fontWeight: 700, fontFamily: 'monospace', fontSize: '0.85rem', textTransform: 'uppercase' }}
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="form-label" style={{ fontWeight: 700, fontSize: '0.76rem', marginBottom: '0.2rem' }}>
                        {t('passwordInput')}
                      </label>
                      <div style={{ position: 'relative' }}>
                        <Lock size={15} color="#94a3b8" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
                        <input
                          type="password"
                          className="form-control"
                          placeholder="Enter security password"
                          value={citizenPassword}
                          onChange={(e) => setCitizenPassword(e.target.value)}
                          style={{ padding: '0.45rem 0.75rem 0.45rem 2.25rem', fontSize: '0.85rem' }}
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem', marginBottom: '0.75rem' }}>
                    <div>
                      <label className="form-label" style={{ fontWeight: 700, fontSize: '0.76rem', marginBottom: '0.2rem' }}>
                        Resident District
                      </label>
                      <select
                        className="form-control"
                        value={residentDistrict}
                        onChange={(e) => handleDistrictChange(e.target.value)}
                        style={{ padding: '0.42rem 0.6rem', fontSize: '0.82rem', fontWeight: 600 }}
                      >
                        {KARNATAKA_DISTRICTS.map((d) => (
                          <option key={d.id} value={d.name}>
                            {language === 'kn' ? d.nameKn : d.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="form-label" style={{ fontWeight: 700, fontSize: '0.76rem', marginBottom: '0.2rem' }}>
                        Resident Taluk
                      </label>
                      <select
                        className="form-control"
                        value={residentTaluk}
                        onChange={(e) => setResidentTaluk(e.target.value)}
                        style={{ padding: '0.42rem 0.6rem', fontSize: '0.82rem', fontWeight: 600 }}
                      >
                        {selectedDistrictObj.taluks.map((tk) => (
                          <option key={tk.id} value={tk.name}>
                            {language === 'kn' ? tk.nameKn : tk.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    style={{
                      width: '100%',
                      backgroundColor: '#f59e0b',
                      color: '#0f172a',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '0.6rem',
                      fontSize: '0.92rem',
                      fontWeight: 800,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.45rem',
                      boxShadow: '0 4px 10px rgba(245, 158, 11, 0.3)',
                    }}
                  >
                    <Vote size={17} />
                    <span>{loading ? 'Authenticating Voter...' : 'Sign In as Voting Citizen →'}</span>
                  </button>
                </form>
              )}

              {/* TAB 2: AUTHORIZED GOVERNMENT OFFICIAL LOGIN */}
              {activeTab === 'official' && (
                <form onSubmit={handleOfficialSubmit}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                      gap: '0.65rem',
                      marginBottom: '0.65rem',
                    }}
                  >
                    <div>
                      <label className="form-label" style={{ fontWeight: 700, fontSize: '0.76rem', marginBottom: '0.2rem' }}>
                        {language === 'kn' ? 'KGID ಸಂಖ್ಯೆ (ಅಧಿಕಾರಿ ID)' : 'KGID Number'}
                      </label>
                      <div style={{ position: 'relative' }}>
                        <Building2 size={15} color="#94a3b8" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
                        <input
                          type="text"
                          className="form-control"
                          placeholder="e.g. KGID-123456"
                          value={officialIdentifier}
                          onChange={(e) => setOfficialIdentifier(e.target.value.toUpperCase())}
                          style={{ padding: '0.45rem 0.75rem 0.45rem 2.25rem', fontWeight: 700, fontFamily: 'monospace', fontSize: '0.84rem', textTransform: 'uppercase' }}
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="form-label" style={{ fontWeight: 700, fontSize: '0.76rem', marginBottom: '0.2rem' }}>
                        {language === 'kn' ? 'ಭದ್ರತಾ ಪಿನ್ (Security PIN)' : 'Security PIN'}
                      </label>
                      <div style={{ position: 'relative' }}>
                        <Lock size={15} color="#94a3b8" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
                        <input
                          type="password"
                          className="form-control"
                          placeholder="Enter Security PIN"
                          value={officialPassword}
                          onChange={(e) => setOfficialPassword(e.target.value)}
                          style={{ padding: '0.45rem 0.75rem 0.45rem 2.25rem', fontSize: '0.84rem' }}
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div style={{ marginBottom: '0.75rem' }}>
                    <label className="form-label" style={{ fontWeight: 700, fontSize: '0.76rem', marginBottom: '0.2rem' }}>
                      Line Ministry / Department
                    </label>
                    <select
                      className="form-control"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      style={{ padding: '0.42rem 0.6rem', fontSize: '0.82rem', fontWeight: 600 }}
                    >
                      {AUTHORITY_DEPARTMENTS.map((dept) => (
                        <option key={dept.id} value={dept.id}>
                          {dept.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    style={{
                      width: '100%',
                      backgroundColor: '#0284c7',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '0.6rem',
                      fontSize: '0.92rem',
                      fontWeight: 800,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.45rem',
                      boxShadow: '0 4px 10px rgba(2, 132, 199, 0.3)',
                    }}
                  >
                    <Building2 size={17} />
                    <span>{loading ? 'Authenticating Official...' : 'Sign In to Officer Console →'}</span>
                  </button>
                </form>
              )}

              {/* Compact Bottom Navigation Strip */}
              <div
                style={{
                  marginTop: '0.75rem',
                  paddingTop: '0.65rem',
                  borderTop: '1px solid #e2e8f0',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.5rem',
                  fontSize: '0.8rem',
                }}
              >
                <Link to="/" style={{ color: '#0284c7', fontWeight: 700, textDecoration: 'none' }}>
                  &larr; Back to Introduction
                </Link>
                <span style={{ color: '#64748b' }}>
                  New citizen?{' '}
                  <Link to="/register" style={{ color: '#0284c7', fontWeight: 700 }}>
                    Create Citizen Account
                  </Link>
                </span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Login;
