import { catColor, formatDate, last7Days, today, MOODS } from "../utils.js";

export default function Dashboard({ habits, completions, goals, journal }) {
  const todayKey     = today();
  const todayDone    = completions[todayKey] || {};
  const doneCount    = habits.filter((h) => todayDone[h.id]).length;
  const total        = habits.length;
  const pct          = total ? Math.round((doneCount / total) * 100) : 0;
  const activeGoals  = goals.filter((g) => g.progress < 100).length;

  // Simple streak: count consecutive days from today
  function streak(habitId) {
    let s = 0;
    const d = new Date();
    while (true) {
      const key = d.toISOString().slice(0, 10);
      if (completions[key]?.[habitId]) { s++; d.setDate(d.getDate() - 1); }
      else break;
    }
    return s;
  }
  const avgStreak = total
    ? Math.round(habits.reduce((a, h) => a + streak(h.id), 0) / total)
    : 0;

  const days   = last7Days();
  const weekData = days.map((d) => {
    const c = completions[d] || {};
    return total ? Math.round((Object.values(c).filter(Boolean).length / total) * 100) : 0;
  });

  const recentJournal = [...journal]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 2);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";

  return (
    <div>
      <div className="page-title">Good {greeting}.</div>
      <div className="page-sub">{formatDate(todayKey)} · Let's build something lasting.</div>

      <div className="grid-4">
        {[
          { num: `${doneCount}/${total}`, label: "Done Today" },
          { num: `${pct}%`,              label: "Completion"  },
          { num: avgStreak,              label: "Avg Streak"  },
          { num: activeGoals,            label: "Active Goals"},
        ].map((s) => (
          <div key={s.label} className="card stat">
            <div className="stat-num">{s.num}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2 mt">
        <div className="card">
          <div className="card-title">This Week</div>
          <div className="bar-chart">
            {weekData.map((v, i) => (
              <div key={i} className="bar-wrap">
                <div className="bar-col" style={{ height: `${v || 2}%`, opacity: v ? 0.8 : 0.2 }} />
                <div className="bar-label">
                  {["S","M","T","W","T","F","S"][new Date(days[i] + "T00:00:00").getDay()]}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-title">Today's Habits</div>
          {habits.length === 0 && <div className="empty">No habits yet. Add some!</div>}
          {habits.slice(0, 6).map((h) => (
            <div key={h.id} className="habit-row">
              <div className="habit-dot" style={{ background: catColor(h.category) }} />
              <span className={`habit-name${todayDone[h.id] ? " done" : ""}`}>{h.name}</span>
            </div>
          ))}
        </div>
      </div>

      {recentJournal.length > 0 && (
        <div className="card mt">
          <div className="card-title">Recent Journal</div>
          {recentJournal.map((e) => (
            <div key={e.id} className="journal-entry">
              <div className="journal-date">{formatDate(e.date)} · {MOODS[e.mood - 1]}</div>
              <div style={{ fontSize: 12, lineHeight: 1.6 }}>
                {e.text.slice(0, 160)}{e.text.length > 160 ? "…" : ""}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
