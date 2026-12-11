import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, CheckCircle2, AlertCircle } from 'lucide-react';
import { authService } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { KARNATAKA_DISTRICTS } from '../data/karnatakaHierarchy';

const EPIC_REGEX = /^[A-Z]{3}[0-9]{7}$/;

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [voterId, setVoterId] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('Belagavi');
  const [taluk, setTaluk] = useState('Belagavi Urban');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { language } = useLanguage();
  const navigate = useNavigate();

  const selectedDistrictObj =
    KARNATAKA_DISTRICTS.find((d) => d.name === district) || KARNATAKA_DISTRICTS[0];

  const handleDistrictChange = (newDistrictName) => {
    setDistrict(newDistrictName);
    const found = KARNATAKA_DISTRICTS.find((d) => d.name === newDistrictName);
    if (found && found.taluks?.length > 0) {
      setTaluk(found.taluks[0].name);
    }
  };

  const handleVoterIdChange = (e) => {
    const cleaned = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
    setVoterId(cleaned);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const cleanVoterId = voterId.trim().toUpperCase();
    if (!EPIC_REGEX.test(cleanVoterId)) {
      setErrorMsg('Voter ID (EPIC No) must consist of 3 letters followed by 7 digits (e.g. KRN1982341).');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters in length.');
      return;
    }

    setLoading(true);

    try {
      const res = await authService.register({
        name,
        email,
        voterId: cleanVoterId,
        district,
        taluk,
        phone,
        password,
        role: 'citizen',
      });
      if (res.success && res.data) {
        setSuccessMsg(res.message || 'Citizen account registered successfully!');
        login(
          {
            ...res.data.user,
            voterId: res.data.user?.voterId || cleanVoterId,
            district: res.data.user?.district || district,
            taluk: res.data.user?.taluk || taluk,
          },
          res.data.token
        );
        setTimeout(() => {
          navigate('/citizen-dashboard');
        }, 600);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Registration encountered an issue. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        backgroundColor: '#f1f5f9',
        minHeight: 'calc(100vh - 205px)',
        padding: '0.85rem 1rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        className="card"
        style={{
          width: '100%',
          maxWidth: '620px',
          padding: '1.35rem 1.75rem',
          boxShadow: '0 10px 25px rgba(0,0,0,0.08)',
          borderRadius: '14px',
          backgroundColor: '#ffffff',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.9rem' }}>
          <div
            style={{
              backgroundColor: 'var(--primary-light)',
              color: 'var(--primary)',
              width: '42px',
              height: '42px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <UserPlus size={22} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.28rem', fontWeight: 800, color: 'var(--secondary)', margin: 0 }}>
              Create Citizen Account
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', margin: 0 }}>
              Register with your Voter ID (EPIC No) to audit works and file complaints
            </p>
          </div>
        </div>

        {errorMsg && (
          <div
            style={{
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#b91c1c',
              padding: '0.5rem 0.75rem',
              borderRadius: 'var(--radius-md)',
              marginBottom: '0.75rem',
              fontSize: '0.82rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
            }}
          >
            <AlertCircle size={15} />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div
            style={{
              backgroundColor: '#f0fdf4',
              border: '1px solid #bbf7d0',
              color: '#166534',
              padding: '0.5rem 0.75rem',
              borderRadius: 'var(--radius-md)',
              marginBottom: '0.75rem',
              fontSize: '0.82rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
            }}
          >
            <CheckCircle2 size={15} /> {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.7rem', marginBottom: '0.65rem' }}>
            <div>
              <label className="form-label" style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.2rem' }}>
                Full Name *
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Kiran Patil"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ padding: '0.45rem 0.75rem', fontSize: '0.86rem' }}
                required
              />
            </div>

            <div>
              <label className="form-label" style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.2rem' }}>
                Email Address *
              </label>
              <input
                type="email"
                className="form-control"
                placeholder="e.g. kiran@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ padding: '0.45rem 0.75rem', fontSize: '0.86rem' }}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.7rem', marginBottom: '0.65rem' }}>
            <div>
              <label className="form-label" style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.2rem' }}>
                Voter ID (EPIC No) *
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. KRN1982341 (3 letters + 7 digits)"
                value={voterId}
                onChange={handleVoterIdChange}
                pattern="[A-Za-z]{3}[0-9]{7}"
                title="Must consist of 3 letters followed by 7 digits (e.g. KRN1982341)"
                maxLength={10}
                style={{ padding: '0.45rem 0.75rem', fontSize: '0.86rem', textTransform: 'uppercase', fontFamily: 'monospace', fontWeight: 700 }}
                required
              />
            </div>

            <div>
              <label className="form-label" style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.2rem' }}>
                Phone Number (Optional)
              </label>
              <input
                type="tel"
                className="form-control"
                placeholder="e.g. 9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                style={{ padding: '0.45rem 0.75rem', fontSize: '0.86rem' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.7rem', marginBottom: '0.65rem' }}>
            <div>
              <label className="form-label" style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.2rem' }}>
                Resident District *
              </label>
              <select
                className="form-control"
                value={district}
                onChange={(e) => handleDistrictChange(e.target.value)}
                style={{ padding: '0.45rem 0.6rem', fontSize: '0.84rem', fontWeight: 600 }}
              >
                {KARNATAKA_DISTRICTS.map((d) => (
                  <option key={d.id} value={d.name}>
                    {language === 'kn' ? d.nameKn : d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label" style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.2rem' }}>
                Resident Taluk *
              </label>
              <select
                className="form-control"
                value={taluk}
                onChange={(e) => setTaluk(e.target.value)}
                style={{ padding: '0.45rem 0.6rem', fontSize: '0.84rem', fontWeight: 600 }}
              >
                {selectedDistrictObj.taluks.map((t) => (
                  <option key={t.id} value={t.name}>
                    {language === 'kn' ? t.nameKn : t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ marginBottom: '0.85rem' }}>
            <label className="form-label" style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.2rem' }}>
              Password (Min. 6 Characters) *
            </label>
            <input
              type="password"
              className="form-control"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ padding: '0.45rem 0.75rem', fontSize: '0.86rem' }}
              required
              minLength={6}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.62rem', fontSize: '0.92rem', fontWeight: 800 }}
          >
            {loading ? 'Creating Citizen Account...' : 'Create Citizen Account'}
          </button>
        </form>

        <div style={{ marginTop: '0.75rem', textAlign: 'center', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          Already registered?{' '}
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 700 }}>
            Sign In with Voter ID / Email
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
