import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import * as Location from 'expo-location';
import api from '../services/api';

export default function FormTrackerScreen({ route, navigation }) {
  const defaultUser = route.params?.defaultUser;

  const [peoples, setPeoples] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');

  const [loadingPeoples, setLoadingPeoples] = useState(true);
  const [fetchingGps, setFetchingGps] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadPeoples();
  }, []);

  const loadPeoples = async () => {
    try {
      setLoadingPeoples(true);
      const data = await api.peoples.getAll();
      setPeoples(data);

      if (defaultUser) {
        setSelectedUser(data.find((p) => p.idUser === defaultUser.idUser) || null);
      }
    } catch (error) {
      console.log('Error loading peoples:', error);
      Alert.alert('Gagal', 'Gagal memuat daftar orang.');
    } finally {
      setLoadingPeoples(false);
    }
  };

  const handleGetLocation = async () => {
    try {
      setFetchingGps(true);

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Izin Ditolak', 'Aplikasi memerlukan izin lokasi untuk mendapatkan koordinat GPS.');
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      setLatitude(location.coords.latitude.toString());
      setLongitude(location.coords.longitude.toString());
    } catch (error) {
      console.log('Error getting location:', error);
      Alert.alert('Error', 'Gagal mendeteksi lokasi GPS Anda. Pastikan GPS di HP Anda sudah aktif.');
    } finally {
      setFetchingGps(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedUser) {
      Alert.alert('Validasi', 'Silakan pilih orang yang ingin dilacak.');
      return;
    }
    if (!latitude || !longitude) {
      Alert.alert('Validasi', 'Koordinat GPS kosong. Silakan klik tombol Dapatkan Koordinat GPS terlebih dahulu.');
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        idUser: selectedUser.idUser,
        latLoc: latitude,
        lngLoc: longitude,
      };

      await api.trackers.create(payload);

      Alert.alert('Sukses', 'Data tracker berhasil ditambahkan!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      console.log('Error sending tracker:', error);
      Alert.alert('Gagal', 'Terjadi kesalahan saat menyimpan data tracker.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.formCard}>
        <Text style={styles.label}>Pilih Orang</Text>
        {loadingPeoples ? (
          <ActivityIndicator size="small" color="#4b5563" style={{ marginVertical: 10 }} />
        ) : (
          <View style={styles.userList}>
            {peoples.map((person) => (
              <TouchableOpacity
                key={person.idUser}
                style={[styles.userBtn, selectedUser?.idUser === person.idUser && styles.userBtnActive]}
                onPress={() => setSelectedUser(person)}
              >
                <Text style={styles.userBtnText}>{person.namaUser}</Text>
                <Text style={styles.userBtnSub}>{person.hubunganUser}</Text>
              </TouchableOpacity>
            ))}

            {peoples.length === 0 && (
              <Text style={styles.emptyText}>Belum ada data orang yang tersedia.</Text>
            )}
          </View>
        )}

        <View style={styles.gpsSection}>
          <View style={styles.gpsHeader}>
            <Text style={styles.label}>Koordinat GPS</Text>
            <TouchableOpacity style={styles.btnGps} onPress={handleGetLocation} disabled={fetchingGps}>
              {fetchingGps ? (
                <ActivityIndicator size="small" color="#4b5563" />
              ) : (
                <Text style={styles.btnGpsText}>Ambil Koordinat</Text>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.coordDisplayRow}>
            <View style={styles.coordBox}>
              <Text style={styles.coordLabel}>LATITUDE</Text>
              <Text style={styles.coordValue}>{latitude || '-'}</Text>
            </View>
            <View style={styles.coordBox}>
              <Text style={styles.coordLabel}>LONGITUDE</Text>
              <Text style={styles.coordValue}>{longitude || '-'}</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity style={[styles.btnSubmit, (submitting || peoples.length === 0) && { backgroundColor: '#9ca3af' }]} onPress={handleSubmit} disabled={submitting || peoples.length === 0}>
          {submitting ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <Text style={styles.btnSubmitText}>Kirim Data Lokasi</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#f9fafb',
    flexGrow: 1,
  },
  formCard: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    padding: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 10,
  },
  userList: {
    marginBottom: 24,
  },
  userBtn: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
  },
  userBtnActive: {
    backgroundColor: '#e5e7eb',
    borderColor: '#374151',
  },
  userBtnText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#374151',
  },
  userBtnSub: {
    fontSize: 11,
    color: '#6b7280',
    marginTop: 2,
  },
  emptyText: {
    fontSize: 13,
    color: '#9ca3af',
    textAlign: 'center',
    paddingVertical: 12,
  },
  gpsSection: {
    marginBottom: 24,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    paddingTop: 16,
  },
  gpsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  btnGps: {
    backgroundColor: '#374151',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  btnGpsText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  coordDisplayRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  coordBox: {
    width: '48%',
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    alignItems: 'center',
  },
  coordLabel: {
    fontSize: 10,
    color: '#94a3b8',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  coordValue: {
    fontSize: 14,
    color: '#334155',
    fontWeight: 'bold',
  },
  btnSubmit: {
    backgroundColor: '#374151',
    borderRadius: 8,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnSubmitText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
