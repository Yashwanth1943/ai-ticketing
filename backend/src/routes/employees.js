import { Router } from "express";
import { getDb, run, queryAll, getEmployeesWithLoad } from "../db.js";

const router = Router();

router.get("/", async (req, res) => {
  await getDb();
  res.json(getEmployeesWithLoad());
});

router.post("/", async (req, res) => {
  await getDb();
  const { name, email, department, role, skill_tags, availability = "Available" } = req.body;
  if (!name || !email || !department || !role || !skill_tags)
    return res.status(400).json({ error: "All fields required" });
  const result = run(
    "INSERT INTO employees (name,email,department,role,skill_tags,availability) VALUES (?,?,?,?,?,?)",
    [name, email, department, role, skill_tags, availability]
  );
  res.json({ id: result.lastInsertRowid });
});

router.patch("/:id", async (req, res) => {
  await getDb();
  const { name, email, department, role, skill_tags, availability } = req.body;
  run(
    "UPDATE employees SET name=?,email=?,department=?,role=?,skill_tags=?,availability=? WHERE id=?",
    [name, email, department, role, skill_tags, availability, req.params.id]
  );
  res.json({ ok: true });
});

router.patch("/:id/deactivate", async (req, res) => {
  await getDb();
  run("UPDATE employees SET active=0 WHERE id=?", [req.params.id]);
  res.json({ ok: true });
});

export default router;
