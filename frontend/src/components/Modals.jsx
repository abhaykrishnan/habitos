import { useState } from "react";
import { CATEGORIES, catColor, MOODS } from "../utils.js";

// ─── Shared form pieces ───────────────────────────────────────────────────────
function CatPicker({ value, onChange }) {
  return (
    <div className="cat-grid">
      {CATEGORIES.map((c) => (
        <button
          key={c.id}
          type="button"
          className={`cat-btn${value === c.id ? " selected" : ""}`}
          style={value === c.id ? { background: c.color } : {}}
          onClick={() => onChange(c.id)}
        >
          {c.label}
        </button>
      ))}
    </div>
  );
}

// ─── Add Habit ────────────────────────────────────────────────────────────────
export function AddHabitModal({ onSave, onClose }) {
  const [form, setForm] = useState({ name: "", category: "health", reminder: "", note: "" });
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-title">New Habit</div>

        <div className="form-group">
          <label className="form-label">Habit Name</label>
          <input className="form-input" placeholder="e.g. Morning meditation"
            value={form.name} onChange={(e) => set("name", e.target.value)} />
        </div>

        <div className="form-group">
          <label className="form-label">Category</label>
          <CatPicker value={form.category} onChange={(v) => set("category", v)} />
        </div>

        <div className="form-group">
          <label className="form-label">Reminder Time (optional)</label>
          <input className="form-input" type="time" value={form.reminder}
            onChange={(e) => set("reminder", e.target.value)} />
        </div>

        <div className="form-group">
          <label className="form-label">Why this habit?</label>
          <textarea className="form-input textarea" placeholder="Your reason..."
            value={form.note} onChange={(e) => set("note", e.target.value)} />
        </div>

        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => form.name.trim() && onSave(form)}>
            Add Habit
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Add Goal ─────────────────────────────────────────────────────────────────
export function AddGoalModal({ onSave, onClose }) {
  const [form, setForm] = useState({ title: "", category: "productivity", deadline: "", progress: 0, note: "" });
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-title">New Goal</div>

        <div className="form-group">
          <label className="form-label">Goal Title</label>
          <input className="form-input" placeholder="e.g. Run 5K without stopping"
            value={form.title} onChange={(e) => set("title", e.target.value)} />
        </div>

        <div className="form-group">
          <label className="form-label">Category</label>
          <CatPicker value={form.category} onChange={(v) => set("category", v)} />
        </div>

        <div className="form-row">
          <div className="form-group" style={{ flex: 1 }}>
            <label className="form-label">Deadline</label>
            <input className="form-input" type="date" value={form.deadline}
              onChange={(e) => set("deadline", e.target.value)} />
          </div>
          <div className="form-group" style={{ flex: 1 }}>
            <label className="form-label">
              Progress — <span className="pct-val">{form.progress}%</span>
            </label>
            <input className="range-input" type="range" min={0} max={100} value={form.progress}
              onChange={(e) => set("progress", +e.target.value)} />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Notes</label>
          <textarea className="form-input textarea" value={form.note}
            onChange={(e) => set("note", e.target.value)} />
        </div>

        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => form.title.trim() && onSave(form)}>
            Add Goal
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Update Goal ──────────────────────────────────────────────────────────────
export function UpdateGoalModal({ goal, onSave, onClose }) {
  const [progress, setProgress] = useState(goal.progress);
  const [note, setNote]         = useState(goal.note || "");

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-title">Update Goal</div>
        <div style={{ fontFamily: "var(--font-serif)", fontSize: 16, color: "var(--muted)", marginBottom: 20 }}>
          {goal.title}
        </div>

        <div className="form-group">
          <label className="form-label">Progress — <span className="pct-val">{progress}%</span></label>
          <input className="range-input" type="range" min={0} max={100} value={progress}
            onChange={(e) => setProgress(+e.target.value)} />
        </div>

        <div className="form-group">
          <label className="form-label">Notes</label>
          <textarea className="form-input textarea" value={note}
            onChange={(e) => setNote(e.target.value)} />
        </div>

        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => onSave(progress, note)}>Save</button>
        </div>
      </div>
    </div>
  );
}

// ─── Add Journal ──────────────────────────────────────────────────────────────
export function AddJournalModal({ habits, onSave, onClose }) {
  const [text, setText]   = useState("");
  const [mood, setMood]   = useState(3);
  const [tags, setTags]   = useState([]);

  const toggleTag = (id) =>
    setTags((p) => p.includes(id) ? p.filter((x) => x !== id) : [...p, id]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-title">Daily Journal</div>

        <div className="form-group">
          <label className="form-label">Mood</label>
          <div style={{ display: "flex", gap: 12 }}>
            {MOODS.map((m, i) => (
              <span key={i} onClick={() => setMood(i + 1)}
                style={{ cursor: "pointer", fontSize: mood === i + 1 ? 30 : 22,
                  opacity: mood === i + 1 ? 1 : 0.3, transition: "all 0.15s" }}>
                {m}
              </span>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Entry</label>
          <textarea className="form-input textarea" style={{ minHeight: 120 }}
            placeholder="What happened today? How did it go?"
            value={text} onChange={(e) => setText(e.target.value)} />
        </div>

        <div className="form-group">
          <label className="form-label">Tag Habits</label>
          <div className="cat-grid">
            {habits.map((h) => (
              <button key={h.id} type="button"
                className={`cat-btn${tags.includes(h.id) ? " selected" : ""}`}
                style={tags.includes(h.id) ? { background: catColor(h.category) } : {}}
                onClick={() => toggleTag(h.id)}>
                {h.name}
              </button>
            ))}
          </div>
        </div>

        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => text.trim() && onSave({ text, mood, tags })}>
            Save Entry
          </button>
        </div>
      </div>
    </div>
  );
}
