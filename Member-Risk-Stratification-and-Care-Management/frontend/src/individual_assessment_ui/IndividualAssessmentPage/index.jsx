import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function IndividualAssessmentPage() {
  const [patientId, setPatientId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!patientId.trim()) {
      setError("Please enter a valid Patient ID.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`http://localhost:3000/api/members/${patientId.trim()}`);
      if (!res.ok) throw new Error("Patient not found. Please check the ID and try again.");
      const data = await res.json();
      navigate("/report", { state: { patientData: data, fromDatabase: true } });
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <button onClick={() => navigate("/")} style={styles.backBtn}>← Back to Home</button>
        <div style={styles.header}>
          <div style={styles.iconWrapper}>👤</div>
          <h1 style={styles.title}>Individual Patient Portal</h1>
          <p style={styles.subtitle}>
            Enter your Patient ID to view your personalized health risk report.
          </p>
        </div>
        <form onSubmit={handleSubmit} style={styles.form}>
          <label style={styles.label} htmlFor="patientId">Patient ID</label>
          <input
            id="patientId"
            type="text"
            value={patientId}
            onChange={(e) => setPatientId(e.target.value)}
            placeholder="e.g. 9725"
            style={styles.input}
            disabled={loading}
          />
          {error && <p style={styles.error}>{error}</p>}
          <button type="submit" style={styles.button} disabled={loading}>
            {loading ? "Loading..." : "View My Report →"}
          </button>
        </form>
        <p style={styles.disclaimer}>
          🔒 Your data is securely stored. Only you can access your report using your Patient ID.
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #f0f4ff 0%, #e8f5e9 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "24px",
    fontFamily: "'Segoe UI', sans-serif",
  },
  card: {
    background: "#fff",
    borderRadius: "20px",
    padding: "48px 40px",
    maxWidth: "460px",
    width: "100%",
    boxShadow: "0 8px 40px rgba(0,0,0,0.10)",
    textAlign: "center",
    position: "relative",
  },
  backBtn: {
    position: "absolute",
    top: "20px",
    left: "20px",
    background: "none",
    border: "none",
    color: "#1a237e",
    fontSize: "14px",
    cursor: "pointer",
    fontWeight: "600",
  },
  header: { marginBottom: "32px" },
  iconWrapper: { fontSize: "48px", marginBottom: "12px" },
  title: { fontSize: "26px", fontWeight: "700", color: "#1a237e", margin: "0 0 8px" },
  subtitle: { fontSize: "15px", color: "#555", lineHeight: "1.6" },
  form: { display: "flex", flexDirection: "column", gap: "12px", textAlign: "left" },
  label: { fontSize: "14px", fontWeight: "600", color: "#333" },
  input: {
    padding: "14px 16px",
    fontSize: "16px",
    borderRadius: "10px",
    border: "1.5px solid #ccc",
    outline: "none",
  },
  error: { color: "#e53935", fontSize: "13px", margin: "0" },
  button: {
    marginTop: "8px",
    padding: "14px",
    fontSize: "16px",
    fontWeight: "700",
    background: "linear-gradient(90deg, #1a237e, #1565c0)",
    color: "#fff",
    border: "none",
    borderRadius: "10px",
    cursor: "pointer",
  },
  disclaimer: {
    marginTop: "24px",
    fontSize: "12px",
    color: "#888",
    lineHeight: "1.6",
  },
};