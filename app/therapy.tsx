import { View, Text, ScrollView, TouchableOpacity, StyleSheet, TextInput } from 'react-native';
import { useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';

export default function Therapy() {
  const [selectedType, setSelectedType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const sessions = [
    {
      id: 1,
      patient: 'Sarah Johnson',
      type: 'CBT',
      sessionNumber: 12,
      totalSessions: 20,
      date: 'Today, 10:00 AM',
      duration: '60 min',
      status: 'scheduled',
      progress: 60,
      goals: ['Manage anxiety triggers', 'Practice breathing exercises'],
      notes: 'Patient showing good progress with cognitive restructuring',
    },
    {
      id: 2,
      patient: 'Michael Chen',
      type: 'DBT',
      sessionNumber: 8,
      totalSessions: 16,
      date: 'Today, 11:30 AM',
      duration: '45 min',
      status: 'in-progress',
      progress: 50,
      goals: ['Emotional regulation', 'Mindfulness practice'],
      notes: 'Working on distress tolerance skills',
    },
    {
      id: 3,
      patient: 'Emma Williams',
      type: 'EMDR',
      sessionNumber: 15,
      totalSessions: 24,
      date: 'Today, 2:00 PM',
      duration: '90 min',
      status: 'scheduled',
      progress: 62,
      goals: ['Process traumatic memories', 'Reduce PTSD symptoms'],
      notes: 'Patient responding well to bilateral stimulation',
    },
    {
      id: 4,
      patient: 'David Brown',
      type: 'Group',
      sessionNumber: 6,
      totalSessions: 12,
      date: 'Today, 3:30 PM',
      duration: '90 min',
      status: 'scheduled',
      progress: 50,
      goals: ['Build social confidence', 'Share experiences'],
      notes: 'Group dynamics improving, active participation',
    },
  ];

  const therapyTypes = [
    { name: 'all', label: 'All', color: '#6366f1', icon: '📋' },
    { name: 'CBT', label: 'CBT', color: '#10b981', icon: '🧠' },
    { name: 'DBT', label: 'DBT', color: '#f59e0b', icon: '🎯' },
    { name: 'EMDR', label: 'EMDR', color: '#ec4899', icon: '👁️' },
    { name: 'Group', label: 'Group', color: '#8b5cf6', icon: '👥' },
  ];

  const statusColors = {
    scheduled: { bg: '#dbeafe', text: '#2563eb', label: 'Scheduled' },
    'in-progress': { bg: '#fef3c7', text: '#d97706', label: 'In Progress' },
    completed: { bg: '#d1fae5', text: '#059669', label: 'Completed' },
    cancelled: { bg: '#fee2e2', text: '#dc2626', label: 'Cancelled' },
  };

  const filteredSessions = sessions.filter(session => {
    const matchesType = selectedType === 'all' || session.type === selectedType;
    const matchesSearch = session.patient.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  return (
    <ScrollView style={styles.container}>
      {/* Header Stats */}
      <LinearGradient
        colors={['#8b5cf6', '#6366f1']}
        style={styles.headerGradient}
      >
        <View style={styles.headerStats}>
          <View style={styles.headerStatItem}>
            <Text style={styles.headerStatNumber}>{sessions.length}</Text>
            <Text style={styles.headerStatLabel}>Today's Sessions</Text>
          </View>
          <View style={styles.headerDivider} />
          <View style={styles.headerStatItem}>
            <Text style={styles.headerStatNumber}>156</Text>
            <Text style={styles.headerStatLabel}>Total This Month</Text>
          </View>
          <View style={styles.headerDivider} />
          <View style={styles.headerStatItem}>
            <Text style={styles.headerStatNumber}>92%</Text>
            <Text style={styles.headerStatLabel}>Completion Rate</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search sessions..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#94a3b8"
        />
      </View>

      {/* Therapy Type Filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeFilter}>
        {therapyTypes.map((type) => {
          const isSelected = selectedType === type.name;
          return (
            <TouchableOpacity
              key={type.name}
              style={[
                styles.typeTab,
                isSelected && { backgroundColor: type.color },
                !isSelected && styles.typeTabInactive,
              ]}
              onPress={() => setSelectedType(type.name)}
            >
              <Text style={styles.typeIcon}>{type.icon}</Text>
              <Text style={[
                styles.typeLabel,
                isSelected && styles.typeLabelActive,
              ]}>
                {type.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity style={[styles.quickActionButton, { backgroundColor: '#10b981' }]}>
          <Text style={styles.quickActionIcon}>➕</Text>
          <Text style={styles.quickActionText}>New Session</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.quickActionButton, { backgroundColor: '#6366f1' }]}>
          <Text style={styles.quickActionIcon}>📊</Text>
          <Text style={styles.quickActionText}>Analytics</Text>
        </TouchableOpacity>
      </View>

      {/* Sessions List */}
      <View style={styles.sessionsSection}>
        <Text style={styles.sectionTitle}>
          {filteredSessions.length} Session{filteredSessions.length !== 1 ? 's' : ''}
        </Text>

        {filteredSessions.map((session) => {
          const status = statusColors[session.status as keyof typeof statusColors];
          const typeInfo = therapyTypes.find(t => t.name === session.type);
          
          return (
            <TouchableOpacity key={session.id} style={styles.sessionCard}>
              {/* Card Header */}
              <View style={styles.sessionHeader}>
                <View style={styles.sessionHeaderLeft}>
                  <View style={[styles.typeIndicator, { backgroundColor: typeInfo?.color }]}>
                    <Text style={styles.typeIndicatorText}>{typeInfo?.icon}</Text>
                  </View>
                  <View>
                    <Text style={styles.sessionPatient}>{session.patient}</Text>
                    <Text style={styles.sessionType}>{session.type} Session</Text>
                  </View>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
                  <Text style={[styles.statusText, { color: status.text }]}>
                    {status.label}
                  </Text>
                </View>
              </View>

              {/* Progress Section */}
              <View style={styles.progressSection}>
                <View style={styles.progressHeader}>
                  <Text style={styles.progressLabel}>
                    Session {session.sessionNumber} of {session.totalSessions}
                  </Text>
                  <Text style={styles.progressPercent}>{session.progress}%</Text>
                </View>
                <View style={styles.progressBarContainer}>
                  <View style={[styles.progressBarFill, { width: `${session.progress}%`, backgroundColor: typeInfo?.color }]} />
                </View>
              </View>

              {/* Session Details */}
              <View style={styles.sessionDetails}>
                <View style={styles.detailItem}>
                  <Text style={styles.detailIcon}>📅</Text>
                  <Text style={styles.detailText}>{session.date}</Text>
                </View>
                <View style={styles.detailItem}>
                  <Text style={styles.detailIcon}>⏱️</Text>
                  <Text style={styles.detailText}>{session.duration}</Text>
                </View>
              </View>

              {/* Goals */}
              <View style={styles.goalsSection}>
                <Text style={styles.goalsTitle}>Session Goals:</Text>
                {session.goals.map((goal, index) => (
                  <View key={index} style={styles.goalItem}>
                    <Text style={styles.goalBullet}>•</Text>
                    <Text style={styles.goalText}>{goal}</Text>
                  </View>
                ))}
              </View>

              {/* Notes */}
              <View style={styles.notesSection}>
                <Text style={styles.notesIcon}>💭</Text>
                <Text style={styles.notesText}>{session.notes}</Text>
              </View>

              {/* Actions */}
              <View style={styles.sessionActions}>
                <TouchableOpacity style={styles.actionBtn}>
                  <Text style={styles.actionBtnText}>🎙️ Start</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionBtn}>
                  <Text style={styles.actionBtnText}>✏️ Edit Notes</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionBtn}>
                  <Text style={styles.actionBtnText}>📋 View History</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Therapy Resources */}
      <View style={styles.resourcesSection}>
        <Text style={styles.sectionTitle}>Therapy Resources</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <TouchableOpacity style={[styles.resourceCard, { backgroundColor: '#6366f1' }]}>
            <Text style={styles.resourceIcon}>📚</Text>
            <Text style={styles.resourceTitle}>CBT Worksheets</Text>
            <Text style={styles.resourceCount}>24 items</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.resourceCard, { backgroundColor: '#10b981' }]}>
            <Text style={styles.resourceIcon}>🧘</Text>
            <Text style={styles.resourceTitle}>Mindfulness Exercises</Text>
            <Text style={styles.resourceCount}>18 items</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.resourceCard, { backgroundColor: '#f59e0b' }]}>
            <Text style={styles.resourceIcon}>🎧</Text>
            <Text style={styles.resourceTitle}>Guided Meditations</Text>
            <Text style={styles.resourceCount}>32 items</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.resourceCard, { backgroundColor: '#ec4899' }]}>
            <Text style={styles.resourceIcon}>📝</Text>
            <Text style={styles.resourceTitle}>Assessment Tools</Text>
            <Text style={styles.resourceCount}>12 items</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  headerGradient: {
    padding: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  headerStatItem: {
    alignItems: 'center',
  },
  headerStatNumber: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  headerStatLabel: {
    fontSize: 11,
    color: '#e0e7ff',
  },
  headerDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#fff',
    opacity: 0.3,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    margin: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#1e293b',
  },
  typeFilter: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  typeTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginRight: 8,
  },
  typeTabInactive: {
    backgroundColor: '#f1f5f9',
  },
  typeIcon: {
    fontSize: 18,
    marginRight: 6,
  },
  typeLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
  },
  typeLabelActive: {
    color: '#fff',
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 16,
    gap: 12,
  },
  quickActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  quickActionIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  quickActionText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  sessionsSection: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 16,
  },
  sessionCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sessionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeIndicator: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  typeIndicatorText: {
    fontSize: 24,
  },
  sessionPatient: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
  },
  sessionType: {
    fontSize: 13,
    color: '#64748b',
    marginTop: 2,
  },
  statusBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
  },
  progressSection: {
    marginBottom: 16,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 13,
    color: '#64748b',
    fontWeight: '600',
  },
  progressPercent: {
    fontSize: 13,
    color: '#6366f1',
    fontWeight: '700',
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: '#f1f5f9',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  sessionDetails: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  detailText: {
    fontSize: 14,
    color: '#64748b',
  },
  goalsSection: {
    backgroundColor: '#f8fafc',
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
  },
  goalsTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 8,
  },
  goalItem: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  goalBullet: {
    fontSize: 14,
    color: '#6366f1',
    marginRight: 8,
    fontWeight: '700',
  },
  goalText: {
    fontSize: 13,
    color: '#475569',
    flex: 1,
  },
  notesSection: {
    flexDirection: 'row',
    backgroundColor: '#fef3c7',
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
  },
  notesIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  notesText: {
    flex: 1,
    fontSize: 13,
    color: '#78350f',
    fontStyle: 'italic',
  },
  sessionActions: {
    flexDirection: 'row',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 12,
  },
  actionBtn: {
    flex: 1,
    backgroundColor: '#f8fafc',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  resourcesSection: {
    padding: 16,
  },
  resourceCard: {
    width: 140,
    padding: 16,
    borderRadius: 16,
    marginRight: 12,
    alignItems: 'center',
  },
  resourceIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  resourceTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 4,
  },
  resourceCount: {
    fontSize: 11,
    color: '#fff',
    opacity: 0.8,
  },
});