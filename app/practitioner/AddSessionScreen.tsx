import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  ScrollView, Alert, StyleSheet, ActivityIndicator
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'http://192.168.1.x:8000/api'; // ← Replace with your PC's IP

const TREATMENT_CHOICES = [
  { label: 'Abhyanga', value: 'abhyanga' },
  { label: 'Shirodhara', value: 'shirodhara' },
  { label: 'Basti', value: 'basti' },
  { label: 'Nasya', value: 'nasya' },
  { label: 'Virechana', value: 'virechana' },
  { label: 'Raktamokshana', value: 'raktamokshana' },
];

export default function AddSessionScreen({ navigation }: any) {
  const [patients, setPatients] = useState<any[]>([]);
  const [selectedPatient, setSelectedPatient] = useState('');
  const [selectedTreatment, setSelectedTreatment] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [duration, setDuration] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingPatients, setLoadingPatients] = useState(true);

  // Fetch patients assigned to this practitioner
  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const token = await AsyncStorage.getItem('access_token');
      const res = await fetch(`${API_URL}/practitioner/appointments/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      // Extract unique patients from appointments
      const unique = Object.values(
        data.reduce((acc: any, apt: any) => {
          acc[apt.patient_id] = { id: apt.patient_id, name: apt.patient_name };
          return acc;
        }, {})
      );
      setPatients(unique as any[]);
    } catch (e) {
      Alert.alert('Error', 'Could not load patients');
    } finally {
      setLoadingPatients(false);
    }
  };

  const handleSubmit = async () => {
    // Validation
    if (!selectedPatient) return Alert.alert('Error', 'Please select a patient');
    if (!selectedTreatment) return Alert.alert('Error', 'Please select a treatment');
    if (!date) return Alert.alert('Error', 'Please enter date (YYYY-MM-DD)');
    if (!time) return Alert.alert('Error', 'Please enter time (HH:MM:SS)');
    if (!duration) return Alert.alert('Error', 'Please enter duration');

    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('access_token');
      const res = await fetch(`${API_URL}/sessions/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          patient: selectedPatient,
          treatment_type: selectedTreatment,
          date,
          time,
          duration: parseInt(duration),
          notes,
        })
      });

      const data = await res.json();

      if (res.ok) {
        Alert.alert('Success ✅', 'Session added successfully!', [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      } else {
        Alert.alert('Error', JSON.stringify(data));
      }
    } catch (e) {
      Alert.alert('Error', 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  if (loadingPatients) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2e7d32" />
        <Text>Loading patients...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.heading}>Add New Session</Text>

      {/* Patient Selection */}
      <Text style={styles.label}>Select Patient</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {patients.map((p: any) => (
          <TouchableOpacity
            key={p.id}
            style={[
              styles.chip,
              selectedPatient === p.id.toString() && styles.chipSelected
            ]}
            onPress={() => setSelectedPatient(p.id.toString())}
          >
            <Text style={[
              styles.chipText,
              selectedPatient === p.id.toString() && styles.chipTextSelected
            ]}>
              {p.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Treatment Type */}
      <Text style={styles.label}>Treatment Type</Text>
      <View style={styles.grid}>
        {TREATMENT_CHOICES.map((t) => (
          <TouchableOpacity
            key={t.value}
            style={[
              styles.chip,
              selectedTreatment === t.value && styles.chipSelected
            ]}
            onPress={() => setSelectedTreatment(t.value)}
          >
            <Text style={[
              styles.chipText,
              selectedTreatment === t.value && styles.chipTextSelected
            ]}>
              {t.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Date */}
      <Text style={styles.label}>Date</Text>
      <TextInput
        style={styles.input}
        placeholder="YYYY-MM-DD  e.g. 2026-05-21"
        value={date}
        onChangeText={setDate}
      />

      {/* Time */}
      <Text style={styles.label}>Time</Text>
      <TextInput
        style={styles.input}
        placeholder="HH:MM:SS  e.g. 10:00:00"
        value={time}
        onChangeText={setTime}
      />

      {/* Duration */}
      <Text style={styles.label}>Duration (minutes)</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. 60"
        value={duration}
        onChangeText={setDuration}
        keyboardType="numeric"
      />

      {/* Notes */}
      <Text style={styles.label}>Notes (optional)</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Observations, instructions..."
        value={notes}
        onChangeText={setNotes}
        multiline
        numberOfLines={4}
      />

      {/* Submit */}
      <TouchableOpacity
        style={styles.button}
        onPress={handleSubmit}
        disabled={loading}
      >
        {loading
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.buttonText}>Add Session</Text>
        }
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f9f9f9' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  heading: {
    fontSize: 22, fontWeight: 'bold',
    color: '#2e7d32', marginBottom: 20
  },
  label: {
    fontSize: 14, fontWeight: '600',
    color: '#333', marginTop: 16, marginBottom: 6
  },
  input: {
    backgroundColor: '#fff', borderWidth: 1,
    borderColor: '#ddd', borderRadius: 10,
    padding: 12, fontSize: 15
  },
  textArea: { height: 100, textAlignVertical: 'top' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 20, borderWidth: 1,
    borderColor: '#2e7d32', margin: 4,
    backgroundColor: '#fff'
  },
  chipSelected: { backgroundColor: '#2e7d32' },
  chipText: { color: '#2e7d32', fontSize: 13 },
  chipTextSelected: { color: '#fff' },
  button: {
    backgroundColor: '#2e7d32', padding: 16,
    borderRadius: 12, alignItems: 'center', marginTop: 24
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});