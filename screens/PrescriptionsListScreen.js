// screens/PrescriptionsListScreen.js
import React, { useContext, useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl,
  StatusBar,
  SafeAreaView,
} from "react-native";
import { ConsultasContext } from "../context/ConsultasContext";
import { AuthContext } from "../context/AuthContext";
import { firstDrugForPrescription } from "../services/consultasRepo";
import { Ionicons } from "@expo/vector-icons";

function StatusBadge({ status }) {
  const statusConfig = {
    active: { color: "#10b981", label: "Activa", icon: "play" },
    paused: { color: "#f59e0b", label: "Pausada", icon: "pause" },
    completed: {
      color: "#6b7280",
      label: "Completada",
      icon: "checkmark-done",
    },
    refill_requested: {
      color: "#3b82f6",
      label: "Refill solicitado",
      icon: "refresh",
    },
  };

  const config = statusConfig[status] || {
    color: "#9ca3af",
    label: status,
    icon: "help",
  };

  return (
    <View style={[styles.badge, { backgroundColor: config.color }]}>
      <Ionicons name={config.icon} size={12} color="white" />
      <Text style={styles.badgeText}>{config.label}</Text>
    </View>
  );
}

function ActionButton({ onPress, color, icon, text }) {
  return (
    <TouchableOpacity
      style={[styles.actionButton, { backgroundColor: color }]}
      onPress={onPress}
    >
      <Ionicons name={icon} size={16} color="white" />
      <Text style={styles.actionButtonText}>{text}</Text>
    </TouchableOpacity>
  );
}

export default function PrescriptionsListScreen({ navigation }) {
  const { prescriptions, listPrescriptions, updatePrescription } =
    useContext(ConsultasContext);
  const { user } = useContext(AuthContext);

  const [refreshing, setRefreshing] = useState(false);
  const [firstDrugCache, setFirstDrugCache] = useState({});

  const load = async () => {
    setRefreshing(true);
    try {
      await listPrescriptions(user?.email ?? "anon@example.com");
    } catch (error) {
      Alert.alert("Error", "No se pudieron cargar las recetas");
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", () => {
      load();
    });
    return unsubscribe;
  }, [navigation]);

  const changeStatus = (id, status, msg) => {
    Alert.alert("Actualizar estado", msg, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Confirmar",
        onPress: async () => {
          const success = await updatePrescription(id, { status });
          if (success) {
            Alert.alert("Éxito", "Estado actualizado correctamente");
          } else {
            Alert.alert("Error", "No se pudo actualizar el estado");
          }
        },
      },
    ]);
  };

  const ensureFirstDrug = async (id) => {
    if (firstDrugCache[id] !== undefined) return;
    try {
      const drug = await firstDrugForPrescription(id);
      setFirstDrugCache((prev) => ({ ...prev, [id]: drug || "" }));
    } catch {
      setFirstDrugCache((prev) => ({ ...prev, [id]: "" }));
    }
  };

  const getMedsLabel = (item) => {
    try {
      const arr = item.meds_json ? JSON.parse(item.meds_json) : [];
      const medsLabel =
        Array.isArray(arr) && arr.length
          ? arr
              .map((m) => m.drug)
              .filter(Boolean)
              .join(", ")
          : "";

      if (medsLabel) return medsLabel;
    } catch {}

    ensureFirstDrug(item.id);
    return firstDrugCache[item.id] || "Sin medicamentos especificados";
  };

  const renderItem = ({ item }) => {
    const medsLabel = getMedsLabel(item);
    const doctorName = item.doctor_name || "Médico no asignado";
    const date = new Date(item.date_iso).toLocaleDateString("es-ES", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.7}
        onPress={() =>
          navigation.navigate("PrescriptionDetail", { pres: item })
        }
      >
        <View style={styles.cardHeader}>
          <View style={styles.doctorInfo}>
            <Ionicons name="medical" size={20} color="#3b82f6" />
            <Text style={styles.doctorName}>{doctorName}</Text>
          </View>
          <StatusBadge status={item.status} />
        </View>

        <View style={styles.cardBody}>
          <View style={styles.dateContainer}>
            <Ionicons name="calendar" size={14} color="#6b7280" />
            <Text style={styles.date}>{date}</Text>
          </View>

          <Text style={styles.medsLabel} numberOfLines={2}>
            {medsLabel}
          </Text>
        </View>

        <View style={styles.cardActions}>
          <ActionButton
            onPress={() =>
              changeStatus(
                item.id,
                "refill_requested",
                "¿Solicitar refill al médico?"
              )
            }
            color="#3b82f6"
            icon="refresh"
            text="Refill"
          />
          <ActionButton
            onPress={() =>
              changeStatus(
                item.id,
                "paused",
                "¿Pausar temporalmente la receta?"
              )
            }
            color="#f59e0b"
            icon="pause"
            text="Pausar"
          />
          <ActionButton
            onPress={() =>
              changeStatus(item.id, "completed", "¿Marcar como terminada?")
            }
            color="#10b981"
            icon="checkmark"
            text="Terminar"
          />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8fafc" />

      <View style={styles.header}>
        <Text style={styles.title}>Mis Recetas</Text>
        <TouchableOpacity
          style={styles.newButton}
          onPress={() => navigation.navigate("PrescriptionCreate")}
        >
          <Ionicons name="add" size={20} color="white" />
          <Text style={styles.newButtonText}>Nueva Receta</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={prescriptions}
        keyExtractor={(i) => String(i.id)}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={load}
            colors={["#3b82f6"]}
            tintColor="#3b82f6"
          />
        }
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="document-text" size={64} color="#d1d5db" />
            <Text style={styles.emptyStateTitle}>No hay recetas</Text>
            <Text style={styles.emptyStateText}>
              Presiona el botón "Nueva Receta" para agregar tu primera receta
              médica
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
    backgroundColor: "#f8fafc",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#1f2937",
  },
  newButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#3b82f6",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    shadowColor: "#3b82f6",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  newButtonText: {
    color: "white",
    fontWeight: "600",
    marginLeft: 6,
    fontSize: 14,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  card: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: "#f3f4f6",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  doctorInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 12,
  },
  doctorName: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1f2937",
    marginLeft: 8,
    flex: 1,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 20,
  },
  badgeText: {
    color: "white",
    fontWeight: "600",
    fontSize: 12,
    marginLeft: 4,
  },
  cardBody: {
    marginBottom: 16,
  },
  dateContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  date: {
    color: "#6b7280",
    fontSize: 14,
    marginLeft: 6,
  },
  medsLabel: {
    color: "#4b5563",
    fontSize: 15,
    lineHeight: 20,
  },
  cardActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    gap: 6,
  },
  actionButtonText: {
    color: "white",
    fontWeight: "600",
    fontSize: 12,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#6b7280",
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: "#9ca3af",
    textAlign: "center",
    lineHeight: 20,
  },
});
