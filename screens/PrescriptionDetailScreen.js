// screens/PrescriptionDetailScreen.js
import React, { useContext, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  SafeAreaView,
  StatusBar,
} from "react-native";
import * as Clipboard from "expo-clipboard";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system";
import { Ionicons } from "@expo/vector-icons";
import { ConsultasContext } from "../context/ConsultasContext";
import { listPrescriptionItems } from "../services/consultasRepo";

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
      <Ionicons name={config.icon} size={14} color="white" />
      <Text style={styles.badgeText}>{config.label}</Text>
    </View>
  );
}

function ActionButton({ onPress, color, text, style }) {
  return (
    <TouchableOpacity
      style={[styles.actionButton, { backgroundColor: color }, style]}
      onPress={onPress}
    >
      <Text style={styles.actionButtonText}>{text}</Text>
    </TouchableOpacity>
  );
}

function MedicationCard({ medication, index }) {
  return (
    <View style={styles.medicationCard}>
      <View style={styles.medicationHeader}>
        <View style={styles.medicationNumber}>
          <Text style={styles.medicationNumberText}>{index + 1}</Text>
        </View>
        <Text style={styles.medicationName}>
          {medication.drug || "Medicamento"}
        </Text>
      </View>

      <View style={styles.medicationDetails}>
        {medication.dose && (
          <View style={styles.detailItem}>
            <Ionicons name="fitness" size={14} color="#6b7280" />
            <Text style={styles.detailText}>{medication.dose}</Text>
          </View>
        )}
        {medication.frequency && (
          <View style={styles.detailItem}>
            <Ionicons name="repeat" size={14} color="#6b7280" />
            <Text style={styles.detailText}>{medication.frequency}</Text>
          </View>
        )}
        {medication.duration && (
          <View style={styles.detailItem}>
            <Ionicons name="calendar" size={14} color="#6b7280" />
            <Text style={styles.detailText}>{medication.duration}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

export default function PrescriptionDetailScreen({ route, navigation }) {
  const { pres } = route.params;
  const { updatePrescription } = useContext(ConsultasContext);

  const [items, setItems] = useState([]);
  const [status, setStatus] = useState(pres.status);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const rows = await listPrescriptionItems(pres.id);
      setItems(rows);
    } catch (error) {
      Alert.alert("Error", "No se pudieron cargar los medicamentos");
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [pres.id]);

  useEffect(() => {
    setStatus(pres.status);
  }, [pres.status]);

  const changeStatus = async (newStatus, msg) => {
    try {
      const success = await updatePrescription(pres.id, { status: newStatus });
      if (success) {
        setStatus(newStatus);
        if (msg) Alert.alert("Éxito", msg);
      } else {
        Alert.alert("Error", "No se pudo actualizar el estado");
      }
    } catch (error) {
      Alert.alert("Error", "No se pudo actualizar el estado");
    }
  };

  const toText = () => {
    const head = [
      `Receta #${pres.id}`,
      `Doctor: ${pres.doctor_name ?? "No asignado"}`,
      `Fecha: ${new Date(pres.date_iso).toLocaleDateString("es-ES", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })}`,
      `Estado: ${status}`,
      pres.instructions ? `Instrucciones: ${pres.instructions}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const meds = items.length
      ? items
          .map(
            (m, i) =>
              `${i + 1}. ${m.drug}${m.dose ? ` — ${m.dose}` : ""}${
                m.frequency ? ` — ${m.frequency}` : ""
              }${m.duration ? ` — ${m.duration}` : ""}`
          )
          .join("\n")
      : (() => {
          try {
            const arr = pres.meds_json ? JSON.parse(pres.meds_json) : [];
            return arr
              .map(
                (m, i) =>
                  `${i + 1}. ${m.drug}${m.dose ? ` — ${m.dose}` : ""}${
                    m.frequency ? ` — ${m.frequency}` : ""
                  }${m.duration ? ` — ${m.duration}` : ""}`
              )
              .join("\n");
          } catch {
            return "";
          }
        })();

    return `${head}\n\nMedicamentos:\n${meds || "-"}`;
  };

  const copyToClipboard = async () => {
    try {
      await Clipboard.setStringAsync(toText());
      Alert.alert("Copiado", "Contenido copiado al portapapeles");
    } catch (error) {
      Alert.alert("Error", "No se pudo copiar al portapapeles");
    }
  };

  const shareText = async () => {
    const content = toText();
    const fileUri = FileSystem.cacheDirectory + `receta_${pres.id}.txt`;
    try {
      await FileSystem.writeAsStringAsync(fileUri, content, {
        encoding: FileSystem.EncodingType.UTF8,
      });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, {
          mimeType: "text/plain",
          dialogTitle: `Receta #${pres.id}`,
          UTI: "public.plain-text",
        });
      } else {
        await Clipboard.setStringAsync(content);
        Alert.alert(
          "Compartir",
          "No hay extensión de compartir; se copió el contenido."
        );
      }
    } catch (error) {
      await Clipboard.setStringAsync(content);
      Alert.alert(
        "Compartir",
        "No se pudo compartir el archivo; se copió el contenido."
      );
    } finally {
      try {
        await FileSystem.deleteAsync(fileUri, { idempotent: true });
      } catch {}
    }
  };

  const getMedications = () => {
    if (items.length > 0) return items;

    try {
      return pres.meds_json ? JSON.parse(pres.meds_json) : [];
    } catch {
      return [];
    }
  };

  const medications = getMedications();
  const doctorName = pres.doctor_name || "Médico no asignado";
  const formattedDate = new Date(pres.date_iso).toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8fafc" />

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#374151" />
          </TouchableOpacity>
          <Text style={styles.title}>Detalle de Receta</Text>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoHeader}>
            <View style={styles.prescriptionId}>
              <Ionicons name="document-text" size={20} color="#3b82f6" />
              <Text style={styles.prescriptionIdText}>#{pres.id}</Text>
            </View>
            <StatusBadge status={status} />
          </View>

          <View style={styles.doctorInfo}>
            <Ionicons name="medical" size={20} color="#10b981" />
            <Text style={styles.doctorName}>{doctorName}</Text>
          </View>

          <View style={styles.dateInfo}>
            <Ionicons name="calendar" size={18} color="#6b7280" />
            <Text style={styles.dateText}>{formattedDate}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Medicamentos</Text>
          {loading ? (
            <Text style={styles.loadingText}>Cargando medicamentos...</Text>
          ) : medications.length > 0 ? (
            medications.map((medication, index) => (
              <MedicationCard
                key={medication.id || index}
                medication={medication}
                index={index}
              />
            ))
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="medical" size={48} color="#d1d5db" />
              <Text style={styles.emptyStateText}>
                No hay medicamentos registrados
              </Text>
            </View>
          )}
        </View>

        {pres.instructions && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Instrucciones</Text>
            <View style={styles.instructionsCard}>
              <Ionicons name="information-circle" size={20} color="#3b82f6" />
              <Text style={styles.instructionsText}>{pres.instructions}</Text>
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Acciones</Text>
          <View style={styles.actionsGrid}>
            <ActionButton
              onPress={() =>
                changeStatus("refill_requested", "Solicitud de refill enviada")
              }
              color="#3b82f6"
              text="Solicitar Refill"
              style={styles.actionButtonFlex}
            />
            <ActionButton
              onPress={() => changeStatus("paused", "Receta pausada")}
              color="#f59e0b"
              text="Pausar"
              style={styles.actionButtonFlex}
            />
            <ActionButton
              onPress={() =>
                changeStatus("completed", "Receta marcada como terminada")
              }
              color="#10b981"
              text="Terminar"
              style={styles.actionButtonFlex}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Compartir</Text>
          <View style={styles.shareActions}>
            <ActionButton
              onPress={copyToClipboard}
              color="#6b7280"
              text="Copiar"
              style={styles.actionButtonFlex}
            />
            <ActionButton
              onPress={shareText}
              color="#8b5cf6"
              text="Compartir"
              style={styles.actionButtonFlex}
            />
          </View>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#f8fafc",
  },
  backButton: {
    padding: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1f2937",
  },
  headerSpacer: {
    width: 32,
  },
  infoCard: {
    backgroundColor: "white",
    margin: 16,
    padding: 20,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: "#f3f4f6",
  },
  infoHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  prescriptionId: {
    flexDirection: "row",
    alignItems: "center",
  },
  prescriptionIdText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1f2937",
    marginLeft: 8,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  badgeText: {
    color: "white",
    fontWeight: "600",
    fontSize: 12,
    marginLeft: 4,
  },
  doctorInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  doctorName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
    marginLeft: 8,
  },
  dateInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  dateText: {
    fontSize: 14,
    color: "#6b7280",
    marginLeft: 8,
  },
  section: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1f2937",
    marginBottom: 12,
  },
  medicationCard: {
    backgroundColor: "white",
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#f3f4f6",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  medicationHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  medicationNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#3b82f6",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  medicationNumberText: {
    color: "white",
    fontSize: 12,
    fontWeight: "700",
  },
  medicationName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1f2937",
    flex: 1,
  },
  medicationDetails: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  detailText: {
    fontSize: 12,
    color: "#6b7280",
    marginLeft: 4,
  },
  loadingText: {
    textAlign: "center",
    color: "#6b7280",
    fontStyle: "italic",
    padding: 20,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
    backgroundColor: "white",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#f3f4f6",
  },
  emptyStateText: {
    marginTop: 12,
    color: "#6b7280",
    fontSize: 14,
  },
  instructionsCard: {
    flexDirection: "row",
    backgroundColor: "white",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#f3f4f6",
  },
  instructionsText: {
    flex: 1,
    marginLeft: 12,
    color: "#4b5563",
    lineHeight: 20,
  },
  actionsGrid: {
    flexDirection: "row",
    gap: 8,
  },
  shareActions: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    minHeight: 52,
  },
  actionButtonFlex: {
    flex: 1,
  },
  actionButtonText: {
    color: "white",
    fontWeight: "600",
    fontSize: 14,
    textAlign: "center",
  },
  bottomSpacer: {
    height: 20,
  },
});
