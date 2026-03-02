// context/AuthContext.js
import React, { createContext, useState, useEffect } from 'react';
import { auth, db } from '../config/firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { setDoc, doc, getDoc } from 'firebase/firestore';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);

    // Maneja el estado de usuario con Firebase
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                // Carga info extra de Firestore
                const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
                setUser({ uid: firebaseUser.uid, ...userDoc.data() });
            } else {
                setUser(null);
            }
        });
        return unsubscribe;
    }, []);

    const register = async (name, email, password, medicalData) => {
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const uid = userCredential.user.uid;
            await setDoc(doc(db, "users", uid), {
                name,
                email,
                medicalData
            });
            // Se actualiza el estado user
            setUser({ uid, name, email, medicalData });
        } catch (error) {
            alert(error.message);
        }
    };

    const login = async (email, password) => {
        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            const uid = userCredential.user.uid;
            const userDoc = await getDoc(doc(db, "users", uid));
            setUser({ uid, ...userDoc.data() });
            return true;
        } catch (error) {
            alert(error.message);
            return false;
        }
    };

    const logout = async () => {
        await signOut(auth);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, register, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
