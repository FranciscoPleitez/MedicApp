import React, { useState, useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Image } from 'react-native';
import { AuthContext } from '../context/AuthContext';

export default function LoginScreen({ navigation }) {
    const { login } = useContext(AuthContext);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('Error', 'Todos los campos son obligatorios');
            return;
        }
        const success = await login(email, password);
        if (!success) {
            Alert.alert('Error', 'Credenciales incorrectas');
            return;
        }
    };

    return (
        <View style={styles.container}>
            {/* Logo y nombre de la app */}
            <View style={styles.header}>
                <Image
                    source={require('../assets/logo.png')} // Asegúrate de poner tu logo en assets
                    style={styles.logo}
                    resizeMode="contain"
                />
            </View>

            {/* Caja de login */}
            <View style={styles.box}>
                <Text style={styles.title}>Inicio de Sesión</Text>

                <TextInput
                    style={styles.input}
                    placeholder="Correo electrónico"
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                />

                <TextInput
                    style={styles.input}
                    placeholder="Contraseña"
                    value={password}
                    secureTextEntry
                    onChangeText={setPassword}
                />

                <TouchableOpacity style={styles.button} onPress={handleLogin}>
                    <Text style={styles.buttonText}>Iniciar Sesión</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.linkContainer}
                    onPress={() => navigation.navigate('Register')}
                >
                    <Text style={styles.linkText}>¿No tienes cuenta? Regístrate</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'flex-start',
        alignItems: 'center',
        backgroundColor: '#F3F4F6',
        padding: 20,
    },
    header: {
        alignItems: 'center',
        marginBottom: 30,
        marginTop: 50, // espacio desde arriba de la pantalla
    },
    logo: {
        width: 120,
        height: 120,
        marginBottom: 10,
    },
    appName: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#1E3A8A',
    },
    box: {
        width: '100%',
        maxWidth: 400,
        backgroundColor: '#FFFFFF',
        borderRadius: 15,
        padding: 25,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 5,
        elevation: 5,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#1E3A8A',
        marginBottom: 25,
        textAlign: 'center',
    },
    input: {
        height: 50,
        borderColor: '#CBD5E1',
        borderWidth: 1,
        borderRadius: 10,
        backgroundColor: '#F9FAFB',
        paddingHorizontal: 15,
        marginBottom: 15,
    },
    button: {
        height: 50,
        backgroundColor: '#1E3A8A',
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        marginVertical: 10,
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: '600',
    },
    linkContainer: {
        marginTop: 10,
        alignItems: 'center',
    },
    linkText: {
        color: '#2563EB',
        fontSize: 16,
        textDecorationLine: 'underline',
    },
});
