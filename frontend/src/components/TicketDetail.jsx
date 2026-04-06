import { useState, useEffect } from "react";

const sevColor = { Critical: "#ef4444", High: "#f97316", Medium: "#f59e0b", Low: "#10b981" };
const statusColor = { New: "#6366f1", Assigned: "#f59e0b", "In Progress": "#3b82f6", "Pending Info": "#ec4899", Resolved: "#10b981", Closed: "#6b7280" };
const sentimentIcon = { Frustrated: "😤", Neutral: "😐", Polite: "😊" };

const STATUSES = ["New", "Assigned", "In Progress", "Pending Info", "Resolved", "Closed"];

export default function TicketDetail({ ticketId, API, onBack, onRefresh, showToast, employees }) {
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState("");
  const [newStatus, setNewStatus] = useState("");

  const fetchTicket = async () => {
    setLoading(true);
    try {
      const t = await fetch(`${API}/tickets/${ticketId}`).then(r => r.json());
      setTicket(t);
      setNewStatus(t.status);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTicket(); }, [ticketId]);

  const updateStatus = async () => {
    await fetch(`${API}/tickets/${ticketId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus, note, actor: "Agent" })
    });
    setNote("");
    showToast("Ticket updated");
    fetchTicket();
    onRefresh();
  };

  const sendFeedback = async (helpful) => {
    await fetch(`${API}/tickets/${ticketId}/feedback`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ helpful })
    });
    showToast(helpful ? "Thanks for the feedback!" : "Noted — we'll improve.");
    fetchTicket();
  };

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 400 }}>
      <div style={{ width: 40, height: 40, border: "3px solid #2a2a3e", borderTopColor: "#a78bfa", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
    </div>
  );

  if (!ticket) return <div style={{ color: "#ef4444" }}>Ticket not found.</div>;

  return (
    <div style={{ animation: "fadeIn 0.3s ease", maxWidth: 900 }}>
      <button onClick={onBack} style={{
        background: "transparent", border: "none", color: "#6b6b8e", cursor: "pointer",
        fontSize: 14, marginBottom: 24, display: "flex", alignItems: "center", gap: 8, padding: 0
      }}>← Back to tickets</button>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28, gap: 16, flexWrap: "wrap" }}>
        <div>
          <div style={{ fontSize: 13, color: "#4a4a7a", fontWeight: 700, marginBottom: 6 }}>TICKET #{ticket.id}</div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: "#e8e8f0", letterSpacing: -0.5 }}>{ticket.title}</h1>
          <div style={{ marginTop: 8, display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Chip color={sevColor[ticket.severity]} label={ticket.severity || "—"} />
            <Chip color={statusColor[ticket.status]} label={ticket.status} />
            {ticket.category && <Chip color="#6366f1" label={ticket.category} />}
            {ticket.sentiment && <span style={{ fontSize: 20 }}>{sentimentIcon[ticket.sentiment]}</span>}
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 12, color: "#4a4a6a" }}>Submitted by</div>
          <div style={{ fontSize: 15, fontWeight: 700, color: "#c0c0d8" }}>{ticket.submitter_name}</div>
          <div style={{ fontSize: 13, color: "#6b6b8e" }}>{ticket.submitter_email}</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 20 }}>
        {/* Left col */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Description */}
          <Card title="Description">
            <p style={{ color: "#b0b0c8", lineHeight: 1.7, fontSize: 14 }}>{ticket.description}</p>
          </Card>

          {/* AI Analysis */}
          {ticket.ai_summary && (
            <Card title="🤖 AI Analysis" accent="#a78bfa">
              <p style={{ color: "#b0b0c8", lineHeight: 1.7, fontSize: 14, marginBottom: 14 }}>{ticket.ai_summary}</p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <InfoRow label="Resolution Path" value={ticket.resolution_path} />
                <InfoRow label="Confidence" value={ticket.confidence_score ? `${Math.round(ticket.confidence_score * 100)}%` : "—"} />
                <InfoRow label="Est. Resolution" value={ticket.estimated_resolution || "—"} />
                <InfoRow label="Department" value={ticket.suggested_department || "—"} />
              </div>
            </Card>
          )}

          {/* Auto-response */}
          {ticket.auto_response && (
            <Card title="✅ Auto-Response Sent" accent="#10b981">
              <p style={{ color: "#b0b0c8", lineHeight: 1.7, fontSize: 14, marginBottom: 16 }}>{ticket.auto_response}</p>
              {ticket.auto_feedback === null || ticket.auto_feedback === undefined ? (
                <div>
                  <div style={{ fontSize: 13, color: "#6b6b8e", marginBottom: 10 }}>Was this response helpful?</div>
                  <div style={{ display: "flex", gap: 10 }}>
                    <button onClick={() => sendFeedback(true)} style={fbBtn("#10b981")}>👍 Yes, helpful</button>
                    <button onClick={() => sendFeedback(false)} style={fbBtn("#ef4444")}>👎 Not helpful</button>
                  </div>
                </div>
              ) : (
                <div style={{ fontSize: 13, color: ticket.auto_feedback ? "#10b981" : "#ef4444", fontWeight: 600 }}>
                  {ticket.auto_feedback ? "✓ Marked as helpful" : "✗ Marked as not helpful"}
                </div>
              )}
            </Card>
          )}

          {/* Update */}
          <Card title="Update Ticket">
            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 12, color: "#6b6b8e", fontWeight: 600, letterSpacing: 1, display: "block", marginBottom: 6 }}>STATUS</label>
              <select value={newStatus} onChange={e => setNewStatus(e.target.value)} style={{
                width: "100%", background: "#0f0f1a", border: "1px solid #2a2a3e", borderRadius: 8,
                color: "#e8e8f0", padding: "10px 14px", fontSize: 14, outline: "none"
              }}>
                {STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Add internal note (optional)…"
              style={{
                width: "100%", background: "#0f0f1a", border: "1px solid #2a2a3e", borderRadius: 8,
                color: "#e8e8f0", padding: "10px 14px", fontSize: 14, outline: "none", resize: "vertical", minHeight: 80, marginBottom: 12
              }} />
            <button onClick={updateStatus} style={{
              background: "linear-gradient(135deg, #7c3aed, #6366f1)", border: "none", color: "#fff",
              padding: "11px 20px", borderRadius: 9, cursor: "pointer", fontSize: 14, fontWeight: 700, width: "100%"
            }}>Update Ticket</button>
          </Card>
        </div>

        {/* Right col */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Assignee */}
          {ticket.assignee_name && (
            <Card title="Assigned To">
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{
                  width: 44, height: 44, borderRadius: "50%", background: "linear-gradient(135deg, #7c3aed, #6366f1)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 18, fontWeight: 800, color: "#fff", flexShrink: 0
                }}>
                  {ticket.assignee_name[0]}
                </div>
                <div>
                  <div style={{ fontWeight: 700, color: "#e0e0f0" }}>{ticket.assignee_name}</div>
                  <div style={{ fontSize: 13, color: "#6b6b8e" }}>{ticket.assignee_role}</div>
                  <div style={{ fontSize: 12, color: "#a78bfa", fontWeight: 600 }}>{ticket.assignee_dept}</div>
                </div>
              </div>
            </Card>
          )}

          {/* Timeline */}
          <Card title="Timeline">
            {ticket.events?.length === 0 && <p style={{ color: "#4a4a6a", fontSize: 14 }}>No events yet</p>}
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {(ticket.events || []).map((ev, i) => (
                <div key={ev.id} style={{ display: "flex", gap: 12 }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#a78bfa", flexShrink: 0, marginTop: 3 }} />
                    {i < ticket.events.length - 1 && <div style={{ width: 1, flex: 1, background: "#1e1e30", marginTop: 4 }} />}
                  </div>
                  <div style={{ paddingBottom: 8 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "#c0c0d8" }}>
                      {ev.event_type.replace("_", " ").replace(/\b\w/g, c => c.toUpperCase())}
                    </div>
                    {ev.note && <div style={{ fontSize: 12, color: "#6b6b8e", marginTop: 2, lineHeight: 1.5 }}>{ev.note.slice(0, 120)}{ev.note.length > 120 ? "…" : ""}</div>}
                    <div style={{ fontSize: 11, color: "#4a4a6a", marginTop: 4 }}>
                      {ev.actor} · {new Date(ev.created_at).toLocaleString("en-IN")}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

const Card = ({ title, children, accent }) => (
  <div style={{
    background: "#13131f", border: `1px solid ${accent ? `${accent}30` : "#1e1e30"}`, borderRadius: 14, padding: 20
  }}>
    <div style={{ fontSize: 12, fontWeight: 700, color: accent || "#6b6b8e", letterSpacing: 1, textTransform: "uppercase", marginBottom: 14 }}>{title}</div>
    {children}
  </div>
);

const Chip = ({ color, label }) => (
  <span style={{
    fontSize: 11, fontWeight: 700, padding: "4px 12px", borderRadius: 6,
    background: `${color}22`, color: color, letterSpacing: 0.5
  }}>{label}</span>
);

const InfoRow = ({ label, value }) => (
  <div style={{ background: "#0f0f1a", borderRadius: 8, padding: "10px 12px" }}>
    <div style={{ fontSize: 10, color: "#4a4a6a", fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", marginBottom: 4 }}>{label}</div>
    <div style={{ fontSize: 13, fontWeight: 700, color: "#c0c0d8" }}>{value}</div>
  </div>
);

const fbBtn = (color) => ({
  background: `${color}15`, border: `1px solid ${color}40`, color,
  padding: "8px 16px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600
});
