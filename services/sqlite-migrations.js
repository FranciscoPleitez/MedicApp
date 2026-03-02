// services/sqlite-migrations.js
import * as SQLite from "expo-sqlite";
const db = SQLite.openDatabaseSync("health.db");

export async function migratePrescriptions() {
  // 1) Crear tabla hija si no existe
  // services/sqlite-migrations.js (añade al inicio de migratePrescriptions)
  await db.execAsync(`
  PRAGMA foreign_keys=off;

  CREATE TABLE IF NOT EXISTS prescriptions_tmp AS 
    SELECT id, doctor_id, user_email, date_iso, meds_json, instructions, status
    FROM prescriptions LIMIT 0;

  -- Dropear y recrear con meds_json que permita NULL o DEFAULT ''
  CREATE TABLE IF NOT EXISTS prescriptions_new (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    doctor_id INTEGER,
    user_email TEXT NOT NULL,
    date_iso TEXT NOT NULL,
    meds_json TEXT, -- ahora permite NULL
    instructions TEXT,
    status TEXT NOT NULL DEFAULT 'active'
  );

  INSERT INTO prescriptions_new (id, doctor_id, user_email, date_iso, meds_json, instructions, status)
    SELECT id, doctor_id, user_email, date_iso, meds_json, instructions, status FROM prescriptions;

  DROP TABLE prescriptions;
  ALTER TABLE prescriptions_new RENAME TO prescriptions;

  PRAGMA foreign_keys=on;
`);

  // 2) Detectar recetas con meds_json y sin items creados
  const pres = await db.getAllAsync(`
    SELECT p.id, p.meds_json
    FROM prescriptions p
    LEFT JOIN prescription_items i ON i.prescription_id = p.id
    WHERE p.meds_json IS NOT NULL AND p.meds_json <> ''
      AND (SELECT COUNT(*) FROM prescription_items WHERE prescription_id = p.id) = 0
  `);

  // 3) Migrar cada receta
  for (const p of pres) {
    try {
      const meds = JSON.parse(p.meds_json || "[]");
      if (!Array.isArray(meds) || meds.length === 0) continue;

      const stmt = await db.prepareAsync(`
        INSERT INTO prescription_items (prescription_id, drug, dose, frequency, duration)
        VALUES (?, ?, ?, ?, ?)
      `);
      try {
        for (const m of meds) {
          await stmt.executeAsync([
            p.id,
            String(m.drug ?? ""),
            m.dose ?? null,
            m.frequency ?? null,
            m.duration ?? null,
          ]);
        }
      } finally {
        await stmt.finalizeAsync();
      }
    } catch (e) {
      console.log("Migration parse error in prescription", p.id, e);
    }
  }
}
