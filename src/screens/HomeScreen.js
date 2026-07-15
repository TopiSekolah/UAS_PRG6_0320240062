import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import api from '../services/api';

export default function HomeScreen({ navigation }) {
  const [stats, setStats] = useState({ peopleCount: 0, trackerCount: 0 });
  const [loading, setLoading] = useState(true);
  const isFocused = useIsFocused();

  useEffect(() => {
    if (isFocused) {
      loadStats();
    }
  }, [isFocused]);

  const loadStats = async () => {
    try {
      setLoading(true);
      const peoples = await api.peoples.getAll();
      const trackers = await api.trackers.getAll();
      setStats({
        peopleCount: peoples.length,
        trackerCount: trackers.length,
      });
    } catch (error) {
      console.log('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.headerCard}>
        <Text style={styles.headerSubtitle}>Aplikasi Pelacakan Hubungan & Lokasi</Text>
      </View>

      <Text style={styles.sectionTitle}>Menu Utama</Text>

      <View style={styles.grid}>
        <TouchableOpacity 
          style={[styles.card, styles.shadow]} 
          onPress={() => navigation.navigate('People')}
        >
          <View style={[styles.iconCircle, { backgroundColor: '#f3f4f6' }]}>
            <Text style={{ fontSize: 24 }}>👥</Text>
          </View>
          <Text style={styles.cardTitle}>Kelola Orang</Text>
          <Text style={styles.cardDesc}>Tambah, ubah, dan hapus data hubungan sosial Anda.</Text>
          <View style={styles.statRow}>
            <Text style={styles.statNum}>{loading ? '-' : stats.peopleCount}</Text>
            <Text style={styles.statLabel}> Orang Terdaftar</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.card, styles.shadow]} 
          onPress={() => navigation.navigate('Tracker')}
        >
          <View style={[styles.iconCircle, { backgroundColor: '#f3f4f6' }]}>
            <Text style={{ fontSize: 24 }}>📍</Text>
          </View>
          <Text style={styles.cardTitle}>Pelacak Lokasi</Text>
          <Text style={styles.cardDesc}>Log koordinat GPS lokasi teman/kerabat secara real-time.</Text>
          <View style={styles.statRow}>
            <Text style={styles.statNum}>{loading ? '-' : stats.trackerCount}</Text>
            <Text style={styles.statLabel}> Log Transaksi</Text>
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.quickActions}>
        <Text style={styles.sectionTitle}>Aksi Cepat</Text>
        <View style={styles.actionButtons}>
          <TouchableOpacity 
            style={[styles.btnAction, { backgroundColor: '#4b5563' }]} 
            onPress={() => navigation.navigate('FormPeople')}
          >
            <Text style={styles.btnActionText}>+ Tambah Orang</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.btnAction, { backgroundColor: '#4b5563' }]} 
            onPress={() => navigation.navigate('FormTracker')}
          >
            <Text style={styles.btnActionText}>+ Kirim Lokasi</Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading && (
        <ActivityIndicator size="small" color="#4b5563" style={{ marginTop: 20 }} />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#f9fafb',
    flexGrow: 1,
  },
  headerCard: {
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    padding: 20,
    marginBottom: 24,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 18,
    color: '#4b5563',
    marginBottom: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  nimBadge: {
    backgroundColor: '#e5e7eb',
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  nimText: {
    color: '#374151',
    fontWeight: 'bold',
    fontSize: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 16,
  },
  grid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  card: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    padding: 16,
    width: '48%',
    minHeight: 180,
    justifyContent: 'space-between',
  },
  shadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  cardDesc: {
    fontSize: 12,
    color: '#6b7280',
    lineHeight: 16,
    marginBottom: 12,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  statNum: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  statLabel: {
    fontSize: 10,
    color: '#9ca3af',
  },
  quickActions: {
    marginTop: 10,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  btnAction: {
    width: '48%',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnActionText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 14,
  },
});
