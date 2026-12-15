import React, { useState } from 'react';
import { X, Printer, ZoomIn, ZoomOut } from 'lucide-react';
import { getDeptMeta, toIndianRupees } from '../../utils/govDocGenerator';

const AshokaEmblemSmall = () => (
  <svg width="28" height="36" viewBox="0 0 100 130" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="State Emblem">
    <circle cx="50" cy="36" r="24" fill="#111827" />
    <path d="M34 34 Q50 18 66 34 Q62 54 50 56 Q38 54 34 34 Z" fill="#4b5563" />
    <rect x="28" y="61" width="44" height="6" rx="2" fill="#111827" />
    <circle cx="50" cy="81" r="12" stroke="#111827" strokeWidth="3" fill="#ffffff" />
    <circle cx="50" cy="81" r="2.5" fill="#111827" />
    <rect x="22" y="99" width="56" height="8" rx="2" fill="#111827" />
    <text x="50" y="121" fontSize="8" fontWeight="bold" textAnchor="middle" fill="#111827">
      सत्यमेव जयते
    </text>
  </svg>
);

const QrStampBox = ({ code }) => (
  <svg width="46" height="46" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ border: '1px solid #111827', padding: '2px', background: '#fff', flexShrink: 0 }}>
    <rect x="4" y="4" width="16" height="16" stroke="#111827" strokeWidth="3" />
    <rect x="9" y="9" width="6" height="6" fill="#111827" />
    <rect x="44" y="4" width="16" height="16" stroke="#111827" strokeWidth="3" />
    <rect x="49" y="9" width="6" height="6" fill="#111827" />
    <rect x="4" y="44" width="16" height="16" stroke="#111827" strokeWidth="3" />
    <rect x="9" y="49" width="6" height="6" fill="#111827" />
    <rect x="25" y="6" width="5" height="5" fill="#111827" />
    <rect x="33" y="12" width="5" height="5" fill="#111827" />
    <rect x="25" y="25" width="14" height="14" stroke="#111827" strokeWidth="2" />
    <rect x="29" y="29" width="6" height="6" fill="#111827" />
    <rect x="6" y="26" width="6" height="6" fill="#111827" />
    <rect x="14" y="32" width="6" height="6" fill="#111827" />
    <rect x="44" y="28" width="6" height="6" fill="#111827" />
    <rect x="53" y="36" width="6" height="6" fill="#111827" />
    <rect x="28" y="46" width="6" height="6" fill="#111827" />
    <rect x="40" y="44" width="6" height="6" fill="#111827" />
    <rect x="52" y="52" width="8" height="8" fill="#111827" />
    <title>{code}</title>
  </svg>
);

const GovDocPreviewModal = ({ doc, project, onClose }) => {
  const [docZoom, setDocZoom] = useState(100);
  if (!doc || !project) return null;

  const deptMeta = getDeptMeta(project.department);
  const template =
    doc.docTemplate ||
    (doc.billNo || doc.amountLakhs
      ? 'bill'
      : /completion/i.test(doc.title || '')
      ? 'completion'
      : /inspection|quality|qc/i.test(doc.title || '')
      ? 'inspection'
      : /utilization|gfr/i.test(doc.title || '')
      ? 'gfr12c'
      : 'work_order');

  const districtName = project.districtName || 'Belagavi';
  const budgetLakhs = Number(project.budgetLakhs || 100);
  const utilizedLakhs = Number(project.utilizedLakhs || Math.round(budgetLakhs * 0.65 * 10) / 10);
  const unspentLakhs = Math.max(0, Math.round((budgetLakhs - utilizedLakhs) * 10) / 10);
  const budgetRupees = toIndianRupees(budgetLakhs);
  const utilizedRupees = toIndianRupees(utilizedLakhs);
  const unspentRupees = toIndianRupees(unspentLakhs);
  const securityDepositRupees = toIndianRupees(Math.round(budgetLakhs * 0.05 * 10) / 10);

  const formatDocDate = (val) => {
    if (!val) return '';
    const d = new Date(val);
    if (Number.isNaN(d.getTime())) return String(val);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd}.${mm}.${yyyy}`;
  };

  const isCompletedProj = project.status === 'Completed' || Number(project.progress || 0) >= 100;
  const isDelayedProj = project.status === 'Delayed';
  const rawSanctionDate =
    project.sanctionDate ||
    (isCompletedProj ? '2024-11-20' : isDelayedProj ? '2025-04-10' : '2025-07-15');
  const rawStartDate =
    project.startDate ||
    (isCompletedProj ? '2024-12-15' : isDelayedProj ? '2025-05-01' : '2025-08-01');
  const rawTargetDate =
    project.expectedCompletionDate ||
    (isCompletedProj ? '2026-05-31' : isDelayedProj ? '2026-09-30' : '2027-03-31');
  const rawActualDate =
    project.actualCompletionDate || (isCompletedProj ? '2026-06-10' : doc.uploadedAt || project.lastInspection);

  const sanctionDateStr = formatDocDate(rawSanctionDate);
  const startDateStr = formatDocDate(rawStartDate);
  const targetDateStr = formatDocDate(rawTargetDate);
  const actualDateStr = formatDocDate(rawActualDate);
  const docDateStr = formatDocDate(doc.uploadedAt || project.lastInspection || rawSanctionDate);

  const paperStyle = {
    fontFamily: '"Times New Roman", Times, Georgia, serif',
    color: '#111827',
    backgroundColor: '#ffffff',
    padding: '0.8rem 1rem',
    fontSize: '0.67rem',
    lineHeight: 1.28,
    minHeight: '535px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    boxSizing: 'border-box',
  };

  const renderGFR12C = () => (
    <div style={paperStyle}>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem', gap: '0.4rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <AshokaEmblemSmall />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.7rem' }}>
                GENERAL FINANCIAL RULES 2017 (GOVT. OF KARNATAKA)
              </div>
              <div style={{ fontSize: '0.64rem', fontWeight: 700 }}>
                Department of Finance &amp; Expenditure &bull; {deptMeta.name}
              </div>
            </div>
          </div>
          <div style={{ backgroundColor: '#111827', color: '#ffffff', padding: '0.15rem 0.45rem', fontWeight: 700, fontSize: '0.64rem', fontFamily: 'sans-serif', whiteSpace: 'nowrap' }}>
            FORM GFR 12-C
          </div>
        </div>

        <div style={{ textAlign: 'center', marginBottom: '0.4rem' }}>
          <span style={{ fontWeight: 700, fontSize: '0.73rem' }}>GFR 12 &ndash; C [(See Rule 239)]</span>
          <div style={{ fontWeight: 700, fontSize: '0.71rem', textDecoration: 'underline' }}>
            FORM OF UTILIZATION CERTIFICATE (FOR STATE GOVERNMENT)
          </div>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', border: '1.5px solid #111827', marginBottom: '0.45rem' }}>
          <thead>
            <tr>
              <th style={{ border: '1px solid #111827', padding: '0.2rem', width: '24px', textAlign: 'center' }}>Sl.</th>
              <th style={{ border: '1px solid #111827', padding: '0.2rem', width: '32%', textAlign: 'center' }}>
                Sanction Letter / Bill No.
              </th>
              <th style={{ border: '1px solid #111827', padding: '0.2rem', width: '12%', textAlign: 'center' }}>₹ Lakhs</th>
              <th style={{ border: '1px solid #111827', padding: '0.2rem', textAlign: 'left' }}>Certification of Grant Utilization</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ border: '1px solid #111827', padding: '0.28rem 0.2rem', verticalAlign: 'top', textAlign: 'center' }}>
                01.
                <div style={{ marginTop: '2.4rem' }}>02.</div>
              </td>
              <td style={{ border: '1px solid #111827', padding: '0.28rem', verticalAlign: 'top', fontSize: '0.62rem' }}>
                <div style={{ borderBottom: '1px solid #111827', paddingBottom: '0.2rem', marginBottom: '0.2rem', textAlign: 'center' }}>
                  <strong>{project.sanctionOrder}</strong><br />
                  Dt. {sanctionDateStr} &bull; <strong>{project.id}</strong>
                </div>
                <div style={{ textAlign: 'center', fontWeight: 700, marginBottom: '0.1rem' }}>Bill No. &amp; Period</div>
                {(doc.billRefs || [`KHJ2/${deptMeta.code}/2026-RA01`]).map((ref, i) => (
                  <div key={i} style={{ textAlign: 'center', wordBreak: 'break-word' }}>{ref}</div>
                ))}
                <div style={{ borderTop: '1px solid #111827', marginTop: '0.25rem', paddingTop: '0.15rem', textAlign: 'right', fontWeight: 700 }}>
                  Total Utilized
                </div>
              </td>
              <td style={{ border: '1px solid #111827', padding: '0.28rem 0.22rem', verticalAlign: 'top', textAlign: 'right', fontWeight: 700 }}>
                <div>{budgetLakhs.toFixed(1)}</div>
                <div style={{ borderTop: '1px solid #111827', marginTop: '2.8rem', paddingTop: '0.15rem' }}>
                  {utilizedLakhs.toFixed(1)}
                </div>
              </td>
              <td style={{ border: '1px solid #111827', padding: '0.32rem 0.42rem', verticalAlign: 'top', textAlign: 'justify' }}>
                Certified that out of <strong>Rs. {budgetRupees}/-</strong> ({budgetLakhs.toFixed(1)} Lakhs) of grants
                sanctioned during <strong>2025-2026</strong> in favour of <strong>{deptMeta.officerTitle}, {districtName}</strong>{' '}
                under Order No. <strong>{project.sanctionOrder}</strong> for <strong>&ldquo;{project.title}&rdquo;</strong>{' '}
                ({project.contractor}), a sum of <strong>Rs. {utilizedRupees}/-</strong> ({utilizedLakhs.toFixed(1)} Lakhs)
                only has been utilized for the purpose for which it was sanctioned, and the unutilized balance of{' '}
                <strong>Rs. {unspentRupees}/-</strong> ({unspentLakhs.toFixed(1)} Lakhs) remains in Khajane-II Treasury
                to be adjusted towards subsequent approved bills.
              </td>
            </tr>
          </tbody>
        </table>

        <div style={{ textAlign: 'justify', fontSize: '0.64rem', marginBottom: '0.4rem' }}>
          <strong>2.</strong> Certified that grant conditions have been fulfilled and checks were exercised on:{' '}
          <strong>1) KHAJANE-II CASH BOOK &bull; 2) MEASUREMENT BOOK (MB) &bull; 3) APPROVED VOUCHERS</strong>
        </div>
      </div>

      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '0.6rem', marginBottom: '0.4rem' }}>
          <div style={{ fontSize: '0.65rem' }}>
            <strong>Countersigned by ZEO / DDO / Auditor</strong>
            <div style={{ fontSize: '0.61rem', color: '#374151' }}>Ref: {doc.certNo || doc.id}</div>
          </div>
          <div style={{ textAlign: 'right', fontSize: '0.65rem' }}>
            <div>Signature: <em>Digitally Verified ({deptMeta.code})</em></div>
            <div><strong>{deptMeta.officerTitle}</strong> &bull; {doc.uploadedAt || project.lastInspection}</div>
          </div>
        </div>

        <div style={{ fontSize: '0.61rem', borderTop: '1px solid #cbd5e1', paddingTop: '0.25rem', color: '#374151' }}>
          <strong>PS:</strong> The UC discloses actual expenditure incurred strictly against approved estimates under Khajane-II Financial Rules.
        </div>
      </div>
    </div>
  );

  const renderWorkOrder = () => (
    <div style={paperStyle}>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.35rem', gap: '0.35rem' }}>
          <div style={{ fontSize: '0.59rem', width: '30%' }}>
            <div>By Regd. Post / e-Mail</div>
            <div>Outward: <strong>{doc.outwardNo || doc.certNo}</strong></div>
          </div>
          <div style={{ textAlign: 'center', width: '44%' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.1rem' }}>
              <AshokaEmblemSmall />
            </div>
            <div style={{ fontWeight: 700, fontSize: '0.73rem' }}>GOVERNMENT OF KARNATAKA</div>
            <div style={{ fontWeight: 700, fontSize: '0.64rem' }}>OFFICE OF THE {deptMeta.officerTitle.toUpperCase()}</div>
            <div style={{ fontSize: '0.6rem' }}>{deptMeta.name} &bull; {districtName}</div>
          </div>
          <div style={{ textAlign: 'right', fontSize: '0.59rem', width: '26%' }}>
            <div>Tel: 0831-2405678</div>
            <div>Date: <strong>{sanctionDateStr}</strong></div>
          </div>
        </div>

        <div style={{ borderTop: '1.5px solid #111827', paddingTop: '0.28rem', textAlign: 'center', fontWeight: 700, fontSize: '0.76rem', textDecoration: 'underline', marginBottom: '0.38rem' }}>
          WORK ORDER / ADMINISTRATIVE SANCTION
        </div>

        <div style={{ marginBottom: '0.35rem', fontSize: '0.65rem' }}>
          <strong>To:</strong> {project.contractor}, Class-I Contractor / Executing Agency, {districtName} Division, Karnataka.
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #111827', marginBottom: '0.4rem', fontSize: '0.64rem' }}>
          <tbody>
            <tr>
              <td style={{ border: '1px solid #111827', padding: '0.22rem 0.35rem', width: '68px', fontWeight: 700, verticalAlign: 'top' }}>
                Subject :-
              </td>
              <td style={{ border: '1px solid #111827', padding: '0.22rem 0.35rem', fontWeight: 700 }}>
                {project.title} (Work Code: {project.id}) in {districtName} District &mdash; Under {deptMeta.name}.
              </td>
            </tr>
            <tr>
              <td style={{ border: '1px solid #111827', padding: '0.22rem 0.35rem', fontWeight: 700, verticalAlign: 'top' }}>
                Reference :-
              </td>
              <td style={{ border: '1px solid #111827', padding: '0.22rem 0.35rem' }}>
                1) Approval / Sanction: <strong>{project.sanctionOrder}</strong> dt. {sanctionDateStr}<br />
                2) Start Date: <strong>{startDateStr}</strong> &bull; Target Completion: <strong>{targetDateStr}</strong><br />
                3) e-Proc Tender: eProc/{deptMeta.code}/{project.id} &bull; Scrutiny: {deptMeta.superTitle}
              </td>
            </tr>
          </tbody>
        </table>

        <p style={{ textAlign: 'justify', margin: '0 0 0.35rem' }}>
          This office has verified remittance of the Performance Security Deposit of <strong>Rs. {securityDepositRupees}/-</strong>{' '}
          against tender acceptance for the above approved work of estimated sanctioned expenditure of{' '}
          <strong>Rs. {budgetRupees}/-</strong> ({budgetLakhs.toFixed(1)} Lakhs). Your tender / contract offer is hereby
          formally approved on behalf of the Governor of Karnataka, {deptMeta.name}.
        </p>

        <div style={{ fontSize: '0.63rem', marginBottom: '0.35rem' }}>
          <div>1) Maintain contractor all-risk insurance, statutory labour compliance &amp; BOQ execution standards (DLP: 36 months).</div>
          <div>2) Upload periodic progress, measurement books &amp; geo-tagged site evidence via MahitiSetu Officer Portal.</div>
        </div>
      </div>

      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #111827', borderBottom: '1px solid #111827', padding: '0.3rem 0', marginBottom: '0.28rem', gap: '0.4rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <QrStampBox code={doc.certNo || project.id} />
            <div style={{ fontSize: '0.61rem' }}>
              <div><strong>Sanction:</strong> {project.sanctionOrder}</div>
              <div><strong>Agreement:</strong> {project.id}/2026-27</div>
              <div><strong>Verify Hash:</strong> eProc-GOK-{project.id.slice(-6)}</div>
            </div>
          </div>
          <div style={{ textAlign: 'right', fontSize: '0.65rem' }}>
            <div style={{ fontWeight: 700 }}>{deptMeta.officerTitle}</div>
            <div>{deptMeta.division}, {districtName}</div>
          </div>
        </div>

        <div style={{ fontSize: '0.59rem', color: '#374151', lineHeight: 1.3 }}>
          Copy to: 1) Accountant General (Audit), Karnataka &bull; 2) {deptMeta.superTitle} &bull; 3) District Treasury DDO
        </div>
      </div>
    </div>
  );

  const renderInspectionReport = () => {
    const observations = doc.observations || deptMeta.qcObservations;
    return (
      <div style={paperStyle}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.35rem', fontSize: '0.64rem', gap: '0.5rem' }}>
            <div style={{ width: '42%' }}>
              <div>To, The {deptMeta.officerTitle},</div>
              <div>{deptMeta.division}, {districtName}.</div>
            </div>
            <div style={{ textAlign: 'right', fontWeight: 700, width: '58%' }}>
              <div>Office of the {deptMeta.qcOfficerTitle},</div>
              <div>{deptMeta.name}, {districtName}, Karnataka.</div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #111827', paddingBottom: '0.18rem', marginBottom: '0.35rem', fontWeight: 700, fontSize: '0.64rem' }}>
            <span>Lr. No: {doc.certNo || `QCIR/${deptMeta.code}/2026`}</span>
            <span>Dated: {doc.uploadedAt || project.lastInspection}</span>
          </div>

          <div style={{ marginBottom: '0.32rem', fontSize: '0.64rem' }}>
            <div><strong>Sir, Sub:-</strong> {deptMeta.division}, {districtName} &mdash; &ldquo;{project.title}&rdquo; ({project.id}) &mdash; QC Inspection Report-ATR Submitted.</div>
            <div><strong>Ref:-</strong> 1) Administrative Sanction {project.sanctionOrder} &bull; 2) QC Inspection Ref. {doc.certNo || project.id} dt. {doc.uploadedAt || project.lastInspection}.</div>
          </div>

          <p style={{ textAlign: 'justify', margin: '0 0 0.4rem' }}>
            With reference to the above, the work <strong>&ldquo;{project.title}&rdquo;</strong> in <strong>{districtName} District</strong>{' '}
            (Sanctioned Cost: <strong>Rs. {budgetLakhs.toFixed(2)} Lakhs</strong>, Physical Progress: <strong>{project.progress}%</strong>)
            was inspected on-site by the authorized QC Inspecting Officer / {deptMeta.lab}. Observations attended are below:
          </p>

          <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #111827', marginBottom: '0.45rem', fontSize: '0.63rem' }}>
            <thead>
              <tr>
                <th style={{ border: '1px solid #111827', padding: '0.24rem', width: '28px', textAlign: 'left' }}>Sl.</th>
                <th style={{ border: '1px solid #111827', padding: '0.24rem', textAlign: 'left' }}>Observations made by QC Team</th>
                <th style={{ border: '1px solid #111827', padding: '0.24rem', textAlign: 'left', width: '44%' }}>Action taken</th>
              </tr>
            </thead>
            <tbody>
              {observations.map((row, idx) => (
                <tr key={idx}>
                  <td style={{ border: '1px solid #111827', padding: '0.25rem', verticalAlign: 'top' }}>0{idx + 1}</td>
                  <td style={{ border: '1px solid #111827', padding: '0.25rem', verticalAlign: 'top' }}>{row.obs}</td>
                  <td style={{ border: '1px solid #111827', padding: '0.25rem', verticalAlign: 'top' }}>{row.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '0.5rem' }}>
          <div style={{ fontSize: '0.62rem', color: '#374151' }}>
            <div>Hence, submitted for record and necessary action.</div>
            <div>{doc.digitalSeal || 'QC Passed & Countersigned'}</div>
          </div>
          <div style={{ textAlign: 'right', fontWeight: 700, fontSize: '0.64rem' }}>
            <div>{deptMeta.qcOfficerTitle}</div>
            <div>{deptMeta.name}, {districtName}, Govt. of Karnataka</div>
          </div>
        </div>
      </div>
    );
  };

  const renderCompletionCertificate = () => (
    <div style={paperStyle}>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.4rem', gap: '0.5rem' }}>
          <div style={{ fontSize: '0.65rem' }}>
            <strong>To,</strong> The {deptMeta.superTitle}, {deptMeta.name}, Government of Karnataka.
            <div style={{ marginTop: '0.18rem' }}>
              <strong>Sub.:</strong> Completion certificate of the work &ldquo;{project.title}&rdquo; ({project.id}).
            </div>
          </div>
          <AshokaEmblemSmall />
        </div>

        <div style={{ textAlign: 'center', fontWeight: 700, fontSize: '0.78rem', letterSpacing: '0.03em', marginBottom: '0.45rem', textDecoration: 'underline' }}>
          COMPLETION CERTIFICATE
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.65rem', marginBottom: '0.5rem' }}>
          <tbody>
            {[
              ['Name of the work', project.title],
              ['District / Jurisdiction', `${districtName} District, Karnataka`],
              ['Agreement / Sanction No.', project.sanctionOrder],
              ['Name of the executing agency', project.contractor],
              ['Sanctioned Cost / Expenditure', `Rs. ${budgetRupees}/- (Utilized: Rs. ${utilizedRupees}/-)`],
              ['Date of approval / work order', sanctionDateStr],
              ['Date of start (Stipulated)', startDateStr],
              ['Target date of completion', targetDateStr],
              ['Actual date of completion', actualDateStr],
            ].map(([label, val], idx) => (
              <tr key={idx}>
                <td style={{ padding: '0.16rem 0.3rem 0.16rem 0', width: '42%', verticalAlign: 'top', fontWeight: 600 }}>
                  {label}
                </td>
                <td style={{ padding: '0.16rem 0.2rem', width: '8px', verticalAlign: 'top' }}>:</td>
                <td style={{ padding: '0.16rem 0', verticalAlign: 'top', fontWeight: idx === 0 || idx === 8 ? 700 : 400 }}>
                  {val}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <p style={{ textAlign: 'justify', margin: '0' }}>
          This is certified that the work has been physically completed on dt. <strong>{actualDateStr}</strong>{' '}
          according to its sanctioned plan, approved drawings, and technical specifications, and that no defects are
          apparent and the contractor has cleared the site of all scaffolding, surplus materials, rubbish, and debris
          upon which the work was executed for public utilization.
        </p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', paddingTop: '0.5rem' }}>
        <div style={{ fontSize: '0.63rem', color: '#374151' }}>
          Certificate Ref: <strong>{doc.certNo || doc.id}</strong>
        </div>
        <div style={{ textAlign: 'right', fontWeight: 700, fontSize: '0.66rem' }}>
          <div>{deptMeta.officerTitle}</div>
          <div>{deptMeta.division}, {districtName}, Govt. of Karnataka</div>
        </div>
      </div>
    </div>
  );

  const renderGovBill = () => {
    const amountLakhs = Number(doc.amountLakhs || 0);
    const amountRupees = toIndianRupees(amountLakhs);
    const baseRupees = toIndianRupees(amountLakhs * 0.88);
    const gstRupees = toIndianRupees(amountLakhs * 0.12);
    const isMaterial = doc.kind === 'material_bill';

    return (
      <div style={paperStyle}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1.5px solid #111827', paddingBottom: '0.35rem', marginBottom: '0.45rem', gap: '0.4rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <AshokaEmblemSmall />
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.71rem' }}>GOVT. OF KARNATAKA &bull; KHAJANE-II TREASURY</div>
                <div style={{ fontWeight: 700, fontSize: '0.66rem' }}>{deptMeta.name} ({districtName} Division)</div>
                <div style={{ fontSize: '0.61rem' }}>
                  {isMaterial
                    ? 'FORM e-PROC-MAT-04 • Verified Material & Store Voucher'
                    : 'FORM KTC-62 / PWD-64 • Running Account Bill & Payment Order'}
                </div>
              </div>
            </div>
            <div style={{ border: '1.5px solid #15803d', color: '#15803d', padding: '0.14rem 0.4rem', fontSize: '0.6rem', fontWeight: 700, fontFamily: 'sans-serif', textAlign: 'center', whiteSpace: 'nowrap' }}>
              {doc.status || 'GOVT APPROVED'}
            </div>
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #111827', marginBottom: '0.45rem', fontSize: '0.64rem' }}>
            <tbody>
              <tr>
                <td style={{ border: '1px solid #111827', padding: '0.22rem 0.35rem', width: '52%' }}>
                  <strong>Bill No.:</strong> <span style={{ fontFamily: 'monospace' }}>{doc.billNo || doc.id}</span>
                </td>
                <td style={{ border: '1px solid #111827', padding: '0.22rem 0.35rem' }}>
                  <strong>Date:</strong> {doc.uploadedAt || project.lastInspection}
                </td>
              </tr>
              <tr>
                <td style={{ border: '1px solid #111827', padding: '0.22rem 0.35rem' }}>
                  <strong>Token:</strong> <span style={{ fontFamily: 'monospace' }}>{doc.treasuryToken || `GOK-${project.id}`}</span>
                </td>
                <td style={{ border: '1px solid #111827', padding: '0.22rem 0.35rem' }}>
                  <strong>Sanction:</strong> {project.sanctionOrder}
                </td>
              </tr>
              <tr>
                <td style={{ border: '1px solid #111827', padding: '0.22rem 0.35rem' }}>
                  <strong>Work Code:</strong> {project.id}
                </td>
                <td style={{ border: '1px solid #111827', padding: '0.22rem 0.35rem' }}>
                  <strong>Payee:</strong> {project.contractor}
                </td>
              </tr>
              <tr>
                <td colSpan="2" style={{ border: '1px solid #111827', padding: '0.22rem 0.35rem' }}>
                  <strong>Name of Work:</strong> {project.title} ({districtName} District)
                </td>
              </tr>
            </tbody>
          </table>

          <table style={{ width: '100%', borderCollapse: 'collapse', border: '1.5px solid #111827', marginBottom: '0.45rem', fontSize: '0.65rem' }}>
            <thead>
              <tr style={{ backgroundColor: '#f3f4f6' }}>
                <th style={{ border: '1px solid #111827', padding: '0.22rem', width: '26px', textAlign: 'center' }}>Sl.</th>
                <th style={{ border: '1px solid #111827', padding: '0.22rem', textAlign: 'left' }}>Bill Particulars &amp; Verification</th>
                <th style={{ border: '1px solid #111827', padding: '0.22rem', width: '115px', textAlign: 'right' }}>Amount (₹)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ border: '1px solid #111827', padding: '0.24rem', textAlign: 'center' }}>01</td>
                <td style={{ border: '1px solid #111827', padding: '0.24rem' }}>
                  <strong>{doc.title}</strong>
                  <div style={{ fontSize: '0.61rem', color: '#374151', marginTop: '0.08rem' }}>{doc.note}</div>
                </td>
                <td style={{ border: '1px solid #111827', padding: '0.24rem', textAlign: 'right', fontWeight: 700 }}>
                  Rs. {baseRupees}/-
                </td>
              </tr>
              <tr>
                <td style={{ border: '1px solid #111827', padding: '0.22rem', textAlign: 'center' }}>02</td>
                <td style={{ border: '1px solid #111827', padding: '0.22rem' }}>
                  Statutory CGST &amp; SGST (12% Works / Material Supply Tax)
                </td>
                <td style={{ border: '1px solid #111827', padding: '0.22rem', textAlign: 'right' }}>
                  Rs. {gstRupees}/-
                </td>
              </tr>
              <tr style={{ backgroundColor: '#f9fafb' }}>
                <td colSpan="2" style={{ border: '1px solid #111827', padding: '0.26rem', fontWeight: 700, textAlign: 'right' }}>
                  TOTAL PASSED ({amountLakhs.toFixed(2)} Lakhs) :
                </td>
                <td style={{ border: '1px solid #111827', padding: '0.26rem', textAlign: 'right', fontWeight: 700, fontSize: '0.7rem' }}>
                  Rs. {amountRupees}/-
                </td>
              </tr>
            </tbody>
          </table>

          <div style={{ border: '1px solid #111827', padding: '0.3rem 0.45rem', fontSize: '0.63rem' }}>
            <strong>Treasury Pass Order:</strong> Certified that measurements have been checked against sanctioned estimates and
            site verification. Passed for payment of <strong>Rs. {amountRupees}/-</strong> under Khajane-II DDO authority.
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', fontSize: '0.64rem', paddingTop: '0.45rem' }}>
          <div>
            <div>Audited By: <strong>Divisional Accounts Officer</strong></div>
            <div style={{ fontSize: '0.6rem', color: '#374151' }}>{doc.digitalSeal || 'Khajane-II Digitally Signed'}</div>
          </div>
          <div style={{ textAlign: 'right', fontWeight: 700 }}>
            <div>{doc.approvedBy || deptMeta.officerTitle}</div>
            <div>{deptMeta.division}, {districtName}</div>
          </div>
        </div>
      </div>
    );
  };

  const titleLabel =
    template === 'gfr12c'
      ? 'Form GFR 12-C — Utilization Certificate'
      : template === 'work_order'
      ? 'Government Work Order & Sanction'
      : template === 'inspection'
      ? 'Quality Control Inspection Certificate'
      : template === 'completion'
      ? 'Project Completion Certificate'
      : 'Khajane-II Approved Government Bill';

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.78)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1200,
        padding: '0.5rem',
      }}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          maxWidth: '520px',
          width: '100%',
          maxHeight: '95vh',
          overflowY: 'auto',
          borderRadius: '6px',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.45)',
          border: '1px solid #334155',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0.45rem 0.9rem',
            backgroundColor: '#0f294a',
            color: '#ffffff',
          }}
        >
          <span style={{ fontSize: '0.82rem', fontWeight: 800 }}>{titleLabel}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem', backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: '5px', padding: '0.18rem 0.4rem' }}>
              <button
                type="button"
                onClick={() => setDocZoom((z) => Math.max(70, z - 10))}
                title="Zoom Out Document"
                style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', padding: '0.1rem' }}
              >
                <ZoomOut size={14} />
              </button>
              <button
                type="button"
                onClick={() => setDocZoom(100)}
                title="Reset Zoom"
                style={{ background: 'none', border: 'none', color: '#fde68a', cursor: 'pointer', fontSize: '0.72rem', fontWeight: 700, minWidth: '34px' }}
              >
                {docZoom}%
              </button>
              <button
                type="button"
                onClick={() => setDocZoom((z) => Math.min(150, z + 10))}
                title="Zoom In Document"
                style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', padding: '0.1rem' }}
              >
                <ZoomIn size={14} />
              </button>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              style={{
                backgroundColor: '#f59e0b',
                color: '#0f172a',
                border: 'none',
                borderRadius: '5px',
                padding: '0.26rem 0.65rem',
                fontSize: '0.74rem',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
              }}
            >
              <Printer size={13} /> Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              style={{ background: 'none', border: 'none', color: '#cbd5e1', cursor: 'pointer', padding: '0.15rem' }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div style={{ border: '1px solid #cbd5e1', margin: '0.45rem', boxShadow: '0 1px 4px rgba(0,0,0,0.05)', zoom: `${docZoom}%` }}>
          {template === 'gfr12c'
            ? renderGFR12C()
            : template === 'work_order'
            ? renderWorkOrder()
            : template === 'inspection'
            ? renderInspectionReport()
            : template === 'completion'
            ? renderCompletionCertificate()
            : renderGovBill()}
        </div>
      </div>
    </div>
  );
};

export default GovDocPreviewModal;
