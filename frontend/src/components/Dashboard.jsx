const sev = { Critical: "#ef4444", High: "#f97316", Medium: "#f59e0b", Low: "#10b981" };
const statusColor = { New: "#6366f1", Assigned: "#f59e0b", "In Progress": "#3b82f6", Resolved: "#10b981", Closed: "#6b7280" };

export default function Dashboard({ tickets, analytics, onOpenTicket, onNavigate }) {
  const recent = tickets.slice(0, 5);

  const stat = (label, value, sub, color = "#a78bfa") => (
    <div style={{
      background: "linear-gradient(135deg, #13131f 0%, #0f0f1a 100%)",
      border: "1px solid #1e1e30", borderRadius: 14, padding: "24px 28px",
      animation: "fadeIn 0.4s ease both"
    }}>
      <div style={{ fontSize: 12, color: "#6b6b8e", fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", marginBottom: 12 }}>{label}</div>
      <div style={{ fontSize: 36, fontWeight: 800, color, letterSpacing: -1 }}>{value ?? "—"}</div>
      {sub && <div style={{ fontSize: 13, color: "#9090b0", marginTop: 6 }}>{sub}</div>}
    </div>
  );

  return (
    <div style={{ animation: "fadeIn 0.3s ease" }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, color: "#e8e8f0", letterSpacing: -0.5, marginBottom: 6 }}>
          Control Center
        </h1>
        <p style={{ color: "#6b6b8e", fontSize: 15 }}>AI-powered ticket intelligence at a glance</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 32 }}>
        {stat("Total Tickets", analytics?.total, "All time")}
        {stat("Open", analytics?.open, "Needs attention", "#f59e0b")}
        {stat("Auto-Resolved", analytics?.auto_resolved, `${analytics?.auto_resolution_rate}% rate`, "#10b981")}
        {stat("Escalated", analytics?.escalated, "High/Critical", "#ef4444")}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 20 }}>
        {/* Recent tickets */}
        <div style={{ background: "#13131f", border: "1px solid #1e1e30", borderRadius: 14, padding: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, color: "#e8e8f0" }}>Recent Tickets</h2>
            <button onClick={() => onNavigate("tickets")} style={{
              background: "transparent", border: "1px solid #2a2a3e", borderRadius: 8,
              color: "#a78bfa", fontSize: 12, padding: "6px 14px", cursor: "pointer", fontWeight: 600
            }}>View All</button>
          </div>
          {recent.length === 0 && <p style={{ color: "#4a4a6a", textAlign: "center", padding: 24 }}>No tickets yet. Create one!</p>}
          {recent.map(t => (
            <div key={t.id} onClick={() => onOpenTicket(t.id)} style={{
              display: "flex", alignItems: "center", gap: 14, padding: "12px 0",
              borderBottom: "1px solid #1a1a28", cursor: "pointer", transition: "opacity 0.2s"
            }} onMouseOver={e => e.currentTarget.style.opacity = 0.7} onMouseOut={e => e.currentTarget.style.opacity = 1}>
              <div style={{
                width: 8, height: 8, borderRadius: "50%", flexShrink: 0,
                background: sev[t.severity] || "#6b6b8e"
              }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: "#d0d0e8", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  #{t.id} {t.title}
                </div>
                <div style={{ fontSize: 12, color: "#6b6b8e", marginTop: 2 }}>{t.submitter_name} · {t.category || "Analyzing…"}</div>
              </div>
              <span style={{
                fontSize: 11, fontWeight: 700, padding: "4px 10px", borderRadius: 6, flexShrink: 0,
                background: `${statusColor[t.status] || "#6366f1"}22`,
                color: statusColor[t.status] || "#6366f1", letterSpacing: 0.5
              }}>{t.status}</span>
            </div>
          ))}
        </div>

        {/* Dept load */}
        <div style={{ background: "#13131f", border: "1px solid #1e1e30", borderRadius: 14, padding: 24 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, color: "#e8e8f0", marginBottom: 20 }}>Department Load</h2>
          {analytics?.dept_load?.length === 0 && <p style={{ color: "#4a4a6a" }}>No data yet</p>}
          {(analytics?.dept_load || []).map((d, i) => {
            const max = analytics.dept_load[0]?.count || 1;
            const pct = Math.round(d.count / max * 100);
            const colors = ["#a78bfa", "#6366f1", "#3b82f6", "#10b981", "#f59e0b", "#ef4444"];
            return (
              <div key={d.department} style={{ marginBottom: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: 13, color: "#c0c0d8", fontWeight: 500 }}>{d.department}</span>
                  <span style={{ fontSize: 13, color: colors[i % colors.length], fontWeight: 700 }}>{d.count}</span>
                </div>
                <div style={{ background: "#1a1a28", borderRadius: 4, height: 6, overflow: "hidden" }}>
                  <div style={{
                    width: `${pct}%`, height: "100%",
                    background: `linear-gradient(90deg, ${colors[i % colors.length]}, ${colors[i % colors.length]}88)`,
                    borderRadius: 4, transition: "width 0.8s ease"
                  }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
