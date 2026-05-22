import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator, Modal, Platform, ScrollView,
  StyleSheet, Text, TextInput, TouchableOpacity, View,
} from "react-native";

const BASE_URL = "http://127.0.0.1:8000/api";

const showAlert = (title: string, msg: string) => {
  if (Platform.OS === "web") window.alert(`${title}\n\n${msg}`);
  else { const { Alert } = require("react-native"); Alert.alert(title, msg); }
};

const STATUS_COLORS: Record<string, string> = {
  pending: "#f57f17", confirmed: "#2e7d32", completed: "#1565c0",
  cancelled: "#757575", rejected: "#c62828", ongoing: "#6a1b9a", scheduled: "#00838f",
};

export default function PractitionerHome() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [token, setToken] = useState("");
  const [activeTab, setActiveTab] = useState("dashboard");
  const [profile, setProfile] = useState<any>({});
  const [appointments, setAppointments] = useState<any[]>([]);
  const [treatmentPlans, setTreatmentPlans] = useState<any[]>([]);
  const [therapies, setTherapies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");
  const [opinions, setOpinions] = useState<any[]>([]);
  const [selectedApt, setSelectedApt] = useState<any>(null);
  const [opinionText, setOpinionText] = useState("");
  const [opinionSubmitting, setOpinionSubmitting] = useState(false);
  const [sessionModal, setSessionModal] = useState(false);
  const [sessionPlanId, setSessionPlanId] = useState("");
  const [sessionTherapyId, setSessionTherapyId] = useState("");
  const [sessionDate, setSessionDate] = useState("");
  const [sessionBeforeNotes, setSessionBeforeNotes] = useState("");
  const [sessionLoading, setSessionLoading] = useState(false);
  const [completeModal, setCompleteModal] = useState(false);
  const [selectedSession, setSelectedSession] = useState<any>(null);
  const [afterNotes, setAfterNotes] = useState("");
  const [oilsUsed, setOilsUsed] = useState("");
  const [observations, setObservations] = useState("");
  const [painBefore, setPainBefore] = useState("0");
  const [painAfter, setPainAfter] = useState("0");
  const [completeLoading, setCompleteLoading] = useState(false);

  // ─── Standalone Session States ─────────────────────
  const [sessions, setSessions] = useState<any[]>([]);
  const [addSessionModal, setAddSessionModal] = useState(false);
  const [newSessionPatient, setNewSessionPatient] = useState('');
  const [newSessionTreatment, setNewSessionTreatment] = useState('');
  const [newSessionDate, setNewSessionDate] = useState('');
  const [newSessionTime, setNewSessionTime] = useState('');
  const [newSessionDuration, setNewSessionDuration] = useState('');
  const [newSessionNotes, setNewSessionNotes] = useState('');
  const [addSessionLoading, setAddSessionLoading] = useState(false);

  const TREATMENT_CHOICES = [
    { label: 'Abhyanga', value: 'abhyanga' },
    { label: 'Shirodhara', value: 'shirodhara' },
    { label: 'Basti', value: 'basti' },
    { label: 'Nasya', value: 'nasya' },
    { label: 'Virechana', value: 'virechana' },
    { label: 'Raktamokshana', value: 'raktamokshana' },
  ];

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const t = await AsyncStorage.getItem("access_token");
      const n = await AsyncStorage.getItem("user_name");
      setToken(t || ""); setName(n || "Practitioner");
      const headers = { Authorization: `Bearer ${t}` };
      const [p, a, o, tp, th, s] = await Promise.all([
        axios.get(`${BASE_URL}/practitioner/profile/`, { headers }),
        axios.get(`${BASE_URL}/practitioner/appointments/`, { headers }),
        axios.get(`${BASE_URL}/practitioner/opinions/`, { headers }),
        axios.get(`${BASE_URL}/treatment-plans/`, { headers }),
        axios.get(`${BASE_URL}/therapies/`),
        axios.get(`${BASE_URL}/sessions/`, { headers }),
      ]);
      setProfile(p.data); setAppointments(a.data);
      setOpinions(o.data); setTreatmentPlans(tp.data);
      setTherapies(th.data); setSessions(s.data);
    } catch (e: any) { console.log("Load error:", e?.response?.data); }
    finally { setLoading(false); }
  };

  const handleComplete = async (aptId: number) => {
    try {
      await axios.post(`${BASE_URL}/practitioner/appointments/${aptId}/update/`,
        { status: "completed" }, { headers: { Authorization: `Bearer ${token}` } });
      showAlert("Done!", "Appointment marked as completed!"); loadData();
    } catch (e) { showAlert("Error", "Could not update appointment"); }
  };

  const handleCreateSession = async () => {
    if (!sessionPlanId || !sessionTherapyId || !sessionDate) {
      showAlert("Missing Fields", "Please fill all required fields"); return;
    }
    setSessionLoading(true);
    try {
      await axios.post(`${BASE_URL}/treatment-sessions/create/`, {
        treatment_plan_id: sessionPlanId, therapy_id: sessionTherapyId,
        session_date: sessionDate, before_notes: sessionBeforeNotes,
      }, { headers: { Authorization: `Bearer ${token}` } });
      showAlert("Session Created!", "Therapy session scheduled!");
      setSessionModal(false); setSessionPlanId(""); setSessionTherapyId("");
      setSessionDate(""); setSessionBeforeNotes(""); loadData();
    } catch (e: any) { showAlert("Error", e?.response?.data?.error || "Could not create session"); }
    finally { setSessionLoading(false); }
  };

  const handleCompleteSession = async () => {
    if (!afterNotes) { showAlert("Missing", "Please add after notes"); return; }
    setCompleteLoading(true);
    try {
      await axios.put(`${BASE_URL}/treatment-sessions/${selectedSession.id}/complete/`, {
        after_notes: afterNotes, oils_used: oilsUsed, observations,
        pain_level_before: parseInt(painBefore) || 0,
        pain_level_after: parseInt(painAfter) || 0,
      }, { headers: { Authorization: `Bearer ${token}` } });
      showAlert("Session Completed!", "Session recorded successfully!");
      setCompleteModal(false); setAfterNotes(""); setOilsUsed(""); setObservations("");
      setPainBefore("0"); setPainAfter("0"); loadData();
    } catch (e: any) { showAlert("Error", e?.response?.data?.error || "Could not complete session"); }
    finally { setCompleteLoading(false); }
  };

  const submitOpinion = async () => {
    if (!selectedApt) { showAlert("Error", "Please select a completed appointment"); return; }
    if (!opinionText.trim()) { showAlert("Error", "Please write an opinion"); return; }
    setOpinionSubmitting(true);
    try {
      await axios.post(`${BASE_URL}/practitioner/opinions/`,
        { patient_id: selectedApt.patient_id, appointment_id: selectedApt.id, opinion: opinionText },
        { headers: { Authorization: `Bearer ${token}` } });
      showAlert("Success", "Opinion saved!"); setOpinionText(""); setSelectedApt(null);
      const res = await axios.get(`${BASE_URL}/practitioner/opinions/`, { headers: { Authorization: `Bearer ${token}` } });
      setOpinions(res.data);
    } catch (e) { showAlert("Error", "Failed to save opinion"); }
    finally { setOpinionSubmitting(false); }
  };

  const deleteOpinion = async (id: number) => {
    try {
      await axios.delete(`${BASE_URL}/practitioner/opinions/${id}/`, { headers: { Authorization: `Bearer ${token}` } });
      const res = await axios.get(`${BASE_URL}/practitioner/opinions/`, { headers: { Authorization: `Bearer ${token}` } });
      setOpinions(res.data);
    } catch (e) { showAlert("Error", "Failed to delete"); }
  };

  const handleAddSession = async () => {
    if (!newSessionPatient) return showAlert('Error', 'Please select a patient');
    if (!newSessionTreatment) return showAlert('Error', 'Please select a treatment type');
    if (!newSessionDate) return showAlert('Error', 'Please enter date (YYYY-MM-DD)');
    if (!newSessionTime) return showAlert('Error', 'Please enter time (HH:MM:SS)');
    if (!newSessionDuration) return showAlert('Error', 'Please enter duration');

    setAddSessionLoading(true);
    try {
      await axios.post(`${BASE_URL}/sessions/`, {
        patient: newSessionPatient,
        treatment_type: newSessionTreatment,
        date: newSessionDate,
        time: newSessionTime,
        duration: parseInt(newSessionDuration),
        notes: newSessionNotes,
      }, { headers: { Authorization: `Bearer ${token}` } });

      showAlert('Success ✅', 'Session added successfully!');
      setAddSessionModal(false);
      setNewSessionPatient(''); setNewSessionTreatment('');
      setNewSessionDate(''); setNewSessionTime('');
      setNewSessionDuration(''); setNewSessionNotes('');
      loadData();
    } catch (e: any) {
      showAlert('Error', e?.response?.data?.error || 'Could not add session');
    } finally {
      setAddSessionLoading(false);
    }
  };

  const logout = async () => { await AsyncStorage.clear(); router.replace("/"); };
  const upcoming = appointments.filter(a => a.status === "confirmed");
  const completed = appointments.filter(a => a.status === "completed");
  const filteredApts = filterStatus === "all" ? appointments : appointments.filter(a => a.status === filterStatus);

  if (loading) return (
    <View style={styles.loadingPage}>
      <ActivityIndicator size="large" color="#1565c0" />
      <Text style={styles.loadingText}>Loading dashboard...</Text>
    </View>
  );

  const renderDashboard = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={styles.welcomeCard}>
        <View>
          <Text style={styles.welcomeGreeting}>Welcome back</Text>
          <Text style={styles.welcomeName}>{name}</Text>
          <Text style={styles.welcomeSub}>{profile.specialization || "Panchakarma Specialist"}</Text>
        </View>
        <Text style={styles.welcomeEmoji}>👨‍⚕️</Text>
      </View>
      <View style={styles.statsRow}>
        {[
          { num: appointments.length, label: "Total", color: "#1565c0" },
          { num: upcoming.length, label: "Confirmed", color: "#2e7d32" },
          { num: completed.length, label: "Completed", color: "#6a1b9a" },
          { num: treatmentPlans.length, label: "Plans", color: "#c62828" },
          { num: sessions.length, label: "Sessions", color: "#00838f" },
        ].map((s, i) => (
          <View key={i} style={styles.statBox}>
            <Text style={[styles.statNum, { color: s.color }]}>{s.num}</Text>
            <Text style={styles.statLbl}>{s.label}</Text>
          </View>
        ))}
      </View>
      <Text style={styles.sectionTitle}>My Profile</Text>
      <View style={styles.profileCard}>
        <View style={styles.profileAvatar}>
          <Text style={styles.profileAvatarText}>{name.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>{name}</Text>
          <Text style={styles.profileDetail}>🌿 {profile.specialization}</Text>
          <Text style={styles.profileDetail}>📧 {profile.email}</Text>
          <Text style={styles.profileDetail}>📱 {profile.phone || "N/A"}</Text>
          <View style={[styles.availBadge, { backgroundColor: profile.is_available ? "#e8f5e9" : "#ffebee" }]}>
            <Text style={[styles.availText, { color: profile.is_available ? "#2e7d32" : "#c62828" }]}>
              {profile.is_available ? "Available" : "Unavailable"}
            </Text>
          </View>
        </View>
      </View>
      <Text style={styles.sectionTitle}>Confirmed Appointments</Text>
      {upcoming.length === 0 ? (
        <View style={styles.emptyCard}><Text style={styles.emptyIcon}>📭</Text><Text style={styles.emptyText}>No confirmed appointments</Text></View>
      ) : upcoming.map(apt => (
        <View key={apt.id} style={styles.aptCard}>
          <View style={styles.aptInfo}>
            <Text style={styles.aptPatient}>{apt.patient_name}</Text>
            <Text style={styles.aptTherapy}>🌿 {apt.therapy_name}</Text>
            <Text style={styles.aptTime}>🕐 {apt.scheduled_at}</Text>
            {apt.notes ? <Text style={styles.aptNotes}>📝 {apt.notes}</Text> : null}
          </View>
          <TouchableOpacity style={styles.completeBtn} onPress={() => handleComplete(apt.id)}>
            <Text style={styles.completeBtnText}>✅ Complete</Text>
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );

  const renderTreatments = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Treatment Plans</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => setSessionModal(true)}>
          <Text style={styles.addBtnText}>+ Add Session</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.sectionSub}>{treatmentPlans.length} plans assigned to you</Text>
      {treatmentPlans.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>📋</Text>
          <Text style={styles.emptyText}>No treatment plans assigned yet</Text>
          <Text style={styles.emptySubText}>Admin will assign treatment plans</Text>
        </View>
      ) : treatmentPlans.map((plan: any) => (
        <View key={plan.id} style={[styles.planCard, { borderLeftColor: STATUS_COLORS[plan.status] || "#888" }]}>
          <View style={styles.planHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.planPatient}>🧘 {plan.patient_name || `Patient #${plan.patient}`}</Text>
              <View style={[styles.badge, { backgroundColor: STATUS_COLORS[plan.status] + "22", borderColor: STATUS_COLORS[plan.status], alignSelf: "flex-start", marginTop: 4 }]}>
                <Text style={[styles.badgeText, { color: STATUS_COLORS[plan.status] }]}>{plan.status}</Text>
              </View>
            </View>
          </View>
          <View style={styles.diagBox}>
            <Text style={styles.diagLabel}>Diagnosis</Text>
            <Text style={styles.diagText}>{plan.diagnosis}</Text>
          </View>
          {plan.treatment_goal ? (
            <View style={styles.goalBox}><Text style={styles.goalText}>🎯 {plan.treatment_goal}</Text></View>
          ) : null}
          <Text style={styles.planDates}>📅 {plan.start_date} → {plan.end_date}</Text>
          {plan.sessions && plan.sessions.length > 0 && (
            <>
              <Text style={styles.sessionsTitle}>Sessions ({plan.sessions.length})</Text>
              {plan.sessions.map((s: any) => (
                <View key={s.id} style={[styles.sessionCard, { borderLeftColor: STATUS_COLORS[s.status] || "#888" }]}>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                      <Text style={styles.sessionTherapy}>🌿 {s.therapy_name}</Text>
                      <View style={[styles.badge, { backgroundColor: STATUS_COLORS[s.status] + "22", borderColor: STATUS_COLORS[s.status] }]}>
                        <Text style={[styles.badgeText, { color: STATUS_COLORS[s.status] }]}>{s.status}</Text>
                      </View>
                    </View>
                    <Text style={styles.sessionDate}>📅 {s.session_date}</Text>
                    {s.before_notes ? <Text style={styles.sessionNote}>📝 Before: {s.before_notes}</Text> : null}
                    {s.status === "completed" && (
                      <>
                        {s.after_notes ? <Text style={styles.sessionNote}>✅ After: {s.after_notes}</Text> : null}
                        {s.oils_used ? <Text style={styles.sessionNote}>🫙 Oils: {s.oils_used}</Text> : null}
                        <View style={styles.painRow}>
                          <View style={styles.painBox}><Text style={styles.painLabel}>Before</Text><Text style={[styles.painVal, { color: "#c62828" }]}>{s.pain_level_before}/10</Text></View>
                          <Text style={{ color: "#888", fontSize: 16 }}>→</Text>
                          <View style={styles.painBox}><Text style={styles.painLabel}>After</Text><Text style={[styles.painVal, { color: "#2e7d32" }]}>{s.pain_level_after}/10</Text></View>
                        </View>
                      </>
                    )}
                  </View>
                  {s.status === "scheduled" && (
                    <TouchableOpacity style={styles.doneBtn} onPress={() => { setSelectedSession(s); setCompleteModal(true); }}>
                      <Text style={styles.doneBtnText}>✅{"\n"}Done</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))}
            </>
          )}
          <TouchableOpacity style={styles.addSessionInline} onPress={() => { setSessionPlanId(String(plan.id)); setSessionModal(true); }}>
            <Text style={styles.addSessionInlineText}>+ Add Session</Text>
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );

  const renderAppointments = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionTitle}>All Appointments</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
        {["all", "confirmed", "completed", "pending"].map(f => (
          <TouchableOpacity key={f} style={[styles.filterTab, filterStatus === f && styles.filterTabActive]} onPress={() => setFilterStatus(f)}>
            <Text style={[styles.filterTabText, filterStatus === f && styles.filterTabTextActive]}>
              {f.charAt(0).toUpperCase() + f.slice(1)} ({f === "all" ? appointments.length : appointments.filter(a => a.status === f).length})
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      {filteredApts.map(apt => (
        <View key={apt.id} style={[styles.aptCard, { borderLeftWidth: 4, borderLeftColor: STATUS_COLORS[apt.status] || "#888" }]}>
          <View style={styles.aptInfo}>
            <View style={styles.aptHeader}>
              <Text style={styles.aptPatient}>{apt.patient_name}</Text>
              <View style={[styles.badge, { backgroundColor: STATUS_COLORS[apt.status] + "22", borderColor: STATUS_COLORS[apt.status] }]}>
                <Text style={[styles.badgeText, { color: STATUS_COLORS[apt.status] }]}>{apt.status}</Text>
              </View>
            </View>
            <Text style={styles.aptTherapy}>🌿 {apt.therapy_name}</Text>
            <Text style={styles.aptTime}>🕐 {apt.scheduled_at}</Text>
            <Text style={styles.aptTime}>📱 {apt.patient_phone}</Text>
            {apt.notes ? <Text style={styles.aptNotes}>📝 {apt.notes}</Text> : null}
          </View>
          {apt.status === "confirmed" && (
            <TouchableOpacity style={styles.completeBtn} onPress={() => handleComplete(apt.id)}>
              <Text style={styles.completeBtnText}>✅ Complete</Text>
            </TouchableOpacity>
          )}
        </View>
      ))}
    </ScrollView>
  );

  const renderOpinions = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={styles.profileCard}>
        <View style={{ flex: 1 }}>
          <Text style={styles.sectionTitle}>Add Patient Opinion</Text>
          <Text style={{ fontSize: 13, color: "#555", marginBottom: 8, fontWeight: "600" }}>Select Completed Appointment:</Text>
          {appointments.filter(a => a.status === "completed").length === 0 ? (
            <View style={[styles.emptyCard, { marginBottom: 12 }]}><Text style={styles.emptyText}>No completed appointments yet</Text></View>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
              {appointments.filter(a => a.status === "completed").map(apt => (
                <TouchableOpacity key={apt.id}
                  style={{ padding: 12, borderRadius: 10, marginRight: 8, backgroundColor: selectedApt?.id === apt.id ? "#1565c0" : "#e3f2fd", borderWidth: 1.5, borderColor: selectedApt?.id === apt.id ? "#1565c0" : "#90caf9", minWidth: 130 }}
                  onPress={() => setSelectedApt(apt)}>
                  <Text style={{ color: selectedApt?.id === apt.id ? "#fff" : "#1565c0", fontWeight: "bold", fontSize: 13 }}>🧘 {apt.patient_name}</Text>
                  <Text style={{ color: selectedApt?.id === apt.id ? "#bbdefb" : "#555", fontSize: 11, marginTop: 4 }}>🌿 {apt.therapy_name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
          {selectedApt && (
            <View style={{ backgroundColor: "#e3f2fd", borderRadius: 8, padding: 10, marginBottom: 12, borderLeftWidth: 4, borderLeftColor: "#1565c0" }}>
              <Text style={{ color: "#1565c0", fontWeight: "bold", fontSize: 13 }}>Selected: {selectedApt.patient_name} — {selectedApt.therapy_name}</Text>
            </View>
          )}
          <TextInput style={{ borderWidth: 1, borderColor: "#ddd", borderRadius: 10, padding: 12, minHeight: 120, textAlignVertical: "top", marginBottom: 12, fontSize: 14, backgroundColor: "#f9f9f9" }}
            placeholder="Write clinical opinion, notes, recommendations..." multiline value={opinionText} onChangeText={setOpinionText} />
          <TouchableOpacity style={[styles.completeBtn, { paddingVertical: 14, borderRadius: 10, opacity: opinionSubmitting ? 0.6 : 1 }]} onPress={submitOpinion} disabled={opinionSubmitting}>
            {opinionSubmitting ? <ActivityIndicator color="#fff" /> : <Text style={[styles.completeBtnText, { fontSize: 14 }]}>💾 Save Opinion</Text>}
          </TouchableOpacity>
        </View>
      </View>
      <Text style={styles.sectionTitle}>Previous Opinions ({opinions.length})</Text>
      {opinions.length === 0 ? (
        <View style={styles.emptyCard}><Text style={styles.emptyIcon}>📭</Text><Text style={styles.emptyText}>No opinions added yet</Text></View>
      ) : opinions.map((item: any) => (
        <View key={item.id} style={[styles.aptCard, { borderLeftWidth: 4, borderLeftColor: "#1565c0", flexDirection: "column", alignItems: "flex-start" }]}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", width: "100%", marginBottom: 8 }}>
            <View>
              <Text style={styles.aptPatient}>🧘 {item.patient_name}</Text>
              {item.therapy_name ? <Text style={styles.aptTherapy}>🌿 {item.therapy_name}</Text> : null}
            </View>
            <TouchableOpacity style={[styles.completeBtn, { backgroundColor: "#c62828" }]} onPress={() => deleteOpinion(item.id)}>
              <Text style={styles.completeBtnText}>🗑️ Delete</Text>
            </TouchableOpacity>
          </View>
          <View style={{ backgroundColor: "#f5f5f5", borderRadius: 8, padding: 12, width: "100%", marginBottom: 8 }}>
            <Text style={{ fontSize: 14, color: "#333", lineHeight: 20 }}>{item.opinion}</Text>
          </View>
          <Text style={styles.aptTime}>🕐 {item.created_at}</Text>
        </View>
      ))}
    </ScrollView>
  );

  const renderSessions = () => {
    const uniquePatients = Object.values(
      appointments.reduce((acc: any, apt: any) => {
        acc[apt.patient_id] = { id: apt.patient_id, name: apt.patient_name };
        return acc;
      }, {})
    ) as any[];

    return (
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Sessions ({sessions.length})</Text>
          <TouchableOpacity style={styles.addBtn} onPress={() => setAddSessionModal(true)}>
            <Text style={styles.addBtnText}>+ Add Session</Text>
          </TouchableOpacity>
        </View>

        {sessions.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>🧘</Text>
            <Text style={styles.emptyText}>No sessions added yet</Text>
            <Text style={styles.emptySubText}>Tap "+ Add Session" to create one</Text>
          </View>
        ) : sessions.map((s: any) => (
          <View key={s.id} style={[styles.aptCard, { borderLeftWidth: 4, borderLeftColor: '#2e7d32' }]}>
            <View style={styles.aptInfo}>
              <Text style={styles.aptPatient}>🧘 {s.patient_name}</Text>
              <Text style={styles.aptTherapy}>🌿 {s.treatment_type_display}</Text>
              <Text style={styles.aptTime}>📅 {s.date} at {s.time}</Text>
              <Text style={styles.aptTime}>⏱ {s.duration} minutes</Text>
              {s.notes ? <Text style={styles.aptNotes}>📝 {s.notes}</Text> : null}
            </View>
          </View>
        ))}

        {/* Add Session Modal */}
        {addSessionModal && (
          <Modal transparent animationType="fade">
            <View style={styles.modalOverlay}>
              <ScrollView contentContainerStyle={styles.modalScroll}>
                <View style={styles.modalBox}>
                  <Text style={styles.modalTitle}>Add New Session</Text>
                  <Text style={styles.modalSub}>Standalone session for a patient</Text>

                  <Text style={styles.modalLabel}>Select Patient *</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
                    {uniquePatients.map((p: any) => (
                      <TouchableOpacity key={p.id}
                        style={[styles.chip, newSessionPatient === String(p.id) && styles.chipActive]}
                        onPress={() => setNewSessionPatient(String(p.id))}>
                        <Text style={[styles.chipText, newSessionPatient === String(p.id) && { color: '#fff' }]}>
                          {p.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>

                  <Text style={styles.modalLabel}>Treatment Type *</Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 14 }}>
                    {TREATMENT_CHOICES.map((t) => (
                      <TouchableOpacity key={t.value}
                        style={[styles.chip, { marginBottom: 8 }, newSessionTreatment === t.value && styles.chipActive]}
                        onPress={() => setNewSessionTreatment(t.value)}>
                        <Text style={[styles.chipText, newSessionTreatment === t.value && { color: '#fff' }]}>
                          {t.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text style={styles.modalLabel}>Date (YYYY-MM-DD) *</Text>
                  <TextInput style={styles.modalInput} placeholder="e.g. 2026-05-21"
                    value={newSessionDate} onChangeText={setNewSessionDate} />

                  <Text style={styles.modalLabel}>Time (HH:MM:SS) *</Text>
                  <TextInput style={styles.modalInput} placeholder="e.g. 10:00:00"
                    value={newSessionTime} onChangeText={setNewSessionTime} />

                  <Text style={styles.modalLabel}>Duration (minutes) *</Text>
                  <TextInput style={styles.modalInput} placeholder="e.g. 60"
                    value={newSessionDuration} onChangeText={setNewSessionDuration}
                    keyboardType="numeric" />

                  <Text style={styles.modalLabel}>Notes (optional)</Text>
                  <TextInput style={[styles.modalInput, styles.modalMultiline]}
                    placeholder="Observations, instructions..."
                    value={newSessionNotes} onChangeText={setNewSessionNotes} multiline />

                  <View style={styles.modalBtns}>
                    <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setAddSessionModal(false)}>
                      <Text style={styles.modalCancelText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.confirmBtn, addSessionLoading && { opacity: 0.6 }]}
                      onPress={handleAddSession} disabled={addSessionLoading}>
                      {addSessionLoading
                        ? <ActivityIndicator color="#fff" size="small" />
                        : <Text style={styles.confirmBtnText}>Add Session</Text>}
                    </TouchableOpacity>
                  </View>
                </View>
              </ScrollView>
            </View>
          </Modal>
        )}
      </ScrollView>
    );
  };

  return (
    <View style={styles.page}>
      <View style={styles.sidebar}>
        <View style={styles.sidebarHeader}>
          <Text style={styles.sidebarLogo}>🌿</Text>
          <Text style={styles.sidebarTitle}>AyurCare</Text>
          <Text style={styles.sidebarSub}>Practitioner Portal</Text>
        </View>
        <View style={styles.sidebarUser}>
          <View style={styles.userAvatar}><Text style={styles.userAvatarText}>{name.charAt(0).toUpperCase()}</Text></View>
          <View style={{ flex: 1 }}><Text style={styles.userName}>{name}</Text><Text style={styles.userRole}>Practitioner</Text></View>
        </View>
        {[
          { key: "dashboard", icon: "📊", label: "Dashboard" },
          { key: "treatments", icon: "📋", label: "Treatments" },
          { key: "appointments", icon: "📅", label: "Appointments" },
          { key: "sessions", icon: "🧘", label: "Sessions" },
          { key: "opinions", icon: "📝", label: "Patient Opinions" },
        ].map(tab => (
          <TouchableOpacity key={tab.key} style={[styles.navItem, activeTab === tab.key && styles.navItemActive]} onPress={() => setActiveTab(tab.key)}>
            <Text style={styles.navIcon}>{tab.icon}</Text>
            <Text style={[styles.navLabel, activeTab === tab.key && styles.navLabelActive]}>{tab.label}</Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity style={styles.logoutItem} onPress={logout}>
          <Text style={styles.navIcon}>🚪</Text><Text style={styles.logoutLabel}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.main}>
        <View style={styles.topBar}>
          <View>
            <Text style={styles.topBarTitle}>
              {activeTab === "dashboard" ? "Dashboard" : activeTab === "treatments" ? "Treatments" : activeTab === "appointments" ? "Appointments" : activeTab === "sessions" ? "Sessions" : "Patient Opinions"}
            </Text>
            <Text style={styles.topBarSub}>{new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</Text>
          </View>
          <TouchableOpacity style={styles.refreshBtn} onPress={loadData}><Text style={styles.refreshBtnText}>↻ Refresh</Text></TouchableOpacity>
        </View>
        <View style={styles.content}>
          {activeTab === "dashboard" && renderDashboard()}
          {activeTab === "treatments" && renderTreatments()}
          {activeTab === "appointments" && renderAppointments()}
          {activeTab === "opinions" && renderOpinions()}
          {activeTab === "sessions" && renderSessions()}
        </View>
      </View>

      {/* Schedule Session Modal */}
      {sessionModal && (
        <Modal transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <ScrollView contentContainerStyle={styles.modalScroll}>
              <View style={styles.modalBox}>
                <Text style={styles.modalTitle}>Schedule Session</Text>
                <Text style={styles.modalSub}>Add a therapy session to a treatment plan</Text>

                <Text style={styles.modalLabel}>Select Treatment Plan *</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
                  {treatmentPlans.map(plan => (
                    <TouchableOpacity key={plan.id} style={[styles.chip, sessionPlanId === String(plan.id) && styles.chipActive]} onPress={() => setSessionPlanId(String(plan.id))}>
                      <Text style={[styles.chipText, sessionPlanId === String(plan.id) && { color: "#fff" }]}>🧘 {plan.patient_name || `Plan #${plan.id}`}</Text>
                      <Text style={[{ fontSize: 10, color: "#888", marginTop: 2 }, sessionPlanId === String(plan.id) && { color: "#ccc" }]}>{plan.diagnosis?.substring(0, 25)}...</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                <Text style={styles.modalLabel}>Select Therapy *</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
                  {therapies.map(t => (
                    <TouchableOpacity key={t.id} style={[styles.chip, sessionTherapyId === String(t.id) && styles.chipActive]} onPress={() => setSessionTherapyId(String(t.id))}>
                      <Text style={[styles.chipText, sessionTherapyId === String(t.id) && { color: "#fff" }]}>{t.name}</Text>
                      <Text style={[{ fontSize: 10, color: "#888", marginTop: 2 }, sessionTherapyId === String(t.id) && { color: "#ccc" }]}>⏱ {t.duration_minutes}min</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                {/* ── FIX 4: Date range hint when a plan is selected ── */}
                {sessionPlanId && (
                  <View style={{ backgroundColor: '#e3f2fd', borderRadius: 8, padding: 10, marginBottom: 14 }}>
                    {(() => {
                      const plan = treatmentPlans.find(p => String(p.id) === sessionPlanId);
                      return plan ? (
                        <Text style={{ fontSize: 12, color: '#1565c0', fontWeight: '600' }}>
                          📅 Session must be between {plan.start_date} and {plan.end_date}
                        </Text>
                      ) : null;
                    })()}
                  </View>
                )}

                <Text style={styles.modalLabel}>Session Date (YYYY-MM-DD) *</Text>
                <TextInput style={styles.modalInput} placeholder="e.g. 2026-05-22" value={sessionDate} onChangeText={setSessionDate} />

                <Text style={styles.modalLabel}>Before Session Notes</Text>
                <TextInput style={[styles.modalInput, styles.modalMultiline]} placeholder="Patient condition before session..." value={sessionBeforeNotes} onChangeText={setSessionBeforeNotes} multiline />

                <View style={styles.modalBtns}>
                  <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setSessionModal(false)}><Text style={styles.modalCancelText}>Cancel</Text></TouchableOpacity>
                  <TouchableOpacity style={[styles.confirmBtn, sessionLoading && { opacity: 0.6 }]} onPress={handleCreateSession} disabled={sessionLoading}>
                    {sessionLoading ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.confirmBtnText}>Schedule Session</Text>}
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>
          </View>
        </Modal>
      )}

      {/* Complete Session Modal */}
      {completeModal && selectedSession && (
        <Modal transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <ScrollView contentContainerStyle={styles.modalScroll}>
              <View style={styles.modalBox}>
                <Text style={styles.modalTitle}>Complete Session</Text>
                <Text style={styles.modalSub}>🌿 {selectedSession.therapy_name} • 📅 {selectedSession.session_date}</Text>
                <Text style={styles.modalLabel}>After Session Notes *</Text>
                <TextInput style={[styles.modalInput, styles.modalMultiline]} placeholder="Patient condition after session..." value={afterNotes} onChangeText={setAfterNotes} multiline />
                <Text style={styles.modalLabel}>Oils/Medicines Used</Text>
                <TextInput style={styles.modalInput} placeholder="e.g. Sesame oil, Mahanarayan oil..." value={oilsUsed} onChangeText={setOilsUsed} />
                <Text style={styles.modalLabel}>Clinical Observations</Text>
                <TextInput style={[styles.modalInput, styles.modalMultiline]} placeholder="Observations, improvements, concerns..." value={observations} onChangeText={setObservations} multiline />
                <View style={styles.painSection}>
                  <Text style={styles.modalLabel}>Pain Level (0-10)</Text>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginTop: 8 }}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 12, color: "#666", marginBottom: 6, textAlign: "center" }}>Before</Text>
                      <TextInput style={[styles.modalInput, { textAlign: "center", marginBottom: 0 }]} placeholder="0" value={painBefore} onChangeText={setPainBefore} keyboardType="numeric" maxLength={2} />
                    </View>
                    <Text style={{ fontSize: 24, color: "#888", marginTop: 16 }}>→</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 12, color: "#666", marginBottom: 6, textAlign: "center" }}>After</Text>
                      <TextInput style={[styles.modalInput, { textAlign: "center", marginBottom: 0 }]} placeholder="0" value={painAfter} onChangeText={setPainAfter} keyboardType="numeric" maxLength={2} />
                    </View>
                  </View>
                </View>
                <View style={[styles.modalBtns, { marginTop: 16 }]}>
                  <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setCompleteModal(false)}><Text style={styles.modalCancelText}>Cancel</Text></TouchableOpacity>
                  <TouchableOpacity style={[styles.confirmBtn, completeLoading && { opacity: 0.6 }]} onPress={handleCompleteSession} disabled={completeLoading}>
                    {completeLoading ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.confirmBtnText}>Save & Complete</Text>}
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>
          </View>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, flexDirection: "row", backgroundColor: "#f0ebe0" },
  loadingPage: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#f0ebe0", gap: 16 },
  loadingText: { color: "#888", fontSize: 14 },
  sidebar: { width: 240, backgroundColor: "#fff", borderRightWidth: 1, borderRightColor: "#eee", paddingVertical: 24, paddingHorizontal: 16 },
  sidebarHeader: { alignItems: "center", marginBottom: 20 },
  sidebarLogo: { fontSize: 36, marginBottom: 4 },
  sidebarTitle: { fontSize: 20, fontWeight: "bold", color: "#1565c0" },
  sidebarSub: { fontSize: 11, color: "#888", marginTop: 2 },
  sidebarUser: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: "#e3f2fd", borderRadius: 12, padding: 12, marginBottom: 20 },
  userAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: "#1565c0", alignItems: "center", justifyContent: "center" },
  userAvatarText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  userName: { fontSize: 14, fontWeight: "bold", color: "#222" },
  userRole: { fontSize: 11, color: "#888" },
  navItem: { flexDirection: "row", alignItems: "center", gap: 10, padding: 12, borderRadius: 10, marginBottom: 4, cursor: "pointer" } as any,
  navItemActive: { backgroundColor: "#e3f2fd" },
  navIcon: { fontSize: 18 },
  navLabel: { fontSize: 14, color: "#555", fontWeight: "500" },
  navLabelActive: { color: "#1565c0", fontWeight: "bold" },
  logoutItem: { flexDirection: "row", alignItems: "center", gap: 10, padding: 12, borderRadius: 10, marginTop: "auto", cursor: "pointer" } as any,
  logoutLabel: { fontSize: 14, color: "#c62828", fontWeight: "500" },
  main: { flex: 1, flexDirection: "column" },
  topBar: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#fff", padding: 20, borderBottomWidth: 1, borderBottomColor: "#eee" },
  topBarTitle: { fontSize: 22, fontWeight: "bold", color: "#222" },
  topBarSub: { fontSize: 12, color: "#888", marginTop: 2 },
  refreshBtn: { backgroundColor: "#e3f2fd", borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8, cursor: "pointer" } as any,
  refreshBtnText: { color: "#1565c0", fontWeight: "600", fontSize: 13 },
  content: { flex: 1, padding: 24, overflow: "scroll" } as any,
  welcomeCard: { backgroundColor: "#1565c0", borderRadius: 16, padding: 24, marginBottom: 20, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  welcomeGreeting: { color: "#90caf9", fontSize: 14 },
  welcomeName: { color: "#fff", fontSize: 26, fontWeight: "bold", marginTop: 4 },
  welcomeSub: { color: "#90caf9", fontSize: 12, marginTop: 4 },
  welcomeEmoji: { fontSize: 48 },
  statsRow: { flexDirection: "row", gap: 12, marginBottom: 24 },
  statBox: { flex: 1, backgroundColor: "#fff", borderRadius: 12, padding: 16, alignItems: "center", shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  statNum: { fontSize: 28, fontWeight: "bold" },
  statLbl: { fontSize: 11, color: "#888", marginTop: 4, textAlign: "center" },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 },
  sectionTitle: { fontSize: 16, fontWeight: "bold", color: "#222", marginBottom: 12 },
  sectionSub: { fontSize: 12, color: "#888", marginBottom: 16 },
  addBtn: { backgroundColor: "#1565c0", borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8, cursor: "pointer" } as any,
  addBtnText: { color: "#fff", fontWeight: "600", fontSize: 13 },
  profileCard: { backgroundColor: "#fff", borderRadius: 12, padding: 20, marginBottom: 20, flexDirection: "row", gap: 16, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  profileAvatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: "#1565c0", alignItems: "center", justifyContent: "center" },
  profileAvatarText: { color: "#fff", fontSize: 28, fontWeight: "bold" },
  profileInfo: { flex: 1 },
  profileName: { fontSize: 18, fontWeight: "bold", color: "#222", marginBottom: 6 },
  profileDetail: { fontSize: 13, color: "#666", marginBottom: 4 },
  availBadge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, marginTop: 6, alignSelf: "flex-start" },
  availText: { fontSize: 12, fontWeight: "600" },
  emptyCard: { backgroundColor: "#fff", borderRadius: 12, padding: 32, alignItems: "center", marginBottom: 16 },
  emptyIcon: { fontSize: 40, marginBottom: 8 },
  emptyText: { color: "#888", fontSize: 14 },
  emptySubText: { color: "#aaa", fontSize: 12, marginTop: 4, textAlign: "center" },
  aptCard: { backgroundColor: "#fff", borderRadius: 12, padding: 16, marginBottom: 10, flexDirection: "row", justifyContent: "space-between", alignItems: "center", shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  aptHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  aptInfo: { flex: 1 },
  aptPatient: { fontSize: 15, fontWeight: "bold", color: "#222" },
  aptTherapy: { fontSize: 13, color: "#666", marginTop: 2 },
  aptTime: { fontSize: 12, color: "#888", marginTop: 2 },
  aptNotes: { fontSize: 12, color: "#666", marginTop: 2 },
  badge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1 },
  badgeText: { fontSize: 11, fontWeight: "bold" },
  completeBtn: { backgroundColor: "#1565c0", borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, cursor: "pointer" } as any,
  completeBtnText: { color: "#fff", fontSize: 12, fontWeight: "600", textAlign: "center" },
  filterRow: { marginBottom: 16 },
  filterTab: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: "#fff", marginRight: 8, borderWidth: 1, borderColor: "#ddd", cursor: "pointer" } as any,
  filterTabActive: { backgroundColor: "#1565c0", borderColor: "#1565c0" },
  filterTabText: { fontSize: 13, color: "#555", fontWeight: "500" },
  filterTabTextActive: { color: "#fff", fontWeight: "bold" },
  planCard: { backgroundColor: "#fff", borderRadius: 12, padding: 16, marginBottom: 16, borderLeftWidth: 4, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  planHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  planPatient: { fontSize: 15, fontWeight: "bold", color: "#222" },
  diagBox: { backgroundColor: "#f5f5f5", borderRadius: 8, padding: 10, marginBottom: 8 },
  diagLabel: { fontSize: 11, fontWeight: "bold", color: "#888", marginBottom: 4 },
  diagText: { fontSize: 13, color: "#333", lineHeight: 18 },
  goalBox: { backgroundColor: "#e8f5e9", borderRadius: 8, padding: 8, marginBottom: 8 },
  goalText: { fontSize: 12, color: "#2e7d32" },
  planDates: { fontSize: 12, color: "#888", marginBottom: 12 },
  sessionsTitle: { fontSize: 13, fontWeight: "bold", color: "#444", marginBottom: 8 },
  sessionCard: { backgroundColor: "#f9f9f9", borderRadius: 10, padding: 12, marginBottom: 8, flexDirection: "row", alignItems: "flex-start", borderLeftWidth: 3 },
  sessionTherapy: { fontSize: 13, fontWeight: "bold", color: "#222" },
  sessionDate: { fontSize: 12, color: "#888", marginTop: 2 },
  sessionNote: { fontSize: 12, color: "#666", marginTop: 2 },
  painRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 8 },
  painBox: { backgroundColor: "#fff", borderRadius: 8, padding: 8, alignItems: "center", minWidth: 60 },
  painLabel: { fontSize: 10, color: "#888" },
  painVal: { fontSize: 18, fontWeight: "bold", marginTop: 2 },
  doneBtn: { backgroundColor: "#2e7d32", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6, alignItems: "center", marginLeft: 8, cursor: "pointer" } as any,
  doneBtnText: { color: "#fff", fontSize: 11, fontWeight: "600", textAlign: "center" },
  addSessionInline: { backgroundColor: "#e3f2fd", borderRadius: 8, padding: 10, alignItems: "center", marginTop: 8, borderWidth: 1, borderColor: "#90caf9", cursor: "pointer" } as any,
  addSessionInlineText: { color: "#1565c0", fontSize: 13, fontWeight: "600" },
  modalOverlay: { flex: 1, backgroundColor: "#00000066", justifyContent: "center", alignItems: "center", padding: 24 },
  modalScroll: { flexGrow: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  modalBox: { backgroundColor: "#fff", borderRadius: 20, padding: 28, width: "100%", maxWidth: 480 },
  modalTitle: { fontSize: 20, fontWeight: "bold", color: "#222", marginBottom: 4 },
  modalSub: { fontSize: 13, color: "#888", marginBottom: 20 },
  modalLabel: { fontSize: 13, color: "#555", fontWeight: "600", marginBottom: 8 },
  modalInput: { backgroundColor: "#f9f9f9", borderRadius: 10, padding: 14, marginBottom: 14, borderWidth: 1, borderColor: "#e0e0e0", fontSize: 15, outlineStyle: "none" } as any,
  modalMultiline: { height: 80, textAlignVertical: "top" },
  modalBtns: { flexDirection: "row", gap: 10, marginTop: 4 },
  modalCancelBtn: { flex: 1, padding: 14, borderRadius: 10, alignItems: "center", borderWidth: 1, borderColor: "#ddd" },
  modalCancelText: { color: "#666", fontWeight: "600" },
  confirmBtn: { flex: 2, padding: 14, borderRadius: 10, alignItems: "center", backgroundColor: "#1565c0", cursor: "pointer" } as any,
  confirmBtnText: { color: "#fff", fontWeight: "bold", fontSize: 15 },
  chip: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, backgroundColor: "#f0f0f0", marginRight: 8, borderWidth: 1, borderColor: "#ddd", cursor: "pointer", minWidth: 100 } as any,
  chipActive: { backgroundColor: "#1565c0", borderColor: "#1565c0" },
  chipText: { fontSize: 13, color: "#333", fontWeight: "500" },
  painSection: { backgroundColor: "#f9f9f9", borderRadius: 12, padding: 14, marginBottom: 14 },
});