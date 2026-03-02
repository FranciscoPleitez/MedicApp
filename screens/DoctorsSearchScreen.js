import React, { useContext, useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { ConsultasContext } from "../context/ConsultasContext";

export default function DoctorsSearchScreen({ navigation }) {
  const { filters, setFilters, searchDoctors } = useContext(ConsultasContext);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const runSearch = async () => {
    setLoading(true);
    const rows = await searchDoctors(filters);
    setData(rows);
    setLoading(false);
  };

  const [cooldown, setCooldown] = useState(false);
  const onSearchPress = () => {
    if (cooldown) return;
    setCooldown(true);
    runSearch();
    setTimeout(() => setCooldown(false), 600);
  };

  useEffect(() => {
    runSearch();
  }, []);

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate("DoctorDetail", { id: item.id })}
    >
      <Text style={styles.name}>{item.name}</Text>
      <Text style={styles.info}>
        {item.specialty} • {item.city}
      </Text>
      <Text style={styles.info}>
        Idioma: {item.language} • Rating: {item.rating?.toFixed?.(1) ?? item.rating}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Buscar médicos</Text>

      {/* Inputs de filtros */}
      <TextInput
        style={styles.input}
        placeholder="Especialidad (Cardiología, Pediatría...)"
        value={filters.specialty}
        onChangeText={(t) => setFilters({ ...filters, specialty: t })}
      />
      <TextInput
        style={styles.input}
        placeholder="Ciudad (San Salvador, San salvador...)"
        value={filters.city}
        onChangeText={(t) => setFilters({ ...filters, city: t })}
      />
      <TextInput
        style={styles.input}
        placeholder="Idioma (Español, Inglés...)"
        value={filters.language}
        onChangeText={(t) => setFilters({ ...filters, language: t })}
      />

      {/* Botones de acción */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.button, loading && { opacity: 0.7 }]}
          onPress={onSearchPress}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? "Buscando..." : "Buscar"}
          </Text>
        </TouchableOpacity>

        <View style={styles.linkContainer}>
          <TouchableOpacity onPress={() => navigation.navigate("AppointmentsList")}>
            <Text style={styles.linkText}>Ver mis citas</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate("PrescriptionsList")}>
            <Text style={styles.linkText}>Mis recetas</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Lista de resultados */}
      <FlatList
        data={data}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Sin resultados</Text>
        }
        contentContainerStyle={{ paddingBottom: 30 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#F3F4F6",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1E3A8A",
    marginBottom: 15,
  },
  input: {
    height: 45,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    paddingHorizontal: 12,
    marginBottom: 10,
    backgroundColor: "#FFFFFF",
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
    flexWrap: "wrap",
  },
  button: {
    backgroundColor: "#0a84ff",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonText: { color: "white", fontWeight: "600", fontSize: 16 },
  linkContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  linkText: {
    color: "#0a84ff",
    fontWeight: "600",
    marginLeft: 12,
    marginBottom: 8,
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  name: {
    fontWeight: "700",
    fontSize: 16,
    marginBottom: 4,
    color: "#1E3A8A",
  },
  info: {
    fontSize: 14,
    color: "#374151",
  },
  emptyText: {
    textAlign: "center",
    marginTop: 20,
    color: "#6B7280",
    fontStyle: "italic",
  },
});
