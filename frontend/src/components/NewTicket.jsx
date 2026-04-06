import { useState } from "react";

const EXAMPLES = [
  { title: "Cannot reset my password", description: "I've been trying to reset my password for the past hour. The reset email never arrives in my inbox. Please help me regain access to my account urgently." },
  { title: "Production database down", description: "Our main PostgreSQL production database is completely unresponsive. All queries are timing out. This is affecting all customers and we are losing revenue every minute. CRITICAL." },
  { title: "How do I apply for annual leave?", description: "I'm new to the company and not sure about the leave application process. Can someone guide me on how to apply for annual leave and what the policy is?" },
  { title: "Payroll discrepancy in March", description: "My March salary was short by ₹8,000. I worked 3 extra days of overtime which wasn't reflected. Please review my payroll for March and correct the error." },
];

export default function NewTicket({ API, onSuccess, showToast }) {
  const [form, setForm] = useState({ title: "", description: "", submitter_name: "", submitter_email: "" });
  const [loading, setLoading] = useState(false);
  const [aiResult, setAiResult] = useState(null);

  const field = (key, label, type = "text", placeholder = "") => (
    <div style={{ marginBottom: 18 }}>
      <label style={{ fontSize: 12, fontWeight: 700, color: "#6b6b8e", letterSpacing: 1, textTransform: "uppercase", display: "block", marginBottom: 8 }}>{label}</label>
      {type === "textarea" ? (
        <textarea value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
          placeholder={placeholder} rows={5} style={inputStyle} />
      ) : (
        <input type={type} value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
          placeholder={placeholder} style={inputStyle} />
      )}
    </div>
  );

  const submit = async () => {
    if (!form.title || !form.description || !form.submitter_name || !form.submitter_email) {
      showToast("Please fill in all fields", "error");
      return;
    }
    setLoading(true);
    setAiResult(null);
    try {
      const resp = await fetch(`${API}/tickets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await resp.json();
      setAiResult(data.ai);
      showToast(`Ticket #${data.id} created — ${data.status}`);
      setTimeout(() => onSuccess(data.id), 1500);
    } catch (err) {
      showToast("Failed to submit ticket", "error");
    } finally {
      setLoading(false);
    }
  };

  const loadExample = (ex) => {
    setForm(f => ({ ...f, title: ex.title, description: ex.description }));
    setAiResult(null);
  };

  return (
    <div style={{ animation: "fadeIn 0.3s ease", maxWidth: 780 }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: -0.5, color: "#e8e8f0" }}>Submit New Ticket</h1>
        <p style={{ color: "#6b6b8e", fontSize: 15, marginTop: 4 }}>AI will analyze and route your ticket automatically</p>
      </div>

      {/* Example tickets */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: "#4a4a7a", letterSpacing: 1, textTransform: "uppercase", marginBottom: 12 }}>
          Try an example →
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {EXAMPLES.map((ex, i) => (
            <button key={i} onClick={() => loadExample(ex)} style={{
              background: "rgba(167,139,250,0.08)", border: "1px solid rgba(167,139,250,0.2)",
              color: "#a78bfa", padding: "8px 14px", borderRadius: 8, cursor: "pointer",
              fontSize: 13, fontWeight: 500, transition: "all 0.2s"
            }}
              onMouseOver={e => e.currentTarget.style.background = "rgba(167,139,250,0.15)"}
              onMouseOut={e => e.currentTarget.style.background = "rgba(167,139,250,0.08)"}
            >{ex.title}</button>
          ))}
        </div>
      </div>

      <div style={{ background: "#13131f", border: "1px solid #1e1e30", borderRadius: 16, padding: 28 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 20px" }}>
          <div>{field("submitter_name", "Your Name", "text", "e.g. Yashwanth")}</div>
          <div>{field("submitter_email", "Your Email", "email", "e.g. yashwanth@company.com")}</div>
        </div>
        {field("title", "Issue Title", "text", "Brief one-line description of your issue")}
        {field("description", "Full Description", "textarea", "Provide as much detail as possible — what happened, when, and what you need")}

        <button onClick={submit} disabled={loading} style={{
          width: "100%", padding: "14px 20px", borderRadius: 12, border: "none",
          background: loading ? "#2a2a3e" : "linear-gradient(135deg, #7c3aed 0%, #6366f1 100%)",
          color: loading ? "#6b6b8e" : "#fff", fontSize: 16, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer",
          transition: "all 0.2s", letterSpacing: 0.5
        }}>
          {loading ? (
            <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
              <span style={{ width: 18, height: 18, border: "2px solid #4a4a6a", borderTopColor: "#a78bfa", borderRadius: "50%", display: "inline-block", animation: "spin 0.8s linear infinite" }} />
              AI is analyzing your ticket…
            </span>
          ) : "Submit Ticket"}
        </button>
      </div>

      {/* AI result preview */}
      {aiResult && (
        <div style={{
          marginTop: 20, background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.3)",
          borderRadius: 14, padding: 20, animation: "fadeIn 0.4s ease"
        }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#10b981", letterSpacing: 1, textTransform: "uppercase", marginBottom: 14 }}>
            ✓ AI Analysis Complete
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
            {[
              ["Category", aiResult.category],
              ["Severity", aiResult.severity],
              ["Resolution", aiResult.resolution_path],
              ["Department", aiResult.suggested_department],
              ["Confidence", aiResult.confidence_score ? `${Math.round(aiResult.confidence_score * 100)}%` : "—"],
              ["Est. Time", aiResult.estimated_resolution_time],
            ].map(([k, v]) => (
              <div key={k} style={{ background: "#0f0f1a", borderRadius: 8, padding: 12 }}>
                <div style={{ fontSize: 10, color: "#4a4a6a", fontWeight: 600, letterSpacing: 1, textTransform: "uppercase" }}>{k}</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#10b981", marginTop: 4 }}>{v || "—"}</div>
              </div>
            ))}
          </div>
          <p style={{ marginTop: 14, fontSize: 13, color: "#6ee7b7", lineHeight: 1.6 }}>{aiResult.ai_summary}</p>
          <p style={{ marginTop: 10, fontSize: 12, color: "#6b8e7b" }}>Redirecting to your ticket…</p>
        </div>
      )}
    </div>
  );
}

const inputStyle = {
  width: "100%", background: "#0f0f1a", border: "1px solid #2a2a3e",
  borderRadius: 10, color: "#e8e8f0", padding: "12px 16px", fontSize: 15,
  outline: "none", resize: "vertical", fontFamily: "inherit"
};
