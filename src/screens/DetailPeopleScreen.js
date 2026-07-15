import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, FlatList, Image, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import api from '../services/api';
import Config from '../services/config';

export default function DetailPeopleScreen({ route, navigation }) {
  const { idUser } = route.params;
  const [people, setPeople] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const isFocused = useIsFocused();

  useEffect(() => {
    if (isFocused) {
      loadData();
    }
  }, [isFocused, idUser]);

  const loadData = async () => {
    try {
      setLoading(true);
      const peopleData = await api.peoples.getById(idUser);
      setPeople(peopleData);

      const logsData = await api.trackers.getByUserId(idUser);
      setLogs(logsData.reverse());
    } catch (error) {
      console.log('Error fetching detail:', error);
      Alert.alert('Gagal', 'Gagal memuat detail data dari server.');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !people) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#374151" />
      </View>
    );
  }

  if (!people) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Data orang tidak ditemukan.</Text>
      </View>
    );
  }

  const imageUrl = Config.getImageUrl(people.fotoUser);

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.placeholderText}>{people.namaUser.charAt(0).toUpperCase()}</Text>
          </View>
        )}

        <Text style={styles.nameText}>{people.namaUser}</Text>
        <Text style={styles.infoText}>Jenis kelamin: {people.jenisUser}</Text>
        <Text style={styles.infoText}>Hubungan: {people.hubunganUser}</Text>

        <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('FormTracker', { defaultUser: people })}>
          <Text style={styles.buttonText}>Tambah Lokasi</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>Riwayat Lokasi</Text>
        <Text style={styles.countText}>{logs.length} data</Text>
      </View>

      <FlatList
        data={logs}
        keyExtractor={(item) => item.idTrs.toString()}
        renderItem={({ item, index }) => (
          <View style={styles.logCard}>
            <Text style={styles.logTitle}>Log #{logs.length - index}</Text>
            <Text style={styles.logText}>Latitude: {item.latLoc}</Text>
            <Text style={styles.logText}>Longitude: {item.lngLoc}</Text>
          </View>
        )}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyLogs}>
            <Text style={styles.emptyLogsText}>Belum ada riwayat lokasi.</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
    padding: 16,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f9fafb',
  },
  errorText: {
    fontSize: 16,
    color: '#ef4444',
    fontWeight: 'bold',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    padding: 16,
    marginBottom: 16,
    alignItems: 'center',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 12,
  },
  avatarPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#d1d5db',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  placeholderText: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  nameText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 4,
  },
  button: {
    backgroundColor: '#374151',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 6,
    marginTop: 12,
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#111827',
  },
  countText: {
    fontSize: 12,
    color: '#6b7280',
  },
  listContent: {
    paddingBottom: 24,
  },
  logCard: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    padding: 12,
    marginBottom: 8,
  },
  logTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  logText: {
    fontSize: 13,
    color: '#374151',
  },
  emptyLogs: {
    alignItems: 'center',
    marginTop: 20,
    padding: 12,
  },
  emptyLogsText: {
    color: '#9ca3af',
    fontSize: 13,
  },
});
