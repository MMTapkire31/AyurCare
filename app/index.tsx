import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator, StyleSheet,
  Text, TouchableOpacity, View
} from 'react-native';

export default function Index() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  useEffect(() => { checkAuth(); }, []);

  const checkAuth = async () => {
    try {
      const token = await AsyncStorage.getItem('access_token');
      const role = await AsyncStorage.getItem('user_role');
      if (token && role === 'admin') router.replace('/admin/dashboard');
      else if (token && role === 'practitioner') router.replace('/practitioner/home');
      else if (token && role === 'patient') router.replace('/patient/home');
      else setChecking(false);
    } catch { setChecking(false); }
  };

  if (checking) {
    return (
      <View style={styles.page}>
        <Text style={styles.logo}>🌿</Text>
        <Text style={styles.loadingTitle}>AyurCare</Text>
        <ActivityIndicator size="large" color="#2e7d32" style={{ marginTop: 24 }} />
      </View>
    );
  }

  return (
    <View style={styles.page}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.logo}>🌿</Text>
          <Text style={styles.title}>AyurCare</Text>
          <Text style={styles.subtitle}>Panchakarma Management System</Text>
        </View>

        <View style={styles.card}>
          {!selectedRole && (
            <>
              <Text style={styles.cardTitle}>Who are you?</Text>
              <Text style={styles.cardSub}>Select your role to continue</Text>

              <TouchableOpacity
                style={styles.roleCard}
                onPress={() => setSelectedRole('patient')}
              >
                <View style={[styles.iconBox, { backgroundColor: '#e8f5e9' }]}>
                  <Text style={styles.roleIcon}>🧘</Text>
                </View>
                <View style={styles.roleInfo}>
                  <Text style={styles.roleTitle}>Patient</Text>
                  <Text style={styles.roleDesc}>Book therapies & track progress</Text>
                </View>
                <Text style={styles.arrow}>›</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.roleCard, { borderLeftColor: '#1565c0', borderColor: '#bbdefb' }]}
                onPress={() => setSelectedRole('practitioner')}
              >
                <View style={[styles.iconBox, { backgroundColor: '#e3f2fd' }]}>
                  <Text style={styles.roleIcon}>👨‍⚕️</Text>
                </View>
                <View style={styles.roleInfo}>
                  <Text style={styles.roleTitle}>Practitioner</Text>
                  <Text style={styles.roleDesc}>View & manage assigned therapies</Text>
                </View>
                <Text style={styles.arrow}>›</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.roleCard, { borderLeftColor: '#c62828', borderColor: '#ffcdd2' }]}
                onPress={() => setSelectedRole('admin')}
              >
                <View style={[styles.iconBox, { backgroundColor: '#ffebee' }]}>
                  <Text style={styles.roleIcon}>🏥</Text>
                </View>
                <View style={styles.roleInfo}>
                  <Text style={styles.roleTitle}>Admin</Text>
                  <Text style={styles.roleDesc}>Manage center, patients & staff</Text>
                </View>
                <Text style={styles.arrow}>›</Text>
              </TouchableOpacity>
            </>
          )}

          {selectedRole && (
            <>
              <View style={[
                styles.selectedBadge,
                selectedRole === 'admin' && { backgroundColor: '#ffebee', borderColor: '#ffcdd2' },
                selectedRole === 'practitioner' && { backgroundColor: '#e3f2fd', borderColor: '#bbdefb' },
              ]}>
                <Text style={[
                  styles.selectedBadgeText,
                  selectedRole === 'admin' && { color: '#c62828' },
                  selectedRole === 'practitioner' && { color: '#1565c0' },
                ]}>
                  {selectedRole === 'patient' ? '🧘 Patient' :
                   selectedRole === 'practitioner' ? '👨‍⚕️ Practitioner' : '🏥 Admin'}
                </Text>
                <TouchableOpacity onPress={() => setSelectedRole(null)}>
                  <Text style={[
                    styles.changeText,
                    selectedRole === 'admin' && { color: '#c62828' },
                    selectedRole === 'practitioner' && { color: '#1565c0' },
                  ]}>Change ›</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.cardTitle}>Welcome!</Text>
              <Text style={styles.cardSub}>How would you like to continue?</Text>

              <TouchableOpacity
                style={[
                  styles.actionBtn,
                  selectedRole === 'practitioner' && { backgroundColor: '#1565c0' },
                  selectedRole === 'admin' && { backgroundColor: '#c62828' },
                ]}
                onPress={() => router.push({
                  pathname: '/auth/login',
                  params: { role: selectedRole }
                })}
              >
                <Text style={styles.actionIcon}>🔐</Text>
                <View style={styles.roleInfo}>
                  <Text style={styles.actionTitle}>Login</Text>
                  <Text style={styles.actionDesc}>Sign in to your account</Text>
                </View>
                <Text style={styles.arrowWhite}>›</Text>
              </TouchableOpacity>

              {/* Only Patient and Practitioner can register */}
              {selectedRole !== 'admin' && (
                <TouchableOpacity
                  style={[
                    styles.actionBtnOutline,
                    selectedRole === 'practitioner' && { borderColor: '#1565c0' },
                  ]}
                  onPress={() => router.push({
                    pathname: '/auth/register',
                    params: { role: selectedRole }
                  })}
                >
                  <Text style={styles.actionIcon}>✍️</Text>
                  <View style={styles.roleInfo}>
                    <Text style={[
                      styles.actionTitleOutline,
                      selectedRole === 'practitioner' && { color: '#1565c0' },
                    ]}>Register</Text>
                    <Text style={styles.actionDescOutline}>Create a new account</Text>
                  </View>
                  <Text style={[
                    styles.arrowOutline,
                    selectedRole === 'practitioner' && { color: '#1565c0' },
                  ]}>›</Text>
                </TouchableOpacity>
              )}

              {/* Admin login hint */}
              {selectedRole === 'admin' && (
                <View style={styles.adminHint}>
                  <Text style={styles.adminHintText}>
                    🔒 Admin accounts are created by the system administrator only.
                  </Text>
                </View>
              )}
            </>
          )}

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              🌿 Traditional Ayurveda meets Modern Technology
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1, backgroundColor: '#f0ebe0',
    alignItems: 'center', justifyContent: 'center', padding: 24,
  },
  loadingTitle: { fontSize: 32, fontWeight: 'bold', color: '#2e7d32', marginTop: 8 },
  container: { width: '100%', maxWidth: 480 },
  header: { alignItems: 'center', marginBottom: 32 },
  logo: { fontSize: 64, marginBottom: 8 },
  title: { fontSize: 36, fontWeight: 'bold', color: '#2e7d32' },
  subtitle: { fontSize: 13, color: '#888', marginTop: 4 },
  card: {
    backgroundColor: '#fff', borderRadius: 24, padding: 32,
    shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 16, elevation: 6,
  },
  cardTitle: { fontSize: 22, fontWeight: 'bold', color: '#222', textAlign: 'center', marginBottom: 4 },
  cardSub: { fontSize: 13, color: '#aaa', textAlign: 'center', marginBottom: 24 },
  roleCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#f9fdf9', borderRadius: 16, padding: 16,
    marginBottom: 12, borderWidth: 1.5, borderColor: '#c8e6c9',
    borderLeftWidth: 5, borderLeftColor: '#2e7d32', gap: 14,
    cursor: 'pointer',
  } as any,
  iconBox: {
    width: 50, height: 50, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
  },
  roleIcon: { fontSize: 26 },
  roleInfo: { flex: 1 },
  roleTitle: { fontSize: 16, fontWeight: 'bold', color: '#222' },
  roleDesc: { fontSize: 12, color: '#888', marginTop: 2 },
  arrow: { fontSize: 24, color: '#bbb' },
  selectedBadge: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#e8f5e9', borderRadius: 12, paddingHorizontal: 16,
    paddingVertical: 10, marginBottom: 20, borderWidth: 1, borderColor: '#c8e6c9',
  },
  selectedBadgeText: { fontSize: 14, fontWeight: '600', color: '#2e7d32' },
  changeText: { fontSize: 13, color: '#2e7d32', fontWeight: '600' },
  actionBtn: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#2e7d32', borderRadius: 16,
    padding: 18, marginBottom: 12, gap: 14, cursor: 'pointer',
  } as any,
  actionIcon: { fontSize: 26 },
  actionTitle: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
  actionDesc: { fontSize: 12, color: '#ffffff99', marginTop: 2 },
  arrowWhite: { fontSize: 24, color: '#ffffff88' },
  actionBtnOutline: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: 16, padding: 18,
    marginBottom: 12, gap: 14, borderWidth: 2, borderColor: '#2e7d32',
    cursor: 'pointer',
  } as any,
  actionTitleOutline: { fontSize: 16, fontWeight: 'bold', color: '#2e7d32' },
  actionDescOutline: { fontSize: 12, color: '#aaa', marginTop: 2 },
  arrowOutline: { fontSize: 24, color: '#2e7d32' },
  adminHint: {
    backgroundColor: '#fff8e1', borderRadius: 10, padding: 12,
    marginBottom: 12, borderWidth: 1, borderColor: '#ffe082',
  },
  adminHintText: { fontSize: 12, color: '#f57f17', textAlign: 'center' },
  footer: {
    marginTop: 24, paddingTop: 20,
    borderTopWidth: 1, borderTopColor: '#f0f0f0', alignItems: 'center',
  },
  footerText: { fontSize: 12, color: '#bbb', textAlign: 'center' },
});