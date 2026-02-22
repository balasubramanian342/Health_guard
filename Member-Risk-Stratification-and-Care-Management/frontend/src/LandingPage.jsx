import { useNavigate } from "react-router-dom";

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.logo}>🏥</div>
        <h1 style={styles.title}>HealthGuard AI</h1>
        <p style={styles.subtitle}>
          Intelligent Healthcare Risk Prediction Platform
        </p>
        <p style={styles.description}>
          Predict patient readmission risks, optimize interventions, and manage
          population health with AI-powered insights.
        </p>
      </div>

      {/* Portal Cards */}
      <div style={styles.portalGrid}>

        {/* Individual Portal */}
        <div style={styles.card}>
          <div style={styles.cardIcon}>👤</div>
          <h2 style={styles.cardTitle}>Individual Portal</h2>
          <p style={styles.cardDesc}>
            View your personal health risk assessment report. Enter your Patient ID
            to access your 30, 60, and 90-day readmission risk predictions and
            personalized insights.
          </p>
          <ul style={styles.featureList}>
            <li>✅ 30 / 60 / 90-day risk scores</li>
            <li>✅ Financial impact projections</li>
            <li>✅ Personalized recommendations</li>
            <li>✅ ROI analysis</li>
          </ul>
          <button
            onClick={() => navigate("/individual")}
            style={{ ...styles.btn, ...styles.btnIndividual }}
          >
            Enter as Patient →
          </button>
        </div>

        {/* Organization Portal */}
        <div style={styles.card}>
          <div style={styles.cardIcon}>🏢</div>
          <h2 style={styles.cardTitle}>Organization Portal</h2>
          <p style={styles.cardDesc}>
            Manage your entire patient population. Access dashboards, high-risk
            member lists, department analytics, and population-level risk
            stratification tools.
          </p>
          <ul style={styles.featureList}>
            <li>✅ Population dashboard</li>
            <li>✅ High-risk member tracking</li>
            <li>✅ Department-level analytics</li>
            <li>✅ Care plan management</li>
          </ul>
          <button
            onClick={() => navigate("/org/login")}
            style={{ ...styles.btn, ...styles.btnOrg }}
          >
            Enter as Organization →
          </button>
        </div>

      </div>

      {/* Footer */}
      <div style={styles.footer}>
        <p>Built for Department Hackathon 2026 &nbsp;|&nbsp; HealthGuard AI &nbsp;|&nbsp; SMVEC</p>
        <p style={{ fontSize: "11px", color: "#aaa", marginTop: "6px" }}>
          Research tool only. Not for clinical diagnosis. Consult healthcare professionals for medical decisions.
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #1a237e 100%)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "40px 24px",
    fontFamily: "'Segoe UI', sans-serif",
  },
  header: {
    textAlign: "center",
    marginBottom: "48px",
    color: "#fff",
  },
  logo: { fontSize: "64px", marginBottom: "16px" },
  title: {
    fontSize: "42px",
    fontWeight: "800",
    color: "#fff",
    margin: "0 0 8px",
    letterSpacing: "-1px",
  },
  subtitle: {
    fontSize: "18px",
    color: "#93c5fd",
    margin: "0 0 16px",
    fontWeight: "500",
  },
  description: {
    fontSize: "15px",
    color: "#cbd5e1",
    maxWidth: "560px",
    lineHeight: "1.7",
    margin: "0 auto",
  },
  portalGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: "28px",
    maxWidth: "860px",
    width: "100%",
    marginBottom: "48px",
  },
  card: {
    background: "#fff",
    borderRadius: "20px",
    padding: "36px 32px",
    boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  cardIcon: { fontSize: "44px" },
  cardTitle: {
    fontSize: "22px",
    fontWeight: "700",
    color: "#1a237e",
    margin: "0",
  },
  cardDesc: {
    fontSize: "14px",
    color: "#555",
    lineHeight: "1.7",
    margin: "0",
  },
  featureList: {
    listStyle: "none",
    padding: "0",
    margin: "4px 0",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    fontSize: "13px",
    color: "#374151",
  },
  btn: {
    marginTop: "8px",
    padding: "14px",
    fontSize: "15px",
    fontWeight: "700",
    border: "none",
    borderRadius: "10px",
    cursor: "pointer",
    transition: "opacity 0.2s",
  },
  btnIndividual: {
    background: "linear-gradient(90deg, #1a237e, #1565c0)",
    color: "#fff",
  },
  btnOrg: {
    background: "linear-gradient(90deg, #065f46, #059669)",
    color: "#fff",
  },
  footer: {
    textAlign: "center",
    color: "#64748b",
    fontSize: "13px",
    lineHeight: "1.6",
  },
};