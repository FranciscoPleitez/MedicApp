// screens/AppointmentFormScreen.js
import React, { useContext, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ScrollView,
} from "react-native";
import { ConsultasContext } from "../context/ConsultasContext";
import { AuthContext } from "../context/AuthContext";
import { getDoctor } from "../services/consultasRepo";

function SlotPicker({ doctor, onPick }) {
  const avail = doctor?.availability_json
    ? JSON.parse(doctor.availability_json)
    : {};
  const days = ["mon", "tue", "wed", "thu", "fri"];
  const labels = { mon: "Lun", tue: "Mar", wed: "Mié", thu: "Jue", fri: "Vie" };

  return (
    <View style={styles.slotsContainer}>
      {days.map((d) => (
        <View key={d} style={{ marginBottom: 10 }}>
          <Text style={styles.dayLabel}>{labels[d]}</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
            {(avail[d] ?? []).map((h) => (
              <TouchableOpacity
                key={h}
                style={styles.slot}
                onPress={() => onPick(d, h)}
              >
                <Text style={styles.slotText}>{h}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

const dayToOffset = { mon: 1, tue: 2, wed: 3, thu: 4, fri: 5 };

export default function AppointmentFormScreen({ route, navigation }) {
  const passedDoctor = route.params?.doctor || null;
  const passedId = route.params?.id || passedDoctor?.id || null;

  const { createAppointment } = useContext(ConsultasContext);
  const { user } = useContext(AuthContext);

  const [doctor, setDoctor] = useState(passedDoctor);
  const [selected, setSelected] = useState(null);
  const [mode, setMode] = useState("virtual");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    (async () => {
      if (!doctor?.id && passedId) {
        const d = await getDoctor(passedId);
        if (d) setDoctor(d);
      }
    })();
  }, [passedId]);

  const onPick = (day, hour) => setSelected({ day, hour });

  const onSubmit = async () => {
    if (!selected) {
      Alert.alert(
        "Falta seleccionar horario",
        "Elige un día y una hora disponible"
      );
      return;
    }
    if (!doctor?.id) {
      Alert.alert(
        "Error",
        "No se encontró el identificador del médico. Regresa y vuelve a intentarlo."
      );
      return;
    }
    try {
      const now = new Date();
      const nextMonday = new Date(now);
      const dayDiff = (8 - now.getDay()) % 7 || 7;
      nextMonday.setDate(now.getDate() + dayDiff);
      const base = new Date(nextMonday);
      base.setDate(nextMonday.getDate() + (dayToOffset[selected.day] - 1));
      const [hh, mm] = selected.hour.split(":").map(Number);
      base.setHours(hh, mm, 0, 0);
      const datetime_iso = base.toISOString();

      await createAppointment({
        doctor_id: doctor.id,
        user_email: user?.email ?? "anon@example.com",
        datetime_iso,
        mode,
        notes,
      });

      Alert.alert("Cita creada", "Tu cita fue agendada correctamente", [
        { text: "OK", onPress: () => navigation.popToTop() },
      ]);
    } catch (e) {
      Alert.alert("Error", "No se pudo crear la cita. Intenta de nuevo.");
    }
  };

  if (!doctor) {
    return (
      <View style={styles.center}>
        <Text>Cargando datos del médico...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Agendar con {doctor.name}</Text>
        <Text style={styles.subTitle}>
          {doctor.specialty} • {doctor.city}
        </Text>

        <Text style={styles.sectionTitle}>Selecciona horario</Text>
        <SlotPicker doctor={doctor} onPick={onPick} />
        {selected && (
          <Text style={{ marginTop: 6, color: "#0a84ff", fontWeight: "600" }}>
            Seleccionado: {selected.day} {selected.hour} • modo {mode}
          </Text>
        )}

        <Text style={styles.sectionTitle}>Modo</Text>
        <View style={{ flexDirection: "row", gap: 10, marginBottom: 10 }}>
          <TouchableOpacity
            onPress={() => setMode("virtual")}
            style={[styles.pill, mode === "virtual" && styles.pillActive]}
          >
            <Text style={mode === "virtual" && { fontWeight: "700" }}>Virtual</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setMode("presencial")}
            style={[styles.pill, mode === "presencial" && styles.pillActive]}
          >
            <Text style={mode === "presencial" && { fontWeight: "700" }}>Presencial</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Notas (opcional)</Text>
        <TextInput
          style={styles.input}
          placeholder="Escribe algo..."
          value={notes}
          onChangeText={setNotes}
          multiline
        />

        <TouchableOpacity style={styles.button} onPress={onSubmit}>
          <Text style={styles.buttonText}>Confirmar cita</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: "#f5f5f5" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  title: { fontSize: 20, fontWeight: "700", color: "#0a84ff", marginBottom: 4 },
  subTitle: { fontSize: 14, color: "#555", marginBottom: 12 },
  sectionTitle: { fontWeight: "700", fontSize: 16, marginTop: 10, marginBottom: 6 },
  slotsContainer: {},
  dayLabel: { fontWeight: "600", marginBottom: 4, color: "#333" },
  slot: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 16,
    marginRight: 6,
    marginBottom: 6,
    backgroundColor: "#e6f0ff",
  },
  slotText: { color: "#0a84ff", fontWeight: "600" },
  pill: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 16,
    backgroundColor: "#fff",
  },
  pillActive: {
    backgroundColor: "#0a84ff22",
    borderColor: "#0a84ff",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    minHeight: 40,
    marginTop: 4,
  },
  button: {
    backgroundColor: "#0a84ff",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 16,
  },
  buttonText: { color: "#fff", fontWeight: "700", fontSize: 16 },
});
