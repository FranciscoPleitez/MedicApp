import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";

import HomeStack from "./HomeStack"; // Stack con Home y navegación interna
import ConsultasStack from "./ConsultasStack";
import CommunicationStack from "./CommunicationStack";
import ForoStack from "./ForoStack";


const Tab = createBottomTabNavigator();

export default function HomeTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ color, size }) => {
          let iconName;
          if (route.name === "Home") iconName = "home-outline";
          else if (route.name === "Consultas") iconName = "medkit-outline";
          else if (route.name === "Comunicacion") iconName = "chatbubble-outline";
          else if (route.name === "Foro") iconName = "people-outline";
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: "#007bff",
        tabBarInactiveTintColor: "gray",
      })}
    >
      <Tab.Screen name="Home" component={HomeStack} />
      <Tab.Screen name="Consultas" component={ConsultasStack} />
      <Tab.Screen name="Comunicacion" component={CommunicationStack} />
      <Tab.Screen name="Foro" component={ForoStack}/>
    </Tab.Navigator>
  );
}
