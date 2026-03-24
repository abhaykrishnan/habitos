const Database = require("better-sqlite3");
const path = require("path");

const DB_PATH = path.join(__dirname, "habitos.db");

let db;

function getDb() {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
    initSchema();
  }
  return db;
}

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS habits (
      id        TEXT PRIMARY KEY,
      name      TEXT NOT NULL,
      category  TEXT NOT NULL DEFAULT 'other',
      reminder  TEXT,
      note      TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS completions (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      habit_id  TEXT NOT NULL,
      date      TEXT NOT NULL,
      UNIQUE(habit_id, date),
      FOREIGN KEY (habit_id) REFERENCES habits(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS goals (
      id          TEXT PRIMARY KEY,
      title       TEXT NOT NULL,
      category    TEXT NOT NULL DEFAULT 'other',
      deadline    TEXT,
      progress    INTEGER NOT NULL DEFAULT 0,
      note        TEXT,
      created_at  TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS journal (
      id        TEXT PRIMARY KEY,
      date      TEXT NOT NULL,
      text      TEXT NOT NULL,
      mood      INTEGER NOT NULL DEFAULT 3,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS journal_habit_tags (
      journal_id TEXT NOT NULL,
      habit_id   TEXT NOT NULL,
      PRIMARY KEY (journal_id, habit_id),
      FOREIGN KEY (journal_id) REFERENCES journal(id) ON DELETE CASCADE,
      FOREIGN KEY (habit_id)   REFERENCES habits(id)  ON DELETE CASCADE
    );
  `);
}

module.exports = { getDb };
