import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

export default function Modal() {
  const router = useRouter();

  const patientDetails = {
    name: 'Sarah Johnson',
    age: 28,
    gender: 'Female',
    phone: '+1 234-567-8901',
    email: 'sarah.j@email.com',
    address: '123 Wellness St, Boston, MA 02101',
    emergencyContact: 'John Johnson - Brother (+1 234-567-8902)',
    condition: 'Anxiety Disorder',
    diagnosisDate: 'Jan 15, 2024',
    severity: 'Moderate',
    currentMedications: ['Sertraline 50mg', 'Alprazolam 0.25mg PRN'],
    allergies: 'None',
    insuranceProvider: 'Blue Cross Blue Shield',
    policyNumber: 'BC123456789',
  };

  const sessionHistory = [
    { date: '2024-02-10', type: 'CBT Session', duration: '60 min', notes: 'Good progress on anxiety triggers' },
    { date: '2024-02-03', type: 'Follow-up', duration: '45 min', notes: 'Discussed medication side effects' },
    { date: '2024-01-27', type: 'CBT Session', duration: '60 min', notes: 'Introduced breathing exercises' },
    { date: '2024-01-20', type: 'Assessment', duration: '90 min', notes: 'Initial intake and evaluation' },
  ];

  const upcomingAppointments = [
    { date: 'Today, 10:00 AM', type: 'CBT Session', status: 'confirmed' },
    { date: 'Feb 17, 2:00 PM', type: 'Follow-up', status: 'scheduled' },
  ];

  const treatmentGoals = [
    { goal: 'Reduce panic attack frequency', progress: 75, status: 'on-track' },
    { goal: 'Improve sleep quality', progress: 60, status: 'on-track' },
    { goal: 'Manage work-related stress', progress: 45, status: 'in-progress' },
    { goal: 'Build coping strategies', progress: 80, status: 'on-track' },
  ];

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#6366f1', '#8b5cf6']}
        style={styles.header}
      >
        <TouchableOpacity 
          style={styles.closeButton}
          onPress={() => router.back()}
        >
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>
        
        <View style={styles.headerContent}>
          <View style={styles.avatarLarge}>
            <Text style={styles.avatarText}>SJ</Text>
          </View>
          <Text style={styles.patientName}>{patientDetails.name}</Text>
          <Text style={styles.patientInfo}>
            {patientDetails.age} • {patientDetails.gender}
          </Text>
          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>ACTIVE PATIENT</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content}>
        {/* Quick Actions */}
        <View style={styles.section}>
          <View style={styles.quickActions}>
            <TouchableOpacity style={styles.actionButton}>
              <Text style={styles.actionIcon}>📞</Text>
              <Text style={styles.actionText}>Call</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <Text style={styles.actionIcon}>✉️</Text>
              <Text style={styles.actionText}>Email</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <Text style={styles.actionIcon}>📅</Text>
              <Text style={styles.actionText}>Schedule</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <Text style={styles.actionIcon}>📝</Text>
              <Text style={styles.actionText}>Notes</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Contact Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Information</Text>
          <View style={styles.card}>
            <View style={styles.infoRow}>
              <Text style={styles.infoIcon}>📞</Text>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Phone</Text>
                <Text style={styles.infoValue}>{patientDetails.phone}</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoIcon}>✉️</Text>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Email</Text>
                <Text style={styles.infoValue}>{patientDetails.email}</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoIcon}>📍</Text>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Address</Text>
                <Text style={styles.infoValue}>{patientDetails.address}</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoIcon}>🆘</Text>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Emergency Contact</Text>
                <Text style={styles.infoValue}>{patientDetails.emergencyContact}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Medical Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Medical Information</Text>
          <View style={styles.card}>
            <View style={styles.infoRow}>
              <Text style={styles.infoIcon}>🩺</Text>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Primary Diagnosis</Text>
                <Text style={styles.infoValue}>{patientDetails.condition}</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoIcon}>📅</Text>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Diagnosis Date</Text>
                <Text style={styles.infoValue}>{patientDetails.diagnosisDate}</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoIcon}>⚠️</Text>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Severity</Text>
                <View style={styles.severityBadge}>
                  <Text style={styles.severityText}>{patientDetails.severity}</Text>
                </View>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoIcon}>💊</Text>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Current Medications</Text>
                {patientDetails.currentMedications.map((med, index) => (
                  <Text key={index} style={styles.medicationItem}>• {med}</Text>
                ))}
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoIcon}>🚫</Text>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Allergies</Text>
                <Text style={styles.infoValue}>{patientDetails.allergies}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Treatment Goals */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Treatment Goals</Text>
          <View style={styles.card}>
            {treatmentGoals.map((goal, index) => (
              <View key={index}>
                <View style={styles.goalItem}>
                  <View style={styles.goalHeader}>
                    <Text style={styles.goalText}>{goal.goal}</Text>
                    <Text style={styles.goalProgress}>{goal.progress}%</Text>
                  </View>
                  <View style={styles.progressBar}>
                    <View 
                      style={[
                        styles.progressFill, 
                        { width: `${goal.progress}%` },
                        { backgroundColor: goal.status === 'on-track' ? '#10b981' : '#f59e0b' }
                      ]} 
                    />
                  </View>
                  <Text style={[
                    styles.goalStatus,
                    { color: goal.status === 'on-track' ? '#059669' : '#d97706' }
                  ]}>
                    {goal.status === 'on-track' ? '✓ On Track' : '⏱️ In Progress'}
                  </Text>
                </View>
                {index < treatmentGoals.length - 1 && <View style={styles.divider} />}
              </View>
            ))}
          </View>
        </View>

        {/* Upcoming Appointments */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Upcoming Appointments</Text>
          {upcomingAppointments.map((apt, index) => (
            <View key={index} style={styles.appointmentCard}>
              <View style={styles.appointmentHeader}>
                <Text style={styles.appointmentDate}>📅 {apt.date}</Text>
                <View style={[
                  styles.appointmentStatus,
                  { backgroundColor: apt.status === 'confirmed' ? '#d1fae5' : '#dbeafe' }
                ]}>
                  <Text style={[
                    styles.appointmentStatusText,
                    { color: apt.status === 'confirmed' ? '#059669' : '#2563eb' }
                  ]}>
                    {apt.status.toUpperCase()}
                  </Text>
                </View>
              </View>
              <Text style={styles.appointmentType}>{apt.type}</Text>
            </View>
          ))}
        </View>

        {/* Session History */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Session History</Text>
          {sessionHistory.map((session, index) => (
            <View key={index} style={styles.sessionCard}>
              <View style={styles.sessionHeader}>
                <Text style={styles.sessionDate}>📅 {session.date}</Text>
                <Text style={styles.sessionDuration}>⏱️ {session.duration}</Text>
              </View>
              <Text style={styles.sessionType}>{session.type}</Text>
              <Text style={styles.sessionNotes}>💭 {session.notes}</Text>
            </View>
          ))}
        </View>

        {/* Insurance Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Insurance Information</Text>
          <View style={styles.card}>
            <View style={styles.infoRow}>
              <Text style={styles.infoIcon}>🏥</Text>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Provider</Text>
                <Text style={styles.infoValue}>{patientDetails.insuranceProvider}</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoIcon}>🔢</Text>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Policy Number</Text>
                <Text style={styles.infoValue}>{patientDetails.policyNumber}</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 32,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: {
    fontSize: 20,
    color: '#fff',
    fontWeight: '600',
  },
  headerContent: {
    alignItems: 'center',
  },
  avatarLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '700',
    color: '#6366f1',
  },
  patientName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  patientInfo: {
    fontSize: 14,
    color: '#e0e7ff',
    marginBottom: 12,
  },
  statusBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#fff',
  },
  content: {
    flex: 1,
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 12,
  },
  quickActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  actionIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  infoIcon: {
    fontSize: 20,
    marginRight: 12,
    marginTop: 2,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 13,
    color: '#64748b',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1e293b',
  },
  divider: {
    height: 1,
    backgroundColor: '#f1f5f9',
    marginVertical: 12,
  },
  severityBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  severityText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#d97706',
  },
  medicationItem: {
    fontSize: 14,
    color: '#475569',
    marginTop: 4,
  },
  goalItem: {
    paddingVertical: 8,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  goalText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1e293b',
    flex: 1,
  },
  goalProgress: {
    fontSize: 14,
    fontWeight: '700',
    color: '#6366f1',
  },
  progressBar: {
    height: 6,
    backgroundColor: '#f1f5f9',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  goalStatus: {
    fontSize: 12,
    fontWeight: '600',
  },
  appointmentCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  appointmentDate: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
  },
  appointmentStatus: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  appointmentStatusText: {
    fontSize: 10,
    fontWeight: '700',
  },
  appointmentType: {
    fontSize: 13,
    color: '#64748b',
  },
  sessionCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  sessionDate: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
  },
  sessionDuration: {
    fontSize: 13,
    color: '#64748b',
  },
  sessionType: {
    fontSize: 13,
    color: '#6366f1',
    fontWeight: '600',
    marginBottom: 6,
  },
  sessionNotes: {
    fontSize: 13,
    color: '#64748b',
    fontStyle: 'italic',
  },
});