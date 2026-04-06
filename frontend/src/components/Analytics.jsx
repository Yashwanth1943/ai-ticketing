const sevColor = { Critical: "#ef4444", High: "#f97316", Medium: "#f59e0b", Low: "#10b981" };
const statusColor = { New: "#6366f1", Assigned: "#f59e0b", "In Progress": "#3b82f6", "Pending Info": "#ec4899", Resolved: "#10b981", Closed: "#6b7280" };

export default function Analytics({ analytics }) {
  if (!analytics) return <div style={{ color: "#6b6b8e", padding: 40, textAlign: "center" }}>Loading analytics…</div>;

  return (
    <div style={{ animation: "fadeIn 0.3s ease" }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: -0.5, color: "#e8e8f0" }}>Analytics</h1>
        <p style={{ color: "#6b6b8e", marginTop: 4, fontSize: 15 }}>System-wide ticket intelligence</p>
      </div>

      {/* KPI row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 24 }}>
        {[
          { label: "Total Tickets", value: analytics.total, color: "#a78bfa" },
          { label: "Open", value: analytics.open, color: "#f59e0b" },
          { label: "Auto-Res. Rate", value: `${analytics.auto_resolution_rate}%`, color: "#10b981" },
          { label: "Helpful Rate", value: `${analytics.helpful_rate}%`, color: "#3b82f6" },
        ].map(k => (
          <div key={k.label} style={{ background: "#13131f", border: "1px solid #1e1e30", borderRadius: 14, padding: "20px 24px" }}>
            <div style={{ fontSize: 11, color: "#6b6b8e", fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", marginBottom: 10 }}>{k.label}</div>
            <div style={{ fontSize: 32, fontWeight: 800, color: k.color }}>{k.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
        {/* Dept load */}
        <div style={{ background: "#13131f", border: "1px solid #1e1e30", borderRadius: 14, padding: 24 }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, color: "#e8e8f0", marginBottom: 20 }}>Department Ticket Load</h2>
          {(analytics.dept_load || []).map((d, i) => {
            const max = analytics.dept_load[0]?.count || 1;
            const pct = Math.round(d.count / max * 100);
            const colors = ["#a78bfa", "#6366f1", "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#ec4899", "#06b6d4"];
            return (
              <div key={d.department} style={{ marginBottom: 18 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <span style={{ fontSize: 14, color: "#c0c0d8", fontWeight: 600 }}>{d.department}</span>
                  <span style={{ fontSize: 14, color: colors[i % colors.length], fontWeight: 800 }}>{d.count}</span>
                </div>
                <div style={{ background: "#1a1a28", borderRadius: 6, height: 8, overflow: "hidden" }}>
                  <div style={{
                    width: `${pct}%`, height: "100%",
                    background: `linear-gradient(90deg, ${colors[i % colors.length]}, ${colors[i % colors.length]}88)`,
                    borderRadius: 6
                  }} />
                </div>
              </div>
            );
          })}
          {analytics.dept_load.length === 0 && <p style={{ color: "#4a4a6a" }}>No data yet</p>}
        </div>

        {/* Severity */}
        <div style={{ background: "#13131f", border: "1px solid #1e1e30", borderRadius: 14, padding: 24 }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, color: "#e8e8f0", marginBottom: 20 }}>Severity Distribution</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {(analytics.severity_dist || []).map(s => {
              const pct = Math.round(s.count / analytics.total * 100);
              return (
                <div key={s.severity}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <span style={{ fontSize: 14, color: sevColor[s.severity] || "#9090b0", fontWeight: 700 }}>{s.severity}</span>
                    <span style={{ fontSize: 14, color: "#c0c0d8" }}>{s.count} ({pct}%)</span>
                  </div>
                  <div style={{ background: "#1a1a28", borderRadius: 6, height: 8, overflow: "hidden" }}>
                    <div style={{
                      width: `${pct}%`, height: "100%",
                      background: sevColor[s.severity] || "#6b6b8e", borderRadius: 6
                    }} />
                  </div>
                </div>
              );
            })}
            {analytics.severity_dist.length === 0 && <p style={{ color: "#4a4a6a" }}>No data yet</p>}
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {/* Top categories */}
        <div style={{ background: "#13131f", border: "1px solid #1e1e30", borderRadius: 14, padding: 24 }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, color: "#e8e8f0", marginBottom: 20 }}>Top Categories (This Week)</h2>
          {(analytics.top_categories || []).map((c, i) => (
            <div key={c.category} style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              padding: "12px 0", borderBottom: i < analytics.top_categories.length - 1 ? "1px solid #1a1a28" : "none"
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: 8, background: `hsl(${i * 60}, 60%, 40%)`,
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800, color: "#fff"
                }}>{i + 1}</div>
                <span style={{ fontSize: 14, color: "#c0c0d8", fontWeight: 600 }}>{c.category}</span>
              </div>
              <span style={{ fontSize: 18, fontWeight: 800, color: "#e8e8f0" }}>{c.count}</span>
            </div>
          ))}
          {analytics.top_categories.length === 0 && <p style={{ color: "#4a4a6a" }}>No tickets this week yet</p>}
        </div>

        {/* Status dist */}
        <div style={{ background: "#13131f", border: "1px solid #1e1e30", borderRadius: 14, padding: 24 }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, color: "#e8e8f0", marginBottom: 20 }}>Status Breakdown</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {(analytics.status_dist || []).map(s => (
              <div key={s.status} style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: statusColor[s.status] || "#6b6b8e", flexShrink: 0 }} />
                <span style={{ fontSize: 14, color: "#c0c0d8", flex: 1 }}>{s.status}</span>
                <span style={{
                  fontSize: 13, fontWeight: 700, padding: "3px 12px", borderRadius: 6,
                  background: `${statusColor[s.status] || "#6b6b8e"}22`,
                  color: statusColor[s.status] || "#9090b0"
                }}>{s.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
