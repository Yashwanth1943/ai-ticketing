import initSqlJs from "sql.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, "../../tickets.db");

let db = null;

export async function getDb() {
  if (db) return db;
  const SQL = await initSqlJs();
  // Remove stale DB from previous runs in this session
  if (fs.existsSync(DB_PATH)) fs.unlinkSync(DB_PATH);
  db = new SQL.Database();
  initSchema();
  return db;
}

function save() {
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

function initSchema() {
  db.run(`
    CREATE TABLE IF NOT EXISTS employees (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      department TEXT NOT NULL,
      role TEXT NOT NULL,
      skill_tags TEXT NOT NULL,
      availability TEXT DEFAULT 'Available',
      active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS tickets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      submitter_name TEXT NOT NULL,
      submitter_email TEXT NOT NULL,
      status TEXT DEFAULT 'New',
      category TEXT,
      ai_summary TEXT,
      severity TEXT,
      sentiment TEXT,
      resolution_path TEXT,
      suggested_department TEXT,
      assigned_employee_id INTEGER,
      confidence_score REAL,
      estimated_resolution TEXT,
      auto_response TEXT,
      auto_feedback INTEGER,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY(assigned_employee_id) REFERENCES employees(id)
    );
    CREATE TABLE IF NOT EXISTS ticket_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ticket_id INTEGER NOT NULL,
      actor TEXT NOT NULL,
      event_type TEXT NOT NULL,
      note TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY(ticket_id) REFERENCES tickets(id)
    );
  `);
  seedEmployees();
}

function seedEmployees() {
  const employees = [
    ["Alice Chen",    "alice@company.com",  "Engineering", "Senior Backend Engineer",  "Database,Python,API,Performance",                    "Available"],
    ["Bob Kumar",     "bob@company.com",    "Engineering", "DevOps Engineer",           "Server,Infrastructure,Docker,Kubernetes,Networking",  "Available"],
    ["Carol Smith",   "carol@company.com",  "Finance",     "Payroll Specialist",        "Payroll,Billing,Reimbursement,Accounting",            "Available"],
    ["David Lee",     "david@company.com",  "HR",          "HR Manager",                "Onboarding,Leave,Policy,Benefits",                   "Available"],
    ["Eva Martinez",  "eva@company.com",    "IT",          "IT Support Lead",           "Access,Permissions,VPN,Hardware,Account",             "Busy"],
    ["Frank Wilson",  "frank@company.com",  "Product",     "Product Manager",           "Feature,Roadmap,UX,Requirements",                    "Available"],
    ["Grace Kim",     "grace@company.com",  "Engineering", "Frontend Engineer",         "Bug,React,UI,CSS,JavaScript",                        "Available"],
    ["Henry Brown",   "henry@company.com",  "Marketing",   "Marketing Lead",            "Content,Branding,Campaigns,Social",                  "On Leave"],
    ["Iris Patel",    "iris@company.com",   "Legal",       "Legal Counsel",             "Compliance,Contracts,GDPR,Privacy",                  "Available"],
    ["Jack Thompson", "jack@company.com",   "IT",          "Network Engineer",          "Networking,Firewall,VPN,Server",                     "Available"],
  ];
  const stmt = db.prepare(
    "INSERT INTO employees (name,email,department,role,skill_tags,availability) VALUES (?,?,?,?,?,?)"
  );
  for (const e of employees) stmt.run(e);
  stmt.free();
  save();
  console.log("✅ Database seeded with 10 employees");
}

// Run a write statement and return the last inserted row id
export function run(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.run(params);
  stmt.free();
  // Use sql.js getRowsModified and a separate SELECT for last id
  const res = db.exec("SELECT last_insert_rowid() as id");
  const lastId = res[0]?.values[0][0] ?? null;
  save();
  return { lastInsertRowid: lastId };
}

export function queryAll(sql, params = []) {
  const stmt = db.prepare(sql);
  if (params.length) stmt.bind(params);
  const rows = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
}

export function queryOne(sql, params = []) {
  return queryAll(sql, params)[0] || null;
}

export function logEvent(ticketId, actor, eventType, note = null) {
  run(
    "INSERT INTO ticket_events (ticket_id,actor,event_type,note) VALUES (?,?,?,?)",
    [ticketId, actor, eventType, note]
  );
}

export function getEmployeesWithLoad() {
  return queryAll(`
    SELECT e.*,
           COUNT(CASE WHEN t.status NOT IN ('Resolved','Closed') THEN 1 END) as open_tickets
    FROM employees e
    LEFT JOIN tickets t ON t.assigned_employee_id = e.id
    WHERE e.active = 1
    GROUP BY e.id
  `);
}
