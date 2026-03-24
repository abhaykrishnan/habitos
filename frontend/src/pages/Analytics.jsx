import { catColor, last30Days, MOODS, CATEGORIES } from "../utils.js";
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

export default function Analytics({ habits, completions, journal }) {
  const days30 = last30Days();
  const total  = habits.length;

  const completionByDay = days30.map((d) => {
    const c    = completions[d] || {};
    const done = Object.values(c).filter(Boolean).length;
    return total ? Math.round((done / total) * 100) : 0;
  });

  const topStreaks = [...habits]
    .map((h) => ({ ...h, streak: computeStreak(completions, h.id) }))
    .sort((a, b) => b.streak - a.streak)
    .slice(0, 6);

  const catStats = CATEGORIES.map((c) => {
    const inCat = habits.filter((h) => h.category === c.id);
    if (!inCat.length) return null;
    const done = days30.reduce((acc, d) => {
      const comp = completions[d] || {};
      return acc + inCat.filter((h) => comp[h.id]).length;
    }, 0);
    return { ...c, pct: Math.round((done / (inCat.length * 30)) * 100), count: inCat.length };
  }).filter(Boolean);

  const moodData = [...journal]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-14);

  return (
    <div>
      <div className="page-title">Analytics</div>
      <div className="page-sub">Patterns · Trends · Insights</div>

      <div className="card">
        <div className="card-title">Daily Completion Rate — Last 30 Days</div>
        <div className="bar-chart" style={{ height: 100 }}>
          {completionByDay.map((v, i) => (
            <div key={i} className="bar-wrap">
              <div className="bar-col"
                style={{ height: `${v || 2}%`, opacity: v ? 0.85 : 0.15 }}
                title={`${days30[i]}: ${v}%`} />
            </div>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
          <span style={{ fontSize: 10, color: "var(--muted)" }}>{days30[0]}</span>
          <span style={{ fontSize: 10, color: "var(--muted)" }}>{days30[29]}</span>
        </div>
      </div>

      <div className="grid-2 mt">
        <div className="card">
          <div className="card-title">Top Streaks 🔥</div>
          {topStreaks.length === 0 && <div className="empty">No streak data yet.</div>}
          {topStreaks.map((h) => (
            <div key={h.id} className="habit-row">
              <div className="habit-dot" style={{ background: catColor(h.category) }} />
              <span className="habit-name" style={{ fontSize: 12 }}>{h.name}</span>
              <span className="habit-streak">
                <Icon name="fire" size={12} /> {h.streak}d
              </span>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="card-title">By Category (30 days)</div>
          {catStats.length === 0 && <div className="empty">No data yet.</div>}
          {catStats.map((c) => (
            <div key={c.id} style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontSize: 11, color: c.color }}>{c.label}</span>
                <span style={{ fontSize: 11, color: "var(--muted)" }}>{c.pct}%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${c.pct}%`, background: c.color }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {moodData.length > 0 && (
        <div className="card mt">
          <div className="card-title">Mood Trend (last 14 journal entries)</div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 70, marginTop: 8 }}>
            {moodData.map((e, i) => (
              <div key={i} style={{ textAlign: "center", flex: 1 }}>
                <div style={{ fontSize: (e.mood / 5) * 20 + 10 }}>{MOODS[e.mood - 1]}</div>
                <div style={{ fontSize: 8, color: "var(--muted)", marginTop: 4 }}>
                  {new Date(e.date + "T00:00:00").getDate()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
