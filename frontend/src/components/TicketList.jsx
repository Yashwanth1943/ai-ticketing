import { useState } from "react";

const sevColor = { Critical: "#ef4444", High: "#f97316", Medium: "#f59e0b", Low: "#10b981" };
const statusColor = { New: "#6366f1", Assigned: "#f59e0b", "In Progress": "#3b82f6", "Pending Info": "#ec4899", Resolved: "#10b981", Closed: "#6b7280" };

export default function TicketList({ tickets, onOpenTicket, onRefresh }) {
  const [status, setStatus] = useState("");
  const [severity, setSeverity] = useState("");
  const [search, setSearch] = useState("");

  const filtered = tickets.filter(t => {
    if (status && t.status !== status) return false;
    if (severity && t.severity !== severity) return false;
    if (search && !`${t.title} ${t.description} ${t.submitter_name}`.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const filterBtn = (val, current, set, label) => (
    <button onClick={() => set(current === val ? "" : val)} style={{
      padding: "7px 14px", borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: "pointer",
      border: `1px solid ${current === val ? "#a78bfa" : "#2a2a3e"}`,
      background: current === val ? "rgba(167,139,250,0.15)" : "transparent",
      color: current === val ? "#a78bfa" : "#6b6b8e", transition: "all 0.15s"
    }}>{label}</button>
  );

  return (
    <div style={{ animation: "fadeIn 0.3s ease" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: -0.5, color: "#e8e8f0" }}>All Tickets</h1>
          <p style={{ color: "#6b6b8e", fontSize: 15, marginTop: 4 }}>{filtered.length} of {tickets.length} tickets</p>
        </div>
        <button onClick={onRefresh} style={{
          background: "rgba(167,139,250,0.1)", border: "1px solid rgba(167,139,250,0.3)",
          color: "#a78bfa", padding: "10px 18px", borderRadius: 10, cursor: "pointer", fontSize: 14, fontWeight: 600
        }}>⟳ Refresh</button>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tickets…"
          style={{
            flex: 1, minWidth: 200, background: "#13131f", border: "1px solid #2a2a3e", borderRadius: 10,
            color: "#e8e8f0", padding: "9px 16px", fontSize: 14, outline: "none"
          }} />
        {["New","Assigned","In Progress","Resolved","Closed"].map(s => filterBtn(s, status, setStatus, s))}
        {["Critical","High","Medium","Low"].map(s => filterBtn(s, severity, setSeverity, s))}
      </div>

      {/* Table */}
      <div style={{ background: "#13131f", border: "1px solid #1e1e30", borderRadius: 14, overflow: "hidden" }}>
        <div style={{
          display: "grid", gridTemplateColumns: "60px 1fr 120px 100px 110px 130px 140px",
          padding: "12px 20px", borderBottom: "1px solid #1e1e30",
          fontSize: 11, fontWeight: 700, color: "#4a4a6a", letterSpacing: 1, textTransform: "uppercase"
        }}>
          <div>#</div><div>Title</div><div>Category</div><div>Severity</div><div>Status</div><div>Assignee</div><div>Created</div>
        </div>

        {filtered.length === 0 && (
          <div style={{ padding: 48, textAlign: "center", color: "#4a4a6a" }}>No tickets match your filters</div>
        )}

        {filtered.map((t, i) => (
          <div key={t.id} onClick={() => onOpenTicket(t.id)} style={{
            display: "grid", gridTemplateColumns: "60px 1fr 120px 100px 110px 130px 140px",
            padding: "14px 20px", borderBottom: "1px solid #13131f",
            background: i % 2 === 0 ? "#13131f" : "#111119",
            cursor: "pointer", transition: "background 0.15s", alignItems: "center"
          }}
            onMouseOver={e => e.currentTarget.style.background = "#1a1a28"}
            onMouseOut={e => e.currentTarget.style.background = i % 2 === 0 ? "#13131f" : "#111119"}
          >
            <div style={{ fontSize: 13, color: "#4a4a7a", fontWeight: 700 }}>{t.id}</div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#d0d0e8", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 300 }}>
                {t.title}
              </div>
              <div style={{ fontSize: 12, color: "#6b6b8e", marginTop: 2 }}>{t.submitter_name}</div>
            </div>
            <div style={{ fontSize: 12, color: "#9090b0" }}>{t.category || "—"}</div>
            <div>
              <span style={{
                fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 6,
                background: `${sevColor[t.severity] || "#6b6b8e"}22`,
                color: sevColor[t.severity] || "#9090b0"
              }}>{t.severity || "—"}</span>
            </div>
            <div>
              <span style={{
                fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 6,
                background: `${statusColor[t.status] || "#6366f1"}22`,
                color: statusColor[t.status] || "#6366f1"
              }}>{t.status}</span>
            </div>
            <div style={{ fontSize: 13, color: "#9090b0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {t.assignee_name || "—"}
            </div>
            <div style={{ fontSize: 12, color: "#4a4a6a" }}>
              {new Date(t.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
