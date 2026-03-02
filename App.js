// App.js
import React, { useEffect } from "react";
import { AuthProvider } from "./context/AuthContext";
import AppNavigator from "./navigation/AppNavigator";
import { ConsultasProvider } from "./context/ConsultasContext";
import { initDatabase } from "./services/database"; // ← ÚNICO QUE NECESITAS

export default function App() {
  useEffect(() => {
    (async () => {
      try {
        // ÚNICA inicialización de DB - maneja todo internamente
        await initDatabase();
        console.log("🚀 App y DB inicializadas correctamente");
      } catch (e) {
        console.error("💥 Error inicializando app/DB:", e);
        Alert.alert(
          "Error",
          "No se pudo inicializar la base de datos. Revisa la conexión."
        );
      }
    })();
  }, []);

  return (
    <AuthProvider>
      <ConsultasProvider>
        <AppNavigator />
      </ConsultasProvider>
    </AuthProvider>
  );
}
