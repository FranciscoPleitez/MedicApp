// screens/PrescriptionCreateScreen.js
import React, { useContext, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  FlatList,
} from "react-native";
import { AuthContext } from "../context/AuthContext";
import { createPrescriptionWithItems } from "../services/consultasRepo";

export default function PrescriptionCreateScreen({ navigation }) {
  const { user } = useContext(AuthContext);

  const [doctorId, setDoctorId] = useState("");
  const [drug, setDrug] = useState("");
  const [dose, setDose] = useState("");
  const [frequency, setFrequency] = useState("");
  const [duration, setDuration] = useState("");
  const [items, setItems] = useState([]);
  const [instructions, setInstructions] = useState("");

  const addItem = () => {
    if (!drug.trim()) {
      Alert.alert("Falta fármaco");
      return;
    }
    setItems((prev) => [
      ...prev,
      { id: Date.now(), drug: drug.trim(), dose, frequency, duration },
    ]);
    setDrug("");
    setDose("");
    setFrequency("");
    setDuration("");
  };

  const removeItem = (id) =>
    setItems((prev) => prev.filter((i) => i.id !== id));

  const onSubmit = async () => {
    if (items.length === 0) {
      Alert.alert("Agrega al menos un medicamento");
      return;
    }
    const finalEmail =
      user?.email || (user?.uid && `${user.uid}@local.app`) || "anon@example.com";
    const payload = items.map(({ id, ...rest }) => rest);
    try {
      const presId = await createPrescriptionWithItems({
        doctor_id: doctorId ? Number(doctorId) : null,
        user_email: finalEmail,
        date_iso: new Date().toISOString(),
        items: payload,
        instructions,
      });
      Alert.alert("Receta creada", `ID ${presId}`, [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      console.log("Create RX error", e);
      Alert.alert("Error", "No se pudo crear la receta");
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.itemCard}>
      <View style={{ flex: 1 }}>
        <Text style={styles.itemDrug}>{item.drug}</Text>
        <Text style={styles.itemMeta}>
          {[item.dose, item.frequency, item.duration].filter(Boolean).join(" • ")}
        </Text>
      </View>
      <TouchableOpacity onPress={() => removeItem(item.id)} style={styles.removeBtn}>
        <Text style={styles.removeText}>Quitar</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Nueva receta</Text>

      <TextInput
        style={styles.input}
        placeholder="ID del médico (opcional)"
        value={doctorId}
        onChangeText={setDoctorId}
        keyboardType="numeric"
      />

      {/* Caja de agregar medicamentos */}
      <View style={styles.box}>
        <Text style={styles.section}>Agregar medicamento</Text>
        <TextInput
          style={styles.input}
          placeholder="Fármaco"
          value={drug}
          onChangeText={setDrug}
        />
        <TextInput
          style={styles.input}
          placeholder="Dosis (ej. 1 tableta)"
          value={dose}
          onChangeText={setDose}
        />
        <TextInput
          style={styles.input}
          placeholder="Frecuencia (ej. cada 8h)"
          value={frequency}
          onChangeText={setFrequency}
        />
        <TextInput
          style={styles.input}
          placeholder="Duración (ej. 3 días)"
          value={duration}
          onChangeText={setDuration}
        />
        <TouchableOpacity style={styles.addBtn} onPress={addItem}>
          <Text style={styles.addText}>Agregar</Text>
        </TouchableOpacity>

        <FlatList
          data={items}
          keyExtractor={(i) => String(i.id)}
          renderItem={renderItem}
          ListEmptyComponent={
            <Text style={styles.emptyText}>Sin medicamentos</Text>
          }
        />
      </View>

      <TextInput
        style={styles.input}
        placeholder="Instrucciones (opcional)"
        value={instructions}
        onChangeText={setInstructions}
      />

      <TouchableOpacity style={styles.saveBtn} onPress={onSubmit}>
        <Text style={styles.saveText}>Guardar receta</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#f5f5f5" },
  title: { fontSize: 22, fontWeight: "700", marginBottom: 12 },
  section: { fontWeight: "700", fontSize: 16, marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    backgroundColor: "#fff",
  },
  box: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#fff",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  addBtn: {
    backgroundColor: "#34c759",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 12,
  },
  addText: { color: "white", fontWeight: "700", fontSize: 16 },
  itemCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f9f9f9",
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  itemDrug: { fontWeight: "700", fontSize: 16 },
  itemMeta: { color: "#555", marginTop: 2 },
  removeBtn: {
    backgroundColor: "#ff3b30",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  removeText: { color: "white", fontWeight: "600" },
  saveBtn: {
    backgroundColor: "#0a84ff",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },
  saveText: { color: "white", fontWeight: "700", fontSize: 16 },
  emptyText: { textAlign: "center", marginVertical: 12, color: "#555" },
});
