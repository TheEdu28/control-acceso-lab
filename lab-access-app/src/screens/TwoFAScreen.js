import React, { useState, useRef } from "react";
import { View, TextInput, Text, StyleSheet, TouchableOpacity } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import api from "../api/api";

export default function TwoFAScreen({ route, navigation }) {
  const { username } = route.params;
  const [codes, setCodes] = useState(['', '', '', '', '', '']);
  const [isError, setIsError] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const inputRefs = useRef([]);

  const handleChange = (text, index) => {
    // Solo permitir números
    const numericText = text.replace(/[^0-9]/g, '');
    
    if (numericText.length > 1) return;

    const newCodes = [...codes];
    newCodes[index] = numericText;
    setCodes(newCodes);
    setIsError(false);
    setIsSuccess(false);

    // Auto-focus en el siguiente input
    if (numericText && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && !codes[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = () => {
    verify();
  };

  const verify = async () => {
    const token = codes.join('');
    
    if (token.length !== 6) {
      setIsError(true);
      return;
    }

    try {
      console.log("Verificando 2FA con token:", token);
      const res = await api.post("/auth/verify-2fa", { username, token });
      console.log("2FA exitoso");
      console.log("JWT recibido:", res.data.token);
      setIsSuccess(true);
      
      // Guardar el token en AsyncStorage
      await AsyncStorage.setItem("token", res.data.token);
      console.log("Token guardado en AsyncStorage");
      
      // Verificar que se guardó
      const savedToken = await AsyncStorage.getItem("token");
      console.log("Token verificado en AsyncStorage:", savedToken ? "Sí existe" : "No existe");
      
      // Navegar automáticamente al Dashboard después de un breve delay
      setTimeout(() => {
        navigation.reset({
          index: 0,
          routes: [{ name: 'Dashboard', params: { jwt: res.data.token } }],
        });
      }, 500);
    } catch (error) {
      console.error("Error al verificar 2FA:", error);
      console.error("Error response:", error.response?.data);
      setIsError(true);
      setIsSuccess(false);
      
      // Limpiar los códigos para permitir reintentar
      setCodes(['', '', '', '', '', '']);
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Verificación 2FA</Text>
        <Text style={styles.subtitle}>Ingresa el código de tu aplicación autenticadora</Text>
        
        {isError && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>⚠️ Código incorrecto. Verifica en tu app autenticadora</Text>
          </View>
        )}
        
        {isSuccess && (
          <View style={styles.successContainer}>
            <Text style={styles.successText}>✓ ¡Código correcto! Redirigiendo...</Text>
          </View>
        )}
        
        <View style={styles.codeContainer}>
          <View style={styles.codeGroup}>
            {codes.slice(0, 3).map((code, index) => (
              <TextInput
                key={index}
                ref={ref => inputRefs.current[index] = ref}
                style={[
                  styles.codeInput,
                  isError && styles.codeInputError,
                  isSuccess && styles.codeInputSuccess,
                ]}
                value={code}
                onChangeText={(text) => handleChange(text, index)}
                onKeyPress={(e) => handleKeyPress(e, index)}
                keyboardType="number-pad"
                maxLength={1}
                selectTextOnFocus
              />
            ))}
          </View>
          
          <View style={styles.codeSeparator} />
          
          <View style={styles.codeGroup}>
            {codes.slice(3, 6).map((code, index) => {
              const actualIndex = index + 3;
              return (
                <TextInput
                  key={actualIndex}
                  ref={ref => inputRefs.current[actualIndex] = ref}
                  style={[
                    styles.codeInput,
                    isError && styles.codeInputError,
                    isSuccess && styles.codeInputSuccess,
                  ]}
                  value={code}
                  onChangeText={(text) => handleChange(text, actualIndex)}
                  onKeyPress={(e) => handleKeyPress(e, actualIndex)}
                  onSubmitEditing={actualIndex === 5 ? handleSubmit : undefined}
                  keyboardType="number-pad"
                  maxLength={1}
                  selectTextOnFocus
                  returnKeyType={actualIndex === 5 ? "done" : "next"}
                />
              );
            })}
          </View>
        </View>
        
        <TouchableOpacity style={styles.button} onPress={verify}>
          <Text style={styles.buttonText}>Verificar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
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
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
  },
  errorContainer: {
    backgroundColor: '#FFEBEE',
    borderLeftWidth: 4,
    borderLeftColor: '#FF3B30',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  errorText: {
    color: '#D32F2F',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  successContainer: {
    backgroundColor: '#D4EDDA',
    borderLeftWidth: 4,
    borderLeftColor: '#34C759',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  successText: {
    color: '#155724',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  codeContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 25,
  },
  codeGroup: {
    flexDirection: 'row',
    gap: 10,
  },
  codeSeparator: {
    width: 20,
  },
  codeInput: {
    width: 50,
    height: 60,
    backgroundColor: '#f9f9f9',
    borderWidth: 2,
    borderColor: '#ddd',
    borderRadius: 8,
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#333',
  },
  codeInputError: {
    borderColor: '#FF3B30',
    backgroundColor: '#FFEBEE',
  },
  codeInputSuccess: {
    borderColor: '#34C759',
    backgroundColor: '#E8F5E9',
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
});