import React, { useState, useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [initialRoute, setInitialRoute] = useState('Login');
  const [initialParams, setInitialParams] = useState(undefined);

  useEffect(() => {
    checkStoredToken();
  }, []);

  const checkStoredToken = async () => {
    try {
      console.log("Verificando token guardado...");
      const token = await AsyncStorage.getItem('token');
      console.log("Token encontrado:", token ? "Sí (" + token.substring(0, 20) + "...)" : "No");
      
      if (token) {
        console.log('Token encontrado, navegando al Dashboard');
        setInitialRoute('Dashboard');
        setInitialParams({ jwt: token });
      } else {
        console.log('No hay token, mostrando Login');
      }
    } catch (error) {
      console.error('Error al verificar token:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f5f5' }}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <AppNavigator initialRoute={initialRoute} initialParams={initialParams} />
    </NavigationContainer>
  );
}