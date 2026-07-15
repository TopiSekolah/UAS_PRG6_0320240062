import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Image, Alert, ScrollView, ActivityIndicator } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import api from '../services/api';
import Config from '../services/config';

export default function FormPeopleScreen({ navigation, route }) {
  const existingPeople = route.params?.people;

  const [namaUser, setNamaUser] = useState('');
  const [jenisUser, setJenisUser] = useState('laki-laki');
  const [hubunganUser, setHubunganUser] = useState('Teman');
  const [fotoUri, setFotoUri] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (existingPeople) {
      setNamaUser(existingPeople.namaUser);
      setJenisUser(existingPeople.jenisUser);
      setHubunganUser(existingPeople.hubunganUser);
      if (existingPeople.fotoUser) {
        setFotoUri(Config.getImageUrl(existingPeople.fotoUser));
      }
    }
  }, [existingPeople]);

  const requestCameraPermission = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Izin Ditolak', 'Aplikasi membutuhkan akses kamera untuk mengambil foto profil.');
      return false;
    }
    return true;
  };

  const requestGalleryPermission = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Izin Ditolak', 'Aplikasi membutuhkan akses galeri untuk memilih foto profil.');
      return false;
    }
    return true;
  };

  const handleTakeFoto = async () => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setFotoUri(result.assets[0].uri);
      }
    } catch (error) {
      console.log('Error launching camera:', error);
      Alert.alert('Error', 'Gagal membuka kamera.');
    }
  };

  const handleChooseGallery = async () => {
    const hasPermission = await requestGalleryPermission();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setFotoUri(result.assets[0].uri);
      }
    } catch (error) {
      console.log('Error launching gallery:', error);
      Alert.alert('Error', 'Gagal membuka galeri.');
    }
  };

  const handleSubmit = async () => {
    if (!namaUser.trim()) {
      Alert.alert('Validasi', 'Nama lengkap wajib diisi.');
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append('namaUser', namaUser.trim());
      formData.append('jenisUser', jenisUser);
      formData.append('hubunganUser', hubunganUser);

      if (fotoUri && !fotoUri.startsWith('http')) {
        const uriParts = fotoUri.split('.');
        const fileExtension = uriParts[uriParts.length - 1];

        formData.append('fotoUser', {
          uri: fotoUri,
          name: `photo.${fileExtension}`,
          type: `image/${fileExtension === 'png' ? 'png' : 'jpeg'}`,
        });
      }

      if (existingPeople) {
        await api.peoples.update(existingPeople.idUser, formData);
        Alert.alert('Sukses', 'Data berhasil diperbarui!', [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      } else {
        await api.peoples.create(formData);
        Alert.alert('Sukses', 'Data baru berhasil ditambahkan!', [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      }
    } catch (error) {
      console.log('Error submitting form:', error);
      Alert.alert('Gagal', 'Terjadi kesalahan saat menyimpan data ke server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.formCard}>
        <View style={styles.photoSection}>
          <TouchableOpacity style={styles.photoContainer} onPress={handleTakeFoto}>
            {fotoUri ? (
              <Image source={{ uri: fotoUri }} style={styles.previewImage} />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Text style={styles.placeholderText}>Foto belum dipilih</Text>
              </View>
            )}
          </TouchableOpacity>

          <View style={styles.photoActionRow}>
            <TouchableOpacity style={styles.btnPhoto} onPress={handleTakeFoto}>
              <Text style={styles.btnPhotoText}>Ambil Foto</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.btnPhotoSecondary} onPress={handleChooseGallery}>
              <Text style={styles.btnPhotoSecondaryText}>Pilih Foto</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.label}>Nama Lengkap</Text>
        <TextInput
          style={styles.input}
          placeholder="Masukkan nama..."
          value={namaUser}
          onChangeText={setNamaUser}
        />

        <Text style={styles.label}>Jenis Kelamin</Text>
        <View style={styles.selectorRow}>
          {['laki-laki', 'perempuan'].map((gender) => (
            <TouchableOpacity
              key={gender}
              style={[styles.selectorBtn, jenisUser === gender && styles.selectorBtnActive]}
              onPress={() => setJenisUser(gender)}
            >
              <Text style={[styles.selectorText, jenisUser === gender && styles.selectorTextActive]}>
                {gender === 'laki-laki' ? 'Laki-laki' : 'Perempuan'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Hubungan</Text>
        <View style={styles.relationGrid}>
          {['Teman', 'Sahabat', 'Rekan Kerja', 'Pasangan', 'HTS :('].map((rel) => (
            <TouchableOpacity
              key={rel}
              style={[styles.relationBtn, hubunganUser === rel && styles.relationBtnActive]}
              onPress={() => setHubunganUser(rel)}
            >
              <Text style={[styles.relationText, hubunganUser === rel && styles.relationTextActive]}>
                {rel}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={[styles.btnSubmit, loading && { backgroundColor: '#9ca3af' }]} onPress={handleSubmit} disabled={loading}>
          {loading ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <Text style={styles.btnSubmitText}>Simpan Data</Text>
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
  photoSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  photoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#d1d5db',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: 12,
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 12,
    color: '#6b7280',
  },
  photoActionRow: {
    flexDirection: 'row',
  },
  btnPhoto: {
    backgroundColor: '#374151',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 6,
    marginHorizontal: 4,
  },
  btnPhotoSecondary: {
    backgroundColor: '#f3f4f6',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 6,
    marginHorizontal: 4,
  },
  btnPhotoText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  btnPhotoSecondaryText: {
    color: '#374151',
    fontSize: 12,
    fontWeight: 'bold',
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    height: 48,
    paddingHorizontal: 12,
    fontSize: 15,
    color: '#111827',
    marginBottom: 20,
  },
  selectorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  selectorBtn: {
    width: '48%',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectorBtnActive: {
    backgroundColor: '#f3f4f6',
    borderColor: '#374151',
  },
  selectorText: {
    fontSize: 14,
    color: '#4b5563',
  },
  selectorTextActive: {
    color: '#111827',
    fontWeight: 'bold',
  },
  relationGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 24,
  },
  relationBtn: {
    backgroundColor: '#f3f4f6',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 14,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  relationBtnActive: {
    backgroundColor: '#e5e7eb',
    borderColor: '#374151',
  },
  relationText: {
    fontSize: 13,
    color: '#4b5563',
  },
  relationTextActive: {
    color: '#111827',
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
