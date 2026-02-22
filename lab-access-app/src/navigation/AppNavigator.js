import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import TwoFAScreen from '../screens/TwoFAScreen';
import DashboardScreen from '../screens/DashboardScreen';
import HistoryScreen from '../screens/HistoryScreen';
import AdminScreen from '../screens/AdminScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator({ initialRoute = 'Login', initialParams }) {
  return (
    <Stack.Navigator initialRouteName={initialRoute}>
      <Stack.Screen 
        name="Login" 
        component={LoginScreen}
        options={{ title: 'Iniciar Sesión' }}
      />
      <Stack.Screen 
        name="Register" 
        component={RegisterScreen}
        options={{ title: 'Crear Cuenta' }}
      />
      <Stack.Screen 
        name="TwoFA" 
        component={TwoFAScreen}
        options={{ title: 'Verificación 2FA' }}
      />
      <Stack.Screen 
        name="Dashboard" 
        component={DashboardScreen}
        initialParams={initialParams}
        options={{ 
          title: 'Panel de Control',
          headerLeft: () => null,
          gestureEnabled: false,
        }}
      />
      <Stack.Screen 
        name="History" 
        component={HistoryScreen}
        options={{ title: 'Historial de Accesos' }}
      />

      <Stack.Screen name="Admin" component={AdminScreen} />

    </Stack.Navigator>
  );
}