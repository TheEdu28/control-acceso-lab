import React, { useState, useRef, useEffect } from "react";
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import api from "../api/api";

export default function TwoFAScreen({ route, navigation }) {
  const { username } = route.params;
  const [codes, setCodes] = useState(['', '', '', '', '', '']);
  const [isError, setIsError] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const inputRefs = useRef([]);
  const deleteCursorRef = useRef(null);

  // Auto-cerrar notificación de error después de 3 segundos
  useEffect(() => {
    if (isError) {
      const timer = setTimeout(() => {
        setIsError(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isError]);

  const handleChange = (text, index) => {
    // Solo permitir números
    const numericText = text.replace(/[^0-9]/g, '');

    setIsError(false);
    setIsSuccess(false);

    // Permite pegar el código completo y lo reparte automáticamente.
    if (numericText.length > 1) {
      const newCodes = [...codes];
      const chars = numericText.slice(0, 6 - index).split('');

      chars.forEach((char, offset) => {
        newCodes[index + offset] = char;
      });

      setCodes(newCodes);
      deleteCursorRef.current = null;

      const nextIndex = Math.min(index + chars.length, 5);
      inputRefs.current[nextIndex]?.focus();
      return;
    }

    const newCodes = [...codes];
    newCodes[index] = numericText;
    setCodes(newCodes);
    deleteCursorRef.current = null;

    // Auto-focus en el siguiente input
    if (numericText && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key !== 'Backspace') {
      return;
    }

    const newCodes = [...codes];

    if (newCodes[index]) {
      // Borrado inmediato del dígito actual con una sola pulsación.
      newCodes[index] = '';
      setCodes(newCodes);
      deleteCursorRef.current = index - 1;
      return;
    }

    // Permite mantener presionado borrar para limpiar varios campos seguidos.
    const targetIndex =
      deleteCursorRef.current !== null && deleteCursorRef.current >= 0
        ? deleteCursorRef.current
        : index - 1;

    if (targetIndex >= 0) {
      newCodes[targetIndex] = '';
      setCodes(newCodes);
      deleteCursorRef.current = targetIndex - 1;
      inputRefs.current[targetIndex]?.focus();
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
                maxLength={6}
                selectTextOnFocus={false}
                textContentType="oneTimeCode"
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
                  maxLength={6}
                  selectTextOnFocus={false}
                  returnKeyType={actualIndex === 5 ? "done" : "next"}
                  textContentType="oneTimeCode"
                />
              );
            })}
          </View>
        </View>
        
        <TouchableOpacity style={styles.button} onPress={verify}>
          <Text style={styles.buttonText}>Verificar</Text>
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
    padding: 20,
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
    gap: 6,
  },
  codeSeparator: {
    width: 12,
  },
  codeInput: {
    width: 42,
    height: 52,
    backgroundColor: '#f9f9f9',
    borderWidth: 2,
    borderColor: '#ddd',
    borderRadius: 8,
    fontSize: 22,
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