import React, { useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { AuthContext } from '../context/AuthContext';

export default function HomeScreen() {
  const { user, logout } = useContext(AuthContext);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Header */}
      <Text style={styles.welcome}>¡Bienvenido, {user?.name}!</Text>

      {/* Tarjeta de correo */}
      <View style={styles.card}>
        <Text style={styles.label}>Correo electrónico</Text>
        <Text style={styles.value}>{user?.email}</Text>
      </View>

      {/* Tarjeta de Edad */}
      <View style={styles.card}>
        <Text style={styles.label}>Edad</Text>
        <Text style={styles.value}>{user?.medicalData?.edad || 'No registrada'}</Text>
      </View>

      {/* Tarjeta de Género */}
      <View style={styles.card}>
        <Text style={styles.label}>Género</Text>
        <Text style={styles.value}>{user?.medicalData?.genero || 'No registrado'}</Text>
      </View>

      {/* Tarjeta con mapa */}
      <View style={styles.mapContainer}>
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: 13.6929,
            longitude: -89.2182,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
          }}
        >
          <Marker
            coordinate={{ latitude: 13.6929, longitude: -89.2182 }}
            title="Mapa Incorporado"
            description="Ubicación Doctores"
          />
        </MapView>
      </View>



      {/* Botón de cerrar sesión */}
      <TouchableOpacity style={styles.logoutButton} onPress={logout}>
        <Text style={styles.logoutText}>Cerrar sesión</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#F3F4F6',
  },
  welcome: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1E3A8A',
    marginBottom: 25,
    textAlign: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 20,
    marginVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 5,
  },
  value: {
    fontSize: 18,
    color: '#1E3A8A',
  },
  mapContainer: {
    width: '100%',
    maxWidth: 400,
    height: 300,
    marginTop: 20,
    borderRadius: 15,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
  },
  map: {
    width: '100%',
    height: '100%',
  },
  logoutButton: {
    marginTop: 30,
    backgroundColor: '#DC3545',
    borderRadius: 12,
    paddingVertical: 15,
    paddingHorizontal: 40,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  logoutText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
});
