import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, FlatList, Image, TouchableOpacity, Alert, TextInput, ActivityIndicator } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import api from '../services/api';
import Config from '../services/config';

export default function PeopleScreen({ navigation }) {
  const [peoples, setPeoples] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const isFocused = useIsFocused();

  useEffect(() => {
    if (isFocused) {
      loadPeoples();
    }
  }, [isFocused]);

  const loadPeoples = async () => {
    try {
      setLoading(true);
      const data = await api.peoples.getAll();
      setPeoples(data);
    } catch (error) {
      console.log('Error fetching peoples:', error);
      Alert.alert('Gagal', 'Gagal memuat data orang dari server backend.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id, name) => {
    Alert.alert(
      'Konfirmasi Hapus',
      `Apakah Anda yakin ingin menghapus data ${name}? Semua riwayat pelacakan juga mungkin terpengaruh.`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              await api.peoples.delete(id);
              loadPeoples();
              Alert.alert('Sukses', 'Data berhasil dihapus.');
            } catch (error) {
              console.log('Error deleting people:', error);
              Alert.alert('Gagal', 'Gagal menghapus data dari server.');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const getRelationsBadgeColor = (rel) => {
    switch (rel) {
      case 'Pasangan': return '#f43f5e';
      case 'Sahabat': return '#f59e0b';
      case 'Teman': return '#3b82f6';
      case 'Rekan Kerja': return '#10b981';
      default: return '#6b7280'; // HTS :(
    }
  };

  const filteredPeoples = peoples.filter(item =>
    item.namaUser.toLowerCase().includes(search.toLowerCase())
  );

  const renderItem = ({ item }) => {
    const imageUrl = Config.getImageUrl(item.fotoUser);

    return (
      <TouchableOpacity 
        style={styles.card}
        onPress={() => navigation.navigate('DetailPeople', { idUser: item.idUser })}
      >
        <View style={styles.cardContent}>
          {imageUrl ? (
            <Image source={{ uri: imageUrl }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.placeholderText}>
                {item.namaUser.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}

          <View style={styles.infoContainer}>
            <Text style={styles.nameText}>{item.namaUser}</Text>
            <View style={styles.badgeRow}>
              <View style={[styles.badge, { backgroundColor: item.jenisUser === 'laki-laki' ? '#e0f2fe' : '#fce7f3' }]}>
                <Text style={[styles.badgeText, { color: item.jenisUser === 'laki-laki' ? '#0369a1' : '#be185d' }]}>
                  {item.jenisUser}
                </Text>
              </View>

              <View style={[styles.badge, { backgroundColor: getRelationsBadgeColor(item.hubunganUser) + '15' }]}>
                <Text style={[styles.badgeText, { color: getRelationsBadgeColor(item.hubunganUser) }]}>
                  {item.hubunganUser}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.actionsContainer}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => navigation.navigate('FormPeople', { people: item })}
          >
            <Text style={{ fontSize: 18 }}>Edit</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => handleDelete(item.idUser, item.namaUser)}
          >
            <Text style={{ fontSize: 18 }}>Hapus</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          placeholder="Cari nama..."
          placeholderTextColor="#9ca3af"
          value={search}
          onChangeText={setSearch}
          style={styles.searchInput}
        />
      </View>

      {loading && peoples.length === 0 ? (
        <ActivityIndicator size="large" color="#4b5563" style={styles.loader} />
      ) : (
        <FlatList
          data={filteredPeoples}
          keyExtractor={(item) => item.idUser.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={{ fontSize: 40, marginBottom: 10 }}>👥</Text>
              <Text style={styles.emptyText}>Tidak ada data orang ditemukan.</Text>
            </View>
          }
        />
      )}

      <TouchableOpacity 
        style={styles.fab}
        onPress={() => navigation.navigate('FormPeople')}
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
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    margin: 16,
    borderRadius: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 44,
    fontSize: 14,
    color: '#1f2937',
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: 80,
  },
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#e5e7eb',
  },
  avatarPlaceholder: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#9ca3af',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  infoContainer: {
    marginLeft: 16,
    flex: 1,
  },
  nameText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  badgeRow: {
    flexDirection: 'row',
  },
  badge: {
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    padding: 8,
    marginLeft: 4,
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
