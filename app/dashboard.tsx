import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function Dashboard() {
  const router = useRouter();

  const stats = [
    { label: 'Total Patients', value: '248', color: ['#6366f1', '#8b5cf6'] as const, icon: '👥' },
    { label: 'Appointments Today', value: '12', color: ['#10b981', '#059669'] as const, icon: '📅' },
    { label: 'Active Sessions', value: '8', color: ['#f59e0b', '#d97706'] as const, icon: '💬' },
    { label: 'Completed This Week', value: '45', color: ['#ec4899', '#db2777'] as const, icon: '✅' },
  ];

  const quickActions: {
    title: string;
    route: '/appointments' | '/patients' | '/therapy' | '/explore';
    color: string;
    icon: string;
  }[] = [
    { title: 'New Appointment', route: '/appointments', color: '#6366f1', icon: '➕' },
    { title: 'View Patients', route: '/patients', color: '#10b981', icon: '👤' },
    { title: 'Therapy Sessions', route: '/therapy', color: '#f59e0b', icon: '🎯' },
    { title: 'Explore Resources', route: '/explore', color: '#ec4899', icon: '🔍' },
  ];

  const upcomingAppointments = [
    { patient: 'Sarah Johnson', time: '10:00 AM', type: 'Initial Consultation', status: 'confirmed' },
    { patient: 'Michael Chen', time: '11:30 AM', type: 'Follow-up', status: 'confirmed' },
    { patient: 'Emma Williams', time: '2:00 PM', type: 'Therapy Session', status: 'pending' },
    { patient: 'David Brown', time: '3:30 PM', type: 'Group Session', status: 'confirmed' },
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <LinearGradient colors={['#6366f1', '#8b5cf6']} style={styles.header}>
        <Text style={styles.greeting}>Good Morning, Dr. Smith! 👋</Text>
        <Text style={styles.date}>
          {new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </Text>
      </LinearGradient>

      {/* Statistics Cards */}
      <View style={styles.statsContainer}>
        {stats.map((stat, index) => (
          <LinearGradient key={index} colors={stat.color} style={styles.statCard}>
            <Text style={styles.statIcon}>{stat.icon}</Text>
            <Text style={styles.statValue}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </LinearGradient>
        ))}
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          {quickActions.map((action, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.actionCard, { backgroundColor: action.color }]}
              onPress={() => router.push(action.route)}
            >
              <Text style={styles.actionIcon}>{action.icon}</Text>
              <Text style={styles.actionTitle}>{action.title}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Upcoming Appointments */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Today's Schedule</Text>
        {upcomingAppointments.map((appointment, index) => (
          <TouchableOpacity
            key={index}
            style={styles.appointmentCard}
            onPress={() => router.push('/modal')}
          >
            <View style={styles.appointmentLeft}>
              <View style={styles.timeContainer}>
                <Text style={styles.appointmentTime}>{appointment.time}</Text>
              </View>
              <View style={styles.appointmentInfo}>
                <Text style={styles.patientName}>{appointment.patient}</Text>
                <Text style={styles.appointmentType}>{appointment.type}</Text>
              </View>
            </View>

            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor:
                    appointment.status === 'confirmed' ? '#d1fae5' : '#fef3c7',
                },
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  {
                    color:
                      appointment.status === 'confirmed' ? '#059669' : '#d97706',
                  },
                ]}
              >
                {appointment.status.toUpperCase()}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    padding: 24,
    paddingTop: 60,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
  },
  date: {
    fontSize: 14,
    color: '#e0e7ff',
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  statIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#fff',
    opacity: 0.9,
    textAlign: 'center',
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 16,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionCard: {
    flex: 1,
    minWidth: '45%',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  actionIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
  },
  appointmentCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  appointmentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  timeContainer: {
    backgroundColor: '#f1f5f9',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginRight: 12,
  },
  appointmentTime: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  appointmentInfo: {
    flex: 1,
  },
  patientName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4,
  },
  appointmentType: {
    fontSize: 13,
    color: '#64748b',
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
  },
});
