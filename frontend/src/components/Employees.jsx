import { useState } from "react";

const availColor = { Available: "#10b981", Busy: "#f59e0b", "On Leave": "#ef4444" };
const DEPTS = ["Engineering", "Finance", "HR", "IT", "Product", "Marketing", "Legal", "DevOps"];

const emptyForm = { name: "", email: "", department: "Engineering", role: "", skill_tags: "", availability: "Available" };

export default function Employees({ employees, API, onRefresh, showToast }) {
  const [showForm, setShowForm] = useState(false);
  const [editEmp, setEditEmp] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const openAdd = () => { setForm(emptyForm); setEditEmp(null); setShowForm(true); };
  const openEdit = (e) => {
    setForm({ name: e.name, email: e.email, department: e.department, role: e.role, skill_tags: e.skill_tags, availability: e.availability });
    setEditEmp(e);
    setShowForm(true);
  };

  const save = async () => {
    if (!form.name || !form.email || !form.role || !form.skill_tags) { showToast("Fill all fields", "error"); return; }
    const url = editEmp ? `${API}/employees/${editEmp.id}` : `${API}/employees`;
    const method = editEmp ? "PATCH" : "POST";
    await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    showToast(editEmp ? "Employee updated" : "Employee added");
    setShowForm(false);
    onRefresh();
  };

  const deactivate = async (id, name) => {
    if (!window.confirm(`Deactivate ${name}?`)) return;
    await fetch(`${API}/employees/${id}/deactivate`, { method: "PATCH" });
    showToast("Employee deactivated");
    onRefresh();
  };

  const fld = (key, label, options) => (
    <div style={{ marginBottom: 14 }}>
      <label style={{ fontSize: 11, fontWeight: 700, color: "#6b6b8e", letterSpacing: 1, textTransform: "uppercase", display: "block", marginBottom: 6 }}>{label}</label>
      {options ? (
        <select value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} style={inp}>
          {options.map(o => <option key={o}>{o}</option>)}
        </select>
      ) : (
        <input value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} style={inp} />
      )}
    </div>
  );

  return (
    <div style={{ animation: "fadeIn 0.3s ease" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: -0.5, color: "#e8e8f0" }}>Employee Directory</h1>
          <p style={{ color: "#6b6b8e", marginTop: 4, fontSize: 15 }}>{employees.length} team members</p>
        </div>
        <button onClick={openAdd} style={{
          background: "linear-gradient(135deg, #7c3aed, #6366f1)", border: "none",
          color: "#fff", padding: "11px 22px", borderRadius: 10, cursor: "pointer", fontSize: 14, fontWeight: 700
        }}>+ Add Employee</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: 16 }}>
        {employees.map(e => (
          <div key={e.id} style={{
            background: "#13131f", border: "1px solid #1e1e30", borderRadius: 14, padding: 20,
            opacity: e.active ? 1 : 0.5, transition: "transform 0.2s"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
              <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <div style={{
                  width: 44, height: 44, borderRadius: "50%",
                  background: `hsl(${e.id * 47 % 360}, 60%, 45%)`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 18, fontWeight: 800, color: "#fff", flexShrink: 0
                }}>{e.name[0]}</div>
                <div>
                  <div style={{ fontWeight: 700, color: "#e0e0f0", fontSize: 15 }}>{e.name}</div>
                  <div style={{ fontSize: 12, color: "#6b6b8e" }}>{e.role}</div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => openEdit(e)} style={{ background: "transparent", border: "1px solid #2a2a3e", borderRadius: 7, color: "#9090b0", padding: "5px 10px", cursor: "pointer", fontSize: 12 }}>Edit</button>
                {e.active === 1 && <button onClick={() => deactivate(e.id, e.name)} style={{ background: "transparent", border: "1px solid #3d1515", borderRadius: 7, color: "#ef4444", padding: "5px 10px", cursor: "pointer", fontSize: 12 }}>✕</button>}
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
              <span style={{ fontSize: 12, color: "#a78bfa", fontWeight: 600 }}>{e.department}</span>
              <span style={{
                fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 6,
                background: `${availColor[e.availability] || "#6b6b8e"}22`,
                color: availColor[e.availability] || "#9090b0"
              }}>{e.availability}</span>
            </div>

            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 10, color: "#4a4a6a", fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", marginBottom: 6 }}>SKILLS</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {e.skill_tags.split(",").map(s => (
                  <span key={s} style={{ fontSize: 11, background: "#1e1e30", color: "#9090b0", padding: "3px 9px", borderRadius: 5 }}>{s.trim()}</span>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 12, borderTop: "1px solid #1a1a28" }}>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 18, fontWeight: 800, color: e.open_tickets > 5 ? "#ef4444" : "#e0e0f0" }}>{e.open_tickets}</div>
                <div style={{ fontSize: 11, color: "#4a4a6a" }}>Open Tickets</div>
              </div>
              <div style={{ fontSize: 12, color: "#6b6b8e", alignSelf: "center" }}>{e.email}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showForm && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", zIndex: 200,
          display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(4px)"
        }}>
          <div style={{
            background: "#13131f", border: "1px solid #2a2a3e", borderRadius: 16, padding: 32,
            width: "100%", maxWidth: 480, animation: "fadeIn 0.25s ease"
          }}>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: "#e8e8f0", marginBottom: 24 }}>
              {editEmp ? "Edit Employee" : "Add Employee"}
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
              <div>{fld("name", "Full Name")}</div>
              <div>{fld("email", "Email")}</div>
              <div>{fld("department", "Department", DEPTS)}</div>
              <div>{fld("availability", "Availability", ["Available", "Busy", "On Leave"])}</div>
            </div>
            {fld("role", "Role / Designation")}
            {fld("skill_tags", "Skill Tags (comma-separated)")}
            <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
              <button onClick={() => setShowForm(false)} style={{ flex: 1, padding: 12, borderRadius: 10, border: "1px solid #2a2a3e", background: "transparent", color: "#9090b0", cursor: "pointer", fontWeight: 600 }}>
                Cancel
              </button>
              <button onClick={save} style={{ flex: 1, padding: 12, borderRadius: 10, border: "none", background: "linear-gradient(135deg,#7c3aed,#6366f1)", color: "#fff", cursor: "pointer", fontWeight: 700, fontSize: 15 }}>
                {editEmp ? "Save Changes" : "Add Employee"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const inp = {
  width: "100%", background: "#0f0f1a", border: "1px solid #2a2a3e",
  borderRadius: 8, color: "#e8e8f0", padding: "10px 14px", fontSize: 14,
  outline: "none", fontFamily: "inherit"
};
