const express = require("express");
const pool = require("../config/database");
const router = express.Router();

function validateEmployee(body) {
  const { name, email, department, jobTitle } = body;
  if (![name, email, department, jobTitle].every(value => typeof value === "string" && value.trim())) {
    return "Name, email, department and job title are required.";
  }
  if (name.length > 100 || email.length > 150 || department.length > 100 || jobTitle.length > 100) {
    return "One or more fields exceed the maximum allowed length.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Enter a valid email address.";
  return null;
}

router.get("/", async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, name, email, department, job_title, created_at FROM employees ORDER BY id DESC"
    );
    res.json(rows);
  } catch (error) { next(error); }
});

router.post("/", async (req, res, next) => {
  const validationError = validateEmployee(req.body);
  if (validationError) return res.status(400).json({ message: validationError });
  try {
    const { name, email, department, jobTitle } = req.body;
    const [result] = await pool.execute(
      "INSERT INTO employees (name, email, department, job_title) VALUES (?, ?, ?, ?)",
      [name.trim(), email.trim(), department.trim(), jobTitle.trim()]
    );
    const [rows] = await pool.execute("SELECT * FROM employees WHERE id = ?", [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") return res.status(409).json({ message: "An employee with this email already exists." });
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ message: "Invalid employee ID." });
  const validationError = validateEmployee(req.body);
  if (validationError) return res.status(400).json({ message: validationError });
  try {
    const { name, email, department, jobTitle } = req.body;
    const [result] = await pool.execute(
      "UPDATE employees SET name=?, email=?, department=?, job_title=? WHERE id=?",
      [name.trim(), email.trim(), department.trim(), jobTitle.trim(), id]
    );
    if (!result.affectedRows) return res.status(404).json({ message: "Employee not found." });
    const [rows] = await pool.execute("SELECT * FROM employees WHERE id = ?", [id]);
    res.json(rows[0]);
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") return res.status(409).json({ message: "An employee with this email already exists." });
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ message: "Invalid employee ID." });
  try {
    const [result] = await pool.execute("DELETE FROM employees WHERE id = ?", [id]);
    if (!result.affectedRows) return res.status(404).json({ message: "Employee not found." });
    res.json({ message: "Employee deleted successfully." });
  } catch (error) { next(error); }
});

module.exports = router;
