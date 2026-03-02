// navigation/ForoStack.js
import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import ForoScreen from "../screens/ForoScreen";

const Stack = createNativeStackNavigator();

export default function ForoStack() {
    return (
        <Stack.Navigator
            screenOptions={{
                headerStyle: { backgroundColor: "#1E3A8A" },
                headerTintColor: "#fff",
                headerTitleStyle: { fontWeight: "bold" },
            }}
        >
            <Stack.Screen
                name="Foro"
                component={ForoScreen}
                options={{ title: "Foro" }}
            />
        </Stack.Navigator>
    );
}
