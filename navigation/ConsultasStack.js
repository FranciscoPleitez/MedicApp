// navigation/ConsultasStack.js
import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import DoctorsSearchScreen from "../screens/DoctorsSearchScreen";
import DoctorDetailScreen from "../screens/DoctorDetailScreen";
import AppointmentFormScreen from "../screens/AppointmentFormScreen";
import AppointmentsListScreen from "../screens/AppointmentsListScreen";
import PrescriptionsListScreen from "../screens/PrescriptionsListScreen";
import PrescriptionCreateScreen from "../screens/PrescriptionCreateScreen";
import PrescriptionDetailScreen from "../screens/PrescriptionDetailScreen";

const Stack = createNativeStackNavigator();
export default function ConsultasStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: "#1E3A8A" },
        headerTintColor: "#fff",
        headerTitleStyle: { fontWeight: "bold" },
      }}
    >
      <Stack.Screen
        name="DoctorsSearch"
        component={DoctorsSearchScreen}
        options={{ title: "Consultas" }}
      />
      <Stack.Screen
        name="DoctorDetail"
        component={DoctorDetailScreen}
        options={{ title: "Detalle médico" }}
      />
      <Stack.Screen
        name="AppointmentForm"
        component={AppointmentFormScreen}
        options={{ title: "Agendar cita" }}
      />
      <Stack.Screen
        name="AppointmentsList"
        component={AppointmentsListScreen}
        options={{ title: "Mis citas" }}
      />
      <Stack.Screen
        name="PrescriptionsList"
        component={PrescriptionsListScreen}
        options={{ title: "Recetas" }}
      />
      <Stack.Screen
        name="PrescriptionCreate"
        component={PrescriptionCreateScreen}
        options={{ title: "Nueva receta" }}
      />
      <Stack.Screen
        name="PrescriptionDetail"
        component={PrescriptionDetailScreen}
        options={{ title: "Detalle receta" }}
      />
    </Stack.Navigator>
  );
}
