import React, { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet, TouchableOpacity, RefreshControl, ActivityIndicator } from "react-native";
import { Ionicons } from '@expo/vector-icons';
import api from "../api/api";

export default function AdminScreen({ route }) {
  const { jwt } = route.params;
  const authHeaders = { Authorization: `Bearer ${jwt}` };
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    try {
      setLoading(true);
      const res = await api.get("/admin/logs", {
        headers: authHeaders
      });
      setLogs(res.data);
    } catch (error) {
      console.error("Error al cargar logs:", error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadLogs();
    setRefreshing(false);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Fecha no disponible';
    
    const date = new Date(dateString);
    
    // Verificar si la fecha es válida
    if (isNaN(date.getTime())) {
      return 'Fecha inválida';
    }
    
    return date.toLocaleString('es-MX', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getActionStyle = (action) => {
    switch(action?.toLowerCase()) {
      case 'entrada':
        return { color: '#34C759', icon: 'arrow-down-circle' };
      case 'salida':
        return { color: '#FF3B30', icon: 'arrow-up-circle' };
      case 'login':
        return { color: '#007AFF', icon: 'log-in' };
      case 'logout':
        return { color: '#8E8E93', icon: 'log-out' };
      case 'register':
        return { color: '#5856D6', icon: 'person-add' };
      default:
        return { color: '#8E8E93', icon: 'information-circle' };
    }
  };

  const renderLogItem = ({ item }) => {
    const actionStyle = getActionStyle(item.action);
    
    return (
      <View style={styles.logCard}>
        <View style={styles.logHeader}>
          <View style={styles.userInfo}>
            <Ionicons name="person-circle" size={20} color="#007AFF" />
            <Text style={styles.username}>{item.username}</Text>
          </View>
          <View style={[styles.actionBadge, { backgroundColor: `${actionStyle.color}15` }]}>
            <Ionicons name={actionStyle.icon} size={16} color={actionStyle.color} />
            <Text style={[styles.actionText, { color: actionStyle.color }]}>
              {item.action}
            </Text>
          </View>
        </View>
        
        <View style={styles.logDetails}>
          <View style={styles.detailRow}>
            <Ionicons name="time-outline" size={14} color="#666" />
            <Text style={styles.detailText}>
              {formatDate(item.timestamp || item.createdAt || item.date)}
            </Text>
          </View>
          
          {item.ip && (
            <View style={styles.detailRow}>
              <Ionicons name="globe-outline" size={14} color="#666" />
              <Text style={styles.detailText}>IP: {item.ip}</Text>
            </View>
          )}
          
          {item.email && (
            <View style={styles.detailRow}>
              <Ionicons name="mail-outline" size={14} color="#666" />
              <Text style={styles.detailText}>{item.email}</Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#FF9500" />
        <Text style={styles.loadingText}>Cargando logs...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Ionicons name="shield-checkmark" size={32} color="#FF9500" />
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Panel de Administración</Text>
            <Text style={styles.headerSubtitle}>Logs del sistema</Text>
          </View>
        </View>
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{logs.length}</Text>
            <Text style={styles.statLabel}>Total Logs</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>
              {logs.filter(l => l.action?.toLowerCase() === 'entrada').length}
            </Text>
            <Text style={styles.statLabel}>Entradas</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>
              {logs.filter(l => l.action?.toLowerCase() === 'salida').length}
            </Text>
            <Text style={styles.statLabel}>Salidas</Text>
          </View>
        </View>
      </View>

      {logs.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="document-text-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>No hay logs registrados</Text>
          <TouchableOpacity style={styles.refreshButton} onPress={loadLogs}>
            <Ionicons name="refresh" size={20} color="#FF9500" />
            <Text style={styles.refreshButtonText}>Actualizar</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={logs}
          keyExtractor={(item) => item._id}
          renderItem={renderLogItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl 
              refreshing={refreshing} 
              onRefresh={onRefresh}
              tintColor="#FF9500"
              colors={["#FF9500"]}
            />
          }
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
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  header: {
    backgroundColor: 'white',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerTextContainer: {
    marginLeft: 12,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#f9f9f9',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderLeftWidth: 3,
    borderLeftColor: '#FF9500',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  listContent: {
    padding: 15,
  },
  logCard: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 15,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  username: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  actionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 5,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  logDetails: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detailText: {
    fontSize: 13,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    color: '#999',
    marginTop: 16,
    marginBottom: 24,
  },
  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#FF9500',
    gap: 8,
  },
  refreshButtonText: {
    color: '#FF9500',
    fontSize: 16,
    fontWeight: '600',
  },
});