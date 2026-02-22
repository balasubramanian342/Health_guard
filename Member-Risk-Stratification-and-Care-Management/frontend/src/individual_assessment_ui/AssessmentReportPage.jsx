import React, { useMemo, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft, TrendingUp, DollarSign, Activity, AlertCircle, Info, Sparkles, Mail, Download, Check } from 'lucide-react';

const AssessmentReportPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [shapModalOpen, setShapModalOpen] = useState(false);
  const [selectedWindow, setSelectedWindow] = useState(null);
  const [aiRecommendationsOpen, setAiRecommendationsOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [emailSent, setEmailSent] = useState(false);

  const { patientData, fromDatabase } = location.state || {};

  // ─── Helpers (defined before useMemo so getTierLabel is available) ───────────
  const getTierLabel = (tier) => {
    const labels = { 1: 'Normal', 2: 'Low', 3: 'Moderate', 4: 'High', 5: 'Critical' };
    return labels[tier] || 'Unknown';
  };

  const getTierColor = (tier) => {
    const colors = { 1: '#059669', 2: '#3b82f6', 3: '#f59e0b', 4: '#ef4444', 5: '#dc2626' };
    return colors[tier] || '#6b7280';
  };

  const getConditionLabel = (key) => {
    const labels = {
      has_alzheimers: "Alzheimer's Disease",
      has_chf: 'Congestive Heart Failure (CHF)',
      has_ckd: 'Chronic Kidney Disease (CKD)',
      has_cancer: 'Cancer',
      has_copd: 'COPD',
      has_depression: 'Depression',
      has_diabetes: 'Diabetes Mellitus',
      has_ischemic_heart: 'Ischemic Heart Disease',
      has_ra_oa: 'Rheumatoid Arthritis / Osteoarthritis',
      has_stroke: 'Stroke / TIA',
      has_esrd: 'End-Stage Renal Disease (ESRD)',
    };
    return labels[key] || key;
  };

  const getRaceLabel = (code) => {
    const races = { '1': 'White', '2': 'Black/African American', '3': 'Other', '5': 'Hispanic/Latino' };
    return races[String(code)] || 'Unknown';
  };

  // ─── Data Mapping (using exact DB column names) ──────────────────────────────
  const reportData = useMemo(() => {
    if (!fromDatabase || !patientData) return null;

    const patient = patientData.patient || {};
    const predictions = patientData.predictions || [];
    const financials = patientData.financial_projections || [];

    const predictionMap = {};
    predictions.forEach((pred) => {
      // prediction_window is stored as e.g. "30-day" or "30" — normalise to "30-day" key
      const rawWindow = String(pred.prediction_window);
      const key = rawWindow.includes('-day') ? rawWindow : `${rawWindow}-day`;
      const displayDays = rawWindow.replace('-day', '');

      // Match financial row by prediction_window value
      const fin = financials.find((f) => {
        const fw = String(f.prediction_window);
        return fw === rawWindow || fw === displayDays || fw === key;
      }) || {};

      // risk_score is stored as 0–1 decimal in your DB (numeric column)
      const riskScoreRaw = Number(pred.risk_score);
      const riskScorePercent = riskScoreRaw <= 1
        ? parseFloat((riskScoreRaw * 100).toFixed(1))
        : parseFloat(riskScoreRaw.toFixed(1));

      predictionMap[key] = {
        window: `${displayDays}-Day Risk`,
        days: displayDays,

        // predictions table columns
        riskScore: riskScorePercent,
        riskTier: pred.risk_tier,
        tierLabel: pred.tier_label || getTierLabel(pred.risk_tier),
        modelName: pred.model_name || '',

        // financial_projections table columns (exact names)
        annualCost: Number(fin.annual_cost) || 0,
        projectedCost: Number(fin.window_cost) || 0,        // window_cost = projected cost for the window
        addressableCost: Number(fin.addressable_cost) || 0,
        dailyCost: Number(fin.daily_cost) || 0,
        interventionCost: Number(fin.intervention_cost) || 0,
        successRate: Number(fin.success_rate) || 0,
        expectedSavings: Number(fin.expected_savings) || 0,
        netBenefit: Number(fin.net_benefit) || 0,
        roiPercent: fin.roi_percent != null ? parseFloat(Number(fin.roi_percent).toFixed(1)) : 0,
        roiCategory: fin.roi_category || '',
        description: fin.calculation_notes || '',
      };
    });

    // conditions — not stored in patients table, so all false
    const conditionKeys = [
      'has_alzheimers','has_chf','has_ckd','has_cancer','has_copd',
      'has_depression','has_diabetes','has_ischemic_heart','has_ra_oa',
      'has_stroke','has_esrd'
    ];
    const conditions = {};
    conditionKeys.forEach((k) => { conditions[k] = !!patient[k]; });

    return {
      patient_id_db: patient.patient_id,
      external_id: patient.external_id || null,
      demographics: {
        age: patient.age,
        gender: patient.gender,
        race: patient.race,
        total_annual_cost: Number(patient.annual_cost) || 0,   // column is "annual_cost"
        cost_percentile: patient.cost_percentile || null,
        is_high_cost: patient.is_high_cost || false,
      },
      conditions,
      // utilization columns don't exist in patients table — shown as N/A
      utilization: {
        total_admissions: null,
        total_hospital_days: null,
        days_since_last_admission: null,
        total_outpatient_visits: null,
      },
      predictions: predictionMap,
      explanations: {},   // shap_values not in DB schema — SHAP buttons hidden
    };
  }, [patientData, fromDatabase]);

  const selectedConditions = useMemo(() => {
    if (!reportData) return [];
    return Object.keys(reportData.conditions).filter((k) => reportData.conditions[k]);
  }, [reportData]);

  const openShapModal = (windowPeriod) => { setSelectedWindow(windowPeriod); setShapModalOpen(true); };
  const closeShapModal = () => { setShapModalOpen(false); setSelectedWindow(null); };

  // ─── Guard ───────────────────────────────────────────────────────────────────
  if (!reportData || !reportData.predictions || Object.keys(reportData.predictions).length === 0) {
    return (
      <div style={page.container}>
        <div style={page.wrapper}>
          <div style={page.card}>
            <h2 style={{ fontSize: '22px', fontWeight: '700', color: '#1a237e' }}>Assessment Report</h2>
            <p style={{ color: '#555', margin: '12px 0 24px' }}>No report found. Please enter a valid Patient ID.</p>
            <button onClick={() => navigate('/')} style={btn.primary}>← Back to Home</button>
          </div>
        </div>
      </div>
    );
  }

  // ─── Render ──────────────────────────────────────────────────────────────────
  return (
    <div style={page.container}>
      <div style={page.wrapper}>
        <button onClick={() => navigate('/')} style={btn.ghost}>← Back to Home</button>

        <div style={page.card}>
          <h2 style={{ fontSize: '26px', fontWeight: '700', color: '#1a237e', marginBottom: '6px' }}>
            📊 Your Health Risk Assessment Report
          </h2>
          <p style={{ color: '#6b7280', marginBottom: '32px' }}>
            Patient ID: <strong>{reportData.patient_id_db}</strong>
            {reportData.external_id && <span> (Ref: {reportData.external_id})</span>}
            {' '}— Comprehensive evaluation of health status and predicted healthcare needs
          </p>

          {/* ── Patient Summary ── */}
          <section style={section.box}>
            <h4 style={section.title}>👤 Patient Summary</h4>
            <div style={section.grid3}>

              <div style={section.card}>
                <h5 style={section.cardTitle}>Demographics</h5>
                <p><strong>Age:</strong> {reportData.demographics.age ?? 'N/A'} years</p>
                <p><strong>Gender:</strong> {reportData.demographics.gender
                  ? (reportData.demographics.gender.toLowerCase() === 'male' ? 'Male' : 'Female')
                  : 'N/A'}
                </p>
                <p><strong>Race/Ethnicity:</strong> {getRaceLabel(reportData.demographics.race)}</p>
                <p><strong>Annual Cost:</strong> ${Number(reportData.demographics.total_annual_cost).toLocaleString()}</p>
                {reportData.demographics.cost_percentile && (
                  <p><strong>Cost Percentile:</strong> {Number(reportData.demographics.cost_percentile).toFixed(1)}%</p>
                )}
                {reportData.demographics.is_high_cost && (
                  <p style={{ color: '#dc2626', fontWeight: '600' }}>⚠️ High-Cost Patient</p>
                )}
              </div>

              <div style={section.card}>
                <h5 style={section.cardTitle}>Chronic Conditions</h5>
                {selectedConditions.length > 0 ? (
                  <ul style={{ paddingLeft: '20px', margin: '8px 0', fontSize: '13px', lineHeight: '1.8' }}>
                    {selectedConditions.map((c) => <li key={c}>{getConditionLabel(c)}</li>)}
                  </ul>
                ) : (
                  <p style={{ color: '#6b7280', fontSize: '13px' }}>
                    Condition details not available in current database schema.
                  </p>
                )}
              </div>

              <div style={section.card}>
                <h5 style={section.cardTitle}>Healthcare Utilization</h5>
                {reportData.utilization.total_admissions !== null ? (
                  <>
                    <p><strong>Admissions:</strong> {reportData.utilization.total_admissions}</p>
                    <p><strong>Hospital Days:</strong> {reportData.utilization.total_hospital_days}</p>
                    <p><strong>Days Since Last Admission:</strong> {reportData.utilization.days_since_last_admission ?? 'N/A'}</p>
                    <p><strong>Outpatient Visits:</strong> {reportData.utilization.total_outpatient_visits}</p>
                  </>
                ) : (
                  <p style={{ color: '#6b7280', fontSize: '13px' }}>
                    Utilization details not available in current database schema.
                  </p>
                )}
              </div>

            </div>
          </section>

          {/* ── Risk Predictions ── */}
          <section style={{ marginTop: '40px' }}>
            <h4 style={section.title}>🎯 Risk Predictions & ROI Analysis</h4>
            <div style={section.grid3}>
              {Object.entries(reportData.predictions).map(([period, prediction]) => (
                <div key={period} style={{ ...pred.card, borderColor: getTierColor(prediction.riskTier) }}>

                  {/* Header */}
                  <div style={pred.header}>
                    <h5 style={pred.windowTitle}>{prediction.window}</h5>
                    <div style={pred.windowSub}>{prediction.days}-day prediction window</div>
                    {prediction.modelName && (
                      <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '2px' }}>
                        Model: {prediction.modelName}
                      </div>
                    )}
                  </div>

                  {/* Risk Score */}
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                      <Activity size={20} color={getTierColor(prediction.riskTier)} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '13px', color: '#6b7280' }}>Risk Score</div>
                        <div style={{ fontSize: '24px', fontWeight: '700', color: getTierColor(prediction.riskTier) }}>
                          {prediction.riskScore}%
                        </div>
                      </div>
                      {/* SHAP button only shown if explanations exist */}
                      {reportData.explanations?.[period] && (
                        <button onClick={() => openShapModal(period)} style={pred.infoBtn} title="What's driving this risk?">
                          <Info size={18} />
                        </button>
                      )}
                    </div>
                    <span style={{ ...pred.tierBadge, backgroundColor: `${getTierColor(prediction.riskTier)}18`, color: getTierColor(prediction.riskTier) }}>
                      Tier {prediction.riskTier}/5 — {prediction.tierLabel}
                    </span>
                    {prediction.roiCategory && (
                      <span style={{ ...pred.tierBadge, marginLeft: '8px', backgroundColor: '#f3f4f6', color: '#374151' }}>
                        {prediction.roiCategory}
                      </span>
                    )}
                  </div>

                  {/* Financials */}
                  <div style={pred.finBox}>
                    <h6 style={pred.finTitle}><DollarSign size={15} /> Financial Projection</h6>
                    <div style={pred.finGrid}>
                      <div>
                        <div style={pred.finLabel}>Window Cost</div>
                        <div style={pred.finVal}>${Number(prediction.projectedCost).toLocaleString()}</div>
                      </div>
                      <div>
                        <div style={pred.finLabel}>Intervention Cost</div>
                        <div style={pred.finVal}>${Number(prediction.interventionCost).toLocaleString()}</div>
                      </div>
                      <div>
                        <div style={pred.finLabel}>Expected Savings</div>
                        <div style={{ ...pred.finVal, color: '#059669' }}>${Number(prediction.expectedSavings).toLocaleString()}</div>
                      </div>
                      <div>
                        <div style={pred.finLabel}>Net Benefit</div>
                        <div style={{ ...pred.finVal, color: prediction.netBenefit >= 0 ? '#059669' : '#dc2626' }}>
                          ${Number(prediction.netBenefit).toLocaleString()}
                        </div>
                      </div>
                      <div>
                        <div style={pred.finLabel}>Addressable Cost</div>
                        <div style={pred.finVal}>${Number(prediction.addressableCost).toLocaleString()}</div>
                      </div>
                      <div>
                        <div style={pred.finLabel}>Daily Cost</div>
                        <div style={pred.finVal}>${Number(prediction.dailyCost).toLocaleString()}</div>
                      </div>
                    </div>
                  </div>

                  {/* ROI */}
                  <div style={{ ...pred.roiBox, backgroundColor: prediction.roiPercent > 0 ? '#ecfdf5' : '#fef2f2' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <TrendingUp size={20} color={prediction.roiPercent > 0 ? '#059669' : '#dc2626'} />
                      <div>
                        <div style={{ fontSize: '12px', color: '#6b7280' }}>ROI</div>
                        <div style={{ fontSize: '20px', fontWeight: '700', color: prediction.roiPercent > 0 ? '#059669' : '#dc2626' }}>
                          {prediction.roiPercent}%
                        </div>
                      </div>
                    </div>
                    <div style={{ fontSize: '11px', color: '#6b7280', textAlign: 'right' }}>
                      Success Rate:<br /><strong>{Number(prediction.successRate * 100).toFixed(0)}%</strong>
                    </div>
                  </div>

                  {/* Notes from calculation_notes */}
                  {prediction.description && (
                    <div style={pred.desc}>
                      <AlertCircle size={13} style={{ display: 'inline', marginRight: '6px' }} />
                      {prediction.description}
                    </div>
                  )}

                </div>
              ))}
            </div>
          </section>

          {/* ── Next Steps ── */}
          <div style={action.box}>
            <h3 style={action.title}><Activity size={20} style={{ color: '#2563eb' }} /> Next Steps</h3>
            <p style={action.sub}>Get personalized health recommendations or save your report for future reference</p>
            <div style={action.row}>
              <button onClick={() => setAiRecommendationsOpen(true)} style={btn.primary}>
                <Sparkles size={18} /> Get Personalized Recommendations
              </button>
              <button onClick={() => setReportModalOpen(true)} style={btn.outline}>
                <Mail size={18} /> Send Report to Email
              </button>
            </div>
          </div>

          {/* ── Footer ── */}
          <div style={{ marginTop: '32px', display: 'flex', gap: '12px', justifyContent: 'center', borderTop: '1px solid #e5e7eb', paddingTop: '24px' }}>
            <button onClick={() => navigate('/')} style={btn.secondary}>← Search Another Patient</button>
          </div>

          <div style={{ marginTop: '16px', padding: '12px', backgroundColor: '#f0fdf4', borderRadius: '8px', fontSize: '12px', textAlign: 'center', color: '#166534' }}>
            ✅ Report loaded from database (Patient ID: {reportData.patient_id_db})
          </div>
        </div>
      </div>

      {/* ── SHAP Modal (only shown if explanations exist in DB) ── */}
      {shapModalOpen && selectedWindow && reportData.explanations?.[selectedWindow] && (
        <div style={modal.overlay} onClick={closeShapModal}>
          <div style={modal.box} onClick={(e) => e.stopPropagation()}>
            <div style={modal.header}>
              <h3 style={modal.headerTitle}>
                <Info size={18} style={{ display: 'inline', marginRight: '8px', verticalAlign: 'middle' }} />
                What's Driving Your {selectedWindow.replace('-day', '-Day')} Risk Score?
              </h3>
              <button onClick={closeShapModal} style={modal.closeBtn}>×</button>
            </div>
            <p style={{ fontSize: '13px', color: '#6b7280', padding: '0 20px 16px' }}>
              Top factors influencing this prediction, based on SHAP analysis.
            </p>
            <div style={{ padding: '0 20px 20px' }}>
              {(reportData.explanations[selectedWindow].top_drivers || []).map((driver, idx) => {
                const color = driver.impact > 0 ? '#dc2626' : '#059669';
                return (
                  <div key={idx} style={{ marginBottom: '14px', backgroundColor: driver.impact > 0 ? '#fef2f2' : '#ecfdf5', padding: '14px', borderRadius: '8px', border: `1px solid ${driver.impact > 0 ? '#fecaca' : '#a7f3d0'}` }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: '600', color: '#1f2937' }}>{idx + 1}. {driver.label}</div>
                        <div style={{ fontSize: '12px', color: '#6b7280' }}>Value: {Number(driver.value).toFixed(driver.value < 10 ? 1 : 0)}</div>
                      </div>
                      <div style={{ fontSize: '16px', fontWeight: '700', color }}>{driver.percentage?.toFixed(1)}%</div>
                    </div>
                    <div style={{ height: '10px', backgroundColor: 'white', borderRadius: '5px', overflow: 'hidden', marginBottom: '6px' }}>
                      <div style={{ width: `${driver.percentage}%`, height: '100%', backgroundColor: color }} />
                    </div>
                    <div style={{ fontSize: '12px', fontWeight: '500', color }}>
                      {driver.direction === 'increases' ? '↑ Increases' : '↓ Decreases'} your risk score
                    </div>
                  </div>
                );
              })}
              <div style={{ backgroundColor: '#f0f9ff', border: '1px solid #bae6fd', padding: '12px', borderRadius: '8px', fontSize: '13px', color: '#0c4a6e', lineHeight: '1.5' }}>
                <strong>💡 Tip:</strong> Focus on modifiable factors like healthcare utilization and chronic disease management to reduce your risk score.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── AI Recommendations Modal ── */}
      {aiRecommendationsOpen && (
        <div style={modal.overlay} onClick={() => setAiRecommendationsOpen(false)}>
          <div style={{ ...modal.box, maxWidth: '800px', maxHeight: '90vh', overflow: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <div style={modal.header}>
              <h2 style={modal.headerTitle}>
                <Sparkles size={22} style={{ display: 'inline', marginRight: '8px', verticalAlign: 'middle', color: '#2563eb' }} />
                AI-Powered Health Recommendations
              </h2>
              <button onClick={() => setAiRecommendationsOpen(false)} style={modal.closeBtn}>×</button>
            </div>
            <div style={{ padding: '24px' }}>
              <div style={notice.yellow}><strong>🚀 Coming Soon:</strong> AI-powered recommendations using advanced ML will be available in the next update.</div>
              {[
                { emoji: '🍎', title: '7-Day Meal Plan', content: (
                  <>
                    <p style={{ color: '#6b7280', fontSize: '14px' }}><strong>Mon–Wed:</strong> Oatmeal with berries · Grilled chicken salad · Baked salmon with quinoa</p>
                    <p style={{ color: '#6b7280', fontSize: '14px' }}><strong>Thu–Sat:</strong> Avocado toast with eggs · Turkey wrap · Lean beef stir-fry with brown rice</p>
                    <p style={{ color: '#6b7280', fontSize: '14px' }}><strong>Sun:</strong> Smoothie bowl · Lentil soup · Grilled chicken with sweet potato</p>
                    <div style={notice.blue}>💡 Limit sodium to &lt;2,300mg/day. Avoid processed foods and sugary drinks.</div>
                  </>
                )},
                { emoji: '🏃', title: 'Weekly Exercise Plan', content: (
                  <ul style={{ paddingLeft: '20px', color: '#6b7280', fontSize: '14px', lineHeight: '2' }}>
                    {['Mon: 30-min brisk walk + stretching','Tue: 20-min strength training','Wed: 30-min swimming/cycling','Thu: Rest / gentle yoga','Fri: 25-min walk + core exercises','Sat: 20-min strength + balance','Sun: Leisure activity (gardening, hiking)'].map((d, i) => <li key={i}>{d}</li>)}
                  </ul>
                )},
                { emoji: '🌟', title: 'Lifestyle & Wellness', content: (
                  <ul style={{ paddingLeft: '20px', color: '#6b7280', fontSize: '14px', lineHeight: '2' }}>
                    <li>💊 Take all prescribed medications as directed</li>
                    <li>😴 Aim for 7–8 hours of quality sleep nightly</li>
                    <li>🧘 Practice meditation or deep breathing (15 min/day)</li>
                    <li>🩺 Schedule quarterly primary care visits</li>
                    <li>🚭 Quit smoking · limit alcohol · reduce caffeine after 2 PM</li>
                  </ul>
                )},
              ].map(({ emoji, title, content }) => (
                <div key={title} style={{ marginBottom: '24px' }}>
                  <h3 style={{ fontSize: '17px', fontWeight: '600', marginBottom: '12px' }}>{emoji} {title}</h3>
                  <div style={{ backgroundColor: '#f9fafb', borderRadius: '8px', padding: '16px', border: '1px solid #e5e7eb' }}>{content}</div>
                </div>
              ))}
              <div style={{ backgroundColor: '#f3f4f6', borderRadius: '8px', padding: '14px', fontSize: '12px', color: '#4b5563', lineHeight: '1.6' }}>
                <strong>Disclaimer:</strong> These recommendations are for informational purposes only and do not constitute medical advice. Always consult qualified healthcare professionals.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Email / Report Modal ── */}
      {reportModalOpen && (
        <div style={modal.overlay} onClick={() => { setReportModalOpen(false); setEmailSent(false); setEmailInput(''); }}>
          <div style={{ ...modal.box, maxWidth: '550px' }} onClick={(e) => e.stopPropagation()}>
            <div style={modal.header}>
              <h2 style={modal.headerTitle}>
                <Mail size={22} style={{ display: 'inline', marginRight: '8px', verticalAlign: 'middle', color: '#2563eb' }} />
                Send Your Health Report
              </h2>
              <button onClick={() => { setReportModalOpen(false); setEmailSent(false); setEmailInput(''); }} style={modal.closeBtn}>×</button>
            </div>
            <div style={{ padding: '24px' }}>
              {!emailSent ? (
                <>
                  <div style={notice.yellow}><strong>🚀 Coming Soon:</strong> Email delivery and PDF generation will be available in the next update.</div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px' }}>Email Address</label>
                  <input
                    type="email"
                    placeholder="your.email@example.com"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    style={{ width: '100%', padding: '12px 16px', border: '2px solid #d1d5db', borderRadius: '8px', fontSize: '14px', outline: 'none', boxSizing: 'border-box', marginBottom: '16px' }}
                  />
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <button onClick={() => alert('PDF download coming soon!')} style={btn.outline}><Download size={16} /> Download PDF</button>
                    <button onClick={() => { if (emailInput.includes('@')) setEmailSent(true); else alert('Enter a valid email'); }} style={btn.primary}><Mail size={16} /> Send via Email</button>
                  </div>
                  <p style={{ fontSize: '12px', color: '#9ca3af', textAlign: 'center', marginTop: '12px' }}>🔒 Your data is secure</p>
                </>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                  <div style={{ width: '72px', height: '72px', backgroundColor: '#d1fae5', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                    <Check size={36} style={{ color: '#059669' }} />
                  </div>
                  <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '8px' }}>Email Sent!</h3>
                  <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '20px' }}>Report sent to <strong style={{ color: '#2563eb' }}>{emailInput}</strong></p>
                  <button onClick={() => { setReportModalOpen(false); setEmailSent(false); setEmailInput(''); }} style={btn.primary}>Close</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssessmentReportPage;

// ─── Style tokens ──────────────────────────────────────────────────────────────
const page = {
  container: { minHeight: '100vh', background: 'linear-gradient(135deg, #f0f4ff 0%, #e8f5e9 100%)', padding: '32px 16px', fontFamily: "'Segoe UI', sans-serif" },
  wrapper: { maxWidth: '1100px', margin: '0 auto' },
  card: { background: '#fff', borderRadius: '20px', padding: '40px', boxShadow: '0 8px 40px rgba(0,0,0,0.10)' },
};
const section = {
  box: { backgroundColor: '#f9fafb', borderRadius: '12px', padding: '24px', border: '1px solid #e5e7eb' },
  title: { fontSize: '17px', fontWeight: '700', color: '#1f2937', marginBottom: '16px' },
  grid3: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' },
  card: { background: '#fff', borderRadius: '10px', padding: '16px', border: '1px solid #e5e7eb', fontSize: '14px', lineHeight: '1.8' },
  cardTitle: { fontSize: '14px', fontWeight: '700', marginBottom: '10px', color: '#374151' },
};
const pred = {
  card: { border: '2px solid', borderRadius: '12px', padding: '20px', backgroundColor: 'white', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  header: { borderBottom: '1px solid #e5e7eb', paddingBottom: '12px', marginBottom: '16px' },
  windowTitle: { fontSize: '17px', fontWeight: '600', margin: '0 0 4px' },
  windowSub: { fontSize: '12px', color: '#6b7280' },
  infoBtn: { background: '#3b82f6', color: 'white', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' },
  tierBadge: { display: 'inline-block', padding: '4px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: '600' },
  finBox: { backgroundColor: '#f9fafb', padding: '14px', borderRadius: '8px', marginBottom: '14px' },
  finTitle: { fontSize: '13px', fontWeight: '600', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '4px' },
  finGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '13px' },
  finLabel: { color: '#6b7280', fontSize: '12px' },
  finVal: { fontWeight: '600' },
  roiBox: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', borderRadius: '8px', marginBottom: '12px' },
  desc: { backgroundColor: '#fffbeb', borderLeft: '3px solid #f59e0b', borderRadius: '4px', padding: '10px', fontSize: '13px' },
};
const action = {
  box: { marginTop: '32px', padding: '24px', backgroundColor: '#f9fafb', borderRadius: '12px', border: '2px dashed #d1d5db' },
  title: { fontSize: '18px', fontWeight: '600', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '8px' },
  sub: { fontSize: '14px', color: '#6b7280', marginBottom: '18px' },
  row: { display: 'flex', gap: '14px', flexWrap: 'wrap' },
};
const btn = {
  primary: { flex: 1, minWidth: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '14px 20px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '10px', fontSize: '15px', fontWeight: '600', cursor: 'pointer' },
  outline: { flex: 1, minWidth: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '14px 20px', backgroundColor: 'white', color: '#2563eb', border: '2px solid #2563eb', borderRadius: '10px', fontSize: '15px', fontWeight: '600', cursor: 'pointer' },
  secondary: { padding: '12px 24px', backgroundColor: '#f3f4f6', color: '#374151', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
  ghost: { background: 'none', border: 'none', color: '#2563eb', fontSize: '14px', cursor: 'pointer', marginBottom: '16px', padding: '0' },
};
const modal = {
  overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' },
  box: { backgroundColor: 'white', borderRadius: '16px', maxWidth: '600px', width: '100%', maxHeight: '85vh', overflow: 'auto', boxShadow: '0 25px 50px rgba(0,0,0,0.25)' },
  header: { padding: '20px 24px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, backgroundColor: 'white', zIndex: 10 },
  headerTitle: { fontSize: '18px', fontWeight: '700', color: '#1f2937', margin: 0 },
  closeBtn: { background: 'none', border: 'none', fontSize: '28px', cursor: 'pointer', color: '#6b7280', lineHeight: 1 },
};
const notice = {
  yellow: { backgroundColor: '#fef3c7', border: '1px solid #fbbf24', borderRadius: '8px', padding: '12px 16px', marginBottom: '20px', fontSize: '13px', color: '#92400e' },
  blue: { marginTop: '12px', padding: '10px 14px', backgroundColor: '#dbeafe', borderRadius: '6px', fontSize: '13px', color: '#1e40af' },
};