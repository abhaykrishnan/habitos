import { useState } from "react";
import { api }        from "../api.js";
import { CATEGORIES, catColor, formatDate, last30Days, today } from "../utils.js";
import { AddHabitModal } from "../components/Modals.jsx";
import Icon from "../components/Icon.jsx";

function computeStreak(completions, habitId) {
  let s = 0;
  const d = new Date();
  while (true) {
    const key = d.toISOString().slice(0, 10);
    if (completions[key]?.[habitId]) { s++; d.setDate(d.getDate() - 1); }
    else break;
  }
  return s;
}

export default function HabitsPage({ habits, setHabits, completions, setCompletions }) {
  const [showAdd, setShowAdd] = useState(false);
  const todayKey  = today();
  const todayDone = completions[todayKey] || {};
  const days30    = last30Days();

  async function toggle(habitId) {
    const res = await api.completions.toggle(habitId, todayKey);
    setCompletions((prev) => ({
      ...prev,
      [todayKey]: { ...(prev[todayKey] || {}), [habitId]: res.done },
    }));
  }

  async function addHabit(form) {
    const habit = await api.habits.create(form);
    setHabits((prev) => [...prev, habit]);
    setShowAdd(false);
  }

  async function deleteHabit(id) {
    await api.habits.delete(id);
    setHabits((prev) => prev.filter((h) => h.id !== id));
  }

  return (
    <div>
      <div className="section-header">
        <div>
          <div className="page-title">Habits</div>
          <div className="page-sub">Track · Repeat · Become</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
          <Icon name="plus" size={12} /> New Habit
        </button>
      </div>

      {habits.length === 0 && <div className="empty">No habits yet. Create your first one!</div>}

      {habits.map((h) => {
        const streak = computeStreak(completions, h.id);
        const done   = !!todayDone[h.id];
        return (
          <div key={h.id} className="card" style={{ marginBottom: 12 }}>
            <div className="habit-row" style={{ paddingTop: 0 }}>
              <button className={`habit-check${done ? " done" : ""}`} onClick={() => toggle(h.id)}>
                {done && <Icon name="check" size={13} />}
              </button>
              <div className="habit-dot" style={{ background: catColor(h.category) }} />
              <div style={{ flex: 1 }}>
                <div className={`habit-name${done ? " done" : ""}`}>{h.name}</div>
                <div className="habit-meta">{CATEGORIES.find((c) => c.id === h.category)?.label}</div>
              </div>
              <div className="habit-streak"><Icon name="fire" size={12} /> {streak}d</div>
              {h.reminder && (
                <span className="reminder-badge">
                  <Icon name="bell" size={9} /> {h.reminder}
                </span>
              )}
              <button className="btn btn-danger" style={{ padding: "4px 6px" }}
                onClick={() => deleteHabit(h.id)}>
                <Icon name="trash" size={12} />
              </button>
            </div>

            <div style={{ marginTop: 10 }}>
              <div className="card-title" style={{ marginBottom: 8 }}>Last 30 days</div>
              <div className="heatmap">
                {days30.map((d) => (
                  <div key={d}
                    className={`heatmap-cell${completions[d]?.[h.id] ? " done" : ""}`}
                    title={formatDate(d)} />
                ))}
              </div>
            </div>

            {h.note && (
              <div style={{ marginTop: 10, fontSize: 11, color: "var(--muted)", fontStyle: "italic" }}>
                "{h.note}"
              </div>
            )}
          </div>
        );
      })}

      {showAdd && <AddHabitModal onSave={addHabit} onClose={() => setShowAdd(false)} />}
    </div>
  );
}
