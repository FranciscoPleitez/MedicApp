// screens/AppointmentsListScreen.js
import React, { useContext, useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl,
} from "react-native";
import { ConsultasContext } from "../context/ConsultasContext";
import { AuthContext } from "../context/AuthContext";

function StatusBadge({ status }) {
  const map = {
    planned: "#0a84ff",
    completed: "#34c759",
    cancelled: "#ff3b30",
  };
  return (
    <View style={[styles.badge, { backgroundColor: map[status] || "#888" }]}>
      <Text style={styles.badgeText}>{status}</Text>
    </View>
  );
}

export default function AppointmentsListScreen() {
  const { listAppointments, cancelAppointment } = useContext(ConsultasContext);
  const { user } = useContext(AuthContext);

  const [items, setItems] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    setRefreshing(true);
    const rows = await listAppointments(user?.email ?? "anon@example.com");
    setItems(rows);
    setRefreshing(false);
  };

  useEffect(() => {
    load();
  }, []);

  const onCancel = (id) => {
    Alert.alert("Cancelar cita", "¿Deseas cancelar esta cita?", [
      { text: "No" },
      {
        text: "Sí, cancelar",
        style: "destructive",
        onPress: async () => {
          try {
            setItems((prev) =>
              prev.map((it) =>
                it.id === id ? { ...it, status: "cancelled" } : it
              )
            );
            await cancelAppointment(id);
            await load();
          } catch (e) {
            Alert.alert(
              "Error",
              "No se pudo cancelar la cita, intenta de nuevo."
            );
          }
        },
      },
    ]);
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>
          {item.doctor_name} • {item.specialty}
        </Text>
        <Text style={styles.datetime}>
          {new Date(item.datetime_iso).toLocaleString()}
        </Text>
        <Text style={styles.mode}>Modo: {item.mode}</Text>
      </View>
      <View style={{ alignItems: "flex-end" }}>
        <StatusBadge status={item.status} />
        {item.status === "planned" && (
          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={() => onCancel(item.id)}
          >
            <Text style={styles.cancelText}>Cancelar</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        keyExtractor={(i) => String(i.id)}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={load} />
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>No tienes citas</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#f5f5f5" },
  card: {
    flexDirection: "row",
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#fff",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  name: { fontWeight: "700", fontSize: 16, marginBottom: 4 },
  datetime: { color: "#555", marginBottom: 4 },
  mode: { color: "#333", fontWeight: "500" },
  badge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    marginBottom: 8,
  },
  badgeText: {
    color: "white",
    fontWeight: "600",
    textTransform: "capitalize",
  },
  cancelBtn: {
    backgroundColor: "#ff3b30",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  cancelText: { color: "white", fontWeight: "600" },
  emptyText: { textAlign: "center", marginTop: 20, color: "#555" },
});
