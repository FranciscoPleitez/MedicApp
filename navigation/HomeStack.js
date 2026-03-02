// navigation/HomeStack.js
import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import HomeScreen from '../screens/HomeScreen';
import CommunicationScreen from '../screens/CommunicationScreen';
import ForoScreen from '../screens/ForoScreen';


const Stack = createNativeStackNavigator();

export default function HomeStack() {
    return (
        <Stack.Navigator
            screenOptions={{
                headerStyle: { backgroundColor: "#1E3A8A" },
                headerTintColor: "#fff",
                headerTitleStyle: { fontWeight: "bold" },
            }}
        >
            <Stack.Screen
                name="Home"
                component={HomeScreen}
                options={{ title: "Inicio" }}
            />
            <Stack.Screen
                name="Communication"
                component={CommunicationScreen}
                options={{ title: "Comunicación" }}
            />
            <Stack.Screen
                name="Foro"
                component={ForoScreen}
                options={{ title: "Foro" }}
            />
        </Stack.Navigator>
    );
}
