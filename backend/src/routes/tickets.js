import { Router } from "express";
import { getDb, run, queryAll, queryOne, logEvent, getEmployeesWithLoad } from "../db.js";
import { analyzeTicket, fallbackAnalysis } from "../ai.js";

const router = Router();

// POST /tickets — create + AI analyze
router.post("/", async (req, res) => {
  const { title, description, submitter_name, submitter_email } = req.body;
  if (!title || !description || !submitter_name || !submitter_email) {
    return res.status(400).json({ error: "All fields are required" });
  }

  await getDb();

  const insert = run(
    `INSERT INTO tickets (title,description,submitter_name,submitter_email,status)
     VALUES (?,?,?,?,'New')`,
    [title, description, submitter_name, submitter_email]
  );
  const ticketId = insert.lastInsertRowid;
  logEvent(ticketId, submitter_name, "created", "Ticket submitted");

  // AI analysis
  let ai;
  try {
    const employees = getEmployeesWithLoad();
    ai = await analyzeTicket(title, description, employees);
  } catch (err) {
    console.error("AI analysis failed:", err.message);
    ai = fallbackAnalysis();
  }

  let newStatus = "New";
  if (ai.resolution_path === "Auto-resolve") newStatus = "Resolved";
  else if (ai.suggested_employee_id) newStatus = "Assigned";

  run(
    `UPDATE tickets SET
       category=?, ai_summary=?, severity=?, sentiment=?,
       resolution_path=?, suggested_department=?,
       assigned_employee_id=?, confidence_score=?,
       estimated_resolution=?, auto_response=?,
       status=?, updated_at=datetime('now')
     WHERE id=?`,
    [
      ai.category, ai.ai_summary, ai.severity, ai.sentiment,
      ai.resolution_path, ai.suggested_department,
      ai.suggested_employee_id, ai.confidence_score,
      ai.estimated_resolution_time, ai.auto_response,
      newStatus, ticketId
    ]
  );

  if (newStatus === "Resolved") {
    logEvent(ticketId, "AI", "auto_resolved", (ai.auto_response || "").slice(0, 200));
  } else if (newStatus === "Assigned") {
    logEvent(ticketId, "AI", "assigned",
      `Assigned to ${ai.suggested_employee_name} (${ai.suggested_department})`);
  }

  res.json({ id: ticketId, status: newStatus, ai });
});

// GET /tickets
router.get("/", async (req, res) => {
  await getDb();
  const { status, department, severity, search } = req.query;

  let sql = `
    SELECT t.*, e.name as assignee_name, e.department as assignee_dept
    FROM tickets t
    LEFT JOIN employees e ON t.assigned_employee_id = e.id
    WHERE 1=1
  `;
  const params = [];

  if (status)     { sql += " AND t.status=?";               params.push(status); }
  if (department) { sql += " AND t.suggested_department=?";  params.push(department); }
  if (severity)   { sql += " AND t.severity=?";              params.push(severity); }
  if (search) {
    sql += " AND (t.title LIKE ? OR t.description LIKE ? OR t.submitter_name LIKE ?)";
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }
  sql += " ORDER BY t.created_at DESC";

  res.json(queryAll(sql, params));
});

// GET /tickets/:id
router.get("/:id", async (req, res) => {
  await getDb();
  const ticket = queryOne(
    `SELECT t.*, e.name as assignee_name, e.email as assignee_email,
            e.department as assignee_dept, e.role as assignee_role
     FROM tickets t
     LEFT JOIN employees e ON t.assigned_employee_id = e.id
     WHERE t.id=?`,
    [req.params.id]
  );
  if (!ticket) return res.status(404).json({ error: "Ticket not found" });
  ticket.events = queryAll(
    "SELECT * FROM ticket_events WHERE ticket_id=? ORDER BY created_at ASC",
    [req.params.id]
  );
  res.json(ticket);
});

// PATCH /tickets/:id/status
router.patch("/:id/status", async (req, res) => {
  await getDb();
  const { status, note, actor = "Agent" } = req.body;
  run("UPDATE tickets SET status=?, updated_at=datetime('now') WHERE id=?",
      [status, req.params.id]);
  logEvent(req.params.id, actor, "status_change", `Status → ${status}. ${note || ""}`);
  res.json({ ok: true });
});

// PATCH /tickets/:id/feedback
router.patch("/:id/feedback", async (req, res) => {
  await getDb();
  const { helpful } = req.body;
  run("UPDATE tickets SET auto_feedback=? WHERE id=?", [helpful ? 1 : 0, req.params.id]);
  res.json({ ok: true });
});

// POST /tickets/:id/note
router.post("/:id/note", async (req, res) => {
  await getDb();
  const { note, actor = "Agent" } = req.body;
  logEvent(req.params.id, actor, "note", note);
  res.json({ ok: true });
});

export default router;
