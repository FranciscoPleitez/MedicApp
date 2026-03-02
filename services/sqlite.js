// services/sqlite.js
import * as SQLite from "expo-sqlite";

// usar la API Sync disponible en Expo Go moderno
const db = SQLite.openDatabaseSync("health.db");

export const execute = async (sql, params = []) => {
  // usa execAsync para ejecutar SQL; si necesitas resultados, usa getAllAsync
  // aquí soportamos SELECT y no-SELECT con una heurística simple
  const isSelect = /^\s*select/i.test(sql);
  if (isSelect) {
    return db.getAllAsync(sql, params);
  } else {
    return db.execAsync(sql, params);
  }
};

export const initDb = async () => {
  await db.execAsync("PRAGMA foreign_keys = ON;");

  await db.execAsync(`CREATE TABLE IF NOT EXISTS doctors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    specialty TEXT NOT NULL,
    language TEXT,
    city TEXT,
    lat REAL,
    lng REAL,
    availability_json TEXT,
    rating REAL DEFAULT 0
  );`);
  await db.execAsync(
    `CREATE INDEX IF NOT EXISTS idx_doctors_specialty ON doctors(specialty);`
  );
  await db.execAsync(
    `CREATE INDEX IF NOT EXISTS idx_doctors_city ON doctors(city);`
  );
  await db.execAsync(
    `CREATE INDEX IF NOT EXISTS idx_doctors_language ON doctors(language);`
  );

  await db.execAsync(`CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    doctor_id INTEGER NOT NULL,
    user_email TEXT NOT NULL,
    datetime_iso TEXT NOT NULL,
    mode TEXT CHECK(mode IN ('virtual','presencial')) NOT NULL DEFAULT 'virtual',
    notes TEXT,
    status TEXT CHECK(status IN ('planned','completed','cancelled')) NOT NULL DEFAULT 'planned',
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
  );`);
  await db.execAsync(
    `CREATE INDEX IF NOT EXISTS idx_appt_user_date ON appointments(user_email, datetime_iso);`
  );

  await db.execAsync(`CREATE TABLE IF NOT EXISTS prescriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    doctor_id INTEGER,
    user_email TEXT NOT NULL,
    date_iso TEXT NOT NULL,
    meds_json TEXT NOT NULL,
    instructions TEXT,
    status TEXT CHECK(status IN ('active','expired','refilled')) NOT NULL DEFAULT 'active',
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE SET NULL
  );`);
  await db.execAsync(
    `CREATE INDEX IF NOT EXISTS idx_rx_user_date ON prescriptions(user_email, date_iso);`
  );
};
