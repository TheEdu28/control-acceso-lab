import React, { useState, useEffect } from "react";
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from "react-native";

import api from "../api/api";

export default function LoginScreen({ navigation }) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isError, setIsError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Auto-cerrar notificación de error después de 3 segundos
  useEffect(() => {
    if (isError) {
      const timer = setTimeout(() => {
        setIsError(false);
        setErrorMessage("");
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isError]);

  const login = async () => {
    // Limpiar errores previos
    setIsError(false);
    setErrorMessage("");

    if (!username.trim() || !email.trim() || !password.trim()) {
      setIsError(true);
      setErrorMessage("Por favor completa todos los campos");
      return;
    }

    try {
      const response = await api.post("/auth/login", { username, email, password });
      console.log("Login exitoso:", response.status);
      navigation.navigate("TwoFA", { username });
    } catch (error) {
      console.error("Error completo al iniciar sesión:", error);
      console.error("Error response:", error.response?.data);
      console.error("Error status:", error.response?.status);
      
      // Mostrar alert con el error del backend
      if (error.response?.data?.error) {
        Alert.alert("Error", error.response.data.error);
      }
      
      setIsError(true);
      const errorMsg = error.response?.data?.error || error.response?.data?.message;
      
      let displayMessage = "";
      
      if (error.response?.status === 401 || error.response?.status === 400) {
        displayMessage = "Usuario o contraseña incorrectos";
      } else if (error.response?.status === 404) {
        displayMessage = "Usuario no encontrado";
      } else if (errorMsg) {
        displayMessage = errorMsg;
      } else if (!error.response) {
        displayMessage = "No se pudo conectar con el servidor";
      } else {
        displayMessage = "Ocurrió un error al iniciar sesión";
      }
      
      setErrorMessage(displayMessage);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 30 : 10}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
      <View style={styles.card}>
        <Text style={styles.title}>Laboratorio Access</Text>
        <Text style={styles.subtitle}>Iniciar Sesión</Text>
        
        {errorMessage ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>⚠️ {errorMessage}</Text>
          </View>
        ) : null}
        
        <TextInput 
          style={[styles.input, isError && styles.inputError]}
          placeholder="Usuario" 
          value={username}
          onChangeText={(text) => {
            setUsername(text);
            setIsError(false);
            setErrorMessage("");
          }}
          autoCapitalize="none"
        />
        
        <TextInput 
          style={[styles.input, isError && styles.inputError]}
          placeholder="Correo electrónico" 
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            setIsError(false);
            setErrorMessage("");
          }}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        
        <View style={[styles.passwordContainer, isError && styles.passwordContainerError]}>
          <TextInput 
            style={styles.passwordInput}
            placeholder="Contraseña" 
            value={password}
            secureTextEntry={!showPassword}
            onChangeText={(text) => {
              setPassword(text);
              setIsError(false);
              setErrorMessage("");
            }}
            autoCapitalize="none"
            onSubmitEditing={login}
            returnKeyType="done"
          />
          <TouchableOpacity 
            style={styles.eyeButton}
            onPress={() => setShowPassword(!showPassword)}
          >
            <Text style={styles.eyeIcon}>{showPassword ? '👁️' : '👁️‍🗨️'}</Text>
          </TouchableOpacity>
        </View>
        
        <TouchableOpacity style={styles.button} onPress={login}>
          <Text style={styles.buttonText}>Iniciar Sesión</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.linkButton} 
          onPress={() => navigation.navigate("Register")}
        >
          <Text style={styles.linkText}>¿No tienes cuenta? Regístrate</Text>
        </TouchableOpacity>
      </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 30,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
  },
  input: {
    backgroundColor: '#f9f9f9',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    marginBottom: 15,
  },
  inputError: {
    borderColor: '#FF3B30',
    backgroundColor: '#FFEBEE',
  },
  errorContainer: {
    backgroundColor: '#FFEBEE',
    borderLeftWidth: 4,
    borderLeftColor: '#FF3B30',
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
  },
  errorText: {
    color: '#D32F2F',
    fontSize: 14,
    fontWeight: '500',
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginBottom: 15,
  },
  passwordContainerError: {
    borderColor: '#FF3B30',
    backgroundColor: '#FFEBEE',
  },
  passwordInput: {
    flex: 1,
    padding: 15,
    fontSize: 16,
  },
  eyeButton: {
    padding: 15,
  },
  eyeIcon: {
    fontSize: 20,
  },
  button: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  linkButton: {
    marginTop: 20,
    padding: 10,
    alignItems: 'center',
  },
  linkText: {
    color: '#007AFF',
    fontSize: 14,
  },
});