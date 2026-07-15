import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from '../screens/HomeScreen';
import PeopleScreen from '../screens/PeopleScreen';
import FormPeopleScreen from '../screens/FormPeopleScreen';
import DetailPeopleScreen from '../screens/DetailPeopleScreen';
import TrackerScreen from '../screens/TrackerScreen';
import FormTrackerScreen from '../screens/FormTrackerScreen';

const Stack = createStackNavigator();

export default function AppNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerStyle: {
          backgroundColor: '#374151',
        },
        headerTintColor: '#ffffff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        cardStyle: { backgroundColor: '#f9fafb' },
      }}
    >
      <Stack.Screen 
        name="Home" 
        component={HomeScreen} 
        options={{ title: 'UAS PRG6 062' }}
      />
      <Stack.Screen 
        name="People" 
        component={PeopleScreen} 
        options={{ title: 'Daftar Orang' }}
      />
      <Stack.Screen 
        name="FormPeople" 
        component={FormPeopleScreen} 
        options={({ route }) => ({ 
          title: route.params?.people ? 'Ubah Orang' : 'Tambah Orang' 
        })}
      />
      <Stack.Screen 
        name="DetailPeople" 
        component={DetailPeopleScreen} 
        options={{ title: 'Detail & Riwayat Lokasi' }}
      />
      <Stack.Screen 
        name="Tracker" 
        component={TrackerScreen} 
        options={{ title: 'Riwayat Tracker' }}
      />
      <Stack.Screen 
        name="FormTracker" 
        component={FormTrackerScreen} 
        options={{ title: 'Tambah Data Tracker' }}
      />
    </Stack.Navigator>
  );
}
