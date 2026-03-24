import { useState } from "react";
import { api } from "../api.js";
import { catColor, formatDate, MOODS } from "../utils.js";
import { AddJournalModal } from "../components/Modals.jsx";
import Icon from "../components/Icon.jsx";

export default function JournalPage({ habits, journal, setJournal }) {
  const [showAdd, setShowAdd] = useState(false);

  async function addEntry(form) {
    const entry = await api.journal.create(form);
    setJournal((prev) => [entry, ...prev]);
    setShowAdd(false);
  }

  async function deleteEntry(id) {
    await api.journal.delete(id);
    setJournal((prev) => prev.filter((e) => e.id !== id));
  }

  const sorted = [...journal].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div>
      <div className="section-header">
        <div>
          <div className="page-title">Journal</div>
          <div className="page-sub">Reflect · Process · Grow</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
          <Icon name="plus" size={12} /> New Entry
        </button>
      </div>

      {sorted.length === 0 && <div className="empty">No journal entries yet. Start reflecting!</div>}

      {sorted.map((e) => (
        <div key={e.id} className="card" style={{ marginBottom: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <div className="journal-date">{formatDate(e.date)} · {MOODS[e.mood - 1]}</div>
            <button className="btn btn-danger" style={{ padding: "2px 6px" }}
              onClick={() => deleteEntry(e.id)}>
              <Icon name="trash" size={11} />
            </button>
          </div>
          <div style={{ fontSize: 13, lineHeight: 1.7 }}>{e.text}</div>
          {e.tags?.length > 0 && (
            <div className="journal-tags">
              {e.tags.map((tid) => {
                const h = habits.find((h) => h.id === tid);
                return h
                  ? <span key={tid} className="tag" style={{ color: catColor(h.category) }}>{h.name}</span>
                  : null;
              })}
            </div>
          )}
        </div>
      ))}

      {showAdd && (
        <AddJournalModal habits={habits} onSave={addEntry} onClose={() => setShowAdd(false)} />
      )}
    </div>
  );
}
