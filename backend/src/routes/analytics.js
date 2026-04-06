import { Router } from "express";
import { getDb, queryAll, queryOne } from "../db.js";

const router = Router();

router.get("/", async (req, res) => {
  await getDb();

  const total        = queryOne("SELECT COUNT(*) as c FROM tickets").c;
  const open         = queryOne("SELECT COUNT(*) as c FROM tickets WHERE status NOT IN ('Resolved','Closed')").c;
  const resolved     = queryOne("SELECT COUNT(*) as c FROM tickets WHERE status IN ('Resolved','Closed')").c;
  const autoResolved = queryOne("SELECT COUNT(*) as c FROM tickets WHERE resolution_path='Auto-resolve'").c;
  const escalated    = queryOne("SELECT COUNT(*) as c FROM tickets WHERE severity IN ('Critical','High') AND status='Assigned'").c;
  const helpful      = queryOne("SELECT COUNT(*) as c FROM tickets WHERE auto_feedback=1").c;
  const notHelpful   = queryOne("SELECT COUNT(*) as c FROM tickets WHERE auto_feedback=0").c;

  const deptLoad = queryAll(
    `SELECT suggested_department as department, COUNT(*) as count
     FROM tickets WHERE suggested_department IS NOT NULL
     GROUP BY suggested_department ORDER BY count DESC`
  );

  const topCategories = queryAll(
    `SELECT category, COUNT(*) as count FROM tickets
     WHERE category IS NOT NULL AND created_at >= datetime('now','-7 days')
     GROUP BY category ORDER BY count DESC LIMIT 5`
  );

  const severityDist = queryAll(
    "SELECT severity, COUNT(*) as count FROM tickets WHERE severity IS NOT NULL GROUP BY severity"
  );

  const statusDist = queryAll(
    "SELECT status, COUNT(*) as count FROM tickets GROUP BY status"
  );

  res.json({
    total, open, resolved,
    auto_resolved: autoResolved,
    escalated,
    auto_resolution_rate: total ? +((autoResolved / total) * 100).toFixed(1) : 0,
    helpful_rate: (helpful + notHelpful) ? +((helpful / (helpful + notHelpful)) * 100).toFixed(1) : 0,
    dept_load: deptLoad,
    top_categories: topCategories,
    severity_dist: severityDist,
    status_dist: statusDist,
  });
});

export default router;
