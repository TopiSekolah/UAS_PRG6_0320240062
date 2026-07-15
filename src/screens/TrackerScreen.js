import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, FlatList, Image, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import api from '../services/api';
import Config from '../services/config';

export default function TrackerScreen({ navigation }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const isFocused = useIsFocused();

  useEffect(() => {
    if (isFocused) {
      loadLogs();
    }
  }, [isFocused]);

  const loadLogs = async () => {
    try {
      setLoading(true);
      const data = await api.trackers.getAll();
      // Show newest log first
      setLogs(data.reverse());
    } catch (error) {
      console.log('Error fetching tracker logs:', error);
      Alert.alert('Gagal', 'Gagal memuat log pelacakan dari server.');
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item, index }) => {
    const person = item.people;
    if (!person) return null;

    const imageUrl = Config.getImageUrl(person.fotoUser);

    return (
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <TouchableOpacity 
            style={styles.profileSection}
            onPress={() => navigation.navigate('DetailPeople', { idUser: person.idUser })}
          >
            {imageUrl ? (
              <Image source={{ uri: imageUrl }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.placeholderText}>
                  {person.namaUser.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
            <View style={styles.nameContainer}>
              <Text style={styles.nameText}>{person.namaUser}</Text>
              <Text style={styles.relationText}>{person.hubunganUser}</Text>
            </View>
          </TouchableOpacity>
          <Text style={styles.logIndex}>#{logs.length - index}</Text>
        </View>

        <View style={styles.coordBox}>
          <View style={styles.coordCol}>
            <Text style={styles.coordLabel}>LATITUDE</Text>
            <Text style={styles.coordValue}>{item.latLoc}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.coordCol}>
            <Text style={styles.coordLabel}>LONGITUDE</Text>
            <Text style={styles.coordValue}>{item.lngLoc}</Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {loading && logs.length === 0 ? (
        <ActivityIndicator size="large" color="#4b5563" style={styles.loader} />
      ) : (
        <FlatList
          data={logs}
          keyExtractor={(item) => item.idTrs.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={{ fontSize: 40, marginBottom: 10 }}>📍</Text>
              <Text style={styles.emptyText}>Belum ada riwayat transaksi tracker.</Text>
            </View>
          }
        />
      )}

      <TouchableOpacity 
        style={styles.fab}
        onPress={() => navigation.navigate('FormTracker')}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContainer: {
    padding: 16,
    paddingBottom: 80,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#e5e7eb',
  },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#9ca3af',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  nameContainer: {
    marginLeft: 12,
  },
  nameText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  relationText: {
    fontSize: 11,
    color: '#9ca3af',
    marginTop: 1,
  },
  logIndex: {
    fontSize: 11,
    color: '#9ca3af',
    fontWeight: 'bold',
    backgroundColor: '#f3f4f6',
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  coordBox: {
    flexDirection: 'row',
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  coordCol: {
    flex: 1,
    alignItems: 'center',
  },
  divider: {
    width: 1,
    backgroundColor: '#e2e8f0',
  },
  coordLabel: {
    fontSize: 9,
    color: '#94a3b8',
    fontWeight: 'bold',
    marginBottom: 2,
  },
  coordValue: {
    fontSize: 14,
    color: '#334155',
    fontWeight: 'bold',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#4b5563',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  fabText: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: 'bold',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 80,
  },
  emptyText: {
    fontSize: 14,
    color: '#9ca3af',
  },
});
