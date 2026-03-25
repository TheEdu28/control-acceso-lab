import React, { useState, useEffect, useCallback } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Platform, Animated, Modal, ScrollView, useWindowDimensions } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from '@expo/vector-icons';
import api from "../api/api";
import { jwtDecode } from "jwt-decode";


export default function DashboardScreen({ route, navigation }) {
  const { width } = useWindowDimensions();
  const { jwt } = route.params;
  const authHeaders = { Authorization: `Bearer ${jwt}` };
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [errorModal, setErrorModal] = useState({ visible: false, title: '', message: '' });
  const [user, setUser] = useState(null);
  const fadeAnim = useState(new Animated.Value(0))[0];
  const decoded = jwtDecode(jwt);
  const isAdmin = decoded.role === "admin";
  const isCompactScreen = width < 360;
  
  const confirmLogout = useCallback(async () => {
    console.log("=== INICIO LOGOUT ===");
    setShowLogoutModal(false);
    
    try {
      console.log("Intentando notificar al backend del logout...");
      // Opcional: avisar backend
      await api.post("/auth/logout", {}, {
        headers: authHeaders
      });
      console.log("Backend notificado");
    } catch (error) {
      console.log("No se pudo notificar al backend del logout:", error.message);
    }

    console.log("Eliminando token de AsyncStorage...");
    // Eliminar token de AsyncStorage
    await AsyncStorage.removeItem("token");
    
    // Verificar que se eliminó
    const checkToken = await AsyncStorage.getItem("token");
    console.log("Token después de eliminar:", checkToken ? "AÚN EXISTE" : "Eliminado correctamente");

    console.log("Navegando al Login...");
    // Navegar al Login y limpiar el stack completo
    navigation.reset({
      index: 0,
      routes: [{ name: "Login" }],
    });
    console.log("=== FIN LOGOUT ===");
  }, [navigation, jwt]);

  const logout = useCallback(() => {
    console.log("Botón logout presionado");
    setShowLogoutModal(true);
  }, []);

  useEffect(() => {
    console.log("Dashboard montado con JWT:", jwt ? "Presente" : "Ausente");
    
    // Obtener datos del usuario
    const fetchUserData = async () => {
      try {
        const response = await api.get("/auth/me", {
          headers: authHeaders
        });
        setUser(response.data);
        console.log("Datos del usuario:", response.data);
      } catch (error) {
        console.error("Error al obtener datos del usuario:", error);
      }
    };
    
    fetchUserData();
    
    navigation.setOptions({
      headerLeft: () => null,
      gestureEnabled: false,
      headerRight: () => (
        <TouchableOpacity 
          onPress={logout}
          style={{ marginRight: 15, padding: 5 }}
        >
          <Ionicons name="log-out-outline" size={26} color="#FF3B30" />
        </TouchableOpacity>
      ),
    });
  }, [navigation, logout]);

  const showNotification = (message, type) => {
    setNotification({ message, type });
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.delay(2000),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => setNotification(null));
  };

  const entrada = async () => {
    setLoading(true);
    try {
      console.log("=== REGISTRANDO ENTRADA ===");
      console.log("JWT:", jwt);
      const response = await api.post("/access/entrada", {}, {
        headers: authHeaders
      });
      console.log("Entrada exitosa:", response.data);
      showNotification("✓ Entrada registrada correctamente", "success");
    } catch (error) {
      console.error("=== ERROR EN ENTRADA ===");
      console.error("Status:", error.response?.status);
      console.error("Error completo:", error.response?.data);
      const errorMsg = error.response?.data?.error || error.response?.data?.message || "No se pudo registrar la entrada";
      setErrorModal({
        visible: true,
        title: 'Error',
        message: errorMsg
      });
      console.error("Error al registrar entrada:", error);
    } finally {
      setLoading(false);
    }
  };

  const salida = async () => {
    setLoading(true);
    try {
      console.log("=== REGISTRANDO SALIDA ===");
      console.log("JWT:", jwt);
      const response = await api.post("/access/salida", {}, {
        headers: authHeaders
      });
      console.log("Salida exitosa:", response.data);
      showNotification("✗ Salida registrada correctamente", "error");
    } catch (error) {
      console.error("=== ERROR EN SALIDA ===");
      console.error("Status:", error.response?.status);
      console.error("Error completo:", error.response?.data);
      const errorMsg = error.response?.data?.error || error.response?.data?.message || "No se pudo registrar la salida";
      setErrorModal({
        visible: true,
        title: 'Error',
        message: errorMsg
      });
      console.error("Error al registrar salida:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {notification && (
        <Animated.View 
          style={[
            styles.notification,
            notification.type === 'success' ? styles.notificationSuccess : styles.notificationError,
            { opacity: fadeAnim }
          ]}
        >
          <Text style={styles.notificationText}>{notification.message}</Text>
        </Animated.View>
      )}
      
      <View style={styles.card}>
        <Text style={styles.title}>Control de Acceso</Text>
        <Text style={styles.subtitle}>Registra tu entrada o salida del laboratorio</Text>
        
        {user && (
          <View style={styles.userInfoContainer}>
            <Text style={styles.userInfoText}>Usuario: {user.username}</Text>
            <Text style={styles.userInfoText}>Rol: {user.role}</Text>
            {user.email && <Text style={styles.userInfoText}>Correo: {user.email}</Text>}
          </View>
        )}
        
        <TouchableOpacity 
          style={[styles.button, styles.entradaButton]} 
          onPress={entrada}
          disabled={loading}
        >
          <Text style={styles.buttonText}>✓ Registrar Entrada</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.button, styles.salidaButton]} 
          onPress={salida}
          disabled={loading}
        >
          <Text style={styles.buttonText}>✗ Registrar Salida</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.button, styles.historyButton]} 
          onPress={() => navigation.navigate('History', { jwt })}
        >
          <Text style={styles.buttonText}>📋 Ver Historial</Text>
        </TouchableOpacity>

        {isAdmin && (
          <TouchableOpacity
            style={[styles.button, styles.adminButton]}
            onPress={() => navigation.navigate("Admin", { jwt })}
          >
            <Text style={styles.buttonText}>🛠 Panel Admin</Text>
          </TouchableOpacity>
        )}
      </View>

      <Modal
        visible={showLogoutModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowLogoutModal(false)}
      >
        <View style={styles.modalOverlay}>
          <ScrollView
            contentContainerStyle={styles.modalScrollContent}
            showsVerticalScrollIndicator={false}
          >
          <View style={styles.modalContent}>
            <Ionicons name="log-out-outline" size={48} color="#FF3B30" style={styles.modalIcon} />
            <Text style={styles.modalTitle}>Cerrar Sesión</Text>
            <Text style={styles.modalMessage}>¿Estás seguro de que deseas cerrar sesión?</Text>
            
            <View style={[styles.modalButtons, isCompactScreen && styles.modalButtonsCompact]}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton, isCompactScreen && styles.modalButtonCompact]}
                onPress={() => setShowLogoutModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalButton, styles.confirmButton, isCompactScreen && styles.modalButtonCompact]}
                onPress={confirmLogout}
              >
                <Text style={styles.confirmButtonText}>Cerrar Sesión</Text>
              </TouchableOpacity>
            </View>
          </View>
          </ScrollView>
        </View>
      </Modal>

      <Modal
        visible={errorModal.visible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setErrorModal({ ...errorModal, visible: false })}
      >
        <View style={styles.modalOverlay}>
          <ScrollView
            contentContainerStyle={styles.modalScrollContent}
            showsVerticalScrollIndicator={false}
          >
          <View style={styles.modalContent}>
            <Ionicons name="alert-circle-outline" size={48} color="#FF9500" style={styles.modalIcon} />
            <Text style={styles.modalTitle}>{errorModal.title}</Text>
            <Text style={styles.modalMessage}>{errorModal.message}</Text>
            
            <TouchableOpacity 
              style={[styles.modalButton, styles.singleButton]}
              onPress={() => setErrorModal({ ...errorModal, visible: false })}
            >
              <Text style={styles.confirmButtonText}>Entendido</Text>
            </TouchableOpacity>
          </View>
          </ScrollView>
        </View>
      </Modal>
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
  notification: {
    position: 'absolute',
    top: 20,
    left: 20,
    right: 20,
    padding: 15,
    borderRadius: 8,
    zIndex: 1000,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  notificationSuccess: {
    backgroundColor: '#34C759',
  },
  notificationError: {
    backgroundColor: '#FF3B30',
  },
  notificationText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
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
  userInfoContainer: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  userInfoText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 5,
    fontWeight: '500',
  },
  button: {
    borderRadius: 8,
    padding: 18,
    alignItems: 'center',
    marginBottom: 15,
  },
  entradaButton: {
    backgroundColor: '#34C759',
  },
  salidaButton: {
    backgroundColor: '#FF3B30',
  },
  historyButton: {
    backgroundColor: '#007AFF',
  },
  adminButton: {
    backgroundColor: '#FF9500',
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  modalScrollContent: {
    flexGrow: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    width: '92%',
    maxWidth: 380,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalIcon: {
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  modalMessage: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
    lineHeight: 22,
  },
  modalButtons: {
    flexDirection: 'row',
    width: '100%',
    gap: 12,
  },
  modalButtonsCompact: {
    flexDirection: 'column',
  },
  modalButton: {
    flex: 1,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 10,
    alignItems: 'center',
    minHeight: 46,
    justifyContent: 'center',
  },
  modalButtonCompact: {
    width: '100%',
    flex: 0,
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  confirmButton: {
    backgroundColor: '#FF3B30',
  },
  singleButton: {
    backgroundColor: '#FF9500',
    width: '100%',
    flex: 0,
  },
  cancelButtonText: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
  },
  confirmButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});