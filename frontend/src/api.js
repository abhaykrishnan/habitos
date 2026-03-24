const BASE = "/api";

async function req(method, path, body) {
  const opts = {
    method,
    headers: { "Content-Type": "application/json" },
  };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(BASE + path, opts);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json();
}

// ─── Habits ──────────────────────────────────────────────────────────────────
export const api = {
  habits: {
    list: () => req("GET", "/habits"),
    create: (data) => req("POST", "/habits", data),
    update: (id, data) => req("PUT", `/habits/${id}`, data),
    delete: (id) => req("DELETE", `/habits/${id}`),
    streak: (id) => req("GET", `/habits/${id}/streak`),
  },

  completions: {
    list: (from, to) =>
      req("GET", `/completions${from && to ? `?from=${from}&to=${to}` : ""}`),
    toggle: (habit_id, date) =>
      req("POST", "/completions/toggle", { habit_id, date }),
  },

  goals: {
    list: () => req("GET", "/goals"),
    create: (data) => req("POST", "/goals", data),
    update: (id, data) => req("PUT", `/goals/${id}`, data),
    delete: (id) => req("DELETE", `/goals/${id}`),
  },

  journal: {
    list: () => req("GET", "/journal"),
    create: (data) => req("POST", "/journal", data),
    delete: (id) => req("DELETE", `/journal/${id}`),
  },
};
