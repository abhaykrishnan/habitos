const express = require("express");
const cors = require("cors");
const { getDb } = require("./db");
const { randomUUID } = require("crypto");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

// ─── Helper ───────────────────────────────────────────────────────────────────
function today() {
  return new Date().toISOString().slice(0, 10);
}

// ══════════════════════════════════════════════════════════════════════════════
// HABITS
// ══════════════════════════════════════════════════════════════════════════════

// GET all habits
app.get("/api/habits", (req, res) => {
  const db = getDb();
  const habits = db.prepare("SELECT * FROM habits ORDER BY created_at ASC").all();
  res.json(habits);
});

// POST create habit
app.post("/api/habits", (req, res) => {
  const db = getDb();
  const { name, category = "other", reminder = null, note = null } = req.body;
  if (!name?.trim()) return res.status(400).json({ error: "Name required" });

  const id = randomUUID();
  db.prepare(
    "INSERT INTO habits (id, name, category, reminder, note, created_at) VALUES (?, ?, ?, ?, ?, ?)"
  ).run(id, name.trim(), category, reminder || null, note || null, today());

  const habit = db.prepare("SELECT * FROM habits WHERE id = ?").get(id);
  res.status(201).json(habit);
});

// PUT update habit
app.put("/api/habits/:id", (req, res) => {
  const db = getDb();
  const { name, category, reminder, note } = req.body;
  db.prepare(
    "UPDATE habits SET name=?, category=?, reminder=?, note=? WHERE id=?"
  ).run(name, category, reminder || null, note || null, req.params.id);

  const habit = db.prepare("SELECT * FROM habits WHERE id = ?").get(req.params.id);
  if (!habit) return res.status(404).json({ error: "Not found" });
  res.json(habit);
});

// DELETE habit
app.delete("/api/habits/:id", (req, res) => {
  const db = getDb();
  db.prepare("DELETE FROM habits WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

// ══════════════════════════════════════════════════════════════════════════════
// COMPLETIONS
// ══════════════════════════════════════════════════════════════════════════════

// GET completions — optional ?from=YYYY-MM-DD&to=YYYY-MM-DD
app.get("/api/completions", (req, res) => {
  const db = getDb();
  const { from, to } = req.query;

  let rows;
  if (from && to) {
    rows = db.prepare(
      "SELECT habit_id, date FROM completions WHERE date >= ? AND date <= ? ORDER BY date ASC"
    ).all(from, to);
  } else {
    rows = db.prepare("SELECT habit_id, date FROM completions ORDER BY date ASC").all();
  }

  // Shape: { "YYYY-MM-DD": { habitId: true } }
  const result = {};
  for (const row of rows) {
    if (!result[row.date]) result[row.date] = {};
    result[row.date][row.habit_id] = true;
  }
  res.json(result);
});

// POST toggle completion
app.post("/api/completions/toggle", (req, res) => {
  const db = getDb();
  const { habit_id, date } = req.body;
  if (!habit_id || !date) return res.status(400).json({ error: "habit_id and date required" });

  const existing = db.prepare(
    "SELECT id FROM completions WHERE habit_id = ? AND date = ?"
  ).get(habit_id, date);

  if (existing) {
    db.prepare("DELETE FROM completions WHERE habit_id = ? AND date = ?").run(habit_id, date);
    res.json({ done: false });
  } else {
    db.prepare("INSERT INTO completions (habit_id, date) VALUES (?, ?)").run(habit_id, date);
    res.json({ done: true });
  }
});

// ══════════════════════════════════════════════════════════════════════════════
// GOALS
// ══════════════════════════════════════════════════════════════════════════════

app.get("/api/goals", (req, res) => {
  const db = getDb();
  const goals = db.prepare("SELECT * FROM goals ORDER BY created_at ASC").all();
  res.json(goals);
});

app.post("/api/goals", (req, res) => {
  const db = getDb();
  const { title, category = "other", deadline = null, progress = 0, note = null } = req.body;
  if (!title?.trim()) return res.status(400).json({ error: "Title required" });

  const id = randomUUID();
  db.prepare(
    "INSERT INTO goals (id, title, category, deadline, progress, note, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).run(id, title.trim(), category, deadline || null, progress, note || null, today());

  res.status(201).json(db.prepare("SELECT * FROM goals WHERE id = ?").get(id));
});

app.put("/api/goals/:id", (req, res) => {
  const db = getDb();
  const { title, category, deadline, progress, note } = req.body;
  db.prepare(
    "UPDATE goals SET title=?, category=?, deadline=?, progress=?, note=? WHERE id=?"
  ).run(title, category, deadline || null, progress, note || null, req.params.id);

  const goal = db.prepare("SELECT * FROM goals WHERE id = ?").get(req.params.id);
  if (!goal) return res.status(404).json({ error: "Not found" });
  res.json(goal);
});

app.delete("/api/goals/:id", (req, res) => {
  const db = getDb();
  db.prepare("DELETE FROM goals WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

// ══════════════════════════════════════════════════════════════════════════════
// JOURNAL
// ══════════════════════════════════════════════════════════════════════════════

app.get("/api/journal", (req, res) => {
  const db = getDb();
  const entries = db.prepare("SELECT * FROM journal ORDER BY date DESC").all();

  // Attach tags
  const result = entries.map((e) => {
    const tags = db.prepare(
      "SELECT habit_id FROM journal_habit_tags WHERE journal_id = ?"
    ).all(e.id).map((r) => r.habit_id);
    return { ...e, tags };
  });

  res.json(result);
});

app.post("/api/journal", (req, res) => {
  const db = getDb();
  const { text, mood = 3, tags = [], date } = req.body;
  if (!text?.trim()) return res.status(400).json({ error: "Text required" });

  const id = randomUUID();
  const entryDate = date || today();

  db.prepare(
    "INSERT INTO journal (id, date, text, mood, created_at) VALUES (?, ?, ?, ?, ?)"
  ).run(id, entryDate, text.trim(), mood, today());

  // Insert tags
  const insertTag = db.prepare(
    "INSERT OR IGNORE INTO journal_habit_tags (journal_id, habit_id) VALUES (?, ?)"
  );
  for (const habitId of tags) {
    insertTag.run(id, habitId);
  }

  const entry = db.prepare("SELECT * FROM journal WHERE id = ?").get(id);
  res.status(201).json({ ...entry, tags });
});

app.delete("/api/journal/:id", (req, res) => {
  const db = getDb();
  db.prepare("DELETE FROM journal WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

// ══════════════════════════════════════════════════════════════════════════════
// ANALYTICS
// ══════════════════════════════════════════════════════════════════════════════

// GET streak for a habit
app.get("/api/habits/:id/streak", (req, res) => {
  const db = getDb();
  const habitId = req.params.id;

  let streak = 0;
  const d = new Date();
  while (true) {
    const dateStr = d.toISOString().slice(0, 10);
    const row = db.prepare(
      "SELECT id FROM completions WHERE habit_id = ? AND date = ?"
    ).get(habitId, dateStr);
    if (row) {
      streak++;
      d.setDate(d.getDate() - 1);
    } else break;
  }
  res.json({ streak });
});

// Health check
app.get("/api/health", (req, res) => res.json({ ok: true, db: "sqlite" }));

app.listen(PORT, () => {
  console.log(`\n🟢 HabitOS API running at http://localhost:${PORT}`);
  console.log(`📦 Database: habitos.db\n`);
});
