// services/consultasRepo.js
import { db } from "./database"; // ← ÚNICA declaración de DB

// ---------- Doctors ----------
export const seedDoctors = async () => {
  const res = await db.getAllAsync(`SELECT COUNT(*) as c FROM doctors`);
  const c = res?.[0]?.c ?? 0;
  if (c > 0) return;

  const sample = [
    {
      name: "Dra. Ana López",
      specialty: "Cardiología",
      language: "Español",
      city: "Santa Tecla",
      rating: 4.7,
      availability_json: JSON.stringify({
        mon: ["09:00", "10:00", "16:00"],
        tue: ["11:00"],
        wed: ["09:30"],
        thu: [],
        fri: ["12:00"],
      }),
    },
    {
      name: "Dr. Bruno Silva",
      specialty: "Dermatología",
      language: "Portugués, español",
      city: "San Salvador",
      rating: 4.5,
      availability_json: JSON.stringify({
        mon: ["10:00"],
        tue: ["09:00", "14:00"],
        wed: [],
        thu: ["16:00"],
        fri: ["09:00", "09:30"],
      }),
    },
    {
      name: "Dra. Carla Méndez",
      specialty: "Nutrición",
      language: "Español",
      city: "Mejicanos",
      rating: 4.8,
      availability_json: JSON.stringify({
        mon: ["08:30"],
        tue: ["12:00", "12:30"],
        wed: ["09:00"],
        thu: ["09:00"],
        fri: [],
      }),
    },
    {
      name: "Dr. Diego Chen",
      specialty: "Pediatría",
      language: "Inglés, español",
      city: "San Salvador",
      rating: 4.6,
      availability_json: JSON.stringify({
        mon: [],
        tue: ["10:00", "10:30"],
        wed: ["15:00"],
        thu: ["11:30"],
        fri: ["09:00"],
      }),
    },
  ];

  const stmt = await db.prepareAsync(
    `INSERT INTO doctors (name, specialty, language, city, rating, availability_json)
     VALUES (?, ?, ?, ?, ?, ?)`
  );
  try {
    for (const d of sample) {
      await stmt.executeAsync([
        d.name,
        d.specialty,
        d.language,
        d.city,
        d.rating,
        d.availability_json,
      ]);
    }
  } finally {
    await stmt.finalizeAsync();
  }
};

export const searchDoctors = async ({
  specialty = "",
  city = "",
  language = "",
  limit = 20,
  offset = 0,
}) => {
  return db.getAllAsync(
    `SELECT * FROM doctors
     WHERE specialty LIKE ? AND city LIKE ? AND language LIKE ?
     ORDER BY rating DESC
     LIMIT ? OFFSET ?`,
    [`%${specialty}%`, `%${city}%`, `%${language}%`, limit, offset]
  );
};

export const getDoctor = async (id) => {
  const rows = await db.getAllAsync(`SELECT * FROM doctors WHERE id = ?`, [id]);
  return rows[0] ?? null;
};

// ---------- Appointments ----------
export const createAppointment = async ({
  doctor_id,
  user_email,
  datetime_iso,
  mode = "virtual",
  notes = "",
}) => {
  console.log("REPO createAppointment args:", {
    doctor_id,
    user_email,
    datetime_iso,
    mode,
  });
  if (doctor_id == null) throw new Error("doctor_id is null");

  const stmt = await db.prepareAsync(
    `INSERT INTO appointments (doctor_id, user_email, datetime_iso, mode, notes, status)
     VALUES (?, ?, ?, ?, ?, 'planned')`
  );
  try {
    await stmt.executeAsync([doctor_id, user_email, datetime_iso, mode, notes]);
  } finally {
    await stmt.finalizeAsync();
  }
};

export const listAppointments = async (user_email) => {
  return db.getAllAsync(
    `SELECT a.*, d.name as doctor_name, d.specialty
     FROM appointments a
     JOIN doctors d ON d.id = a.doctor_id
     WHERE a.user_email = ?
     ORDER BY a.datetime_iso DESC`,
    [user_email]
  );
};

export const updateAppointmentStatus = async (id, status) => {
  const stmt = await db.prepareAsync(
    `UPDATE appointments SET status = ? WHERE id = ?`
  );
  try {
    await stmt.executeAsync([status, id]);
  } finally {
    await stmt.finalizeAsync();
  }
};

export const cancelAppointment = async (id) => {
  console.log("REPO cancelAppointment id=", id);
  await updateAppointmentStatus(id, "cancelled");
};

// ---------- Prescriptions (JSON legacy) ----------
export const createPrescription = async ({
  doctor_id = null,
  user_email,
  date_iso,
  meds,
  instructions = "",
}) => {
  if (!user_email) throw new Error("user_email is null");
  const meds_json = JSON.stringify(meds);

  const stmt = await db.prepareAsync(
    `INSERT INTO prescriptions (doctor_id, user_email, date_iso, meds_json, instructions, status)
     VALUES (?, ?, ?, ?, ?, 'active')`
  );
  try {
    await stmt.executeAsync([
      doctor_id,
      user_email,
      date_iso,
      meds_json,
      instructions,
    ]);
  } finally {
    await stmt.finalizeAsync();
  }
};

export const listPrescriptions = async (user_email) => {
  return db.getAllAsync(
    `SELECT p.*, d.name as doctor_name
     FROM prescriptions p
     LEFT JOIN doctors d ON d.id = p.doctor_id
     WHERE p.user_email = ?
     ORDER BY p.date_iso DESC`,
    [user_email]
  );
};

export const updatePrescription = async (id, patch = {}) => {
  if (patch.status) {
    await db.execAsync(`UPDATE prescriptions SET status = ? WHERE id = ?`, [
      patch.status,
      id,
    ]);
  }
  if (patch.instructions) {
    await db.execAsync(
      `UPDATE prescriptions SET instructions = ? WHERE id = ?`,
      [patch.instructions, id]
    );
  }
};

// ---------- Prescriptions (normalized items) ----------
export const createPrescriptionWithItems = async ({
  doctor_id = null,
  user_email,
  date_iso,
  items = [],
  instructions = "",
}) => {
  if (!user_email) throw new Error("user_email is null");

  const stmtHeader = await db.prepareAsync(
    `INSERT INTO prescriptions (doctor_id, user_email, date_iso, meds_json, instructions, status)
     VALUES (?, ?, ?, '', ?, 'active')`
  );
  let presId;
  try {
    await stmtHeader.executeAsync([
      doctor_id,
      user_email,
      date_iso,
      instructions,
    ]);
    const row = await db.getAllAsync(
      `SELECT id FROM prescriptions WHERE user_email = ? ORDER BY id DESC LIMIT 1`,
      [user_email]
    );
    presId = row?.[0]?.id;
  } finally {
    await stmtHeader.finalizeAsync();
  }
  if (!presId) throw new Error("No se obtuvo id de receta");

  const stmtItem = await db.prepareAsync(
    `INSERT INTO prescription_items (prescription_id, drug, dose, frequency, duration)
     VALUES (?, ?, ?, ?, ?)`
  );
  try {
    for (const it of items) {
      await stmtItem.executeAsync([
        presId,
        String(it.drug ?? ""),
        it.dose ?? null,
        it.frequency ?? null,
        it.duration ?? null,
      ]);
    }
  } finally {
    await stmtItem.finalizeAsync();
  }
  return presId;
};

export const listPrescriptionItems = async (prescription_id) => {
  return db.getAllAsync(
    `SELECT * FROM prescription_items WHERE prescription_id = ? ORDER BY id ASC`,
    [prescription_id]
  );
};

export const deletePrescriptionItem = async (id) => {
  const stmt = await db.prepareAsync(
    `DELETE FROM prescription_items WHERE id = ?`
  );
  try {
    await stmt.executeAsync([id]);
  } finally {
    await stmt.finalizeAsync();
  }
};

export const firstDrugForPrescription = async (prescription_id) => {
  const rows = await db.getAllAsync(
    `SELECT drug FROM prescription_items WHERE prescription_id = ? ORDER BY id ASC LIMIT 1`,
    [prescription_id]
  );
  return rows?.[0]?.drug ?? null;
};
