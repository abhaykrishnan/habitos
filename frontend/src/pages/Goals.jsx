import { useState } from "react";
import { api } from "../api.js";
import { CATEGORIES, catColor, today } from "../utils.js";
import { AddGoalModal, UpdateGoalModal } from "../components/Modals.jsx";
import Icon from "../components/Icon.jsx";

export default function GoalsPage({ goals, setGoals }) {
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState(null);

  async function addGoal(form) {
    const goal = await api.goals.create(form);
    setGoals((prev) => [...prev, goal]);
    setShowAdd(false);
  }

  async function updateGoal(id, progress, note) {
    const g = goals.find((g) => g.id === id);
    const updated = await api.goals.update(id, { ...g, progress, note });
    setGoals((prev) => prev.map((g) => g.id === id ? updated : g));
    setEditing(null);
  }

  async function deleteGoal(id) {
    await api.goals.delete(id);
    setGoals((prev) => prev.filter((g) => g.id !== id));
  }

  const active   = goals.filter((g) => g.progress < 100);
  const completed = goals.filter((g) => g.progress === 100);

  function GoalCard({ g }) {
    const color    = catColor(g.category);
    const daysLeft = g.deadline
      ? Math.ceil((new Date(g.deadline) - new Date()) / 86400000)
      : null;

    return (
      <div className="goal-item">
        <div className="goal-header">
          <div>
            <div className="goal-title">{g.title}</div>
            <div className="habit-meta" style={{ marginTop: 2 }}>
              {CATEGORIES.find((c) => c.id === g.category)?.label}
            </div>
          </div>
          <div className="flex">
            {g.deadline && (
              <span className="reminder-badge"
                style={{ color: daysLeft < 7 ? "var(--danger)" : "var(--accent2)" }}>
                <Icon name="calendar" size={9} />
                {daysLeft > 0 ? `${daysLeft}d left` : daysLeft === 0 ? "today" : "overdue"}
              </span>
            )}
            <button className="btn btn-ghost" style={{ padding: "4px 8px" }}
              onClick={() => setEditing(g)}>
              <Icon name="edit" size={12} />
            </button>
            <button className="btn btn-danger" style={{ padding: "4px 6px" }}
              onClick={() => deleteGoal(g.id)}>
              <Icon name="trash" size={12} />
            </button>
          </div>
        </div>

        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${g.progress}%`, background: color }} />
        </div>
        <div className="goal-foot">
          <span className="goal-pct">{g.progress}%</span>
          {g.note && <span style={{ fontSize: 10, color: "var(--muted)" }}>{g.note.slice(0, 60)}</span>}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="section-header">
        <div>
          <div className="page-title">Goals</div>
          <div className="page-sub">Define · Measure · Achieve</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
          <Icon name="plus" size={12} /> New Goal
        </button>
      </div>

      {goals.length === 0 && <div className="empty">No goals yet. What do you want to achieve?</div>}

      {active.length > 0 && (
        <div className="card">
          <div className="card-title">Active Goals</div>
          {active.map((g) => <GoalCard key={g.id} g={g} />)}
        </div>
      )}

      {completed.length > 0 && (
        <div className="card mt">
          <div className="card-title">✓ Completed</div>
          {completed.map((g) => <GoalCard key={g.id} g={g} />)}
        </div>
      )}

      {showAdd && <AddGoalModal onSave={addGoal} onClose={() => setShowAdd(false)} />}
      {editing  && <UpdateGoalModal goal={editing}
        onSave={(p, n) => updateGoal(editing.id, p, n)}
        onClose={() => setEditing(null)} />}
    </div>
  );
}
