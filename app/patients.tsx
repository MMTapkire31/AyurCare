import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

type Patient = {
  id: number;
  name: string;
  age: number;
  condition: string;
  sessions: number;
  lastVisit: string;
  status: 'active' | 'inactive';
  priority: 'high' | 'medium' | 'low';
  phone: string;
  email: string;
};

export default function Patients() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<'all' | 'active' | 'inactive'>('all');

  const patients: Patient[] = [
    {
      id: 1,
      name: 'Sarah Johnson',
      age: 28,
      condition: 'Anxiety Disorder',
      sessions: 12,
      lastVisit: '2 days ago',
      status: 'active',
      priority: 'high',
      phone: '+1 234-567-8901',
      email: 'sarah.j@email.com',
    },
    {
      id: 2,
      name: 'Michael Chen',
      age: 35,
      condition: 'Depression',
      sessions: 8,
      lastVisit: '5 days ago',
      status: 'active',
      priority: 'medium',
      phone: '+1 234-567-8902',
      email: 'michael.c@email.com',
    },
    {
      id: 3,
      name: 'Emma Williams',
      age: 42,
      condition: 'PTSD',
      sessions: 15,
      lastVisit: '1 week ago',
      status: 'active',
      priority: 'high',
      phone: '+1 234-567-8903',
      email: 'emma.w@email.com',
    },
    {
      id: 4,
      name: 'David Brown',
      age: 31,
      condition: 'Social Anxiety',
      sessions: 6,
      lastVisit: '3 days ago',
      status: 'active',
      priority: 'low',
      phone: '+1 234-567-8904',
      email: 'david.b@email.com',
    },
    {
      id: 5,
      name: 'Lisa Anderson',
      age: 25,
      condition: 'ADHD',
      sessions: 4,
      lastVisit: '2 weeks ago',
      status: 'inactive',
      priority: 'medium',
      phone: '+1 234-567-8905',
      email: 'lisa.a@email.com',
    },
  ];

  const priorityColors = {
    high: { bg: '#fee2e2', text: '#dc2626', icon: '🔴' },
    medium: { bg: '#fef3c7', text: '#d97706', icon: '🟡' },
    low: { bg: '#dbeafe', text: '#2563eb', icon: '🟢' },
  };

  const statusColors = {
    active: { bg: '#d1fae5', text: '#059669' },
    inactive: { bg: '#f1f5f9', text: '#64748b' },
  };

  const filteredPatients = patients.filter((patient) => {
    const matchesSearch =
      patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.condition.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesFilter =
      filterCategory === 'all' || patient.status === filterCategory;

    return matchesSearch && matchesFilter;
  });

  return (
    <ScrollView style={styles.container}>
      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{patients.length}</Text>
          <Text style={styles.statLabel}>Total Patients</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>
            {patients.filter((p) => p.status === 'active').length}
          </Text>
          <Text style={styles.statLabel}>Active</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>
            {patients.filter((p) => p.priority === 'high').length}
          </Text>
          <Text style={styles.statLabel}>High Priority</Text>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search patients..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#94a3b8"
        />
      </View>

      {/* Filters */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterContainer}>
        {(['all', 'active', 'inactive'] as const).map((category) => (
          <TouchableOpacity
            key={category}
            style={[
              styles.filterTab,
              filterCategory === category && styles.filterTabActive,
            ]}
            onPress={() => setFilterCategory(category)}
          >
            <Text
              style={[
                styles.filterText,
                filterCategory === category && styles.filterTextActive,
              ]}
            >
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Patients */}
      <View style={styles.patientsSection}>
        {filteredPatients.map((patient) => {
          const priority = priorityColors[patient.priority];
          const status = statusColors[patient.status];

          return (
            <TouchableOpacity
              key={patient.id}
              style={styles.patientCard}
              onPress={() => router.push('/modal')}
            >
              <View style={styles.cardHeader}>
                <View style={styles.avatarContainer}>
                  <View style={styles.avatarCircle}>
                    <Text style={styles.avatarText}>{patient.name[0]}</Text>
                  </View>
                  <View>
                    <Text style={styles.patientName}>{patient.name}</Text>
                    <Text style={styles.patientAge}>
                      👤 {patient.age} years old
                    </Text>
                  </View>
                </View>
                <View style={[styles.priorityBadge, { backgroundColor: priority.bg }]}>
                  <Text>{priority.icon}</Text>
                </View>
              </View>

              <View style={styles.cardFooter}>
                <Text style={styles.lastVisitText}>
                  Last visit: {patient.lastVisit}
                </Text>
                <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
                  <Text style={{ color: status.text, fontWeight: '700', fontSize: 10 }}>
                    {patient.status.toUpperCase()}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  statsRow: { flexDirection: 'row', padding: 16, gap: 12 },
  statBox: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 2,
  },
  statNumber: { fontSize: 24, fontWeight: '700', color: '#6366f1' },
  statLabel: { fontSize: 12, color: '#64748b' },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    padding: 12,
    borderRadius: 12,
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1 },
  filterContainer: { paddingHorizontal: 16, marginVertical: 12 },
  filterTab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
    marginRight: 8,
  },
  filterTabActive: { backgroundColor: '#6366f1' },
  filterText: { color: '#64748b', fontWeight: '600' },
  filterTextActive: { color: '#fff' },
  patientsSection: { padding: 16 },
  patientCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  avatarContainer: { flexDirection: 'row', alignItems: 'center' },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#6366f1',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  avatarText: { color: '#fff', fontWeight: '700', fontSize: 18 },
  patientName: { fontSize: 16, fontWeight: '700' },
  patientAge: { fontSize: 13, color: '#64748b' },
  priorityBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lastVisitText: { fontSize: 13, color: '#64748b' },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
});
