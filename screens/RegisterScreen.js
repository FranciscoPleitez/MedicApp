import React, { useState, useContext } from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet, Text, Alert, Image } from 'react-native';
import { AuthContext } from '../context/AuthContext';
import { Picker } from '@react-native-picker/picker';

export default function RegisterScreen({ navigation }) {
    const { register } = useContext(AuthContext);

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [edad, setEdad] = useState('');
    const [genero, setGenero] = useState('');

    const handleRegister = async () => {
        if (!name || !email || !password || !edad || !genero) {
            Alert.alert('Error', 'Por favor completa todos los campos');
            return;
        }
        await register(name, email, password, { edad, genero });
        Alert.alert('Registro exitoso', 'Tu cuenta ha sido creada correctamente');
        navigation.navigate('Login');
    };
    
    return (
        <View style={styles.container}>
            {/* Logo y nombre de la app */}
            <View style={styles.header}>
                <Image
                    source={require('../assets/logo.png')}
                    style={styles.logo}
                    resizeMode="contain"
                />
            </View>

            {/* Caja de registro */}
            <View style={styles.box}>
                <Text style={styles.title}>Registro</Text>

                <TextInput
                    style={styles.input}
                    placeholder="Nombre completo"
                    value={name}
                    onChangeText={setName}
                />

                <TextInput
                    style={styles.input}
                    placeholder="Correo electrónico"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                />

                <TextInput
                    style={styles.input}
                    placeholder="Contraseña"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                />

                <TextInput
                    style={styles.input}
                    placeholder="Edad"
                    value={edad}
                    onChangeText={setEdad}
                    keyboardType="numeric"
                />

                {/* Picker de género */}
                <View style={styles.pickerContainer}>
                    <Picker
                        selectedValue={genero}
                        onValueChange={(itemValue) => setGenero(itemValue)}
                        style={styles.picker}
                    >
                        <Picker.Item label="Selecciona género" value="" />
                        <Picker.Item label="Hombre" value="Hombre" />
                        <Picker.Item label="Mujer" value="Mujer" />
                    </Picker>
                </View>

                <TouchableOpacity style={styles.button} onPress={handleRegister}>
                    <Text style={styles.buttonText}>Registrarse</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.linkContainer}
                    onPress={() => navigation.navigate('Login')}
                >
                    <Text style={styles.linkText}>¿Ya tienes cuenta? Inicia sesión</Text>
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
        marginTop: 50,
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
    pickerContainer: {
        borderWidth: 1,
        borderColor: '#CBD5E1',
        borderRadius: 10,
        marginBottom: 15,
        overflow: 'hidden',
        backgroundColor: '#F9FAFB',
    },
    picker: {
        height: 50,
        width: '100%',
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
