import React, { useState, useEffect } from "react";
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from "react-native";
import api from "../api/api";

export default function RegisterScreen({ navigation }) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [qrCode, setQrCode] = useState(null);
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

  const validateForm = () => {
    setIsError(false);
    setErrorMessage("");

    if (!username.trim() || !email.trim() || !password.trim()) {
      setIsError(true);
      setErrorMessage("Todos los campos son obligatorios");
      return false;
    }

    if (username.length < 3) {
      setIsError(true);
      setErrorMessage("El usuario debe tener al menos 3 caracteres");
      return false;
    }

    if (!/^[a-zA-Z0-9_.-]{3,30}$/.test(username)) {
      setIsError(true);
      setErrorMessage("El usuario debe tener 3-30 caracteres y solo usar letras, números, ., _ o -");
      return false;
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setIsError(true);
      setErrorMessage("Ingresa un correo electrónico válido");
      return false;
    }

    const strongPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,72}$/;
    if (!strongPassword.test(password)) {
      setIsError(true);
      setErrorMessage("La contraseña debe tener 8-72 caracteres, incluir mayúscula, minúscula y número");
      return false;
    }

    return true;
  };

  const register = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      const res = await api.post("/auth/register", { username, email, password });
      
      setQrCode(res.data.qr); // Guardar el QR para mostrarlo
      console.log("QR Code:", res.data.qr);
      console.log("Registro exitoso, mostrando QR...");

    } catch (err) {
      console.error("Error al registrar:", err);
      const errorMsg = err.response?.data?.error || err.response?.data?.message;
      
      setIsError(true);
      
      if (err.response?.status === 409 || errorMsg?.includes("existe")) {
        setErrorMessage("Este usuario ya existe. Intenta con otro nombre");
      } else if (errorMsg) {
        setErrorMessage(errorMsg);
      } else {
        setErrorMessage("No se pudo conectar con el servidor");
      }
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
        <Text style={styles.title}>Crear Cuenta</Text>
        <Text style={styles.subtitle}>Regístrate para acceder al laboratorio</Text>
        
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
            placeholder="Contraseña (8+, mayúscula, minúscula y número)" 
            value={password}
            secureTextEntry={!showPassword}
            onChangeText={(text) => {
              setPassword(text);
              setIsError(false);
              setErrorMessage("");
            }}
            autoCapitalize="none"
          />
          <TouchableOpacity 
            style={styles.eyeButton}
            onPress={() => setShowPassword(!showPassword)}
          >
            <Text style={styles.eyeIcon}>{showPassword ? '👁️' : '👁️‍🗨️'}</Text>
          </TouchableOpacity>
        </View>
        
        <TouchableOpacity style={styles.button} onPress={register}>
          <Text style={styles.buttonText}>Registrarse</Text>
        </TouchableOpacity>

        {qrCode && (
          <View style={styles.qrContainer}>
            <View style={styles.successBanner}>
              <Text style={styles.successText}>✓ ¡Registro Exitoso!</Text>
            </View>
            <Text style={styles.qrTitle}>Escanea este código QR:</Text>
            <Image 
              source={{ uri: qrCode }} 
              style={styles.qrImage}
              resizeMode="contain"
            />
            <Text style={styles.qrSubtitle}>
              Usa Google Authenticator o Authy
            </Text>
            <TouchableOpacity 
              style={styles.continueButton}
              onPress={() => navigation.navigate("TwoFA", { username })}
            >
              <Text style={styles.continueButtonText}>Continuar al 2FA →</Text>
            </TouchableOpacity>
          </View>
        )}

        <TouchableOpacity 
          style={styles.linkButton} 
          onPress={() => navigation.navigate("Login")}
        >
          <Text style={styles.linkText}>¿Ya tienes cuenta? Inicia sesión</Text>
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
    fontSize: 16,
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
    backgroundColor: '#34C759',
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
  qrContainer: {
    marginTop: 25,
    marginBottom: 10,
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
  },
  successBanner: {
    backgroundColor: '#D4EDDA',
    borderLeftWidth: 4,
    borderLeftColor: '#34C759',
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
    width: '100%',
  },
  successText: {
    color: '#155724',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  continueButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    padding: 14,
    marginTop: 10,
    width: '100%',
  },
  continueButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  qrTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  qrImage: {
    width: 200,
    height: 200,
    marginBottom: 10,
  },
  qrSubtitle: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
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