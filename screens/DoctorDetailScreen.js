// screens/DoctorDetailScreen.js
import React, { useContext, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { ConsultasContext } from "../context/ConsultasContext";

function Availability({ availability_json }) {
  const availability = availability_json ? JSON.parse(availability_json) : {};
  const days = ["mon", "tue", "wed", "thu", "fri"];
  const labels = { mon: "Lun", tue: "Mar", wed: "Mié", thu: "Jue", fri: "Vie" };

  return (
    <View style={styles.availabilityContainer}>
      {days.map((d) => (
        <View key={d} style={styles.dayRow}>
          <Text style={styles.dayLabel}>{labels[d]}</Text>
          <View style={styles.slotsContainer}>
            {availability[d] && availability[d].length ? (
              availability[d].map((slot, index) => (
                <View key={index} style={styles.slot}>
                  <Text style={styles.slotText}>{slot}</Text>
                </View>
              ))
            ) : (
              <Text style={{ color: "#888" }}>No disponible</Text>
            )}
          </View>
        </View>
      ))}
    </View>
  );
}

export default function DoctorDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const { getDoctor } = useContext(ConsultasContext);
  const [doctor, setDoctor] = useState(null);

  useEffect(() => {
    (async () => {
      const d = await getDoctor(id);
      setDoctor(d);
    })();
  }, [id]);

  if (!doctor) {
    return (
      <View style={styles.center}>
        <Text>Cargando...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.name}>{doctor.name}</Text>
        <Text style={styles.meta}>
          {doctor.specialty} • {doctor.city}
        </Text>
        <Text style={styles.meta}>
          Idioma: {doctor.language} • Rating:{" "}
          {doctor.rating?.toFixed?.(1) ?? doctor.rating}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Disponibilidad</Text>
        <Availability availability_json={doctor.availability_json} />
      </View>

      {doctor?.id ? (
        <TouchableOpacity
          style={styles.button}
          onPress={() =>
            navigation.navigate("AppointmentForm", { id: doctor.id, doctor })
          }
        >
          <Text style={styles.buttonText}>Agendar cita</Text>
        </TouchableOpacity>
      ) : (
        <Text style={{ marginTop: 12, color: "red" }}>
          No se encontró ID del médico
        </Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  container: {
    padding: 16,
    backgroundColor: "#f5f5f5",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  name: { fontSize: 24, fontWeight: "700", color: "#0a84ff" },
  meta: { marginTop: 6, color: "#555" },
  sectionTitle: { fontWeight: "700", fontSize: 18, marginBottom: 8 },
  button: {
    backgroundColor: "#0a84ff",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 20,
  },
  buttonText: { color: "white", fontWeight: "700", fontSize: 16 },
  availabilityContainer: {
    marginTop: 8,
  },
  dayRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  dayLabel: {
    width: 50,
    fontWeight: "600",
    color: "#333",
  },
  slotsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  slot: {
    backgroundColor: "#e6f0ff",
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    marginRight: 6,
    marginBottom: 4,
  },
  slotText: { color: "#0a84ff", fontWeight: "600" },
});
