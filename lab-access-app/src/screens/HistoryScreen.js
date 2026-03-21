import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, FlatList, ActivityIndicator, Alert } from "react-native";
import api from "../api/api";

export default function HistoryScreen({ route }) {
  const { jwt } = route.params;
  const authHeaders = { Authorization: `Bearer ${jwt}` };
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const res = await api.get("/access/historial", {
        headers: authHeaders
      });
      
      // Filtrar solo registros de ENTRADA y SALIDA del laboratorio
      const accessRecords = res.data.filter(record => 
        record.action === 'ENTRADA' || record.action === 'SALIDA'
      );
      
      console.log("Total de registros:", res.data.length);
      console.log("Registros filtrados (entrada/salida):", accessRecords.length);
      
      setHistory(accessRecords);
    } catch (error) {
      Alert.alert("Error", "No se pudo cargar el historial");
      console.error("Error al cargar historial:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

 const renderItem = ({ item }) => (
  <View style={styles.historyItem}>
    <View style={styles.itemHeader}>
      <View style={[
        styles.badge,
        item.action === 'ENTRADA' ? styles.badgeEntrada : styles.badgeSalida
      ]}>
        <Text style={styles.badgeText}>
          {item.action === 'ENTRADA' ? '↓ Entrada' : '↑ Salida'}
        </Text>
      </View>

      <Text style={styles.itemDate}>{formatDate(item.date)}</Text>

    </View>
    <Text style={styles.itemUser}>Usuario: {item.username}</Text>
  </View>
);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Cargando historial...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Historial de Accesos</Text>
        <Text style={styles.subtitle}>
          {history.length} registro{history.length !== 1 ? 's' : ''}
        </Text>
      </View>

      {history.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No hay registros aún</Text>
          <Text style={styles.emptySubtext}>
            Tus entradas y salidas aparecerán aquí
          </Text>
        </View>
      ) : (
        <FlatList
          data={history}
          renderItem={renderItem}
          keyExtractor={(item, index) => index.toString()}
          contentContainerStyle={styles.listContainer}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#666',
  },
  header: {
    backgroundColor: 'white',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  listContainer: {
    padding: 15,
  },
  historyItem: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  badgeEntrada: {
    backgroundColor: '#E8F5E9',
  },
  badgeSalida: {
    backgroundColor: '#FFEBEE',
  },
  badgeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  itemDate: {
    fontSize: 14,
    color: '#666',
  },
  itemUser: {
    fontSize: 13,
    color: '#888',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#999',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#bbb',
    textAlign: 'center',
  },
});