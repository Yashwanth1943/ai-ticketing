import { useState, useEffect, useCallback } from "react";
import Dashboard from "./components/Dashboard";
import TicketList from "./components/TicketList";
import TicketDetail from "./components/TicketDetail";
import NewTicket from "./components/NewTicket";
import Employees from "./components/Employees";
import Analytics from "./components/Analytics";

const API = "https://ai-ticketing.onrender.com";

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchAll = useCallback(async () => {
    try {
      const [t, e, a] = await Promise.all([
        fetch(`${API}/tickets`).then(r => r.json()),
        fetch(`${API}/employees`).then(r => r.json()),
        fetch(`${API}/analytics`).then(r => r.json()),
      ]);
      setTickets(t);
      setEmployees(e);
      setAnalytics(a);
    } catch (err) {
      showToast("Cannot reach backend. Is the server running?", "error");
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const openTicket = (id) => { setSelectedTicketId(id); setPage("ticket-detail"); };

  const navItems = [
    { id: "dashboard", icon: "⬡", label: "Dashboard" },
    { id: "tickets", icon: "◈", label: "Tickets" },
    { id: "new-ticket", icon: "⊕", label: "New Ticket" },
    { id: "employees", icon: "◉", label: "Directory" },
    { id: "analytics", icon: "◫", label: "Analytics" },
  ];

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0a0a0f", color: "#e8e8f0", fontFamily: "'DM Sans', sans-serif" }}>
      {/* Sidebar */}
      <nav style={{
        width: 220, background: "linear-gradient(180deg, #0f0f1a 0%, #0a0a12 100%)",
        borderRight: "1px solid #1e1e30", display: "flex", flexDirection: "column",
        padding: "28px 0", position: "fixed", top: 0, left: 0, height: "100vh", zIndex: 100
      }}>
        <div style={{ padding: "0 24px 32px" }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 3, color: "#4a4a7a", textTransform: "uppercase", marginBottom: 6 }}>
            AI PLATFORM
          </div>
          <div style={{ fontSize: 20, fontWeight: 800, color: "#a78bfa", letterSpacing: -0.5 }}>
            TicketMind
          </div>
        </div>

        {navItems.map(item => (
          <button key={item.id} onClick={() => setPage(item.id)} style={{
            display: "flex", alignItems: "center", gap: 12, padding: "12px 24px",
            background: page === item.id ? "linear-gradient(90deg, rgba(167,139,250,0.15) 0%, transparent 100%)" : "transparent",
            border: "none", borderLeft: page === item.id ? "2px solid #a78bfa" : "2px solid transparent",
            color: page === item.id ? "#a78bfa" : "#6b6b8e", cursor: "pointer",
            fontSize: 14, fontWeight: page === item.id ? 600 : 400, transition: "all 0.2s", width: "100%", textAlign: "left",
          }}>
            <span style={{ fontSize: 16 }}>{item.icon}</span> {item.label}
          </button>
        ))}

        <div style={{ marginTop: "auto", padding: "0 24px" }}>
          {analytics && (
            <div style={{ background: "rgba(167,139,250,0.08)", border: "1px solid rgba(167,139,250,0.2)", borderRadius: 10, padding: 14 }}>
              <div style={{ fontSize: 11, color: "#6b6b8e", marginBottom: 8, fontWeight: 600, letterSpacing: 1 }}>LIVE STATS</div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontSize: 12, color: "#9090b0" }}>Open</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: "#f59e0b" }}>{analytics.open}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontSize: 12, color: "#9090b0" }}>Auto-res.</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: "#10b981" }}>{analytics.auto_resolution_rate}%</span>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Main */}
      <main style={{ marginLeft: 220, flex: 1, padding: "32px 36px", minHeight: "100vh" }}>
        {page === "dashboard" && <Dashboard tickets={tickets} analytics={analytics} onOpenTicket={openTicket} onNavigate={setPage} />}
        {page === "tickets" && <TicketList tickets={tickets} onOpenTicket={openTicket} onRefresh={fetchAll} />}
        {page === "ticket-detail" && <TicketDetail ticketId={selectedTicketId} API={API} onBack={() => setPage("tickets")} onRefresh={fetchAll} showToast={showToast} employees={employees} />}
        {page === "new-ticket" && <NewTicket API={API} onSuccess={(id) => { fetchAll(); openTicket(id); }} showToast={showToast} />}
        {page === "employees" && <Employees employees={employees} API={API} onRefresh={fetchAll} showToast={showToast} />}
        {page === "analytics" && <Analytics analytics={analytics} />}
      </main>

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", bottom: 28, right: 28, zIndex: 999,
          background: toast.type === "error" ? "#2d1515" : "#0d2d1e",
          border: `1px solid ${toast.type === "error" ? "#ef4444" : "#10b981"}`,
          color: toast.type === "error" ? "#fca5a5" : "#6ee7b7",
          padding: "14px 20px", borderRadius: 10, fontSize: 14, fontWeight: 500,
          boxShadow: "0 8px 32px rgba(0,0,0,0.5)", maxWidth: 380,
          animation: "slideIn 0.3s ease"
        }}>
          {toast.msg}
        </div>
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0a0a0f; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #2a2a3e; border-radius: 3px; }
        @keyframes slideIn { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
      `}</style>
    </div>
  );
}
