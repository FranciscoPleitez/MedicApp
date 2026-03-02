// navigation/CommunicationStack.js
import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import CommunicationScreen from "../screens/CommunicationScreen";

const Stack = createNativeStackNavigator();

export default function CommunicationStack() {
    return (
        <Stack.Navigator
            screenOptions={{
                headerStyle: { backgroundColor: "#1E3A8A" },
                headerTintColor: "#fff",
                headerTitleStyle: { fontWeight: "bold" },
            }}
        >
            <Stack.Screen
                name="Communication"
                component={CommunicationScreen}
                options={{ title: "Comunicación" }}
            />
        </Stack.Navigator>
    );
}
