import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { AlertCircle, Upload, MapPin, CheckCircle2, Shield, Copy } from 'lucide-react';
import { complaintService } from '../services/complaintService';
import { projectService } from '../services/projectService';
import { dummyProjects, STATE_DISTRICTS } from '../data/dummyData';
import { useAuth } from '../context/AuthContext';

const FileComplaint = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [projects, setProjects] = useState(dummyProjects);
  const [projectId, setProjectId] = useState(searchParams.get('projectId') || dummyProjects[0]._id);
  const [category, setCategory] = useState('Substandard Material Used');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [selectedState, setSelectedState] = useState('Karnataka');
  const [selectedDistrict, setSelectedDistrict] = useState('Belagavi');
  const [citizenName, setCitizenName] = useState(user ? user.name : '');
  const [citizenEmail, setCitizenEmail] = useState(user ? user.email : '');
  const [citizenPhone, setCitizenPhone] = useState(user ? user.phone : '');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [latitude, setLatitude] = useState('15.8497');
  const [longitude, setLongitude] = useState('74.4977');
  const [landmark, setLandmark] = useState('');
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [successData, setSuccessData] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const categories = [
    'Ghost Work (Work Only on Paper)',
    'Substandard Material Used',
    'Severe Delay in Execution',
    'Fund Misappropriation Discrepancy',
    'Abandoned or Incomplete Work',
    'Deviation from Approved Sanction',
    'Public Safety Hazard',
    'Other',
  ];

  useEffect(() => {
    projectService.getAll({ limit: 50 }).then((res) => {
      if (res.data) setProjects(res.data);
    }).catch(() => {});
  }, []);

  const handleGetLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLatitude(pos.coords.latitude.toFixed(6));
          setLongitude(pos.coords.longitude.toFixed(6));
        },
        () => {
          alert('Unable to retrieve GPS location. You may enter landmarks manually.');
        }
      );
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!projectId) {
      setErrorMsg('Please select the public project associated with this complaint.');
      return;
    }
    setErrorMsg('');
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('projectId', projectId);
      formData.append('category', category);
      formData.append('subject', subject);
      formData.append('description', description);
      formData.append('isAnonymous', isAnonymous);
      if (!isAnonymous) {
        formData.append('citizenName', citizenName);
        formData.append('citizenEmail', citizenEmail);
        formData.append('citizenPhone', citizenPhone);
      }
      if (latitude) formData.append('latitude', latitude);
      if (longitude) formData.append('longitude', longitude);
      if (landmark) formData.append('landmark', landmark);

      // Append evidence files to be uploaded to Cloudinary
      for (let i = 0; i < files.length; i++) {
        formData.append('evidence', files[i]);
      }

      const res = await complaintService.fileComplaint(formData);
      if (res.success) {
        setSuccessData(res.data);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to submit complaint. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (successData) {
    return (
      <div className="container" style={{ padding: '4rem 1rem', maxWidth: '680px', margin: '0 auto' }}>
        <div className="card" style={{ textAlign: 'center', padding: '3rem 2rem', borderTop: '4px solid #10b981' }}>
          <div style={{ backgroundColor: '#ecfdf5', color: '#10b981', width: '64px', height: '64px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
            <CheckCircle2 size={36} />
          </div>
          <h2 style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--secondary)' }}>Complaint Filed Successfully!</h2>
          <p style={{ color: 'var(--text-muted)', margin: '0.75rem 0 1.5rem' }}>
            Your discrepancy report has been logged and assigned to the departmental inspection cell.
          </p>

          <div style={{ backgroundColor: '#f1f5f9', padding: '1.25rem', borderRadius: 'var(--radius-md)', marginBottom: '2rem' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.25rem' }}>
              YOUR OFFICIAL TRACKING ID
            </span>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--primary)', letterSpacing: '1px' }}>
              {successData.trackingId}
            </div>
            <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.4rem' }}>
              Keep this ID safe to track investigation status, site visits, and administrative resolution.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <Link to={`/track-complaint?id=${successData.trackingId}`} className="btn btn-primary">
              Track Complaint Now
            </Link>
            <Link to="/projects" className="btn btn-secondary">
              Return to Projects
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: '2.5rem', paddingBottom: '4rem', maxWidth: '780px' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--secondary)' }}>Report Project Discrepancy or Incomplete Work</h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Help curb corruption and ensure quality. Submit photos, videos, or documents of stalled or substandard government works.
        </p>
      </div>

      {errorMsg && (
        <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="card">
        {/* State and District Selector */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
          <div>
            <label className="form-label" style={{ fontWeight: 700 }}>Select State *</label>
            <select
              className="form-control"
              value={selectedState}
              onChange={(e) => {
                const s = e.target.value;
                setSelectedState(s);
                const firstDist = STATE_DISTRICTS[s]?.[0] || '';
                setSelectedDistrict(firstDist);
              }}
            >
              {Object.keys(STATE_DISTRICTS).map((st) => (
                <option key={st} value={st}>
                  {st === 'Karnataka' ? '⭐ Karnataka (Featured)' : st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="form-label" style={{ fontWeight: 700 }}>Select District *</label>
            <select
              className="form-control"
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
            >
              {(STATE_DISTRICTS[selectedState] || []).map((d) => (
                <option key={d} value={d}>
                  {d === 'Belagavi' ? '📍 Belagavi (Belgaum)' : d}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Project Selector */}
        <div className="form-group">
          <label className="form-label">Associated Public Development Project *</label>
          <select className="form-control" value={projectId} onChange={(e) => setProjectId(e.target.value)} required>
            <option value="">-- Select Project from Registry --</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                [{p.projectCode}] {p.title} ({p.location?.district}, {p.location?.state})
              </option>
            ))}
          </select>
        </div>

        {/* Category */}
        <div className="form-group">
          <label className="form-label">Nature of Discrepancy / Complaint Category *</label>
          <select className="form-control" value={category} onChange={(e) => setCategory(e.target.value)} required>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Subject */}
        <div className="form-group">
          <label className="form-label">Subject / Brief Summary *</label>
          <input
            type="text"
            className="form-control"
            placeholder="e.g. Substandard asphalt washed off after first rain on SH-42"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            required
          />
        </div>

        {/* Description */}
        <div className="form-group">
          <label className="form-label">Detailed Description of Discrepancy *</label>
          <textarea
            className="form-control"
            placeholder="Describe what was observed, missing work compared to sanction boards, time since work halted, contractor vehicles, etc."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            required
          />
        </div>

        {/* Geo Location */}
        <div className="form-group">
          <label className="form-label">Site Location & Coordinates</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '0.75rem', marginBottom: '0.5rem' }}>
            <input type="text" className="form-control" placeholder="Latitude (optional)" value={latitude} onChange={(e) => setLatitude(e.target.value)} />
            <input type="text" className="form-control" placeholder="Longitude (optional)" value={longitude} onChange={(e) => setLongitude(e.target.value)} />
            <button type="button" onClick={handleGetLocation} className="btn btn-secondary" style={{ padding: '0.65rem 1rem', fontSize: '0.85rem' }}>
              <MapPin size={16} /> GPS Pin
            </button>
          </div>
          <input
            type="text"
            className="form-control"
            placeholder="Nearest Landmark / Kilometer Marker / Village"
            value={landmark}
            onChange={(e) => setLandmark(e.target.value)}
          />
        </div>

        {/* Evidence Upload (Cloudinary) */}
        <div className="form-group">
          <label className="form-label">Upload Evidence Media (Photos, Video Snapshots, PDF Sanction Boards)</label>
          <div style={{ border: '2px dashed var(--border-color)', borderRadius: 'var(--radius-md)', padding: '1.5rem', textAlign: 'center', backgroundColor: '#f8fafc' }}>
            <Upload size={30} color="var(--primary)" style={{ margin: '0 auto 0.5rem' }} />
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
              Upload JPG, PNG, WEBP or PDF files (Stored securely on Cloudinary)
            </p>
            <input
              type="file"
              multiple
              accept="image/*,.pdf"
              onChange={(e) => setFiles(e.target.files)}
              style={{ fontSize: '0.85rem' }}
            />
            {files.length > 0 && (
              <div style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: '#10b981', fontWeight: 600 }}>
                {files.length} file(s) selected for upload
              </div>
            )}
          </div>
        </div>

        {/* Anonymous Option */}
        <div className="form-group" style={{ backgroundColor: '#f8fafc', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontWeight: 600, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              style={{ width: '18px', height: '18px' }}
            />
            <Shield size={18} color="var(--primary)" /> Keep My Identity Anonymous
          </label>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginTop: '0.25rem', paddingLeft: '1.75rem' }}>
            Your personal details will not be disclosed on public tracking pages or to site contractors.
          </span>
        </div>

        {!isAnonymous && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Your Name</label>
              <input type="text" className="form-control" value={citizenName} onChange={(e) => setCitizenName(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input type="email" className="form-control" value={citizenEmail} onChange={(e) => setCitizenEmail(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Mobile Number</label>
              <input type="tel" className="form-control" value={citizenPhone} onChange={(e) => setCitizenPhone(e.target.value)} />
            </div>
          </div>
        )}

        <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', padding: '0.85rem', fontSize: '1rem', marginTop: '1rem' }}>
          {loading ? 'Uploading Evidence & Submitting Complaint...' : 'Submit Complaint to Inspection Cell'}
        </button>
      </form>
    </div>
  );
};

export default FileComplaint;

