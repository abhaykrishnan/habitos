import { useState } from "react";
import { api } from "../api.js";
import { catColor, today, getMonthDays, getDaysInMonth } from "../utils.js";
import Icon from "../components/Icon.jsx";

const MONTH_NAMES = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December"
];
const DAY_ABBR = ["Su","Mo","Tu","We","Th","Fr","Sa"];

export default function MonthlyView({ habits, completions, setCompletions }) {
  const now     = new Date();
  const [year,  setYear]  = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1); // 1-12

  const todayStr  = today();
  const days      = getMonthDays(year, month);  // ["YYYY-MM-DD", ...]
  const daysCount = getDaysInMonth(year, month);

  function prevMonth() {
    if (month === 1) { setMonth(12); setYear((y) => y - 1); }
    else setMonth((m) => m - 1);
  }
  function nextMonth() {
    if (month === 12) { setMonth(1); setYear((y) => y + 1); }
    else setMonth((m) => m + 1);
  }

  async function toggleCell(habitId, dateStr) {
    if (dateStr > todayStr) return; // can't mark future
    const res = await api.completions.toggle(habitId, dateStr);
    setCompletions((prev) => ({
      ...prev,
      [dateStr]: { ...(prev[dateStr] || {}), [habitId]: res.done },
    }));
  }

  // Per-habit: how many days done this month
  function monthCount(habitId) {
    return days.filter((d) => completions[d]?.[habitId]).length;
  }

  // Per-day: how many habits done
  function dayCount(dateStr) {
    if (!habits.length) return 0;
    return habits.filter((h) => completions[dateStr]?.[h.id]).length;
  }

  // Is weekend
  function isWeekend(dateStr) {
    const dow = new Date(dateStr + "T00:00:00").getDay();
    return dow === 0 || dow === 6;
  }

  // Completion % for entire month so far
  const passedDays  = days.filter((d) => d <= todayStr).length;
  const totalChecks = habits.reduce((acc, h) => acc + monthCount(h.id), 0);
  const possible    = habits.length * passedDays;
  const monthPct    = possible ? Math.round((totalChecks / possible) * 100) : 0;

  return (
    <div>
      {/* Header */}
      <div className="section-header">
        <div>
          <div className="page-title">Monthly View</div>
          <div className="page-sub">All habits · All days · One grid</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 11, color: "var(--muted)" }}>Month completion:</span>
          <span style={{ fontSize: 14, fontWeight: 700, color: "var(--accent)" }}>{monthPct}%</span>
        </div>
      </div>

      {/* Month navigation */}
      <div className="month-nav">
        <button className="btn btn-ghost" style={{ padding: "6px 10px" }} onClick={prevMonth}>
          <Icon name="chevL" size={14} />
        </button>
        <div className="month-nav-title">{MONTH_NAMES[month - 1]} {year}</div>
        <button className="btn btn-ghost" style={{ padding: "6px 10px" }} onClick={nextMonth}>
          <Icon name="chevR" size={14} />
        </button>
      </div>

      {habits.length === 0 && (
        <div className="empty">No habits yet. Add habits first to see the monthly grid.</div>
      )}

      {habits.length > 0 && (
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <div className="monthly-table-wrap">
            <table className="monthly-table">
              {/* ── Column headers (day numbers) ── */}
              <thead>
                <tr>
                  <th className="month-th-habit">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span>Habit</span>
                      <span style={{ fontSize: 9, color: "var(--muted)", fontWeight: 400 }}>
                        {month}/{year}
                      </span>
                    </div>
                  </th>
                  {days.map((d, i) => {
                    const dayNum = i + 1;
                    const dow    = new Date(d + "T00:00:00").getDay();
                    const isToday   = d === todayStr;
                    const weekend   = isWeekend(d);
                    return (
                      <th key={d}
                        className={`month-th-day${isToday ? " today-col" : ""}${weekend ? " weekend" : ""}`}
                        title={d}>
                        <div>{dayNum}</div>
                        <div style={{ fontSize: 7, opacity: 0.6 }}>{DAY_ABBR[dow]}</div>
                      </th>
                    );
                  })}
                  {/* Summary column */}
                  <th className="month-th-day" style={{ minWidth: 50, fontSize: 9, color: "var(--accent)" }}>
                    Done
                  </th>
                </tr>
              </thead>

              {/* ── Habit rows ── */}
              <tbody>
                {habits.map((h) => {
                  const color = catColor(h.category);
                  const count = monthCount(h.id);
                  const pct   = passedDays ? Math.round((count / passedDays) * 100) : 0;

                  return (
                    <tr key={h.id}>
                      {/* Habit name cell */}
                      <td className="month-th-habit">
                        <div className="month-habit-name">
                          <div style={{
                            width: 6, height: 24, borderRadius: 2,
                            background: color, flexShrink: 0
                          }} />
                          <div>
                            <div style={{ fontSize: 11 }}>{h.name}</div>
                            <div style={{ fontSize: 9, color: "var(--muted)" }}>
                              {pct}% this month
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Day cells */}
                      {days.map((d) => {
                        const done   = !!completions[d]?.[h.id];
                        const future = d > todayStr;
                        const isToday = d === todayStr;
                        return (
                          <td key={d}
                            className={[
                              "month-cell",
                              done   ? "done"     : "",
                              future ? "future"   : "",
                              isToday ? "today-col" : "",
                            ].filter(Boolean).join(" ")}
                            onClick={() => !future && toggleCell(h.id, d)}
                            title={`${h.name} — ${d}`}
                          >
                            {done && (
                              <svg width="10" height="10" viewBox="0 0 24 24"
                                fill="none" stroke="white" strokeWidth="3"
                                style={{ display: "block", margin: "auto" }}>
                                <polyline points="20,6 9,17 4,12" />
                              </svg>
                            )}
                          </td>
                        );
                      })}

                      {/* Summary */}
                      <td className="month-summary-cell">
                        <span style={{ color }}>{count}</span>
                        <span style={{ color: "var(--muted)", fontSize: 9 }}>/{passedDays}</span>
                      </td>
                    </tr>
                  );
                })}

                {/* ── Day totals row ── */}
                <tr style={{ borderTop: `2px solid var(--border)` }}>
                  <td className="month-th-habit" style={{
                    fontSize: 10, color: "var(--muted)", fontStyle: "italic"
                  }}>
                    Daily total
                  </td>
                  {days.map((d) => {
                    const cnt    = dayCount(d);
                    const future = d > todayStr;
                    const full   = cnt === habits.length && cnt > 0;
                    return (
                      <td key={d} style={{
                        textAlign: "center", fontSize: 9, padding: "4px 0",
                        color: full ? "var(--success)" : cnt > 0 ? "var(--accent)" : "var(--muted)",
                        background: "var(--surface2)",
                        opacity: future ? 0.3 : 1,
                      }}>
                        {future ? "" : cnt || "·"}
                      </td>
                    );
                  })}
                  <td className="month-summary-cell" style={{ color: "var(--accent)" }}>
                    {monthPct}%
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Legend */}
          <div style={{
            display: "flex", gap: 20, padding: "12px 16px",
            borderTop: "1px solid var(--border)",
            fontSize: 10, color: "var(--muted)",
          }}>
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 12, height: 12, background: "var(--success)", borderRadius: 2, display: "inline-block" }} />
              Completed
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 12, height: 12, background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 2, display: "inline-block" }} />
              Missed
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 12, height: 12, outline: "1px solid var(--accent)", borderRadius: 2, display: "inline-block" }} />
              Today
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ color: "var(--accent2)" }}>Sa/Su</span> = Weekend
            </span>
            <span style={{ marginLeft: "auto" }}>
              Click any past cell to toggle · Future cells are locked
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
