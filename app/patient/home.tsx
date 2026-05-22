import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const BASE_URL = "http://127.0.0.1:8000/api";

const THERAPY_ICONS: Record<string, string> = {
  Abhyanga: "💆",
  Shirodhara: "🫗",
  Swedana: "🌿",
  Basti: "🏺",
  Nasya: "🌸",
  Udvartana: "✨",
};

const STATUS_COLORS: Record<string, string> = {
  pending: "#f57f17",
  confirmed: "#2e7d32",
  completed: "#1565c0",
  cancelled: "#757575",
  rejected: "#c62828",
  ongoing: "#6a1b9a",
  scheduled: "#00838f",
  missed: "#c62828",
};

const showAlert = (title: string, msg: string) => {
  if (Platform.OS === "web") window.alert(`${title}\n\n${msg}`);
  else {
    const { Alert } = require("react-native");
    Alert.alert(title, msg);
  }
};

export default function PatientHome() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [token, setToken] = useState("");
  const [activeTab, setActiveTab] = useState("home");
  const [therapies, setTherapies] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingModal, setBookingModal] = useState(false);
  const [selectedTherapy, setSelectedTherapy] = useState<any>(null);
  const [bookDate, setBookDate] = useState("");
  const [bookTime, setBookTime] = useState("");
  const [bookNotes, setBookNotes] = useState("");
  const [booking, setBooking] = useState(false);
  const [feedbacks, setFeedbacks] = useState<any[]>([]);
  const [fbRating, setFbRating] = useState(0);
  const [fbComment, setFbComment] = useState("");
  const [fbSubmitting, setFbSubmitting] = useState(false);
  const [fbLoading, setFbLoading] = useState(false);
  const [doctorOpinions, setDoctorOpinions] = useState<any[]>([]);

  // ── Treatment Plans State ──────────────────────────────────
  const [treatmentPlans, setTreatmentPlans] = useState<any[]>([]);
  const [plansLoading, setPlansLoading] = useState(false);
  const [expandedPlan, setExpandedPlan] = useState<number | null>(null);

  // ── Profile State (Step 3) ─────────────────────────────────
  const [patientProfile, setPatientProfile] = useState<any>({});
  const [profileEditing, setProfileEditing] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileForm, setProfileForm] = useState<any>({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const t = await AsyncStorage.getItem("access_token");
      const n = await AsyncStorage.getItem("user_name");
      setToken(t || "");
      setName(n || "Patient");
      await Promise.all([
        fetchTherapies(),
        fetchAppointments(t || ""),
        fetchFeedbacks(t || ""),
        fetchDoctorOpinions(t || ""),
        fetchTreatmentPlans(t || ""),
        fetchPatientProfile(t || ""),
      ]);
    } finally {
      setLoading(false);
    }
  };

  const fetchTherapies = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/therapies/`);
      setTherapies(res.data);
    } catch (e) {
      console.log("Therapies error:", e);
    }
  };

  const fetchAppointments = async (t: string) => {
    try {
      const res = await axios.get(`${BASE_URL}/appointments/`, {
        headers: { Authorization: `Bearer ${t}` },
      });
      setAppointments(res.data);
    } catch (e) {
      console.log("Appointments error:", e);
    }
  };

  const fetchFeedbacks = async (t: string) => {
    setFbLoading(true);
    try {
      const res = await axios.get(`${BASE_URL}/feedback/`, {
        headers: { Authorization: `Bearer ${t}` },
      });
      setFeedbacks(res.data);
    } catch (e) {
      console.log("Feedback error:", e);
    } finally {
      setFbLoading(false);
    }
  };

  const fetchDoctorOpinions = async (t: string) => {
    try {
      const res = await axios.get(`${BASE_URL}/patient/opinions/`, {
        headers: { Authorization: `Bearer ${t}` },
      });
      setDoctorOpinions(res.data);
    } catch (e) {
      console.log("Doctor opinions error:", e);
    }
  };

  const fetchTreatmentPlans = async (t: string) => {
    setPlansLoading(true);
    try {
      const res = await axios.get(`${BASE_URL}/treatment-plans/`, {
        headers: { Authorization: `Bearer ${t}` },
      });
      setTreatmentPlans(res.data);
    } catch (e) {
      console.log("Treatment plans error:", e);
    } finally {
      setPlansLoading(false);
    }
  };

  // ── Profile Fetch & Save (Step 3) ──────────────────────────
  const fetchPatientProfile = async (t: string) => {
    try {
      const res = await axios.get(`${BASE_URL}/patient/profile/`, {
        headers: { Authorization: `Bearer ${t}` },
      });
      setPatientProfile(res.data);
      setProfileForm(res.data);
    } catch (e) {
      console.log("Profile error:", e);
    }
  };

  const saveProfile = async () => {
    setProfileSaving(true);
    try {
      await axios.put(`${BASE_URL}/patient/profile/`, profileForm, {
        headers: { Authorization: `Bearer ${token}` },
      });
      showAlert("✅ Saved!", "Your health profile has been updated!");
      setProfileEditing(false);
      fetchPatientProfile(token);
    } catch (e) {
      showAlert("Error", "Could not save profile");
    } finally {
      setProfileSaving(false);
    }
  };

  const submitFeedback = async () => {
    if (fbRating === 0) { showAlert("Error", "Please select a rating!"); return; }
    if (!fbComment.trim()) { showAlert("Error", "Please write a comment!"); return; }
    setFbSubmitting(true);
    try {
      await axios.post(
        `${BASE_URL}/feedback/`,
        { rating: fbRating, comment: fbComment },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      showAlert("Success", "Feedback submitted! 🎉");
      setFbRating(0);
      setFbComment("");
      fetchFeedbacks(token);
    } catch (e) {
      showAlert("Error", "Failed to submit feedback");
    } finally {
      setFbSubmitting(false);
    }
  };

  const deleteFeedback = async (id: number) => {
    try {
      await axios.delete(`${BASE_URL}/feedback/${id}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchFeedbacks(token);
    } catch (e) {
      showAlert("Error", "Failed to delete");
    }
  };

  const handleBook = async () => {
    if (!bookDate || !bookTime) {
      showAlert("Missing Info", "Please enter date and time");
      return;
    }
    setBooking(true);
    try {
      await axios.post(
        `${BASE_URL}/appointments/book/`,
        {
          therapy_id: selectedTherapy.id,
          scheduled_at: `${bookDate} ${bookTime}`,
          notes: bookNotes,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      showAlert("✅ Booked!", `${selectedTherapy.name} appointment booked successfully!`);
      setBookingModal(false);
      setBookDate(""); setBookTime(""); setBookNotes("");
      fetchAppointments(token);
    } catch (err: any) {
      showAlert("Error", err?.response?.data?.error || "Booking failed");
    } finally {
      setBooking(false);
    }
  };

  const handleCancel = async (aptId: number) => {
    try {
      await axios.post(
        `${BASE_URL}/appointments/${aptId}/cancel/`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      showAlert("Cancelled", "Appointment cancelled successfully");
      fetchAppointments(token);
    } catch (e) {
      showAlert("Error", "Could not cancel appointment");
    }
  };

  const logout = async () => {
    await AsyncStorage.clear();
    router.replace("/");
  };

  const statusColor = (s: string) => STATUS_COLORS[s] || "#888";

  const upcoming = appointments.filter(
    (a) => a.status === "pending" || a.status === "confirmed"
  );
  const completed = appointments.filter((a) => a.status === "completed");

  // ── Helpers ───────────────────────────────────────────────
  const getActivePlan = () => treatmentPlans.find(p => p.status === "ongoing") || null;

  const getPlanProgress = (plan: any) => {
    if (!plan.sessions || plan.sessions.length === 0) return { done: 0, total: 0, pct: 0 };
    const done = plan.sessions.filter((s: any) => s.status === "completed").length;
    const total = plan.sessions.length;
    return { done, total, pct: Math.round((done / total) * 100) };
  };

  if (loading) {
    return (
      <View style={styles.loadingPage}>
        <ActivityIndicator size="large" color="#2e7d32" />
        <Text style={styles.loadingText}>Loading your dashboard...</Text>
      </View>
    );
  }

  // ── Render: Home ───────────────────────────────────────────
  const renderHome = () => {
    const activePlan = getActivePlan();
    const progress = activePlan ? getPlanProgress(activePlan) : null;

    return (
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.welcomeCard}>
          <View>
            <Text style={styles.welcomeGreeting}>Namaste 🙏</Text>
            <Text style={styles.welcomeName}>{name}</Text>
            <Text style={styles.welcomeSub}>Your wellness journey continues today</Text>
          </View>
          <Text style={styles.welcomeEmoji}>🌿</Text>
        </View>

        <View style={styles.statsRow}>
          {[
            { num: appointments.length, label: "Total", color: "#2e7d32" },
            { num: upcoming.length, label: "Upcoming", color: "#f57f17" },
            { num: completed.length, label: "Completed", color: "#1565c0" },
            { num: treatmentPlans.length, label: "Plans", color: "#6a1b9a" },
          ].map((s, i) => (
            <View key={i} style={styles.statBox}>
              <Text style={[styles.statNum, { color: s.color }]}>{s.num}</Text>
              <Text style={styles.statLbl}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Active Treatment Plan Banner */}
        {activePlan && progress && (
          <TouchableOpacity
            style={styles.activePlanBanner}
            onPress={() => setActiveTab("treatment")}
            activeOpacity={0.85}
          >
            <View style={styles.activePlanLeft}>
              <View style={styles.activePlanBadge}>
                <Text style={styles.activePlanBadgeText}>ACTIVE PLAN</Text>
              </View>
              <Text style={styles.activePlanTitle}>
                {activePlan.diagnosis?.substring(0, 45)}
                {activePlan.diagnosis?.length > 45 ? "..." : ""}
              </Text>
              <Text style={styles.activePlanPrac}>
                👨‍⚕️ {activePlan.practitioner_name || "Assigned Practitioner"}
              </Text>
              <View style={styles.activePlanProgressRow}>
                <View style={styles.activePlanProgressBg}>
                  <View style={[styles.activePlanProgressFill, { width: `${progress.pct}%` as any }]} />
                </View>
                <Text style={styles.activePlanProgressLabel}>
                  {progress.done}/{progress.total} sessions
                </Text>
              </View>
            </View>
            <Text style={styles.activePlanArrow}>→</Text>
          </TouchableOpacity>
        )}

        <Text style={styles.sectionTitle}>📅 Upcoming Appointments</Text>
        {upcoming.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>📭</Text>
            <Text style={styles.emptyText}>No upcoming appointments</Text>
            <TouchableOpacity style={styles.bookNowBtn} onPress={() => setActiveTab("therapies")}>
              <Text style={styles.bookNowText}>Book Now →</Text>
            </TouchableOpacity>
          </View>
        ) : (
          upcoming.map((apt) => (
            <View key={apt.id} style={styles.aptCard}>
              <Text style={styles.aptIcon}>{THERAPY_ICONS[apt.therapy_name] || "🌿"}</Text>
              <View style={styles.aptInfo}>
                <Text style={styles.aptTherapy}>{apt.therapy_name}</Text>
                <Text style={styles.aptTime}>🕐 {apt.scheduled_at}</Text>
                {apt.notes ? <Text style={styles.aptNotes}>📝 {apt.notes}</Text> : null}
              </View>
              <View style={styles.aptRight}>
                <View style={[styles.badge, {
                  backgroundColor: statusColor(apt.status) + "22",
                  borderColor: statusColor(apt.status),
                }]}>
                  <Text style={[styles.badgeText, { color: statusColor(apt.status) }]}>
                    {apt.status}
                  </Text>
                </View>
                {apt.status === "pending" && (
                  <TouchableOpacity style={styles.cancelBtn} onPress={() => handleCancel(apt.id)}>
                    <Text style={styles.cancelBtnText}>Cancel</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))
        )}

        <Text style={styles.sectionTitle}>⚠️ Therapy Precautions</Text>
        <View style={styles.precautionCard}>
          <Text style={styles.precautionTitle}>🌅 Before Therapy</Text>
          {["Avoid heavy meals 2 hours before", "Stay well hydrated",
            "Wear comfortable clothing", "Inform therapist of any medical conditions",
          ].map((p, i) => <Text key={i} style={styles.precautionText}>• {p}</Text>)}
        </View>
        <View style={[styles.precautionCard, { borderLeftColor: "#1565c0" }]}>
          <Text style={[styles.precautionTitle, { color: "#1565c0" }]}>🌙 After Therapy</Text>
          {["Rest for at least 30 minutes", "Avoid cold water or food",
            "Follow the prescribed diet", "Avoid strenuous activity",
          ].map((p, i) => <Text key={i} style={styles.precautionText}>• {p}</Text>)}
        </View>
      </ScrollView>
    );
  };

  // ── Render: My Treatment ───────────────────────────────────
  const renderTreatment = () => {
    if (plansLoading) {
      return (
        <View style={styles.centeredLoader}>
          <ActivityIndicator size="large" color="#6a1b9a" />
          <Text style={styles.loadingText}>Loading your treatment plans...</Text>
        </View>
      );
    }

    if (treatmentPlans.length === 0) {
      return (
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.noPlansCard}>
            <Text style={styles.noPlansEmoji}>🌿</Text>
            <Text style={styles.noPlansTitle}>No Treatment Plans Yet</Text>
            <Text style={styles.noPlansSubtext}>
              Your doctor will create a personalised Panchkarma treatment plan for you after your consultation.
            </Text>
            <View style={styles.noPlansSteps}>
              {[
                { step: "1", text: "Book an appointment" },
                { step: "2", text: "Complete consultation" },
                { step: "3", text: "Doctor creates your plan" },
                { step: "4", text: "Track sessions here" },
              ].map((item) => (
                <View key={item.step} style={styles.noPlansStep}>
                  <View style={styles.noPlansStepNum}>
                    <Text style={styles.noPlansStepNumText}>{item.step}</Text>
                  </View>
                  <Text style={styles.noPlansStepText}>{item.text}</Text>
                </View>
              ))}
            </View>
            <TouchableOpacity style={styles.bookTherapyBtn} onPress={() => setActiveTab("therapies")}>
              <Text style={styles.bookTherapyBtnText}>Browse Therapies →</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      );
    }

    return (
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.treatmentTopRow}>
          <View>
            <Text style={styles.sectionTitle}>🌿 My Treatment Plans</Text>
            <Text style={styles.sectionSub}>{treatmentPlans.length} plan{treatmentPlans.length > 1 ? "s" : ""} assigned to you</Text>
          </View>
          <TouchableOpacity
            style={styles.refreshSmallBtn}
            onPress={() => fetchTreatmentPlans(token)}
          >
            <Text style={styles.refreshSmallBtnText}>↻ Refresh</Text>
          </TouchableOpacity>
        </View>

        {treatmentPlans.map((plan) => {
          const prog = getPlanProgress(plan);
          const isExpanded = expandedPlan === plan.id;
          const scheduledSessions = plan.sessions?.filter((s: any) => s.status === "scheduled") || [];
          const completedSessions = plan.sessions?.filter((s: any) => s.status === "completed") || [];
          const missedSessions = plan.sessions?.filter((s: any) => s.status === "missed") || [];

          return (
            <View key={plan.id} style={[styles.planCard, { borderLeftColor: STATUS_COLORS[plan.status] || "#888" }]}>

              {/* Plan Header */}
              <View style={styles.planCardHeader}>
                <View style={{ flex: 1 }}>
                  <View style={styles.planStatusRow}>
                    <View style={[styles.planStatusBadge, {
                      backgroundColor: (STATUS_COLORS[plan.status] || "#888") + "22",
                      borderColor: STATUS_COLORS[plan.status] || "#888",
                    }]}>
                      <Text style={[styles.planStatusText, { color: STATUS_COLORS[plan.status] || "#888" }]}>
                        {plan.status.toUpperCase()}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.planCardPractitioner}>
                    👨‍⚕️ {plan.practitioner_name || "Assigned Practitioner"}
                  </Text>
                  <Text style={styles.planDates}>📅 {plan.start_date} → {plan.end_date}</Text>
                </View>
              </View>

              {/* Diagnosis */}
              <View style={styles.diagBox}>
                <Text style={styles.diagLabel}>DIAGNOSIS</Text>
                <Text style={styles.diagText}>{plan.diagnosis}</Text>
              </View>

              {/* Goal */}
              {plan.treatment_goal ? (
                <View style={styles.goalBox}>
                  <Text style={styles.goalText}>🎯 Goal: {plan.treatment_goal}</Text>
                </View>
              ) : null}

              {/* Progress Section */}
              {plan.sessions && plan.sessions.length > 0 ? (
                <View style={styles.progressSection}>
                  <View style={styles.progressHeader}>
                    <Text style={styles.progressTitle}>Treatment Progress</Text>
                    <Text style={styles.progressPct}>{prog.pct}%</Text>
                  </View>
                  <View style={styles.progressBarBg}>
                    <View style={[styles.progressBarFill, { width: `${prog.pct}%` as any }]} />
                  </View>
                  <Text style={styles.progressSubLabel}>
                    {prog.done} of {prog.total} sessions completed
                  </Text>

                  {/* Session Stats Pills */}
                  <View style={styles.sessionStatsPillRow}>
                    {[
                      { count: scheduledSessions.length, label: "Upcoming", color: "#00838f" },
                      { count: completedSessions.length, label: "Done", color: "#2e7d32" },
                      { count: missedSessions.length, label: "Missed", color: "#c62828" },
                    ].map((s) => (
                      <View key={s.label} style={[styles.sessionStatPill, {
                        backgroundColor: s.color + "18",
                        borderColor: s.color,
                      }]}>
                        <Text style={[styles.sessionStatPillNum, { color: s.color }]}>{s.count}</Text>
                        <Text style={[styles.sessionStatPillLabel, { color: s.color }]}>{s.label}</Text>
                      </View>
                    ))}
                  </View>

                  {/* Expand / Collapse Sessions */}
                  <TouchableOpacity
                    style={styles.expandBtn}
                    onPress={() => setExpandedPlan(isExpanded ? null : plan.id)}
                  >
                    <Text style={styles.expandBtnText}>
                      {isExpanded ? "▲ Hide Sessions" : "▼ View All Sessions"}
                    </Text>
                  </TouchableOpacity>

                  {/* Sessions List */}
                  {isExpanded && (
                    <View style={styles.sessionsList}>
                      {plan.sessions.map((session: any, idx: number) => (
                        <View
                          key={session.id}
                          style={[styles.sessionItem, {
                            borderLeftColor: STATUS_COLORS[session.status] || "#888",
                          }]}
                        >
                          <View style={styles.sessionItemTop}>
                            <View style={{ flex: 1 }}>
                              <Text style={styles.sessionItemTherapy}>
                                {THERAPY_ICONS[session.therapy_name] || "🌿"} {session.therapy_name}
                              </Text>
                              <Text style={styles.sessionItemDate}>📅 {session.session_date}</Text>
                            </View>
                            <View style={[styles.sessionStatusBadge, {
                              backgroundColor: (STATUS_COLORS[session.status] || "#888") + "22",
                              borderColor: STATUS_COLORS[session.status] || "#888",
                            }]}>
                              <Text style={[styles.sessionStatusText, {
                                color: STATUS_COLORS[session.status] || "#888",
                              }]}>
                                {session.status}
                              </Text>
                            </View>
                          </View>

                          {session.status === "completed" && (
                            <View style={styles.sessionCompletedDetails}>
                              {session.before_notes ? (
                                <View style={styles.sessionNoteRow}>
                                  <Text style={styles.sessionNoteLabel}>Before:</Text>
                                  <Text style={styles.sessionNoteText}>{session.before_notes}</Text>
                                </View>
                              ) : null}
                              {session.after_notes ? (
                                <View style={styles.sessionNoteRow}>
                                  <Text style={[styles.sessionNoteLabel, { color: "#2e7d32" }]}>After:</Text>
                                  <Text style={styles.sessionNoteText}>{session.after_notes}</Text>
                                </View>
                              ) : null}
                              {session.oils_used ? (
                                <View style={styles.sessionNoteRow}>
                                  <Text style={styles.sessionNoteLabel}>🫙 Oils:</Text>
                                  <Text style={styles.sessionNoteText}>{session.oils_used}</Text>
                                </View>
                              ) : null}
                              {session.observations ? (
                                <View style={styles.sessionNoteRow}>
                                  <Text style={styles.sessionNoteLabel}>🔍 Observations:</Text>
                                  <Text style={styles.sessionNoteText}>{session.observations}</Text>
                                </View>
                              ) : null}
                              {(session.pain_level_before !== undefined || session.pain_level_after !== undefined) && (
                                <View style={styles.painChangeRow}>
                                  <View style={styles.painChangeBox}>
                                    <Text style={styles.painChangeLabel}>Pain Before</Text>
                                    <Text style={[styles.painChangeVal, { color: "#c62828" }]}>
                                      {session.pain_level_before}/10
                                    </Text>
                                  </View>
                                  <Text style={styles.painChangeArrow}>→</Text>
                                  <View style={styles.painChangeBox}>
                                    <Text style={styles.painChangeLabel}>Pain After</Text>
                                    <Text style={[styles.painChangeVal, { color: "#2e7d32" }]}>
                                      {session.pain_level_after}/10
                                    </Text>
                                  </View>
                                  {session.pain_level_before > session.pain_level_after && (
                                    <View style={styles.improvementBadge}>
                                      <Text style={styles.improvementBadgeText}>
                                        ↓ {session.pain_level_before - session.pain_level_after} pts improved
                                      </Text>
                                    </View>
                                  )}
                                </View>
                              )}
                            </View>
                          )}

                          {session.status === "scheduled" && (
                            <View style={styles.scheduledHint}>
                              <Text style={styles.scheduledHintText}>
                                🕐 Session scheduled — your practitioner will update after completion
                              </Text>
                            </View>
                          )}
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              ) : (
                <View style={styles.noSessionsBox}>
                  <Text style={styles.noSessionsText}>
                    📋 No sessions scheduled yet — your practitioner will add sessions soon
                  </Text>
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>
    );
  };

  // ── Render: Therapies ──────────────────────────────────────
  const renderTherapies = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionTitle}>🌿 Available Therapies</Text>
      <Text style={styles.sectionSub}>{therapies.length} therapies available — tap to book</Text>
      {therapies.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>No therapies available</Text>
        </View>
      ) : (
        therapies.map((t) => (
          <View key={t.id} style={styles.therapyCard}>
            <Text style={styles.therapyIcon}>{THERAPY_ICONS[t.name] || "🌿"}</Text>
            <View style={styles.therapyInfo}>
              <Text style={styles.therapyName}>{t.name}</Text>
              <Text style={styles.therapyDesc}>{t.description}</Text>
              <View style={styles.therapyMeta}>
                <View style={styles.metaTag}>
                  <Text style={styles.metaTagText}>⏱ {t.duration_minutes} min</Text>
                </View>
                <View style={[styles.metaTag, { backgroundColor: "#e8f5e9" }]}>
                  <Text style={[styles.metaTagText, { color: "#2e7d32" }]}>₹{t.price}</Text>
                </View>
              </View>
              <TouchableOpacity style={styles.bookBtn} onPress={() => { setSelectedTherapy(t); setBookingModal(true); }}>
                <Text style={styles.bookBtnText}>Book Appointment</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );

  // ── Render: Appointments ───────────────────────────────────
  const renderAppointments = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionTitle}>📋 My Appointments</Text>
      {appointments.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>📭</Text>
          <Text style={styles.emptyText}>No appointments yet</Text>
        </View>
      ) : (
        appointments.map((apt) => (
          <View key={apt.id} style={styles.aptCard}>
            <Text style={styles.aptIcon}>{THERAPY_ICONS[apt.therapy_name] || "🌿"}</Text>
            <View style={styles.aptInfo}>
              <Text style={styles.aptTherapy}>{apt.therapy_name}</Text>
              <Text style={styles.aptTime}>🕐 {apt.scheduled_at}</Text>
              {apt.notes ? <Text style={styles.aptNotes}>📝 {apt.notes}</Text> : null}
            </View>
            <View style={styles.aptRight}>
              <View style={[styles.badge, {
                backgroundColor: statusColor(apt.status) + "22",
                borderColor: statusColor(apt.status),
              }]}>
                <Text style={[styles.badgeText, { color: statusColor(apt.status) }]}>
                  {apt.status}
                </Text>
              </View>
              {apt.status === "pending" && (
                <TouchableOpacity style={styles.cancelBtn} onPress={() => handleCancel(apt.id)}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );

  // ── Render: Feedback ───────────────────────────────────────
  const renderFeedback = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={styles.precautionCard}>
        <Text style={styles.sectionTitle}>⭐ Share Your Feedback</Text>
        <Text style={[styles.precautionText, { marginTop: 12 }]}>Rate your experience:</Text>
        <View style={{ flexDirection: "row", marginVertical: 12 }}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity key={star} onPress={() => setFbRating(star)}>
              <Text style={{ fontSize: 36, color: fbRating >= star ? "#f4a261" : "#ccc", marginRight: 8 }}>★</Text>
            </TouchableOpacity>
          ))}
        </View>
        <TextInput
          style={[styles.modalInput, { height: 100, marginBottom: 16 }]}
          placeholder="Write your comment here..."
          multiline value={fbComment} onChangeText={setFbComment}
        />
        <TouchableOpacity style={[styles.bookBtn, { marginTop: 0 }]} onPress={submitFeedback} disabled={fbSubmitting}>
          {fbSubmitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.bookBtnText}>Submit Feedback</Text>}
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>📋 Your Previous Feedbacks</Text>
      {fbLoading ? (
        <ActivityIndicator color="#2e7d32" style={{ marginTop: 20 }} />
      ) : feedbacks.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>📭</Text>
          <Text style={styles.emptyText}>No feedback submitted yet</Text>
        </View>
      ) : (
        feedbacks.map((item: any) => (
          <View key={item.id} style={styles.aptCard}>
            <Text style={{ fontSize: 32 }}>⭐</Text>
            <View style={styles.aptInfo}>
              <Text style={{ fontSize: 18, color: "#f4a261" }}>
                {"★".repeat(item.rating)}{"☆".repeat(5 - item.rating)}
              </Text>
              <Text style={styles.aptNotes}>{item.comment}</Text>
              <Text style={[styles.aptTime, { marginTop: 4 }]}>
                {new Date(item.created_at).toLocaleDateString()}
              </Text>
            </View>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => deleteFeedback(item.id)}>
              <Text style={styles.cancelBtnText}>🗑️ Delete</Text>
            </TouchableOpacity>
          </View>
        ))
      )}
    </ScrollView>
  );

  // ── Render: Doctor Opinions ────────────────────────────────
  const renderDoctorOpinions = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionTitle}>👨‍⚕️ Doctor's Opinions About You</Text>
      {doctorOpinions.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>📭</Text>
          <Text style={styles.emptyText}>No opinions from doctors yet</Text>
        </View>
      ) : (
        doctorOpinions.map((item: any) => (
          <View key={item.id} style={[styles.aptCard, {
            borderLeftWidth: 4, borderLeftColor: "#1565c0",
            flexDirection: "column", alignItems: "flex-start",
          }]}>
            <Text style={styles.aptTherapy}>👨‍⚕️ {item.practitioner_name}</Text>
            {item.therapy_name ? <Text style={styles.aptTherapy}>🌿 {item.therapy_name}</Text> : null}
            <View style={{ backgroundColor: "#f0f7ff", borderRadius: 8, padding: 12, width: "100%", marginTop: 8, marginBottom: 8 }}>
              <Text style={{ fontSize: 14, color: "#333", lineHeight: 20 }}>{item.opinion}</Text>
            </View>
            <Text style={styles.aptTime}>🕐 {item.created_at}</Text>
          </View>
        ))
      )}
    </ScrollView>
  );

  // ── Render: Profile (Step 3) ───────────────────────────────
  const renderProfile = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Text style={styles.sectionTitle}>👤 My Health Profile</Text>
        <TouchableOpacity
          style={{ backgroundColor: profileEditing ? '#c62828' : '#2e7d32', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8 }}
          onPress={() => profileEditing ? setProfileEditing(false) : setProfileEditing(true)}
        >
          <Text style={{ color: '#fff', fontWeight: '600', fontSize: 13 }}>
            {profileEditing ? '✕ Cancel' : '✏️ Edit'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={{ backgroundColor: '#fff', borderRadius: 14, padding: 20, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 }}>
        {[
          { label: 'Phone', key: 'phone', placeholder: 'Enter phone number' },
          { label: 'Age', key: 'age', placeholder: 'Enter age' },
          { label: 'Blood Pressure', key: 'blood_pressure', placeholder: 'e.g. 120/80' },
          { label: 'Weight (kg)', key: 'weight', placeholder: 'e.g. 65' },
          { label: 'Pulse (bpm)', key: 'pulse', placeholder: 'e.g. 72' },
        ].map(field => (
          <View key={field.key} style={{ marginBottom: 14 }}>
            <Text style={{ fontSize: 12, color: '#888', fontWeight: '600', marginBottom: 4 }}>{field.label}</Text>
            {profileEditing ? (
              <TextInput
                style={{ backgroundColor: '#f9f9f9', borderRadius: 8, padding: 12, borderWidth: 1, borderColor: '#e0e0e0', fontSize: 14 } as any}
                placeholder={field.placeholder}
                value={String(profileForm[field.key] || '')}
                onChangeText={v => setProfileForm((prev: any) => ({ ...prev, [field.key]: v }))}
              />
            ) : (
              <Text style={{ fontSize: 14, color: '#333', padding: 12, backgroundColor: '#f9f9f9', borderRadius: 8 }}>
                {patientProfile[field.key] || 'Not provided'}
              </Text>
            )}
          </View>
        ))}

        {[
          { label: 'Medical History', key: 'medical_history', placeholder: 'Any past surgeries, illnesses...' },
          { label: 'Allergies', key: 'allergies', placeholder: 'Food, medicine allergies...' },
          { label: 'Existing Conditions', key: 'existing_conditions', placeholder: 'Diabetes, hypertension...' },
        ].map(field => (
          <View key={field.key} style={{ marginBottom: 14 }}>
            <Text style={{ fontSize: 12, color: '#888', fontWeight: '600', marginBottom: 4 }}>{field.label}</Text>
            {profileEditing ? (
              <TextInput
                style={{ backgroundColor: '#f9f9f9', borderRadius: 8, padding: 12, borderWidth: 1, borderColor: '#e0e0e0', fontSize: 14, height: 80, textAlignVertical: 'top' } as any}
                placeholder={field.placeholder}
                value={String(profileForm[field.key] || '')}
                onChangeText={v => setProfileForm((prev: any) => ({ ...prev, [field.key]: v }))}
                multiline
              />
            ) : (
              <Text style={{ fontSize: 14, color: '#333', padding: 12, backgroundColor: '#f9f9f9', borderRadius: 8, lineHeight: 20 }}>
                {patientProfile[field.key] || 'Not provided'}
              </Text>
            )}
          </View>
        ))}

        {profileEditing && (
          <TouchableOpacity
            style={{ backgroundColor: '#2e7d32', borderRadius: 10, padding: 14, alignItems: 'center', opacity: profileSaving ? 0.6 : 1 }}
            onPress={saveProfile}
            disabled={profileSaving}
          >
            {profileSaving
              ? <ActivityIndicator color="#fff" />
              : <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 15 }}>💾 Save Health Profile</Text>}
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );

  return (
    <View style={styles.page}>
      {/* Sidebar */}
      <View style={styles.sidebar}>
        <View style={styles.sidebarHeader}>
          <Text style={styles.sidebarLogo}>🌿</Text>
          <Text style={styles.sidebarTitle}>AyurCare</Text>
          <Text style={styles.sidebarSub}>Patient Portal</Text>
        </View>

        <View style={styles.sidebarUser}>
          <View style={styles.userAvatar}>
            <Text style={styles.userAvatarText}>{name.charAt(0).toUpperCase()}</Text>
          </View>
          <View>
            <Text style={styles.userName}>{name}</Text>
            <Text style={styles.userRole}>Patient</Text>
          </View>
        </View>

        {[
          { key: "home", icon: "🏠", label: "Dashboard" },
          { key: "treatment", icon: "📋", label: "My Treatment" },
          { key: "therapies", icon: "🌿", label: "Therapies" },
          { key: "appointments", icon: "📅", label: "Appointments" },
          { key: "feedback", icon: "⭐", label: "Feedback" },
          { key: "opinions", icon: "👨‍⚕️", label: "Doctor's Opinions" },
          { key: "profile", icon: "👤", label: "My Profile" },
        ].map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.navItem, activeTab === tab.key && styles.navItemActive]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text style={styles.navIcon}>{tab.icon}</Text>
            <Text style={[styles.navLabel, activeTab === tab.key && styles.navLabelActive]}>
              {tab.label}
            </Text>
            {tab.key === "treatment" && getActivePlan() && (
              <View style={styles.activePlanDot} />
            )}
          </TouchableOpacity>
        ))}

        <TouchableOpacity style={styles.logoutItem} onPress={logout}>
          <Text style={styles.navIcon}>🚪</Text>
          <Text style={styles.logoutLabel}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Main Content */}
      <View style={styles.main}>
        <View style={styles.topBar}>
          <View>
            <Text style={styles.topBarTitle}>
              {activeTab === "home" ? "Dashboard"
                : activeTab === "treatment" ? "My Treatment"
                : activeTab === "therapies" ? "Therapies"
                : activeTab === "appointments" ? "Appointments"
                : activeTab === "feedback" ? "Feedback"
                : activeTab === "profile" ? "My Profile"
                : "Doctor's Opinions"}
            </Text>
            <Text style={styles.topBarSub}>
              {new Date().toLocaleDateString("en-IN", {
                weekday: "long", year: "numeric",
                month: "long", day: "numeric",
              })}
            </Text>
          </View>
          <TouchableOpacity style={styles.refreshBtn} onPress={() => fetchAppointments(token)}>
            <Text style={styles.refreshBtnText}>↻ Refresh</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          {activeTab === "home" && renderHome()}
          {activeTab === "treatment" && renderTreatment()}
          {activeTab === "therapies" && renderTherapies()}
          {activeTab === "appointments" && renderAppointments()}
          {activeTab === "feedback" && renderFeedback()}
          {activeTab === "opinions" && renderDoctorOpinions()}
          {activeTab === "profile" && renderProfile()}
        </View>
      </View>

      {/* Booking Modal */}
      {bookingModal && (
        <Modal transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalBox}>
              <Text style={styles.modalTitle}>Book {selectedTherapy?.name}</Text>
              <Text style={styles.modalSub}>
                {THERAPY_ICONS[selectedTherapy?.name] || "🌿"}{" "}
                {selectedTherapy?.duration_minutes} min • ₹{selectedTherapy?.price}
              </Text>

              <Text style={styles.modalLabel}>Date (YYYY-MM-DD)</Text>
              <TextInput style={styles.modalInput} placeholder="e.g. 2026-03-20"
                value={bookDate} onChangeText={setBookDate} />

              <Text style={styles.modalLabel}>Time (HH:MM)</Text>
              <TextInput style={styles.modalInput} placeholder="e.g. 10:30"
                value={bookTime} onChangeText={setBookTime} />

              <Text style={styles.modalLabel}>Notes (optional)</Text>
              <TextInput style={[styles.modalInput, styles.modalMultiline]}
                placeholder="Any special requirements..." value={bookNotes}
                onChangeText={setBookNotes} multiline />

              <View style={styles.modalBtns}>
                <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setBookingModal(false)}>
                  <Text style={styles.modalCancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalBookBtn, booking && { opacity: 0.6 }]}
                  onPress={handleBook} disabled={booking}
                >
                  {booking
                    ? <ActivityIndicator color="#fff" size="small" />
                    : <Text style={styles.modalBookText}>Confirm Booking</Text>}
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
  page: { flex: 1, flexDirection: "row", backgroundColor: "#f0ebe0" },
  loadingPage: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#f0ebe0", gap: 16 },
  loadingText: { color: "#888", fontSize: 14 },
  centeredLoader: { flex: 1, justifyContent: "center", alignItems: "center", gap: 16, paddingTop: 80 },

  // Sidebar
  sidebar: {
    width: 240, backgroundColor: "#fff",
    borderRightWidth: 1, borderRightColor: "#eee",
    paddingVertical: 24, paddingHorizontal: 16,
  },
  sidebarHeader: { alignItems: "center", marginBottom: 24 },
  sidebarLogo: { fontSize: 40, marginBottom: 4 },
  sidebarTitle: { fontSize: 20, fontWeight: "bold", color: "#2e7d32" },
  sidebarSub: { fontSize: 11, color: "#888", marginTop: 2 },
  sidebarUser: {
    flexDirection: "row", alignItems: "center", gap: 10,
    backgroundColor: "#f0f7f0", borderRadius: 12, padding: 12, marginBottom: 20,
  },
  userAvatar: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: "#2e7d32", alignItems: "center", justifyContent: "center",
  },
  userAvatarText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  userName: { fontSize: 14, fontWeight: "bold", color: "#222" },
  userRole: { fontSize: 11, color: "#888" },
  navItem: {
    flexDirection: "row", alignItems: "center",
    gap: 10, padding: 12, borderRadius: 10, marginBottom: 4, cursor: "pointer",
  } as any,
  navItemActive: { backgroundColor: "#e8f5e9" },
  navIcon: { fontSize: 18 },
  navLabel: { fontSize: 14, color: "#555", fontWeight: "500", flex: 1 },
  navLabelActive: { color: "#2e7d32", fontWeight: "bold" },
  activePlanDot: {
    width: 8, height: 8, borderRadius: 4, backgroundColor: "#6a1b9a",
  },
  logoutItem: {
    flexDirection: "row", alignItems: "center",
    gap: 10, padding: 12, borderRadius: 10, marginTop: "auto", cursor: "pointer",
  } as any,
  logoutLabel: { fontSize: 14, color: "#c62828", fontWeight: "500" },

  // Main
  main: { flex: 1, flexDirection: "column" },
  topBar: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    backgroundColor: "#fff", padding: 20,
    borderBottomWidth: 1, borderBottomColor: "#eee",
  },
  topBarTitle: { fontSize: 22, fontWeight: "bold", color: "#222" },
  topBarSub: { fontSize: 12, color: "#888", marginTop: 2 },
  refreshBtn: {
    backgroundColor: "#e8f5e9", borderRadius: 8,
    paddingHorizontal: 14, paddingVertical: 8, cursor: "pointer",
  } as any,
  refreshBtnText: { color: "#2e7d32", fontWeight: "600", fontSize: 13 },
  content: { flex: 1, padding: 24, overflow: "scroll" } as any,

  // Welcome
  welcomeCard: {
    backgroundColor: "#2e7d32", borderRadius: 16, padding: 24, marginBottom: 20,
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
  },
  welcomeGreeting: { color: "#a5d6a7", fontSize: 14 },
  welcomeName: { color: "#fff", fontSize: 26, fontWeight: "bold", marginTop: 4 },
  welcomeSub: { color: "#a5d6a7", fontSize: 12, marginTop: 4 },
  welcomeEmoji: { fontSize: 48 },

  // Stats
  statsRow: { flexDirection: "row", gap: 12, marginBottom: 20 },
  statBox: {
    flex: 1, backgroundColor: "#fff", borderRadius: 12, padding: 16,
    alignItems: "center", shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  statNum: { fontSize: 28, fontWeight: "bold" },
  statLbl: { fontSize: 11, color: "#888", marginTop: 4, textAlign: "center" },

  // Active Plan Banner
  activePlanBanner: {
    backgroundColor: "#f3e5f5", borderRadius: 14, padding: 16, marginBottom: 20,
    flexDirection: "row", alignItems: "center",
    borderWidth: 1.5, borderColor: "#ce93d8",
  },
  activePlanLeft: { flex: 1 },
  activePlanBadge: {
    backgroundColor: "#6a1b9a", borderRadius: 6,
    paddingHorizontal: 8, paddingVertical: 3, alignSelf: "flex-start", marginBottom: 8,
  },
  activePlanBadgeText: { color: "#fff", fontSize: 10, fontWeight: "bold", letterSpacing: 1 },
  activePlanTitle: { fontSize: 14, fontWeight: "bold", color: "#222", marginBottom: 4 },
  activePlanPrac: { fontSize: 12, color: "#6a1b9a", marginBottom: 10 },
  activePlanProgressRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  activePlanProgressBg: {
    flex: 1, height: 8, backgroundColor: "#ce93d8", borderRadius: 4, overflow: "hidden",
  },
  activePlanProgressFill: { height: "100%", backgroundColor: "#6a1b9a", borderRadius: 4 },
  activePlanProgressLabel: { fontSize: 11, color: "#6a1b9a", fontWeight: "600" },
  activePlanArrow: { fontSize: 20, color: "#6a1b9a", marginLeft: 12 },

  sectionTitle: { fontSize: 16, fontWeight: "bold", color: "#222", marginBottom: 4 },
  sectionSub: { fontSize: 12, color: "#888", marginBottom: 16 },

  emptyCard: {
    backgroundColor: "#fff", borderRadius: 12,
    padding: 32, alignItems: "center", marginBottom: 16,
  },
  emptyIcon: { fontSize: 40, marginBottom: 8 },
  emptyText: { color: "#888", fontSize: 14, marginBottom: 12 },
  bookNowBtn: {
    backgroundColor: "#2e7d32", borderRadius: 8,
    paddingHorizontal: 20, paddingVertical: 10,
  },
  bookNowText: { color: "#fff", fontWeight: "600", fontSize: 13 },

  // No Plans
  noPlansCard: {
    backgroundColor: "#fff", borderRadius: 16, padding: 32,
    alignItems: "center", marginBottom: 16,
  },
  noPlansEmoji: { fontSize: 56, marginBottom: 12 },
  noPlansTitle: { fontSize: 20, fontWeight: "bold", color: "#222", marginBottom: 8 },
  noPlansSubtext: { fontSize: 14, color: "#666", textAlign: "center", lineHeight: 22, marginBottom: 24 },
  noPlansSteps: { width: "100%", marginBottom: 24 },
  noPlansStep: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 12 },
  noPlansStepNum: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: "#2e7d32", alignItems: "center", justifyContent: "center",
  },
  noPlansStepNumText: { color: "#fff", fontWeight: "bold", fontSize: 14 },
  noPlansStepText: { fontSize: 14, color: "#444" },
  bookTherapyBtn: {
    backgroundColor: "#2e7d32", borderRadius: 10,
    paddingHorizontal: 24, paddingVertical: 12,
  },
  bookTherapyBtnText: { color: "#fff", fontWeight: "bold", fontSize: 14 },

  // Treatment Plan Card
  treatmentTopRow: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "flex-start", marginBottom: 16,
  },
  refreshSmallBtn: {
    backgroundColor: "#f3e5f5", borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 6,
  },
  refreshSmallBtnText: { color: "#6a1b9a", fontWeight: "600", fontSize: 12 },
  planCard: {
    backgroundColor: "#fff", borderRadius: 14, padding: 18, marginBottom: 16,
    borderLeftWidth: 4,
    shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 5, elevation: 2,
  },
  planCardHeader: { marginBottom: 12 },
  planStatusRow: { flexDirection: "row", marginBottom: 6 },
  planStatusBadge: {
    borderRadius: 6, paddingHorizontal: 10, paddingVertical: 3, borderWidth: 1, alignSelf: "flex-start",
  },
  planStatusText: { fontSize: 10, fontWeight: "bold", letterSpacing: 1 },
  planCardPractitioner: { fontSize: 13, color: "#1565c0", marginBottom: 2 },
  planDates: { fontSize: 12, color: "#888" },
  diagBox: { backgroundColor: "#f5f5f5", borderRadius: 8, padding: 10, marginBottom: 8 },
  diagLabel: { fontSize: 10, fontWeight: "bold", color: "#aaa", marginBottom: 4, letterSpacing: 1 },
  diagText: { fontSize: 13, color: "#333", lineHeight: 18 },
  goalBox: { backgroundColor: "#f3e5f5", borderRadius: 8, padding: 8, marginBottom: 12 },
  goalText: { fontSize: 12, color: "#6a1b9a" },

  // Progress
  progressSection: {
    backgroundColor: "#f9f9f9", borderRadius: 10, padding: 14, marginTop: 4,
  },
  progressHeader: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8,
  },
  progressTitle: { fontSize: 13, fontWeight: "bold", color: "#333" },
  progressPct: { fontSize: 20, fontWeight: "bold", color: "#2e7d32" },
  progressBarBg: {
    height: 10, backgroundColor: "#e0e0e0", borderRadius: 5,
    overflow: "hidden", marginBottom: 6,
  },
  progressBarFill: { height: "100%", backgroundColor: "#2e7d32", borderRadius: 5 },
  progressSubLabel: { fontSize: 11, color: "#666", marginBottom: 12 },

  sessionStatsPillRow: { flexDirection: "row", gap: 8, marginBottom: 14 },
  sessionStatPill: {
    flex: 1, borderRadius: 10, padding: 10,
    alignItems: "center", borderWidth: 1,
  },
  sessionStatPillNum: { fontSize: 20, fontWeight: "bold" },
  sessionStatPillLabel: { fontSize: 10, fontWeight: "600", marginTop: 2 },

  expandBtn: {
    backgroundColor: "#e8f5e9", borderRadius: 8, padding: 10, alignItems: "center",
  },
  expandBtnText: { color: "#2e7d32", fontWeight: "600", fontSize: 13 },

  // Sessions List
  sessionsList: { marginTop: 14, gap: 10 },
  sessionItem: {
    backgroundColor: "#fff", borderRadius: 10, padding: 12,
    borderLeftWidth: 3, marginBottom: 2,
    shadowColor: "#000", shadowOpacity: 0.03, shadowRadius: 2, elevation: 1,
  },
  sessionItemTop: { flexDirection: "row", alignItems: "flex-start", marginBottom: 4 },
  sessionItemTherapy: { fontSize: 14, fontWeight: "bold", color: "#222" },
  sessionItemDate: { fontSize: 12, color: "#888", marginTop: 2 },
  sessionStatusBadge: {
    borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1,
  },
  sessionStatusText: { fontSize: 10, fontWeight: "bold" },

  sessionCompletedDetails: {
    backgroundColor: "#f9f9f9", borderRadius: 8, padding: 10, marginTop: 8, gap: 4,
  },
  sessionNoteRow: { flexDirection: "row", flexWrap: "wrap", gap: 4, marginBottom: 2 },
  sessionNoteLabel: { fontSize: 12, fontWeight: "bold", color: "#888" },
  sessionNoteText: { fontSize: 12, color: "#333", flex: 1 },
  painChangeRow: {
    flexDirection: "row", alignItems: "center", gap: 10, marginTop: 8,
    backgroundColor: "#fff", borderRadius: 8, padding: 8,
  },
  painChangeBox: { alignItems: "center" },
  painChangeLabel: { fontSize: 10, color: "#888" },
  painChangeVal: { fontSize: 18, fontWeight: "bold" },
  painChangeArrow: { fontSize: 18, color: "#aaa" },
  improvementBadge: {
    backgroundColor: "#e8f5e9", borderRadius: 6,
    paddingHorizontal: 8, paddingVertical: 4, marginLeft: "auto" as any,
  },
  improvementBadgeText: { fontSize: 11, color: "#2e7d32", fontWeight: "bold" },
  scheduledHint: {
    backgroundColor: "#e0f7fa", borderRadius: 6, padding: 8, marginTop: 6,
  },
  scheduledHintText: { fontSize: 11, color: "#00838f" },
  noSessionsBox: {
    backgroundColor: "#fff8e1", borderRadius: 8, padding: 12, marginTop: 8,
  },
  noSessionsText: { fontSize: 12, color: "#f57f17", textAlign: "center" },

  // Appointment cards
  aptCard: {
    backgroundColor: "#fff", borderRadius: 12, padding: 16, marginBottom: 10,
    flexDirection: "row", alignItems: "center",
    shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 4, elevation: 2, gap: 12,
  },
  aptIcon: { fontSize: 32 },
  aptInfo: { flex: 1 },
  aptTherapy: { fontSize: 15, fontWeight: "bold", color: "#222" },
  aptTime: { fontSize: 12, color: "#888", marginTop: 2 },
  aptNotes: { fontSize: 12, color: "#666", marginTop: 2 },
  aptRight: { alignItems: "flex-end", gap: 6 },
  badge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1 },
  badgeText: { fontSize: 11, fontWeight: "bold" },
  cancelBtn: {
    backgroundColor: "#ffebee", borderRadius: 6,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  cancelBtnText: { color: "#c62828", fontSize: 11, fontWeight: "600" },

  // Precautions
  precautionCard: {
    backgroundColor: "#fff", borderRadius: 12, padding: 16, marginBottom: 12,
    borderLeftWidth: 4, borderLeftColor: "#2e7d32",
    shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  precautionTitle: { fontSize: 14, fontWeight: "bold", color: "#2e7d32", marginBottom: 10 },
  precautionText: { fontSize: 13, color: "#555", marginBottom: 4 },

  // Therapy cards
  therapyCard: {
    backgroundColor: "#fff", borderRadius: 12, padding: 16, marginBottom: 12,
    flexDirection: "row",
    shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 4, elevation: 2, gap: 14,
  },
  therapyIcon: { fontSize: 40 },
  therapyInfo: { flex: 1 },
  therapyName: { fontSize: 17, fontWeight: "bold", color: "#222" },
  therapyDesc: { fontSize: 13, color: "#666", marginTop: 4, lineHeight: 20 },
  therapyMeta: { flexDirection: "row", gap: 8, marginTop: 10 },
  metaTag: { backgroundColor: "#fff3e0", borderRadius: 6, paddingHorizontal: 10, paddingVertical: 4 },
  metaTagText: { fontSize: 12, color: "#e65100", fontWeight: "600" },
  bookBtn: {
    backgroundColor: "#2e7d32", borderRadius: 8, padding: 10,
    alignItems: "center", marginTop: 12, cursor: "pointer",
  } as any,
  bookBtnText: { color: "#fff", fontWeight: "bold", fontSize: 13 },

  // Modal
  modalOverlay: {
    flex: 1, backgroundColor: "#00000066",
    justifyContent: "center", alignItems: "center", padding: 24,
  },
  modalBox: { backgroundColor: "#fff", borderRadius: 20, padding: 28, width: "100%", maxWidth: 440 },
  modalTitle: { fontSize: 20, fontWeight: "bold", color: "#222", marginBottom: 4 },
  modalSub: { fontSize: 13, color: "#888", marginBottom: 20 },
  modalLabel: { fontSize: 13, color: "#555", fontWeight: "600", marginBottom: 6 },
  modalInput: {
    backgroundColor: "#f9f9f9", borderRadius: 10, padding: 14, marginBottom: 14,
    borderWidth: 1, borderColor: "#e0e0e0", fontSize: 15, outlineStyle: "none",
  } as any,
  modalMultiline: { height: 80, textAlignVertical: "top" },
  modalBtns: { flexDirection: "row", gap: 12, marginTop: 4 },
  modalCancelBtn: {
    flex: 1, padding: 14, borderRadius: 10,
    alignItems: "center", borderWidth: 1, borderColor: "#ddd",
  },
  modalCancelText: { color: "#666", fontWeight: "600" },
  modalBookBtn: {
    flex: 2, padding: 14, borderRadius: 10,
    alignItems: "center", backgroundColor: "#2e7d32", cursor: "pointer",
  } as any,
  modalBookText: { color: "#fff", fontWeight: "bold", fontSize: 15 },
});