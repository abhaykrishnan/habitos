import { useState, useEffect } from "react";
import "./index.css";
import { api }        from "./api.js";
import { today, formatDate } from "./utils.js";
import Icon           from "./components/Icon.jsx";
import Dashboard      from "./pages/Dashboard.jsx";
import HabitsPage     from "./pages/Habits.jsx";
import MonthlyView    from "./pages/MonthlyView.jsx";
import GoalsPage      from "./pages/Goals.jsx";
import Analytics      from "./pages/Analytics.jsx";
import JournalPage    from "./pages/Journal.jsx";

const NAV = [
  { id: "dashboard", label: "Dashboard",     icon: "home"     },
  { id: "habits",    label: "Habits",        icon: "zap"      },
  { id: "monthly",   label: "Monthly View",  icon: "grid"     },
  { id: "goals",     label: "Goals",         icon: "target"   },
  { id: "analytics", label: "Analytics",     icon: "chart"    },
  { id: "journal",   label: "Journal",       icon: "book"     },
];

export default function App() {
  const [page,        setPage]        = useState("dashboard");
  const [habits,      setHabits]      = useState([]);
  const [completions, setCompletions] = useState({});
  const [goals,       setGoals]       = useState([]);
  const [journal,     setJournal]     = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const [h, c, g, j] = await Promise.all([
          api.habits.list(),
          api.completions.list(),
          api.goals.list(),
          api.journal.list(),
        ]);
        setHabits(h);
        setCompletions(c);
        setGoals(g);
        setJournal(j);
      } catch (e) {
        setError("Cannot connect to backend. Make sure the server is running on port 3001.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return (
    <div className="loading">Loading HabitOS…</div>
  );

  if (error) return (
    <div className="loading" style={{ flexDirection: "column", gap: 12, textAlign: "center", padding: 32 }}>
      <div style={{ fontSize: 32 }}>⚠️</div>
      <div style={{ color: "var(--danger)", fontSize: 13 }}>{error}</div>
      <div style={{ fontSize: 11, color: "var(--muted)", maxWidth: 400 }}>
        Run <code style={{ background: "var(--surface2)", padding: "2px 6px", borderRadius: 4 }}>
          cd backend && npm start
        </code> then refresh.
      </div>
    </div>
  );

  return (
    <div className="app">
      {/* ── Sidebar ── */}
      <aside className="sidebar">
        <div className="sidebar-logo">habit<span>os</span></div>
        <div className="sidebar-date">{formatDate(today())}</div>
        <nav className="nav">
          {NAV.map((n) => (
            <div key={n.id}
              className={`nav-item${page === n.id ? " active" : ""}`}
              onClick={() => setPage(n.id)}>
              <Icon name={n.icon} size={14} />
              {n.label}
            </div>
          ))}
        </nav>
        <div style={{ padding: "16px 20px", borderTop: "1px solid var(--border)" }}>
          <div style={{ fontSize: 9, color: "var(--muted)", lineHeight: 1.6 }}>
            SQLite · Local storage<br />
            {habits.length} habits · {goals.length} goals
          </div>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="main">
        {page === "dashboard" && (
          <Dashboard
            habits={habits} completions={completions}
            goals={goals} journal={journal} />
        )}
        {page === "habits" && (
          <HabitsPage
            habits={habits} setHabits={setHabits}
            completions={completions} setCompletions={setCompletions} />
        )}
        {page === "monthly" && (
          <MonthlyView
            habits={habits}
            completions={completions} setCompletions={setCompletions} />
        )}
        {page === "goals" && (
          <GoalsPage goals={goals} setGoals={setGoals} />
        )}
        {page === "analytics" && (
          <Analytics habits={habits} completions={completions} journal={journal} />
        )}
        {page === "journal" && (
          <JournalPage
            habits={habits} journal={journal} setJournal={setJournal} />
        )}
      </main>
    </div>
  );
}
