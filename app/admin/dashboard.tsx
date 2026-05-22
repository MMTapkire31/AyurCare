import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator, Modal, Platform,
  ScrollView, StyleSheet, Text,
  TextInput, TouchableOpacity, View
} from 'react-native';

const BASE_URL = 'http://127.0.0.1:8000/api';

const showAlert = (title: string, msg: string) => {
  if (Platform.OS === 'web') window.alert(`${title}\n\n${msg}`);
  else { const { Alert } = require('react-native'); Alert.alert(title, msg); }
};

const STATUS_COLORS: Record<string, string> = {
  pending: '#f57f17',
  confirmed: '#2e7d32',
  completed: '#1565c0',
  cancelled: '#757575',
  rejected: '#c62828',
  ongoing: '#6a1b9a',
  scheduled: '#00838f',
};

export default function AdminDashboard() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [token, setToken] = useState('');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState<any>({});
  const [appointments, setAppointments] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [practitioners, setPractitioners] = useState<any[]>([]);
  const [therapies, setTherapies] = useState<any[]>([]);
  const [treatmentPlans, setTreatmentPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionModal, setActionModal] = useState(false);
  const [selectedApt, setSelectedApt] = useState<any>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');

  // ── Treatment Plan Creation State ──────────────────────────
  const [planModal, setPlanModal] = useState(false);
  const [planPatientId, setPlanPatientId] = useState('');
  const [planPractitionerId, setPlanPractitionerId] = useState('');
  const [planDiagnosis, setPlanDiagnosis] = useState('');
  const [planGoal, setPlanGoal] = useState('');
  const [planStartDate, setPlanStartDate] = useState('');
  const [planEndDate, setPlanEndDate] = useState('');
  const [planLoading, setPlanLoading] = useState(false);
  const [planFilter, setPlanFilter] = useState('all');

  // ── Patient Health Detail State (Step 4) ──────────────────
  const [selectedPatientDetail, setSelectedPatientDetail] = useState<any>(null);

  useEffect(() => { loadAll(); }, []);

  const loadAll = async () => {
    try {
      const t = await AsyncStorage.getItem('access_token');
      const n = await AsyncStorage.getItem('user_name');

      if (!t) {
        showAlert('Session Expired', 'Please login again');
        router.replace('/');
        return;
      }

      setToken(t);
      setName(n || 'Admin');

      const headers = { Authorization: `Bearer ${t}` };

      const [s, a, p, pr, th, tp] = await Promise.all([
        axios.get(`${BASE_URL}/admin/stats/`, { headers }),
        axios.get(`${BASE_URL}/admin/appointments/`, { headers }),
        axios.get(`${BASE_URL}/admin/patients/`, { headers }),
        axios.get(`${BASE_URL}/admin/practitioners/`, { headers }),
        axios.get(`${BASE_URL}/therapies/`),
        axios.get(`${BASE_URL}/treatment-plans/`, { headers }),
      ]);

      setStats(s.data);
      setAppointments(a.data);
      setPatients(p.data);
      setPractitioners(pr.data);
      setTherapies(th.data);
      setTreatmentPlans(tp.data);

    } catch (err: any) {
      console.log('Dashboard load error:', err?.response?.data);
      if (err?.response?.status === 401) {
        showAlert('Session Expired', 'Please login again');
        router.replace('/');
      }
    } finally {
      setLoading(false);
    }
  };

  const refreshAppointments = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [a, s] = await Promise.all([
        axios.get(`${BASE_URL}/admin/appointments/`, { headers }),
        axios.get(`${BASE_URL}/admin/stats/`, { headers }),
      ]);
      setAppointments(a.data);
      setStats(s.data);
    } catch (e) { console.log(e); }
  };

  const refreshTreatmentPlans = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/treatment-plans/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTreatmentPlans(res.data);
    } catch (e) { console.log(e); }
  };

  // ── Treatment Plan Creation ────────────────────────────────
  const handleCreatePlan = async () => {
    if (!planPatientId) { showAlert('Missing', 'Please select a patient'); return; }
    if (!planPractitionerId) { showAlert('Missing', 'Please select a practitioner'); return; }
    if (!planDiagnosis.trim()) { showAlert('Missing', 'Please enter diagnosis'); return; }
    if (!planStartDate) { showAlert('Missing', 'Please enter start date (YYYY-MM-DD)'); return; }
    if (!planEndDate) { showAlert('Missing', 'Please enter end date (YYYY-MM-DD)'); return; }

    setPlanLoading(true);
    try {
      await axios.post(
        `${BASE_URL}/treatment-plans/create/`,
        {
          patient_id: planPatientId,
          practitioner_id: planPractitionerId,
          diagnosis: planDiagnosis,
          treatment_goal: planGoal,
          start_date: planStartDate,
          end_date: planEndDate,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      showAlert('✅ Plan Created!', 'Treatment plan created and assigned successfully!');
      setPlanModal(false);
      setPlanPatientId('');
      setPlanPractitionerId('');
      setPlanDiagnosis('');
      setPlanGoal('');
      setPlanStartDate('');
      setPlanEndDate('');
      setSelectedPatientDetail(null);
      refreshTreatmentPlans();
    } catch (e: any) {
      showAlert('Error', e?.response?.data?.error || 'Could not create treatment plan');
    } finally {
      setPlanLoading(false);
    }
  };

  // ── Appointment Actions ────────────────────────────────────
  const handleConfirm = async () => {
    if (!selectedApt.practitioner_id && practitioners.length > 0) {
      showAlert('⚠️ Missing', 'Please assign a practitioner before confirming!');
      return;
    }
    setActionLoading(true);
    try {
      if (selectedApt.practitioner_id) {
        await axios.post(
          `${BASE_URL}/admin/appointments/${selectedApt.id}/assign/`,
          { practitioner_id: selectedApt.practitioner_id },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }
      await axios.post(
        `${BASE_URL}/admin/appointments/${selectedApt.id}/confirm/`,
        { admin_notes: adminNotes },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      showAlert('✅ Confirmed!', 'Appointment confirmed & practitioner assigned!');
      setActionModal(false);
      setAdminNotes('');
      refreshAppointments();
    } catch (e) {
      showAlert('Error', 'Could not confirm appointment');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    setActionLoading(true);
    try {
      await axios.post(
        `${BASE_URL}/admin/appointments/${selectedApt.id}/reject/`,
        { admin_notes: adminNotes },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      showAlert('❌ Rejected', 'Appointment rejected & patient notified by email!');
      setActionModal(false);
      setAdminNotes('');
      refreshAppointments();
    } catch (e) {
      showAlert('Error', 'Could not reject appointment');
    } finally {
      setActionLoading(false);
    }
  };

  const handleComplete = async (aptId: number) => {
    try {
      await axios.post(
        `${BASE_URL}/admin/appointments/${aptId}/complete/`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      showAlert('✅ Completed', 'Appointment marked as completed!');
      refreshAppointments();
    } catch (e) {
      showAlert('Error', 'Could not complete appointment');
    }
  };

  const handleAssign = async (aptId: number, practitionerId: number) => {
    try {
      await axios.post(
        `${BASE_URL}/admin/appointments/${aptId}/assign/`,
        { practitioner_id: practitionerId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      showAlert('👨‍⚕️ Assigned!', 'Practitioner assigned & patient notified!');
      refreshAppointments();
    } catch (e) {
      showAlert('Error', 'Could not assign practitioner');
    }
  };

  const logout = async () => {
    await AsyncStorage.clear();
    router.replace('/');
  };

  const filteredApts = filterStatus === 'all'
    ? appointments
    : appointments.filter(a => a.status === filterStatus);

  const filteredPlans = planFilter === 'all'
    ? treatmentPlans
    : treatmentPlans.filter(p => p.status === planFilter);

  if (loading) {
    return (
      <View style={styles.loadingPage}>
        <ActivityIndicator size="large" color="#1565c0" />
        <Text style={styles.loadingText}>Loading admin dashboard...</Text>
      </View>
    );
  }

  // ── Render: Dashboard ──────────────────────────────────────
  const renderDashboard = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={styles.welcomeCard}>
        <View>
          <Text style={styles.welcomeGreeting}>Welcome back 👋</Text>
          <Text style={styles.welcomeName}>{name}</Text>
          <Text style={styles.welcomeSub}>Manage your Panchakarma center</Text>
        </View>
        <Text style={styles.welcomeEmoji}>🏥</Text>
      </View>

      <View style={styles.statsGrid}>
        {[
          { label: 'Total Patients', value: stats.total_patients || 0, icon: '👥', color: '#1565c0' },
          { label: 'Pending', value: stats.pending_appointments || 0, icon: '⏳', color: '#f57f17' },
          { label: 'Confirmed', value: stats.confirmed_appointments || 0, icon: '✅', color: '#2e7d32' },
          { label: 'Completed', value: stats.completed_appointments || 0, icon: '🏆', color: '#6a1b9a' },
          { label: 'Practitioners', value: stats.total_practitioners || 0, icon: '👨‍⚕️', color: '#00838f' },
          { label: 'Treatment Plans', value: treatmentPlans.length, icon: '📋', color: '#c62828' },
        ].map((s, i) => (
          <View key={i} style={styles.statCard}>
            <Text style={styles.statIcon}>{s.icon}</Text>
            <Text style={[styles.statNum, { color: s.color }]}>{s.value}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.sectionTitle}>⏳ Pending Appointments</Text>
      {appointments.filter(a => a.status === 'pending').length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>🎉</Text>
          <Text style={styles.emptyText}>No pending appointments!</Text>
        </View>
      ) : (
        appointments.filter(a => a.status === 'pending').slice(0, 5).map(apt => (
          <View key={apt.id} style={styles.aptCard}>
            <View style={styles.aptCardLeft}>
              <Text style={styles.aptPatient}>{apt.patient_name}</Text>
              <Text style={styles.aptTherapy}>🌿 {apt.therapy_name}</Text>
              <Text style={styles.aptTime}>🕐 {apt.scheduled_at}</Text>
              {apt.notes ? <Text style={styles.aptNotes}>📝 {apt.notes}</Text> : null}
            </View>
            <View style={styles.aptActions}>
              <TouchableOpacity
                style={styles.actionBtnGreen}
                onPress={() => { setSelectedApt(apt); setActionModal(true); }}
              >
                <Text style={styles.actionBtnText}>Review</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}

      <View style={styles.quickSummaryRow}>
        <Text style={styles.sectionTitle}>📋 Treatment Plans</Text>
        <TouchableOpacity
          style={styles.viewAllBtn}
          onPress={() => setActiveTab('treatments')}
        >
          <Text style={styles.viewAllBtnText}>View All →</Text>
        </TouchableOpacity>
      </View>
      {treatmentPlans.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>📋</Text>
          <Text style={styles.emptyText}>No treatment plans created yet</Text>
          <TouchableOpacity style={styles.createPlanQuickBtn} onPress={() => setActiveTab('treatments')}>
            <Text style={styles.createPlanQuickBtnText}>+ Create First Plan</Text>
          </TouchableOpacity>
        </View>
      ) : (
        treatmentPlans.slice(0, 3).map(plan => (
          <View key={plan.id} style={[styles.planMiniCard, { borderLeftColor: STATUS_COLORS[plan.status] || '#888' }]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.planMiniPatient}>
                🧘 {plan.patient_name || `Patient #${plan.patient}`}
              </Text>
              <Text style={styles.planMiniDiag} numberOfLines={1}>{plan.diagnosis}</Text>
              <Text style={styles.planMiniDate}>📅 {plan.start_date} → {plan.end_date}</Text>
            </View>
            <View style={[styles.badge, {
              backgroundColor: (STATUS_COLORS[plan.status] || '#888') + '22',
              borderColor: STATUS_COLORS[plan.status] || '#888',
            }]}>
              <Text style={[styles.badgeText, { color: STATUS_COLORS[plan.status] || '#888' }]}>
                {plan.status}
              </Text>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );

  // ── Render: Treatment Plans ────────────────────────────────
  const renderTreatments = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={styles.treatmentHeader}>
        <View>
          <Text style={styles.sectionTitle}>📋 Treatment Plans</Text>
          <Text style={styles.sectionSub}>{treatmentPlans.length} plans created</Text>
        </View>
        <TouchableOpacity style={styles.createPlanBtn} onPress={() => setPlanModal(true)}>
          <Text style={styles.createPlanBtnText}>+ Create Plan</Text>
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
        {['all', 'ongoing', 'pending', 'completed'].map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.filterTab, planFilter === f && styles.filterTabActive]}
            onPress={() => setPlanFilter(f)}
          >
            <Text style={[styles.filterTabText, planFilter === f && styles.filterTabTextActive]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
              {' '}({f === 'all' ? treatmentPlans.length : treatmentPlans.filter(p => p.status === f).length})
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {filteredPlans.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>📋</Text>
          <Text style={styles.emptyText}>No treatment plans yet</Text>
          <Text style={styles.emptySubText}>Click "+ Create Plan" to get started</Text>
          <TouchableOpacity style={[styles.createPlanBtn, { marginTop: 14 }]} onPress={() => setPlanModal(true)}>
            <Text style={styles.createPlanBtnText}>+ Create First Plan</Text>
          </TouchableOpacity>
        </View>
      ) : (
        filteredPlans.map(plan => (
          <View
            key={plan.id}
            style={[styles.planCard, { borderLeftColor: STATUS_COLORS[plan.status] || '#888' }]}
          >
            <View style={styles.planCardHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.planCardPatient}>
                  🧘 {plan.patient_name || `Patient #${plan.patient}`}
                </Text>
                <Text style={styles.planCardPractitioner}>
                  👨‍⚕️ {plan.practitioner_name || `Practitioner #${plan.practitioner}`}
                </Text>
              </View>
              <View style={[styles.badge, {
                backgroundColor: (STATUS_COLORS[plan.status] || '#888') + '22',
                borderColor: STATUS_COLORS[plan.status] || '#888',
                alignSelf: 'flex-start',
              }]}>
                <Text style={[styles.badgeText, { color: STATUS_COLORS[plan.status] || '#888' }]}>
                  {plan.status}
                </Text>
              </View>
            </View>

            <View style={styles.diagBox}>
              <Text style={styles.diagLabel}>DIAGNOSIS</Text>
              <Text style={styles.diagText}>{plan.diagnosis}</Text>
            </View>

            {plan.treatment_goal ? (
              <View style={styles.goalBox}>
                <Text style={styles.goalText}>🎯 {plan.treatment_goal}</Text>
              </View>
            ) : null}

            <Text style={styles.planDates}>📅 {plan.start_date} → {plan.end_date}</Text>

            {plan.sessions && plan.sessions.length > 0 ? (
              <View style={styles.sessionsSummaryBox}>
                <View style={styles.sessionsSummaryRow}>
                  <Text style={styles.sessionsSummaryTitle}>
                    Sessions: {plan.sessions.length} total
                  </Text>
                  <View style={styles.sessionsPillRow}>
                    {['scheduled', 'completed', 'missed'].map(st => {
                      const count = plan.sessions.filter((s: any) => s.status === st).length;
                      if (count === 0) return null;
                      return (
                        <View key={st} style={[styles.sessionsPill, {
                          backgroundColor: (STATUS_COLORS[st] || '#888') + '22',
                          borderColor: STATUS_COLORS[st] || '#888',
                        }]}>
                          <Text style={[styles.sessionsPillText, { color: STATUS_COLORS[st] || '#888' }]}>
                            {count} {st}
                          </Text>
                        </View>
                      );
                    })}
                  </View>
                </View>
                {(() => {
                  const total = plan.sessions.length;
                  const done = plan.sessions.filter((s: any) => s.status === 'completed').length;
                  const pct = total > 0 ? (done / total) * 100 : 0;
                  return (
                    <View style={styles.progressBarBg}>
                      <View style={[styles.progressBarFill, { width: `${pct}%` as any }]} />
                      <Text style={styles.progressBarLabel}>{done}/{total} completed</Text>
                    </View>
                  );
                })()}
              </View>
            ) : (
              <View style={styles.noSessionsBox}>
                <Text style={styles.noSessionsText}>
                  No sessions yet — practitioner will add sessions
                </Text>
              </View>
            )}
          </View>
        ))
      )}
    </ScrollView>
  );

  // ── Render: Appointments ───────────────────────────────────
  const renderAppointments = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionTitle}>📋 All Appointments</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
        {['all', 'pending', 'confirmed', 'completed', 'rejected', 'cancelled'].map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.filterTab, filterStatus === f && styles.filterTabActive]}
            onPress={() => setFilterStatus(f)}
          >
            <Text style={[styles.filterTabText, filterStatus === f && styles.filterTabTextActive]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
              {' '}({f === 'all' ? appointments.length : appointments.filter(a => a.status === f).length})
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {filteredApts.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>No appointments found</Text>
        </View>
      ) : (
        filteredApts.map(apt => (
          <View key={apt.id} style={[styles.aptCard, { borderLeftWidth: 4, borderLeftColor: STATUS_COLORS[apt.status] || '#888' }]}>
            <View style={styles.aptCardLeft}>
              <View style={styles.aptCardHeader}>
                <Text style={styles.aptPatient}>{apt.patient_name}</Text>
                <View style={[styles.badge, {
                  backgroundColor: STATUS_COLORS[apt.status] + '22',
                  borderColor: STATUS_COLORS[apt.status],
                }]}>
                  <Text style={[styles.badgeText, { color: STATUS_COLORS[apt.status] }]}>
                    {apt.status}
                  </Text>
                </View>
              </View>
              <Text style={styles.aptTherapy}>🌿 {apt.therapy_name} • ⏱ {apt.therapy_duration}min • ₹{apt.therapy_price}</Text>
              <Text style={styles.aptTime}>🕐 {apt.scheduled_at}</Text>
              {apt.practitioner && <Text style={styles.aptPractitioner}>👨‍⚕️ {apt.practitioner}</Text>}
              {apt.notes ? <Text style={styles.aptNotes}>📝 {apt.notes}</Text> : null}
            </View>
            <View style={styles.aptActions}>
              {apt.status === 'pending' && (
                <TouchableOpacity
                  style={styles.actionBtnGreen}
                  onPress={() => { setSelectedApt(apt); setActionModal(true); }}
                >
                  <Text style={styles.actionBtnText}>Review</Text>
                </TouchableOpacity>
              )}
              {apt.status === 'confirmed' && (
                <>
                  <TouchableOpacity
                    style={styles.actionBtnBlue}
                    onPress={() => handleComplete(apt.id)}
                  >
                    <Text style={styles.actionBtnText}>Complete</Text>
                  </TouchableOpacity>
                  {!apt.practitioner && (
                    <View style={styles.assignBox}>
                      <Text style={styles.assignLabel}>Assign:</Text>
                      {practitioners.map(p => (
                        <TouchableOpacity
                          key={p.id}
                          style={styles.assignBtn}
                          onPress={() => handleAssign(apt.id, p.id)}
                        >
                          <Text style={styles.assignBtnText}>{p.name}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </>
              )}
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );

  // ── Render: Patients ───────────────────────────────────────
  const renderPatients = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionTitle}>👥 All Patients</Text>
      <Text style={styles.sectionSub}>{patients.length} patients registered</Text>
      {patients.map(p => (
        <View key={p.id} style={styles.patientCard}>
          <View style={styles.patientAvatar}>
            <Text style={styles.patientAvatarText}>{p.name.charAt(0).toUpperCase()}</Text>
          </View>
          <View style={styles.patientInfo}>
            <Text style={styles.patientName}>{p.name}</Text>
            <Text style={styles.patientDetail}>📧 {p.email}</Text>
            <Text style={styles.patientDetail}>📱 {p.phone || 'N/A'}</Text>
            <Text style={styles.patientDetail}>🎂 Age: {p.age || 'N/A'}</Text>
            <Text style={styles.patientDetail}>📅 Joined: {p.joined}</Text>
          </View>
          <View style={styles.patientStats}>
            <Text style={styles.patientStatNum}>{p.total_appointments}</Text>
            <Text style={styles.patientStatLabel}>Total</Text>
            <Text style={[styles.patientStatNum, { color: '#2e7d32', marginTop: 8 }]}>
              {p.completed_appointments}
            </Text>
            <Text style={styles.patientStatLabel}>Done</Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );

  // ── Render: Practitioners ──────────────────────────────────
  const renderPractitioners = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionTitle}>👨‍⚕️ Practitioners</Text>
      <Text style={styles.sectionSub}>{practitioners.length} practitioners registered</Text>
      {practitioners.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>👨‍⚕️</Text>
          <Text style={styles.emptyText}>No practitioners yet</Text>
          <Text style={styles.emptySubText}>Register a practitioner account to see them here</Text>
        </View>
      ) : (
        practitioners.map(p => (
          <View key={p.id} style={styles.practitionerCard}>
            <View style={[styles.patientAvatar, { backgroundColor: '#1565c0' }]}>
              <Text style={styles.patientAvatarText}>
                {p.name.replace('Dr. ', '').charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={styles.patientInfo}>
              <Text style={styles.patientName}>{p.name}</Text>
              <Text style={styles.patientDetail}>🌿 {p.specialization}</Text>
              <Text style={styles.patientDetail}>📧 {p.email}</Text>
              <Text style={styles.patientDetail}>📱 {p.phone || 'N/A'}</Text>
            </View>
            <View style={styles.patientStats}>
              <Text style={[styles.patientStatNum, { color: '#1565c0' }]}>{p.total_assigned}</Text>
              <Text style={styles.patientStatLabel}>Assigned</Text>
              <View style={[styles.availBadge, { backgroundColor: p.is_available ? '#e8f5e9' : '#ffebee' }]}>
                <Text style={[styles.availText, { color: p.is_available ? '#2e7d32' : '#c62828' }]}>
                  {p.is_available ? 'Available' : 'Busy'}
                </Text>
              </View>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );

  return (
    <View style={styles.page}>

      {/* Sidebar */}
      <View style={styles.sidebar}>
        <View style={styles.sidebarHeader}>
          <Text style={styles.sidebarLogo}>🌿</Text>
          <Text style={styles.sidebarTitle}>AyurCare</Text>
          <Text style={styles.sidebarSub}>Admin Panel</Text>
        </View>

        <View style={styles.sidebarUser}>
          <View style={[styles.userAvatar, { backgroundColor: '#1565c0' }]}>
            <Text style={styles.userAvatarText}>{name.charAt(0).toUpperCase()}</Text>
          </View>
          <View>
            <Text style={styles.userName}>{name}</Text>
            <Text style={styles.userRole}>Administrator</Text>
          </View>
        </View>

        {[
          { key: 'dashboard', icon: '📊', label: 'Dashboard' },
          { key: 'treatments', icon: '📋', label: 'Treatment Plans' },
          { key: 'appointments', icon: '📅', label: 'Appointments' },
          { key: 'patients', icon: '👥', label: 'Patients' },
          { key: 'practitioners', icon: '👨‍⚕️', label: 'Practitioners' },
        ].map(tab => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.navItem, activeTab === tab.key && styles.navItemActive]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text style={styles.navIcon}>{tab.icon}</Text>
            <Text style={[styles.navLabel, activeTab === tab.key && styles.navLabelActive]}>
              {tab.label}
            </Text>
            {tab.key === 'appointments' && stats.pending_appointments > 0 && (
              <View style={styles.badge2}>
                <Text style={styles.badge2Text}>{stats.pending_appointments}</Text>
              </View>
            )}
            {tab.key === 'treatments' && treatmentPlans.length > 0 && (
              <View style={[styles.badge2, { backgroundColor: '#6a1b9a' }]}>
                <Text style={styles.badge2Text}>{treatmentPlans.length}</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}

        <TouchableOpacity style={styles.logoutItem} onPress={logout}>
          <Text style={styles.navIcon}>🚪</Text>
          <Text style={styles.logoutLabel}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Main */}
      <View style={styles.main}>
        <View style={styles.topBar}>
          <View>
            <Text style={styles.topBarTitle}>
              {activeTab === 'dashboard' ? '📊 Dashboard' :
               activeTab === 'treatments' ? '📋 Treatment Plans' :
               activeTab === 'appointments' ? '📅 Appointments' :
               activeTab === 'patients' ? '👥 Patients' : '👨‍⚕️ Practitioners'}
            </Text>
            <Text style={styles.topBarSub}>
              {new Date().toLocaleDateString('en-IN', {
                weekday: 'long', year: 'numeric',
                month: 'long', day: 'numeric',
              })}
            </Text>
          </View>
          <TouchableOpacity style={styles.refreshBtn} onPress={loadAll}>
            <Text style={styles.refreshBtnText}>↻ Refresh</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          {activeTab === 'dashboard' && renderDashboard()}
          {activeTab === 'treatments' && renderTreatments()}
          {activeTab === 'appointments' && renderAppointments()}
          {activeTab === 'patients' && renderPatients()}
          {activeTab === 'practitioners' && renderPractitioners()}
        </View>
      </View>

      {/* ── Create Treatment Plan Modal ──────────────────────── */}
      {planModal && (
        <Modal transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <ScrollView contentContainerStyle={styles.modalScroll}>
              <View style={styles.modalBox}>
                <Text style={styles.modalTitle}>📋 Create Treatment Plan</Text>
                <Text style={styles.modalSubtitle}>
                  Assign a structured Panchkarma treatment plan to a patient
                </Text>

                {/* Select Patient */}
                <Text style={styles.modalLabel}>Select Patient *</Text>
                {patients.length === 0 ? (
                  <View style={styles.noItemBox}>
                    <Text style={styles.noItemText}>⚠️ No patients registered yet</Text>
                  </View>
                ) : (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
                    {patients.map(p => (
                      <TouchableOpacity
                        key={p.id}
                        style={[
                          styles.selectChip,
                          planPatientId === String(p.id) && styles.selectChipActive,
                        ]}
                        onPress={async () => {
                          setPlanPatientId(String(p.id));
                          try {
                            const res = await axios.get(`${BASE_URL}/admin/patients/${p.id}/detail/`, {
                              headers: { Authorization: `Bearer ${token}` },
                            });
                            setSelectedPatientDetail(res.data);
                          } catch (e) {}
                        }}
                      >
                        <Text style={[
                          styles.selectChipTitle,
                          planPatientId === String(p.id) && { color: '#fff' },
                        ]}>
                          🧘 {p.name}
                        </Text>
                        <Text style={[
                          styles.selectChipSub,
                          planPatientId === String(p.id) && { color: '#bbdefb' },
                        ]}>
                          Age {p.age || 'N/A'}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}

                {/* Patient Health Record Card */}
                {selectedPatientDetail && planPatientId && (
                  <View style={{ backgroundColor: '#e8f5e9', borderRadius: 10, padding: 12, marginBottom: 14, borderWidth: 1, borderColor: '#a5d6a7' }}>
                    <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#2e7d32', marginBottom: 8, letterSpacing: 1 }}>PATIENT HEALTH RECORD</Text>
                    {[
                      ['Age', selectedPatientDetail.age],
                      ['Blood Pressure', selectedPatientDetail.blood_pressure],
                      ['Weight', selectedPatientDetail.weight],
                      ['Pulse', selectedPatientDetail.pulse],
                      ['Allergies', selectedPatientDetail.allergies],
                      ['Existing Conditions', selectedPatientDetail.existing_conditions],
                      ['Medical History', selectedPatientDetail.medical_history],
                    ].map(([label, value]) => value && value !== 'N/A' && value !== 'Not provided' && value !== 'None' && value !== 'Not measured' ? (
                      <Text key={label} style={{ fontSize: 12, color: '#333', marginBottom: 3 }}>
                        <Text style={{ fontWeight: 'bold' }}>{label}: </Text>{value}
                      </Text>
                    ) : null)}
                  </View>
                )}

                {/* ── FIX 3: Date hint warning after patient health record ── */}
                {selectedPatientDetail && planPatientId && (
                  <View style={{ backgroundColor: '#fff3e0', borderRadius: 8, padding: 10, marginBottom: 14, borderWidth: 1, borderColor: '#ffb74d' }}>
                    <Text style={{ fontSize: 12, color: '#e65100', fontWeight: '600' }}>
                      ⚠️ Treatment plan start date must be on or after the confirmed appointment date
                    </Text>
                  </View>
                )}

                {/* Select Practitioner */}
                <Text style={styles.modalLabel}>Assign Practitioner *</Text>
                {practitioners.length === 0 ? (
                  <View style={styles.noItemBox}>
                    <Text style={styles.noItemText}>⚠️ No practitioners registered yet</Text>
                  </View>
                ) : (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
                    {practitioners.map(p => (
                      <TouchableOpacity
                        key={p.id}
                        style={[
                          styles.selectChip,
                          planPractitionerId === String(p.id) && styles.selectChipActive,
                        ]}
                        onPress={() => setPlanPractitionerId(String(p.id))}
                      >
                        <Text style={[
                          styles.selectChipTitle,
                          planPractitionerId === String(p.id) && { color: '#fff' },
                        ]}>
                          👨‍⚕️ {p.name}
                        </Text>
                        <Text style={[
                          styles.selectChipSub,
                          planPractitionerId === String(p.id) && { color: '#bbdefb' },
                        ]}>
                          {p.specialization}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}

                {/* Diagnosis */}
                <Text style={styles.modalLabel}>Diagnosis *</Text>
                <TextInput
                  style={[styles.modalInput, styles.modalMultiline]}
                  placeholder="e.g. Chronic lower back pain, Vata imbalance, stress-related fatigue..."
                  value={planDiagnosis}
                  onChangeText={setPlanDiagnosis}
                  multiline
                />

                {/* Treatment Goal */}
                <Text style={styles.modalLabel}>Treatment Goal</Text>
                <TextInput
                  style={[styles.modalInput, styles.modalMultiline]}
                  placeholder="e.g. Reduce inflammation, restore Vata balance, improve mobility..."
                  value={planGoal}
                  onChangeText={setPlanGoal}
                  multiline
                />

                {/* Dates Row */}
                <View style={styles.datesRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalLabel}>Start Date *</Text>
                    <TextInput
                      style={styles.modalInput}
                      placeholder="YYYY-MM-DD"
                      value={planStartDate}
                      onChangeText={setPlanStartDate}
                    />
                  </View>
                  <View style={styles.datesArrow}>
                    <Text style={styles.datesArrowText}>→</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalLabel}>End Date *</Text>
                    <TextInput
                      style={styles.modalInput}
                      placeholder="YYYY-MM-DD"
                      value={planEndDate}
                      onChangeText={setPlanEndDate}
                    />
                  </View>
                </View>

                {/* Summary Preview */}
                {(planPatientId || planPractitionerId) && (
                  <View style={styles.previewBox}>
                    <Text style={styles.previewTitle}>Plan Summary</Text>
                    {planPatientId ? (
                      <Text style={styles.previewRow}>
                        🧘 Patient: {patients.find(p => String(p.id) === planPatientId)?.name || '—'}
                      </Text>
                    ) : null}
                    {planPractitionerId ? (
                      <Text style={styles.previewRow}>
                        👨‍⚕️ Practitioner: {practitioners.find(p => String(p.id) === planPractitionerId)?.name || '—'}
                      </Text>
                    ) : null}
                    {planStartDate && planEndDate ? (
                      <Text style={styles.previewRow}>📅 {planStartDate} → {planEndDate}</Text>
                    ) : null}
                  </View>
                )}

                <View style={styles.modalBtns}>
                  <TouchableOpacity
                    style={styles.modalCancelBtn}
                    onPress={() => {
                      setPlanModal(false);
                      setPlanPatientId(''); setPlanPractitionerId('');
                      setPlanDiagnosis(''); setPlanGoal('');
                      setPlanStartDate(''); setPlanEndDate('');
                      setSelectedPatientDetail(null);
                    }}
                  >
                    <Text style={styles.modalCancelText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.confirmBtn, planLoading && { opacity: 0.6 }]}
                    onPress={handleCreatePlan}
                    disabled={planLoading}
                  >
                    {planLoading
                      ? <ActivityIndicator color="#fff" size="small" />
                      : <Text style={styles.actionBtnText}>✅ Create Plan</Text>
                    }
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>
          </View>
        </Modal>
      )}

      {/* ── Appointment Review Modal ─────────────────────────── */}
      {actionModal && selectedApt && (
        <Modal transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalBox}>
              <Text style={styles.modalTitle}>Review Appointment</Text>

              <View style={styles.modalInfo}>
                <Text style={styles.modalInfoRow}>👤 Patient: <Text style={styles.modalInfoVal}>{selectedApt.patient_name}</Text></Text>
                <Text style={styles.modalInfoRow}>🌿 Therapy: <Text style={styles.modalInfoVal}>{selectedApt.therapy_name}</Text></Text>
                <Text style={styles.modalInfoRow}>🕐 Time: <Text style={styles.modalInfoVal}>{selectedApt.scheduled_at}</Text></Text>
                <Text style={styles.modalInfoRow}>💰 Price: <Text style={styles.modalInfoVal}>₹{selectedApt.therapy_price}</Text></Text>
                {selectedApt.notes
                  ? <Text style={styles.modalInfoRow}>📝 Notes: <Text style={styles.modalInfoVal}>{selectedApt.notes}</Text></Text>
                  : null}
              </View>

              <Text style={styles.modalLabel}>
                Assign Practitioner * <Text style={{ color: '#c62828' }}>(Required)</Text>
              </Text>
              {practitioners.length === 0 ? (
                <View style={styles.noPractitionerBox}>
                  <Text style={styles.noPractitionerText}>
                    ⚠️ No practitioners registered yet. Register a practitioner account first.
                  </Text>
                </View>
              ) : (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
                  {practitioners.map(p => (
                    <TouchableOpacity
                      key={p.id}
                      style={[
                        styles.practitionerChip,
                        selectedApt?.practitioner_id === p.id && styles.practitionerChipActive,
                      ]}
                      onPress={() => setSelectedApt({ ...selectedApt, practitioner_id: p.id })}
                    >
                      <Text style={[
                        styles.practitionerChipText,
                        selectedApt?.practitioner_id === p.id && { color: '#fff' },
                      ]}>
                        {p.name}
                      </Text>
                      <Text style={[
                        { fontSize: 11, color: '#888', marginTop: 2 },
                        selectedApt?.practitioner_id === p.id && { color: '#bbdefb' },
                      ]}>
                        {p.specialization}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}

              <Text style={styles.modalLabel}>Admin Notes</Text>
              <TextInput
                style={[styles.modalInput, styles.modalMultiline]}
                placeholder="Add notes for patient..."
                value={adminNotes}
                onChangeText={setAdminNotes}
                multiline
              />

              <View style={styles.modalBtns}>
                <TouchableOpacity
                  style={styles.modalCancelBtn}
                  onPress={() => { setActionModal(false); setAdminNotes(''); }}
                >
                  <Text style={styles.modalCancelText}>Close</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.rejectBtn, actionLoading && { opacity: 0.6 }]}
                  onPress={handleReject}
                  disabled={actionLoading}
                >
                  {actionLoading
                    ? <ActivityIndicator color="#fff" size="small" />
                    : <Text style={styles.actionBtnText}>❌ Reject</Text>}
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.confirmBtn, actionLoading && { opacity: 0.6 }]}
                  onPress={handleConfirm}
                  disabled={actionLoading}
                >
                  {actionLoading
                    ? <ActivityIndicator color="#fff" size="small" />
                    : <Text style={styles.actionBtnText}>✅ Confirm</Text>}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, flexDirection: 'row', backgroundColor: '#f0ebe0' },
  loadingPage: {
    flex: 1, justifyContent: 'center',
    alignItems: 'center', backgroundColor: '#f0ebe0', gap: 16,
  },
  loadingText: { color: '#888', fontSize: 14 },

  sidebar: {
    width: 240, backgroundColor: '#fff',
    borderRightWidth: 1, borderRightColor: '#eee',
    paddingVertical: 24, paddingHorizontal: 16,
  },
  sidebarHeader: { alignItems: 'center', marginBottom: 20 },
  sidebarLogo: { fontSize: 36, marginBottom: 4 },
  sidebarTitle: { fontSize: 20, fontWeight: 'bold', color: '#1565c0' },
  sidebarSub: { fontSize: 11, color: '#888', marginTop: 2 },
  sidebarUser: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#e3f2fd', borderRadius: 12,
    padding: 12, marginBottom: 20,
  },
  userAvatar: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: '#2e7d32',
    alignItems: 'center', justifyContent: 'center',
  },
  userAvatarText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  userName: { fontSize: 14, fontWeight: 'bold', color: '#222' },
  userRole: { fontSize: 11, color: '#888' },
  navItem: {
    flexDirection: 'row', alignItems: 'center',
    gap: 10, padding: 12, borderRadius: 10,
    marginBottom: 4, cursor: 'pointer',
  } as any,
  navItemActive: { backgroundColor: '#e3f2fd' },
  navIcon: { fontSize: 18 },
  navLabel: { fontSize: 14, color: '#555', fontWeight: '500', flex: 1 },
  navLabelActive: { color: '#1565c0', fontWeight: 'bold' },
  badge2: {
    backgroundColor: '#f57f17', borderRadius: 10,
    minWidth: 20, height: 20,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6,
  },
  badge2Text: { color: '#fff', fontSize: 11, fontWeight: 'bold' },
  logoutItem: {
    flexDirection: 'row', alignItems: 'center',
    gap: 10, padding: 12, borderRadius: 10,
    marginTop: 'auto', cursor: 'pointer',
  } as any,
  logoutLabel: { fontSize: 14, color: '#c62828', fontWeight: '500' },

  main: { flex: 1, flexDirection: 'column' },
  topBar: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', backgroundColor: '#fff',
    padding: 20, borderBottomWidth: 1, borderBottomColor: '#eee',
  },
  topBarTitle: { fontSize: 22, fontWeight: 'bold', color: '#222' },
  topBarSub: { fontSize: 12, color: '#888', marginTop: 2 },
  refreshBtn: {
    backgroundColor: '#e3f2fd', borderRadius: 8,
    paddingHorizontal: 14, paddingVertical: 8, cursor: 'pointer',
  } as any,
  refreshBtnText: { color: '#1565c0', fontWeight: '600', fontSize: 13 },
  content: { flex: 1, padding: 24, overflow: 'scroll' } as any,

  welcomeCard: {
    backgroundColor: '#1565c0', borderRadius: 16,
    padding: 24, marginBottom: 20,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  welcomeGreeting: { color: '#90caf9', fontSize: 14 },
  welcomeName: { color: '#fff', fontSize: 26, fontWeight: 'bold', marginTop: 4 },
  welcomeSub: { color: '#90caf9', fontSize: 12, marginTop: 4 },
  welcomeEmoji: { fontSize: 48 },

  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 24 },
  statCard: {
    width: '30%', backgroundColor: '#fff',
    borderRadius: 12, padding: 16, alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  statIcon: { fontSize: 24, marginBottom: 8 },
  statNum: { fontSize: 28, fontWeight: 'bold' },
  statLabel: { fontSize: 11, color: '#888', marginTop: 4, textAlign: 'center' },

  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#222', marginBottom: 4 },
  sectionSub: { fontSize: 12, color: '#888', marginBottom: 16 },

  emptyCard: {
    backgroundColor: '#fff', borderRadius: 12,
    padding: 32, alignItems: 'center', marginBottom: 16,
  },
  emptyIcon: { fontSize: 40, marginBottom: 8 },
  emptyText: { color: '#888', fontSize: 14, marginBottom: 4 },
  emptySubText: { color: '#aaa', fontSize: 12, textAlign: 'center' },

  quickSummaryRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 4, marginTop: 8,
  },
  viewAllBtn: {
    backgroundColor: '#e3f2fd', borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 6,
  },
  viewAllBtnText: { color: '#1565c0', fontWeight: '600', fontSize: 12 },
  createPlanQuickBtn: {
    backgroundColor: '#6a1b9a', borderRadius: 8,
    paddingHorizontal: 16, paddingVertical: 8, marginTop: 10,
  },
  createPlanQuickBtnText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  planMiniCard: {
    backgroundColor: '#fff', borderRadius: 10, padding: 14,
    marginBottom: 8, flexDirection: 'row', alignItems: 'center',
    borderLeftWidth: 4,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 3, elevation: 1,
  },
  planMiniPatient: { fontSize: 14, fontWeight: 'bold', color: '#222' },
  planMiniDiag: { fontSize: 12, color: '#666', marginTop: 2 },
  planMiniDate: { fontSize: 11, color: '#888', marginTop: 2 },

  treatmentHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'flex-start', marginBottom: 16,
  },
  createPlanBtn: {
    backgroundColor: '#6a1b9a', borderRadius: 10,
    paddingHorizontal: 18, paddingVertical: 10, cursor: 'pointer',
  } as any,
  createPlanBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  planCard: {
    backgroundColor: '#fff', borderRadius: 14, padding: 18,
    marginBottom: 16, borderLeftWidth: 4,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 5, elevation: 2,
  },
  planCardHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'flex-start', marginBottom: 12,
  },
  planCardPatient: { fontSize: 16, fontWeight: 'bold', color: '#222', marginBottom: 4 },
  planCardPractitioner: { fontSize: 13, color: '#1565c0' },
  diagBox: {
    backgroundColor: '#f5f5f5', borderRadius: 8,
    padding: 10, marginBottom: 8,
  },
  diagLabel: { fontSize: 10, fontWeight: 'bold', color: '#aaa', marginBottom: 4, letterSpacing: 1 },
  diagText: { fontSize: 13, color: '#333', lineHeight: 18 },
  goalBox: {
    backgroundColor: '#f3e5f5', borderRadius: 8,
    padding: 8, marginBottom: 8,
  },
  goalText: { fontSize: 12, color: '#6a1b9a' },
  planDates: { fontSize: 12, color: '#888', marginBottom: 12 },

  sessionsSummaryBox: {
    backgroundColor: '#f9f9f9', borderRadius: 10, padding: 12, marginTop: 4,
  },
  sessionsSummaryRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 10,
  },
  sessionsSummaryTitle: { fontSize: 12, fontWeight: 'bold', color: '#444' },
  sessionsPillRow: { flexDirection: 'row', gap: 6 },
  sessionsPill: {
    borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1,
  },
  sessionsPillText: { fontSize: 10, fontWeight: 'bold' },
  progressBarBg: {
    height: 20, backgroundColor: '#e0e0e0', borderRadius: 10,
    overflow: 'hidden', position: 'relative', justifyContent: 'center',
  },
  progressBarFill: {
    position: 'absolute', left: 0, top: 0, bottom: 0,
    backgroundColor: '#2e7d32', borderRadius: 10,
  },
  progressBarLabel: {
    fontSize: 10, color: '#333', fontWeight: 'bold',
    textAlign: 'center', zIndex: 1,
  },
  noSessionsBox: {
    backgroundColor: '#fff8e1', borderRadius: 8, padding: 10, marginTop: 8,
  },
  noSessionsText: { fontSize: 12, color: '#f57f17', textAlign: 'center' },

  aptCard: {
    backgroundColor: '#fff', borderRadius: 12,
    padding: 16, marginBottom: 10,
    flexDirection: 'row', justifyContent: 'space-between',
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  aptCardLeft: { flex: 1 },
  aptCardHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 6,
  },
  aptPatient: { fontSize: 15, fontWeight: 'bold', color: '#222' },
  aptTherapy: { fontSize: 13, color: '#666', marginTop: 2 },
  aptTime: { fontSize: 12, color: '#888', marginTop: 2 },
  aptPractitioner: { fontSize: 12, color: '#1565c0', marginTop: 2 },
  aptNotes: { fontSize: 12, color: '#666', marginTop: 2 },
  aptActions: { alignItems: 'flex-end', gap: 6, marginLeft: 8 },
  badge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1 },
  badgeText: { fontSize: 11, fontWeight: 'bold' },
  actionBtnGreen: {
    backgroundColor: '#2e7d32', borderRadius: 8,
    paddingHorizontal: 14, paddingVertical: 8, cursor: 'pointer',
  } as any,
  actionBtnBlue: {
    backgroundColor: '#1565c0', borderRadius: 8,
    paddingHorizontal: 14, paddingVertical: 8, cursor: 'pointer',
  } as any,
  actionBtnText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  assignBox: { alignItems: 'flex-end', gap: 4, marginTop: 4 },
  assignLabel: { fontSize: 11, color: '#888' },
  assignBtn: {
    backgroundColor: '#e3f2fd', borderRadius: 6,
    paddingHorizontal: 10, paddingVertical: 4, cursor: 'pointer',
  } as any,
  assignBtnText: { fontSize: 11, color: '#1565c0', fontWeight: '600' },

  filterRow: { marginBottom: 16 },
  filterTab: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
    backgroundColor: '#fff', marginRight: 8,
    borderWidth: 1, borderColor: '#ddd', cursor: 'pointer',
  } as any,
  filterTabActive: { backgroundColor: '#1565c0', borderColor: '#1565c0' },
  filterTabText: { fontSize: 13, color: '#555', fontWeight: '500' },
  filterTabTextActive: { color: '#fff', fontWeight: 'bold' },

  patientCard: {
    backgroundColor: '#fff', borderRadius: 12,
    padding: 16, marginBottom: 10,
    flexDirection: 'row', alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 2, gap: 14,
  },
  patientAvatar: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: '#2e7d32', alignItems: 'center', justifyContent: 'center',
  },
  patientAvatarText: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  patientInfo: { flex: 1 },
  patientName: { fontSize: 15, fontWeight: 'bold', color: '#222' },
  patientDetail: { fontSize: 12, color: '#666', marginTop: 2 },
  patientStats: { alignItems: 'center' },
  patientStatNum: { fontSize: 22, fontWeight: 'bold', color: '#1565c0' },
  patientStatLabel: { fontSize: 10, color: '#888' },
  practitionerCard: {
    backgroundColor: '#fff', borderRadius: 12,
    padding: 16, marginBottom: 10,
    flexDirection: 'row', alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 2, gap: 14,
  },
  availBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4, marginTop: 4 },
  availText: { fontSize: 11, fontWeight: '600' },

  modalOverlay: {
    flex: 1, backgroundColor: '#00000066',
    justifyContent: 'center', alignItems: 'center', padding: 24,
  },
  modalScroll: {
    flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 24,
  },
  modalBox: {
    backgroundColor: '#fff', borderRadius: 20,
    padding: 28, width: '100%', maxWidth: 520,
  },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#222', marginBottom: 4 },
  modalSubtitle: { fontSize: 13, color: '#888', marginBottom: 20 },
  modalLabel: { fontSize: 13, color: '#555', fontWeight: '600', marginBottom: 8 },
  modalInfo: {
    backgroundColor: '#f5f5f5', borderRadius: 12, padding: 14, marginBottom: 16,
  },
  modalInfoRow: { fontSize: 13, color: '#555', marginBottom: 6 },
  modalInfoVal: { fontWeight: 'bold', color: '#222' },
  modalInput: {
    backgroundColor: '#f9f9f9', borderRadius: 10,
    padding: 14, marginBottom: 14,
    borderWidth: 1, borderColor: '#e0e0e0',
    fontSize: 15, outlineStyle: 'none',
  } as any,
  modalMultiline: { height: 80, textAlignVertical: 'top' },
  modalBtns: { flexDirection: 'row', gap: 10, marginTop: 8 },
  modalCancelBtn: {
    flex: 1, padding: 14, borderRadius: 10,
    alignItems: 'center', borderWidth: 1, borderColor: '#ddd',
  },
  modalCancelText: { color: '#666', fontWeight: '600' },
  rejectBtn: {
    flex: 1, padding: 14, borderRadius: 10,
    alignItems: 'center', backgroundColor: '#c62828', cursor: 'pointer',
  } as any,
  confirmBtn: {
    flex: 2, padding: 14, borderRadius: 10,
    alignItems: 'center', backgroundColor: '#2e7d32', cursor: 'pointer',
  } as any,

  selectChip: {
    paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12,
    backgroundColor: '#f0f0f0', marginRight: 8,
    borderWidth: 1.5, borderColor: '#ddd', cursor: 'pointer', minWidth: 110,
  } as any,
  selectChipActive: { backgroundColor: '#1565c0', borderColor: '#1565c0' },
  selectChipTitle: { fontSize: 13, color: '#333', fontWeight: 'bold' },
  selectChipSub: { fontSize: 11, color: '#888', marginTop: 2 },
  datesRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 4 },
  datesArrow: { paddingTop: 36, paddingHorizontal: 4 },
  datesArrowText: { fontSize: 18, color: '#aaa' },
  previewBox: {
    backgroundColor: '#e8f5e9', borderRadius: 10,
    padding: 12, marginBottom: 14,
    borderWidth: 1, borderColor: '#a5d6a7',
  },
  previewTitle: { fontSize: 11, fontWeight: 'bold', color: '#2e7d32', marginBottom: 6, letterSpacing: 1 },
  previewRow: { fontSize: 13, color: '#333', marginBottom: 3 },
  noItemBox: {
    backgroundColor: '#fff8e1', borderRadius: 10,
    padding: 12, marginBottom: 16,
    borderWidth: 1, borderColor: '#ffe082',
  },
  noItemText: { fontSize: 12, color: '#f57f17', textAlign: 'center' },

  practitionerChip: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 20, backgroundColor: '#f0f0f0',
    marginRight: 8, borderWidth: 1, borderColor: '#ddd', cursor: 'pointer',
  } as any,
  practitionerChipActive: { backgroundColor: '#1565c0', borderColor: '#1565c0' },
  practitionerChipText: { fontSize: 13, color: '#333', fontWeight: '500' },
  noPractitionerBox: {
    backgroundColor: '#fff8e1', borderRadius: 10,
    padding: 12, marginBottom: 14,
    borderWidth: 1, borderColor: '#ffe082',
  },
  noPractitionerText: { fontSize: 12, color: '#f57f17', textAlign: 'center' },
});