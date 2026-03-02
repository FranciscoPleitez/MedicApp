// services/database.js
import * as SQLite from "expo-sqlite";
import { seedDoctors } from "./consultasRepo";
import { migratePrescriptions } from "./sqlite-migrations";

const DB_NAME = "health.db";
const db = SQLite.openDatabaseSync(DB_NAME);

export async function initDatabase() {
  try {
    console.log("🗄️ Iniciando base de datos...");

    // Crear tablas principales
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS doctors (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        specialty TEXT NOT NULL,
        language TEXT,
        city TEXT,
        rating REAL DEFAULT 4.0,
        availability_json TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS appointments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        doctor_id INTEGER NOT NULL,
        user_email TEXT NOT NULL,
        datetime_iso TEXT NOT NULL,
        mode TEXT DEFAULT 'virtual',
        notes TEXT,
        status TEXT DEFAULT 'planned',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (doctor_id) REFERENCES doctors(id)
      );

      CREATE TABLE IF NOT EXISTS prescriptions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        doctor_id INTEGER,
        user_email TEXT NOT NULL,
        date_iso TEXT NOT NULL,
        meds_json TEXT,
        instructions TEXT,
        status TEXT DEFAULT 'active',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (doctor_id) REFERENCES doctors(id)
      );

      CREATE TABLE IF NOT EXISTS prescription_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        prescription_id INTEGER NOT NULL,
        drug TEXT NOT NULL,
        dose TEXT,
        frequency TEXT,
        duration TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (prescription_id) REFERENCES prescriptions(id) ON DELETE CASCADE
      );
    `);

    // Datos de prueba si no existen
    await seedDoctors();

    // Migrar recetas antiguas a items
    await migratePrescriptions();

    console.log("✅ Base de datos inicializada correctamente");
  } catch (error) {
    console.error("❌ Error inicializando DB:", error);
    throw error;
  }
}

export { db };
