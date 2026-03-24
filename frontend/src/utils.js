export const CATEGORIES = [
  { id: "health",       label: "Health",       color: "#4ade80" },
  { id: "fitness",      label: "Fitness",      color: "#fb923c" },
  { id: "mind",         label: "Mind",         color: "#a78bfa" },
  { id: "productivity", label: "Productivity", color: "#38bdf8" },
  { id: "learning",     label: "Learning",     color: "#fbbf24" },
  { id: "other",        label: "Other",        color: "#94a3b8" },
];

export function catColor(catId) {
  return CATEGORIES.find((c) => c.id === catId)?.color || "#94a3b8";
}

export function today() {
  return new Date().toISOString().slice(0, 10);
}

export function formatDate(d) {
  return new Date(d + "T00:00:00").toLocaleDateString("en-US", {
    weekday: "short", month: "short", day: "numeric",
  });
}

export function getDaysInMonth(year, month) {
  // month: 1-12
  return new Date(year, month, 0).getDate();
}

export function getMonthDays(year, month) {
  const days = getDaysInMonth(year, month);
  return Array.from({ length: days }, (_, i) => {
    const d = i + 1;
    const mm = String(month).padStart(2, "0");
    const dd = String(d).padStart(2, "0");
    return `${year}-${mm}-${dd}`;
  });
}

export function last30Days() {
  return Array.from({ length: 30 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    return d.toISOString().slice(0, 10);
  });
}

export function last7Days() {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().slice(0, 10);
  });
}

export const MOODS = ["😔", "😕", "😐", "🙂", "😄"];
