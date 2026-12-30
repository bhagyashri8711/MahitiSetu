import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { AlertCircle, Upload, MapPin, CheckCircle2, Shield, Copy, Loader2, ExternalLink, ZoomIn, ZoomOut, Search } from 'lucide-react';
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
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [landmark, setLandmark] = useState('');
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsAccuracy, setGpsAccuracy] = useState(null);
  const [gpsStatus, setGpsStatus] = useState(null);
  const [mapSpan, setMapSpan] = useState(0.008);
  const [addressSearching, setAddressSearching] = useState(false);
  const [addressSuggestions, setAddressSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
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

  const reverseGeocodeCoords = async (lat, lng) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    try {
      const resp = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`,
        { headers: { Accept: 'application/json' }, signal: controller.signal }
      );
      if (!resp.ok) return;
      const geo = await resp.json();
      const addr = geo.address || {};
      const landmarkParts = [
        addr.road || addr.pedestrian || addr.residential,
        addr.neighbourhood || addr.suburb || addr.village || addr.town,
        addr.city || addr.county || addr.state_district,
        addr.postcode,
      ].filter(Boolean);
      const resolvedPlace = landmarkParts.join(', ') || geo.display_name || '';
      if (resolvedPlace) {
        setLandmark(resolvedPlace);
      }

      const detectedState = addr.state;
      if (detectedState && STATE_DISTRICTS[detectedState]) {
        setSelectedState(detectedState);
        const rawDist = (addr.state_district || addr.city || addr.county || '')
          .replace(/\s*District$/i, '')
          .trim();
        const matchedDist = STATE_DISTRICTS[detectedState].find(
          (d) =>
            d.toLowerCase() === rawDist.toLowerCase() ||
            rawDist.toLowerCase().includes(d.toLowerCase())
        );
        if (matchedDist) setSelectedDistrict(matchedDist);
      }
    } catch {
      // Offline / reverse-geocode timeout: coordinates are still pinned
    } finally {
      clearTimeout(timer);
    }
  };

  const applyPinnedCoords = (rawLat, rawLng, acc, labelPrefix = 'Live GPS location pinned') => {
    const lat = Number(rawLat).toFixed(6);
    const lng = Number(rawLng).toFixed(6);
    const roundedAcc = acc ? Math.round(acc) : null;

    setLatitude(lat);
    setLongitude(lng);
    setGpsAccuracy(roundedAcc);
    setMapSpan(0.006);
    setGpsLoading(false);
    setGpsStatus({
      type: 'success',
      text: `${labelPrefix}: ${lat}, ${lng}${roundedAcc ? ` (±${roundedAcc}m accuracy)` : ''}`,
    });

    // Reverse-geocode in background so the pin & button never wait on Nominatim
    reverseGeocodeCoords(lat, lng);
  };

  const tryNetworkLocationFallback = async (originalError) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const resp = await fetch('https://ipwho.is/', { signal: controller.signal });
      if (resp.ok) {
        const data = await resp.json();
        if (data && data.success !== false && Number.isFinite(Number(data.latitude)) && Number.isFinite(Number(data.longitude))) {
          applyPinnedCoords(
            data.latitude,
            data.longitude,
            null,
            'Approximate location pinned (network fallback — refine with Find if needed)'
          );
          if (!landmark && (data.city || data.region)) {
            setLandmark([data.city, data.region, data.postal].filter(Boolean).join(', '));
          }
          return;
        }
      }
    } catch {
      // Ignore fallback error and show original geolocation error below
    } finally {
      clearTimeout(timer);
    }

    setGpsLoading(false);
    let msg = 'Unable to retrieve GPS location. Please use the address Find box or enter coordinates manually.';
    if (originalError?.code === 1) {
      msg = 'Location permission denied. Please allow Location access in your browser address bar and click GPS Pin again.';
    } else if (originalError?.code === 2) {
      msg = 'Device location is currently unavailable. Enable Windows Location Services or type your address and click Find.';
    } else if (originalError?.code === 3) {
      msg = 'GPS request timed out. Please click GPS Pin again or type your address and click Find.';
    }
    setGpsStatus({ type: 'error', text: msg });
  };

  const handleGetLocation = () => {
    if (!('geolocation' in navigator)) {
      setGpsStatus({
        type: 'info',
        text: 'Browser GPS unavailable. Trying approximate network location...',
      });
      setGpsLoading(true);
      tryNetworkLocationFallback(null);
      return;
    }

    if (!window.isSecureContext) {
      setGpsStatus({
        type: 'error',
        text: 'Live GPS requires localhost or HTTPS. Please type your address and click Find.',
      });
      return;
    }

    setGpsLoading(true);
    setGpsStatus({ type: 'info', text: 'Acquiring your current GPS coordinates...' });

    const onSuccess = (pos) => {
      applyPinnedCoords(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy);
    };

    const requestLowAccuracy = () => {
      setGpsStatus({ type: 'info', text: 'Retrying with standard Wi-Fi / network location...' });
      navigator.geolocation.getCurrentPosition(
        onSuccess,
        (fallbackErr) => {
          tryNetworkLocationFallback(fallbackErr);
        },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
      );
    };

    navigator.geolocation.getCurrentPosition(
      onSuccess,
      (err) => {
        if (err.code === 1) {
          setGpsLoading(false);
          setGpsStatus({
            type: 'error',
            text: 'Location permission denied. Please allow Location access in your browser address bar and click GPS Pin again.',
          });
          return;
        }
        // Desktop/Windows laptops often fail enableHighAccuracy; retry automatically with standard accuracy
        requestLowAccuracy();
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 }
    );
  };

  useEffect(() => {
    projectService.getAll({ limit: 50 }).then((res) => {
      if (res.data) setProjects(res.data);
    }).catch(() => {});

    // Auto-pin if browser geolocation permission was already granted
    if (navigator.permissions?.query) {
      navigator.permissions
        .query({ name: 'geolocation' })
        .then((perm) => {
          if (perm.state === 'granted') {
            handleGetLocation();
          }
        })
        .catch(() => {});
    }
  }, []);

  const applyGeocodedPlace = (place) => {
    const lat = parseFloat(place.lat).toFixed(6);
    const lng = parseFloat(place.lon).toFixed(6);
    const addr = place.address || {};
    const displayLabel = place.display_name || landmark;

    setLatitude(lat);
    setLongitude(lng);
    setLandmark(displayLabel);
    setAddressSuggestions([]);
    setShowSuggestions(false);
    setMapSpan(0.006);

    const rawDist = (addr.state_district || addr.city || addr.county || '')
      .replace(/\s*District$/i, '')
      .trim();
    if (rawDist && STATE_DISTRICTS.Karnataka) {
      const matchedDist = STATE_DISTRICTS.Karnataka.find(
        (d) =>
          d.toLowerCase() === rawDist.toLowerCase() ||
          rawDist.toLowerCase().includes(d.toLowerCase()) ||
          d.toLowerCase().includes(rawDist.toLowerCase())
      );
      if (matchedDist) setSelectedDistrict(matchedDist);
    }

    setGpsStatus({
      type: 'success',
      text: `Searched location pinned: ${lat}, ${lng}`,
    });
  };

  const handleSearchAddress = async () => {
    const q = landmark.trim();
    if (!q) {
      setGpsStatus({
        type: 'error',
        text: 'Type an address, landmark, or area name first, then click Find.',
      });
      return;
    }

    setAddressSearching(true);
    setAddressSuggestions([]);
    setGpsStatus({ type: 'info', text: `Searching map location for "${q}"...` });

    try {
      const queryWithContext = /india|karnataka/i.test(q) ? q : `${q}, Karnataka, India`;
      const resp = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=5&countrycodes=in&q=${encodeURIComponent(queryWithContext)}`,
        { headers: { Accept: 'application/json' } }
      );
      if (!resp.ok) throw new Error('Geocoding lookup failed');
      const results = await resp.json();

      if (!Array.isArray(results) || results.length === 0) {
        // Fallback retry without Karnataka suffix
        const retryResp = await fetch(
          `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=5&countrycodes=in&q=${encodeURIComponent(q)}`,
          { headers: { Accept: 'application/json' } }
        );
        const retryResults = retryResp.ok ? await retryResp.json() : [];
        if (!Array.isArray(retryResults) || retryResults.length === 0) {
          setGpsStatus({
            type: 'error',
            text: `No map match found for "${q}". Try adding town/district name (e.g. "Chennamma Circle, Belagavi").`,
          });
          setShowSuggestions(false);
          return;
        }
        if (retryResults.length === 1) {
          applyGeocodedPlace(retryResults[0]);
        } else {
          applyGeocodedPlace(retryResults[0]);
          setAddressSuggestions(retryResults);
          setShowSuggestions(true);
        }
        return;
      }

      if (results.length === 1) {
        applyGeocodedPlace(results[0]);
      } else {
        // Immediately pin top match and also offer dropdown to pick another exact result
        applyGeocodedPlace(results[0]);
        setAddressSuggestions(results);
        setShowSuggestions(true);
      }
    } catch {
      setGpsStatus({
        type: 'error',
        text: 'Could not search address right now. You can still submit with your typed address or use GPS Pin.',
      });
    } finally {
      setAddressSearching(false);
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
      formData.append('state', selectedState);
      formData.append('district', selectedDistrict);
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

  const compactLabel = { fontSize: '0.76rem', fontWeight: 700, marginBottom: '0.2rem', display: 'block', color: '#1e293b' };
  const compactControl = { padding: '0.42rem 0.65rem', fontSize: '0.82rem' };

  return (
    <div className="container" style={{ paddingTop: '0.75rem', paddingBottom: '0.75rem', maxWidth: '1080px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.6rem' }}>
        <h1 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--secondary)', margin: 0 }}>
          Report Project Discrepancy or Incomplete Work
        </h1>
        <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
          Submit geotagged evidence &amp; report stalled or substandard government works.
        </span>
      </div>

      {errorMsg && (
        <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', padding: '0.45rem 0.75rem', borderRadius: 'var(--radius-md)', marginBottom: '0.6rem', fontSize: '0.82rem' }}>
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="card" style={{ padding: '0.95rem 1.15rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1rem', alignItems: 'start' }}>
          {/* LEFT COLUMN: Work Selection & Complaint Details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
              <div>
                <label className="form-label" style={compactLabel}>Select State *</label>
                <select
                  className="form-control"
                  style={compactControl}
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
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label" style={compactLabel}>Select District *</label>
                <select
                  className="form-control"
                  style={compactControl}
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

            <div>
              <label className="form-label" style={compactLabel}>Associated Public Development Project *</label>
              <select
                className="form-control"
                style={compactControl}
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                required
              >
                <option value="">-- Select Project from Registry --</option>
                {projects.map((p) => (
                  <option key={p._id} value={p._id}>
                    [{p.projectCode}] {p.title} ({p.location?.district}, {p.location?.state})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label" style={compactLabel}>Nature of Discrepancy / Complaint Category *</label>
              <select
                className="form-control"
                style={compactControl}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label" style={compactLabel}>Subject / Brief Summary *</label>
              <input
                type="text"
                className="form-control"
                style={compactControl}
                placeholder="e.g. Substandard asphalt washed off after first rain on SH-42"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="form-label" style={compactLabel}>Detailed Description of Discrepancy *</label>
              <textarea
                className="form-control"
                style={{ ...compactControl, resize: 'vertical' }}
                placeholder="Describe what was observed, missing work vs. sanction boards, stalled work, etc."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                required
              />
            </div>
          </div>

          {/* RIGHT COLUMN: GPS Location, Evidence, Identity & Submit */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            <div>
              <label className="form-label" style={compactLabel}>Site Location &amp; Coordinates</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '0.45rem', marginBottom: '0.4rem' }}>
                <input
                  type="text"
                  className="form-control"
                  style={compactControl}
                  placeholder="Latitude"
                  value={latitude}
                  onChange={(e) => setLatitude(e.target.value)}
                />
                <input
                  type="text"
                  className="form-control"
                  style={compactControl}
                  placeholder="Longitude"
                  value={longitude}
                  onChange={(e) => setLongitude(e.target.value)}
                />
                <button
                  type="button"
                  onClick={handleGetLocation}
                  disabled={gpsLoading}
                  className="btn btn-secondary"
                  style={{
                    padding: '0.42rem 0.75rem',
                    fontSize: '0.8rem',
                    backgroundColor: gpsLoading ? '#94a3b8' : '#0284c7',
                    color: '#ffffff',
                    borderColor: '#0284c7',
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {gpsLoading ? <Loader2 size={14} className="animate-spin" /> : <MapPin size={14} />}
                  <span>{gpsLoading ? 'Locating...' : 'GPS Pin'}</span>
                </button>
              </div>
              <div style={{ position: 'relative' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '0.45rem' }}>
                  <input
                    type="text"
                    className="form-control"
                    style={compactControl}
                    placeholder="Type address / landmark to search (e.g. Chennamma Circle, Belagavi)"
                    value={landmark}
                    onChange={(e) => {
                      setLandmark(e.target.value);
                      if (showSuggestions) setShowSuggestions(false);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleSearchAddress();
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleSearchAddress}
                    disabled={addressSearching}
                    className="btn btn-outline"
                    title="Search typed address on map"
                    style={{
                      padding: '0.42rem 0.7rem',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                      borderColor: '#0284c7',
                      color: '#0284c7',
                    }}
                  >
                    {addressSearching ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
                    <span>{addressSearching ? 'Finding...' : 'Find'}</span>
                  </button>
                </div>

                {showSuggestions && addressSuggestions.length > 1 && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '100%',
                      left: 0,
                      right: 0,
                      zIndex: 30,
                      marginTop: '0.2rem',
                      backgroundColor: '#ffffff',
                      border: '1px solid #cbd5e1',
                      borderRadius: '6px',
                      boxShadow: '0 8px 24px rgba(15, 23, 42, 0.14)',
                      maxHeight: '165px',
                      overflowY: 'auto',
                    }}
                  >
                    {addressSuggestions.map((place, idx) => (
                      <button
                        key={place.place_id || idx}
                        type="button"
                        onClick={() => applyGeocodedPlace(place)}
                        style={{
                          display: 'block',
                          width: '100%',
                          textAlign: 'left',
                          padding: '0.45rem 0.65rem',
                          border: 'none',
                          borderBottom: idx < addressSuggestions.length - 1 ? '1px solid #f1f5f9' : 'none',
                          backgroundColor: '#ffffff',
                          fontSize: '0.76rem',
                          color: '#0f172a',
                          cursor: 'pointer',
                        }}
                      >
                        <MapPin size={12} color="#0284c7" style={{ display: 'inline', marginRight: '0.3rem', verticalAlign: '-1px' }} />
                        {place.display_name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {gpsStatus && (
                <div
                  style={{
                    marginTop: '0.35rem',
                    padding: '0.3rem 0.6rem',
                    borderRadius: '6px',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '0.35rem',
                    backgroundColor:
                      gpsStatus.type === 'success'
                        ? '#ecfdf5'
                        : gpsStatus.type === 'error'
                        ? '#fef2f2'
                        : '#f0f9ff',
                    color:
                      gpsStatus.type === 'success'
                        ? '#047857'
                        : gpsStatus.type === 'error'
                        ? '#b91c1c'
                        : '#0369a1',
                    border:
                      gpsStatus.type === 'success'
                        ? '1px solid #a7f3d0'
                        : gpsStatus.type === 'error'
                        ? '1px solid #fecaca'
                        : '1px solid #bae6fd',
                  }}
                >
                  <span>{gpsStatus.text}</span>
                  {latitude && longitude && (
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem' }}>
                      <a
                        href={`https://www.google.com/maps?q=${latitude},${longitude}`}
                        target="_blank"
                        rel="noreferrer"
                        style={{ color: '#0284c7', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.2rem', textDecoration: 'none' }}
                      >
                        Google Maps <ExternalLink size={11} />
                      </a>
                    </div>
                  )}
                </div>
              )}

              {latitude && longitude && !Number.isNaN(Number(latitude)) && !Number.isNaN(Number(longitude)) && (
                <div style={{ marginTop: '0.35rem', borderRadius: '6px', overflow: 'hidden', border: '1px solid #cbd5e1', position: 'relative' }}>
                  <div style={{ position: 'absolute', top: '6px', right: '6px', zIndex: 5, display: 'flex', gap: '0.2rem', backgroundColor: 'rgba(15, 23, 42, 0.85)', padding: '0.18rem 0.3rem', borderRadius: '4px' }}>
                    <button
                      type="button"
                      onClick={() => setMapSpan((s) => Math.max(0.001, Number((s / 1.8).toFixed(5))))}
                      title="Zoom In Map"
                      style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', padding: '0.1rem' }}
                    >
                      <ZoomIn size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setMapSpan((s) => Math.min(0.08, Number((s * 1.8).toFixed(5))))}
                      title="Zoom Out Map"
                      style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', padding: '0.1rem' }}
                    >
                      <ZoomOut size={13} />
                    </button>
                  </div>
                  <iframe
                    title="Pinned Complaint Location"
                    src={`https://www.openstreetmap.org/export/embed.html?bbox=${(Number(longitude) - mapSpan).toFixed(5)},${(Number(latitude) - mapSpan * 0.75).toFixed(5)},${(Number(longitude) + mapSpan).toFixed(5)},${(Number(latitude) + mapSpan * 0.75).toFixed(5)}&layer=mapnik&marker=${latitude},${longitude}`}
                    style={{ width: '100%', height: '82px', border: 'none', display: 'block' }}
                    loading="lazy"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="form-label" style={compactLabel}>Upload Evidence Media (Photos, Video Snapshots, PDF)</label>
              <div style={{ border: '1.5px dashed var(--border-color)', borderRadius: 'var(--radius-md)', padding: '0.5rem 0.75rem', backgroundColor: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  <Upload size={16} color="var(--primary)" />
                  <span>JPG, PNG, WEBP or PDF</span>
                </div>
                <input
                  type="file"
                  multiple
                  accept="image/*,.pdf"
                  onChange={(e) => setFiles(e.target.files)}
                  style={{ fontSize: '0.76rem', maxWidth: '215px' }}
                />
                {files.length > 0 && (
                  <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 700 }}>
                    {files.length} file(s) selected
                  </span>
                )}
              </div>
            </div>

            <div style={{ backgroundColor: '#f8fafc', padding: '0.45rem 0.7rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer', margin: 0 }}>
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  style={{ width: '15px', height: '15px' }}
                />
                <Shield size={15} color="var(--primary)" /> Keep My Identity Anonymous
              </label>
            </div>

            {!isAnonymous && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.45rem' }}>
                <div>
                  <label className="form-label" style={compactLabel}>Your Name</label>
                  <input type="text" className="form-control" style={compactControl} value={citizenName} onChange={(e) => setCitizenName(e.target.value)} />
                </div>
                <div>
                  <label className="form-label" style={compactLabel}>Email Address</label>
                  <input type="email" className="form-control" style={compactControl} value={citizenEmail} onChange={(e) => setCitizenEmail(e.target.value)} />
                </div>
                <div>
                  <label className="form-label" style={compactLabel}>Mobile Number</label>
                  <input type="tel" className="form-control" style={compactControl} value={citizenPhone} onChange={(e) => setCitizenPhone(e.target.value)} />
                </div>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', padding: '0.62rem', fontSize: '0.9rem', marginTop: '0.15rem' }}>
              {loading ? 'Uploading Evidence & Submitting...' : 'Submit Complaint to Inspection Cell'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default FileComplaint;

